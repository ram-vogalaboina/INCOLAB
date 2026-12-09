import mongoose from 'mongoose';
import User from '../models/User.js';
import { Activity, Project } from '../models/Workspace.js';
import { ProjectPost, ProjectPostInterest } from '../models/ProjectPost.js';
import { ensureProjectConversation } from './collaboration.js';
import { ownerId } from '../middleware/workspace.js';
import { projectPostInput } from '../validators/project-post.js';
import { createNotification } from '../services/notifications.js';

const invalid = message => Object.assign(new Error(message), { status: 400 });
const notFound = message => Object.assign(new Error(message), { status: 404 });

function interestOut(interest) {
  return {
    id: String(interest._id),
    developerId: interest.developerId,
    developerName: interest.developerName,
    role: interest.role,
    note: interest.note,
    status: interest.status,
    createdAt: interest.createdAt
  };
}

export const projectPosts = {
  list: async (req, res) => {
    const userId = ownerId(req);
    const posts = await ProjectPost.find().sort({ createdAt: -1, _id: -1 }).limit(100);
    if (!posts.length) return res.json({ posts: [] });

    const projectIds = [...new Set(posts.map(post => post.projectId))]
      .filter(id => mongoose.isValidObjectId(id));
    const authorIds = [...new Set(posts.map(post => post.authorId))];
    const postIds = posts.map(post => post._id);
    const authoredPostIds = posts.filter(post => post.authorId === userId).map(post => post._id);
    const [projects, authors, interests] = await Promise.all([
      Project.find({ _id: { $in: projectIds } }).select('_id ownerId ownerName name description skills status members'),
      User.find({ ownerId: { $in: authorIds } }).select('ownerId displayName profilePhoto role'),
      ProjectPostInterest.find({
        postId: { $in: postIds },
        $or: [{ developerId: userId }, { postId: { $in: authoredPostIds } }]
      }).sort({ createdAt: -1 })
    ]);

    const projectById = new Map(projects.map(project => [String(project._id), project]));
    const authorById = new Map(authors.map(author => [author.ownerId, author]));
    const interestByPost = new Map(interests.filter(interest => interest.developerId === userId)
      .map(interest => [String(interest.postId), interest]));
    const interestsByPost = new Map();
    interests.filter(interest => interest.authorId === userId).forEach(interest => {
      const key = String(interest.postId);
      if (!interestsByPost.has(key)) interestsByPost.set(key, []);
      interestsByPost.get(key).push(interestOut(interest));
    });

    res.json({
      posts: posts.flatMap(post => {
        const project = projectById.get(post.projectId);
        if (!project) return [];
        const author = authorById.get(post.authorId);
        const projectMembers = project.members || [];
        const myInterest = interestByPost.get(String(post._id));
        return [{
          id: String(post._id),
          authorId: post.authorId,
          authorName: author?.displayName || post.authorName,
          authorRole: author?.role || 'Software developer',
          profilePhoto: author?.profilePhoto || '',
          projectId: String(project._id),
          projectName: project.name,
          projectDescription: project.description || '',
          projectSkills: project.skills || '',
          projectStatus: project.status,
          achievement: post.achievement,
          content: post.content,
          rolesNeeded: post.rolesNeeded,
          requiredSkills: post.requiredSkills,
          createdAt: post.createdAt,
          isAuthor: post.authorId === userId,
          isMember: project.ownerId === userId || projectMembers.some(member => member.ownerId === userId),
          interestStatus: myInterest?.status || '',
          interests: post.authorId === userId ? interestsByPost.get(String(post._id)) || [] : []
        }];
      })
    });
  },

  create: async (req, res) => {
    const userId = ownerId(req);
    const data = projectPostInput(req.body);
    if (!mongoose.isValidObjectId(data.projectId)) throw notFound('Choose one of your saved projects.');
    const project = await Project.findOne({ _id: data.projectId, ownerId: userId }).select('name');
    if (!project) throw notFound('Only your saved projects can be shared in ProjectsX.');
    const user = await User.findOne({ ownerId: userId }).select('displayName');
    if (!user) throw notFound('Your developer profile could not be found.');

    const post = await ProjectPost.create({
      authorId: userId,
      authorName: user.displayName,
      ...data
    });
    res.status(201).json({ post: { id: String(post._id), projectName: project.name } });
  },

  remove: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw notFound('Project update not found.');
    const post = await ProjectPost.findOneAndDelete({ _id: req.params.id, authorId: ownerId(req) });
    if (!post) throw notFound('Project update not found or you do not own it.');
    await ProjectPostInterest.deleteMany({ postId: post._id });
    res.status(204).end();
  },

  expressInterest: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw notFound('Project update not found.');
    const userId = ownerId(req);
    const post = await ProjectPost.findById(req.params.id);
    if (!post) throw notFound('Project update not found.');
    if (post.authorId === userId) throw invalid('You cannot request to join your own project.');

    const project = await Project.findOne({ _id: post.projectId, ownerId: post.authorId });
    if (!project) throw notFound('This project is no longer available.');
    if (project.members.some(member => member.ownerId === userId)) {
      throw Object.assign(new Error('You are already a member of this project.'), { status: 409 });
    }

    const user = await User.findOne({ ownerId: userId }).select('displayName role');
    if (!user) throw notFound('Your developer profile could not be found.');
    const role = typeof req.body.role === 'string' ? req.body.role.trim() : user.role || 'Collaborator';
    const note = typeof req.body.note === 'string' ? req.body.note.trim() : '';
    if (role.length > 80 || note.length > 500) throw invalid('The role or note is too long.');

    let interest = await ProjectPostInterest.findOne({ postId: post._id, developerId: userId });
    if (interest?.status === 'pending') {
      throw Object.assign(new Error('Your request is already awaiting a response.'), { status: 409 });
    }
    if (interest?.status === 'accepted') {
      throw Object.assign(new Error('Your request to join was already accepted.'), { status: 409 });
    }
    if (interest) {
      interest.status = 'pending';
      interest.role = role || 'Collaborator';
      interest.note = note;
      interest.respondedAt = null;
      await interest.save();
    } else {
      interest = await ProjectPostInterest.create({
        postId: post._id,
        projectId: post.projectId,
        authorId: post.authorId,
        developerId: userId,
        developerName: user.displayName,
        role: role || 'Collaborator',
        note
      });
    }
    await createNotification({
      recipientId: post.authorId,
      actorId: userId,
      actorName: user.displayName,
      type: 'project.requested',
      title: 'New collaboration request',
      body: `${user.displayName} wants to collaborate on ${post.achievement}.`,
      tab: 'Projects'
    });
    res.status(201).json({ interest: interestOut(interest) });
  },

  respondToInterest: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.postId) || !mongoose.isValidObjectId(req.params.interestId)) {
      throw notFound('Collaboration request not found.');
    }
    const userId = ownerId(req);
    const post = await ProjectPost.findOne({ _id: req.params.postId, authorId: userId });
    if (!post) throw notFound('Project update not found or you do not own it.');
    const status = req.body.status;
    if (!['accepted', 'declined'].includes(status)) throw invalid('Choose accept or decline.');
    const interest = await ProjectPostInterest.findOne({
      _id: req.params.interestId,
      postId: post._id,
      authorId: userId,
      status: 'pending'
    });
    if (!interest) throw notFound('This collaboration request is no longer pending.');

    if (status === 'accepted') {
      const project = await Project.findOne({ _id: post.projectId, ownerId: userId });
      if (!project) throw notFound('This project is no longer available.');
      const developer = await User.findOne({ ownerId: interest.developerId }).select('displayName');
      if (!developer) throw notFound('The developer account could not be found.');
      if (!project.members.some(member => member.ownerId === interest.developerId)) {
        project.members.push({
          ownerId: interest.developerId,
          displayName: developer.displayName,
          role: interest.role || 'Collaborator'
        });
        await project.save();
        await Activity.create({
          ownerId: userId,
          projectId: String(project._id),
          type: 'member.added',
          entityType: 'member',
          entityId: interest.developerId,
          entityName: developer.displayName,
          projectName: project.name,
          summary: `${developer.displayName} joined ${project.name}`
        });
      }
      await ensureProjectConversation(project);
    }

    interest.status = status;
    interest.respondedAt = new Date();
    await interest.save();
    await createNotification({
      recipientId: interest.developerId,
      actorId: userId,
      actorName: req.session.displayName || 'A project owner',
      type: `project.request.${status}`,
      title: status === 'accepted' ? 'Collaboration request accepted' : 'Collaboration request declined',
      body: `${req.session.displayName || 'A project owner'} ${status} your request to join ${post.achievement}.`,
      tab: 'Projects'
    });
    res.json({ interest: interestOut(interest) });
  }
};
