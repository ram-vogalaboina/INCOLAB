import mongoose from 'mongoose';
import User from '../models/User.js';
import { Activity, Project } from '../models/Workspace.js';
import { Conversation, Invitation, Message } from '../models/Collaboration.js';
import { ProjectPost } from '../models/ProjectPost.js';
import { createNotification } from '../services/notifications.js';
import { ownerId } from '../middleware/workspace.js';

const invalid = message => Object.assign(new Error(message), { status: 400 });
const forbidden = message => Object.assign(new Error(message), { status: 403 });

function publicDeveloper(user) {
  return {
    id: user.ownerId,
    displayName: user.displayName,
    profilePhoto: user.profilePhoto || '',
    role: user.role || 'Software developer',
    bio: user.bio || '',
    skills: user.skills || [],
    availability: user.availability || 'available',
    githubUrl: user.githubUrl || '',
    portfolioUrl: user.portfolioUrl || ''
  };
}

function publicInvitation(invitation) {
  return {
    id: String(invitation._id),
    fromId: invitation.fromId,
    fromName: invitation.fromName,
    toId: invitation.toId,
    toName: invitation.toName,
    projectId: invitation.projectId,
    projectName: invitation.projectName,
    role: invitation.role,
    note: invitation.note,
    status: invitation.status,
    createdAt: invitation.createdAt,
    respondedAt: invitation.respondedAt
  };
}

function publicMessage(message) {
  return {
    id: String(message._id),
    senderId: message.senderId,
    senderName: message.senderName,
    text: message.text,
    createdAt: message.createdAt
  };
}

export async function ensureProjectConversation(project) {
  const participants = [
    { ownerId: project.ownerId, displayName: project.ownerName || 'Project owner' },
    ...project.members.map(member => ({ ownerId: member.ownerId, displayName: member.displayName }))
  ];
  const participantIds = participants.map(participant => participant.ownerId);
  return Conversation.findOneAndUpdate(
    { key: `project:${project._id}` },
    {
      $setOnInsert: {
        key: `project:${project._id}`,
        type: 'project',
        projectId: String(project._id),
        projectName: project.name
      },
      $addToSet: {
        participantIds: { $each: participantIds },
        participants: { $each: participants }
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

export const developers = {
  list: async (req, res) => {
    const users = await User.find({ ownerId: { $ne: ownerId(req) } })
      .select('ownerId displayName profilePhoto role bio skills availability githubUrl portfolioUrl')
      .sort({ displayName: 1 })
      .limit(200);
    const authorIds = users.map(user => user.ownerId);
    const portfolios = authorIds.length
      ? await ProjectPost.aggregate([
        { $match: { authorId: { $in: authorIds } } },
        { $sort: { createdAt: -1 } },
        { $group: { _id: '$authorId', posts: { $push: { projectId: '$projectId', achievement: '$achievement' } } } },
        { $project: { posts: { $slice: ['$posts', 3] } } }
      ])
      : [];
    const posts = portfolios.flatMap(portfolio => portfolio.posts);
    const projectIds = [...new Set(posts.map(post => post.projectId))].filter(id => mongoose.isValidObjectId(id));
    const projects = projectIds.length ? await Project.find({ _id: { $in: projectIds } }).select('_id name') : [];
    const projectNames = new Map(projects.map(project => [String(project._id), project.name]));
    const projectsByAuthor = new Map();
    portfolios.forEach(portfolio => {
      const featured = portfolio.posts.flatMap(post => {
        const projectName = projectNames.get(post.projectId);
        return projectName ? [{ name: projectName, achievement: post.achievement }] : [];
      });
      if (featured.length) projectsByAuthor.set(portfolio._id, featured);
    });
    res.json({
      developers: users.map(user => Object.assign(publicDeveloper(user), {
        projects: projectsByAuthor.get(user.ownerId) || []
      }))
    });
  }
};

export const invitations = {
  list: async (req, res) => {
    const userId = ownerId(req);
    const [incoming, outgoing] = await Promise.all([
      Invitation.find({ toId: userId }).sort({ createdAt: -1 }).limit(200),
      Invitation.find({ fromId: userId }).sort({ createdAt: -1 }).limit(200)
    ]);
    const projectIds = [...new Set(incoming.concat(outgoing).map(item => item.projectId))];
    const projects = await Project.find({ _id: { $in: projectIds } }).select('name');
    const projectNames = new Map(projects.map(project => [String(project._id), project.name]));
    const presentName = invitation => {
      const item = invitation.toObject();
      item.projectName = projectNames.get(item.projectId) || 'Project unavailable';
      return publicInvitation(item);
    };
    res.json({
      incoming: incoming.map(presentName),
      outgoing: outgoing.map(presentName)
    });
  },
  create: async (req, res) => {
    const userId = ownerId(req);
    const recipientId = typeof req.body.recipientId === 'string' ? req.body.recipientId.trim() : '';
    const projectId = typeof req.body.projectId === 'string' ? req.body.projectId.trim() : '';
    const role = typeof req.body.role === 'string' ? req.body.role.trim() : 'Collaborator';
    const note = typeof req.body.note === 'string' ? req.body.note.trim() : '';
    if (!recipientId || !projectId) throw invalid('Choose a developer and project.');
    if (recipientId === userId) throw invalid('You cannot invite yourself.');
    if (role.length > 80 || note.length > 500) throw invalid('The role or note is too long.');

    const [recipient, project] = await Promise.all([
      User.findOne({ ownerId: recipientId }).select('ownerId displayName'),
      Project.findOne({ _id: projectId, ownerId: userId })
    ]);
    if (!recipient) return res.status(404).json({ error: 'That developer account could not be found.' });
    if (!project) return res.status(404).json({ error: 'Only a project owner can invite developers.' });
    if (project.members.some(member => member.ownerId === recipientId)) {
      return res.status(409).json({ error: 'That developer is already a project member.' });
    }

    try {
      const invitation = await Invitation.create({
        fromId: userId,
        fromName: req.session.displayName || 'Project owner',
        toId: recipient.ownerId,
        toName: recipient.displayName,
        projectId: String(project._id),
        projectName: project.name,
        role: role || 'Collaborator',
        note
      });
      await createNotification({
        recipientId: recipient.ownerId,
        actorId: userId,
        actorName: req.session.displayName || 'A developer',
        type: 'invitation.received',
        title: 'New project invitation',
        body: `${req.session.displayName || 'A developer'} invited you to ${project.name}.`,
        tab: 'Invitations'
      });
      res.status(201).json({ invitation: publicInvitation(invitation) });
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ error: 'A pending invitation already exists for this developer and project.' });
      throw error;
    }
  },
  respond: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Invitation not found.' });
    const status = req.body.status;
    if (!['accepted', 'declined'].includes(status)) throw invalid('Choose accept or decline.');
    const userId = ownerId(req);
    const invitation = await Invitation.findOne({ _id: req.params.id, toId: userId, status: 'pending' });
    if (!invitation) return res.status(404).json({ error: 'This invitation is no longer available.' });

    if (status === 'accepted') {
      const project = await Project.findOne({ _id: invitation.projectId, ownerId: invitation.fromId });
      if (!project) return res.status(409).json({ error: 'The project is no longer available.' });
      const member = await User.findOne({ ownerId: userId }).select('displayName');
      if (!member) return res.status(401).json({ error: 'Sign in again before accepting this invitation.' });
      if (!project.members.some(item => item.ownerId === userId)) {
        project.members.push({
          ownerId: userId,
          displayName: member.displayName,
          role: invitation.role || 'Collaborator'
        });
      }
      await project.save();
      await ensureProjectConversation(project);
      await Activity.create({
        ownerId: userId,
        projectId: String(project._id),
        type: 'member.added',
        entityType: 'member',
        entityId: userId,
        entityName: member.displayName,
        projectName: project.name,
        summary: `${member.displayName} joined ${project.name}`
      });
    }

    invitation.status = status;
    invitation.respondedAt = new Date();
    await invitation.save();
    await createNotification({
      recipientId: invitation.fromId,
      actorId: userId,
      actorName: req.session.displayName || 'A developer',
      type: `invitation.${status}`,
      title: status === 'accepted' ? 'Invitation accepted' : 'Invitation declined',
      body: `${req.session.displayName || 'A developer'} ${status} your invitation to ${invitation.projectName}.`,
      tab: 'Invitations'
    });
    res.json({ invitation: publicInvitation(invitation) });
  }
};

export const messages = {
  list: async (req, res) => {
    const userId = ownerId(req);
    const conversations = await Conversation.find({ participantIds: userId })
      .sort({ lastMessageAt: -1, updatedAt: -1 })
      .limit(100);
    const items = await Promise.all(conversations.map(async conversation => {
      const other = conversation.participants.find(participant => participant.ownerId !== userId);
      const project = conversation.projectId
        ? await Project.findById(conversation.projectId).select('name')
        : null;
      const unread = await Message.countDocuments({
        conversationId: conversation._id,
        senderId: { $ne: userId },
        readBy: { $ne: userId }
      });
      return {
        id: String(conversation._id),
        type: conversation.type,
        name: conversation.type === 'project' ? (project?.name || conversation.projectName) : (other?.displayName || 'Developer'),
        projectId: conversation.projectId,
        projectName: project?.name || conversation.projectName,
        participants: conversation.participants,
        lastMessageText: conversation.lastMessageText,
        lastMessageAt: conversation.lastMessageAt,
        unread
      };
    }));
    res.json({ conversations: items });
  },
  create: async (req, res) => {
    const userId = ownerId(req);
    const recipientId = typeof req.body.recipientId === 'string' ? req.body.recipientId.trim() : '';
    const projectId = typeof req.body.projectId === 'string' ? req.body.projectId.trim() : '';
    if (!recipientId || recipientId === userId || !projectId) throw invalid('Choose a project collaborator to message.');
    const project = await Project.findOne({
      _id: projectId,
      $or: [{ ownerId: userId }, { 'members.ownerId': userId }]
    });
    if (!project) throw forbidden('You do not have access to that project.');
    const isCollaborator = project.ownerId === recipientId || project.members.some(member => member.ownerId === recipientId);
    if (!isCollaborator) throw forbidden('Messages are available only with members of this project.');
    const recipient = await User.findOne({ ownerId: recipientId }).select('displayName');
    if (!recipient) return res.status(404).json({ error: 'That developer account could not be found.' });
    const participants = [
      { ownerId: userId, displayName: req.session.displayName || 'Developer' },
      { ownerId: recipientId, displayName: recipient.displayName }
    ].sort((a, b) => a.ownerId.localeCompare(b.ownerId));
    const key = `direct:${projectId}:${participants.map(item => item.ownerId).join(':')}`;
    const conversation = await Conversation.findOneAndUpdate(
      { key },
      {
        $setOnInsert: {
          key,
          type: 'direct',
          projectId,
          projectName: project.name,
          participantIds: participants.map(item => item.ownerId),
          participants
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({
      conversation: {
        id: String(conversation._id),
        type: conversation.type,
        name: recipient.displayName,
        projectId,
        projectName: project.name,
        participants: conversation.participants,
        lastMessageText: conversation.lastMessageText,
        lastMessageAt: conversation.lastMessageAt,
        unread: 0
      }
    });
  },
  read: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Conversation not found.' });
    const userId = ownerId(req);
    const conversation = await Conversation.findOne({ _id: req.params.id, participantIds: userId });
    if (!conversation) return res.status(404).json({ error: 'Conversation not found.' });
    const messages = await Message.find({ conversationId: conversation._id })
      .sort({ createdAt: -1 })
      .limit(200);
    await Message.updateMany(
      { conversationId: conversation._id, senderId: { $ne: userId }, readBy: { $ne: userId } },
      { $addToSet: { readBy: userId } }
    );
    res.json({
      conversation: {
        id: String(conversation._id),
        type: conversation.type,
        projectId: conversation.projectId,
        projectName: conversation.projectName
      },
      messages: messages.reverse().map(publicMessage)
    });
  },
  send: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Conversation not found.' });
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length > 2000) throw invalid('Messages must be between 1 and 2,000 characters.');
    const userId = ownerId(req);
    const conversation = await Conversation.findOne({ _id: req.params.id, participantIds: userId });
    if (!conversation) return res.status(404).json({ error: 'Conversation not found.' });
    const message = await Message.create({
      conversationId: conversation._id,
      senderId: userId,
      senderName: req.session.displayName || 'Developer',
      text,
      readBy: [userId]
    });
    conversation.lastMessageText = text;
    conversation.lastMessageSenderId = userId;
    conversation.lastMessageAt = message.createdAt;
    await conversation.save();
    await Promise.all(conversation.participantIds
      .filter(participantId => participantId !== userId)
      .map(recipientId => createNotification({
        recipientId,
        actorId: userId,
        actorName: req.session.displayName || 'A teammate',
        type: 'message.received',
        title: `New message in ${conversation.projectName || 'your conversation'}`,
        body: `${req.session.displayName || 'A teammate'}: ${text.slice(0, 180)}`,
        tab: 'Messages'
      })));
    res.status(201).json({ message: publicMessage(message) });
  }
};
