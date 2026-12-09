import { Activity, Project, Task } from '../models/Workspace.js';
import User from '../models/User.js';
import { ownerId } from '../middleware/workspace.js';
import { projectInput, taskInput } from '../validators/workspace.js';
import { createNotification } from '../services/notifications.js';

const access = id => ({ $or: [{ ownerId: id }, { 'members.ownerId': id }] });
const out = document => {
  const result = document.toObject();
  result.id = String(result._id);
  delete result._id;
  delete result.ownerId;
  return result;
};

function projectOut(document, userId) {
  return {
    ...out(document),
    isOwner: document.ownerId === userId,
    members: [{
      ownerId: document.ownerId,
      displayName: document.ownerName || 'Project owner',
      role: 'Owner'
    }, ...(document.members || []).map(member => ({
      ownerId: member.ownerId,
      displayName: member.displayName,
      role: member.role
    }))]
  };
}

async function accessibleProjects(userId) {
  return Project.find(access(userId)).select('_id ownerId name description skills status archived ownerName members');
}

async function resolveTaskProject(data, userId) {
  let project;
  if (data.projectId) {
    project = await Project.findOne({ _id: data.projectId, ...access(userId) });
    if (!project) throw Object.assign(new Error('Choose a project you can access.'), { status: 403 });
  } else if (data.project) {
    project = await Project.findOne({ name: data.project, ...access(userId) });
  }
  if (project) {
    data.projectId = String(project._id);
    data.project = project.name;
  }
  return data;
}

async function resolveTaskAssignee(data, userId) {
  if (!data.assigneeId) return data;
  if (!data.projectId) throw Object.assign(new Error('Choose a project before assigning this task.'), { status: 400 });
  const project = await Project.findOne({ _id: data.projectId, ...access(userId) });
  if (!project) throw Object.assign(new Error('Choose a project you can access.'), { status: 403 });
  const member = project.ownerId === data.assigneeId
    ? { ownerId: project.ownerId, displayName: project.ownerName || 'Project owner' }
    : project.members.find(item => item.ownerId === data.assigneeId);
  if (!member) throw Object.assign(new Error('Assign tasks only to members of this project.'), { status: 400 });
  data.assignee = member.displayName;
  return data;
}

async function log(userId, type, entityType, document, projectName, projectId, summary) {
  await Activity.create({
    ownerId: userId,
    projectId: projectId || '',
    type,
    entityType,
    entityId: String(document._id),
    entityName: document.name || document.title,
    projectName: projectName || '',
    summary
  });
}

export const projects = {
  list: async (req, res) => {
    const userId = ownerId(req);
    const documents = await Project.find(access(userId)).sort({ createdAt: -1 });
    res.json(documents.map(document => projectOut(document, userId)));
  },
  workspace: async (req, res) => {
    const userId = ownerId(req);
    const project = await Project.findOne({ _id: req.params.id, ...access(userId) });
    if (!project) return res.status(404).json({ error: 'Project not found or you do not have access.' });

    const [tasks, activities, owner] = await Promise.all([
      Task.find({
        $or: [
          { projectId: String(project._id) },
          { ownerId: project.ownerId, project: project.name, projectId: { $in: ['', null] } }
        ]
      }).sort({ updatedAt: -1 }),
      Activity.find({
        $or: [
          { projectId: String(project._id) },
          { ownerId: project.ownerId, projectName: project.name, projectId: { $in: ['', null] } }
        ]
      }).sort({ createdAt: -1 }).limit(50),
      project.ownerName ? null : User.findOne({ ownerId: project.ownerId }).select('displayName')
    ]);

    const members = projectOut(project, userId).members;
    if (!project.ownerName && owner?.displayName) members[0].displayName = owner.displayName;
    res.json({
      project: projectOut(project, userId),
      tasks: tasks.map(out),
      activities: activities.map(out),
      members
    });
  },
  create: async (req, res) => {
    const userId = ownerId(req);
    const document = await Project.create({
      ownerId: userId,
      ownerName: req.session.displayName || 'Project owner',
      ...projectInput(req.body)
    });
    await log(userId, 'project.created', 'project', document, document.name, String(document._id), `Created project ${document.name}`);
    res.status(201).json(projectOut(document, userId));
  },
  update: async (req, res) => {
    const userId = ownerId(req);
    const document = await Project.findOne({ _id: req.params.id, ownerId: userId });
    if (!document) return res.status(404).json({ error: 'Project not found or only its owner can edit it.' });
    const oldName = document.name;
    Object.assign(document, projectInput({ ...document.toObject(), ...req.body }));
    await document.save();
    if (oldName !== document.name) {
      await Promise.all([
        Task.updateMany(
          { projectId: String(document._id) },
          { $set: { project: document.name } }
        ),
        Task.updateMany(
          { ownerId: userId, project: oldName },
          { $set: { project: document.name } }
        )
      ]);
    }
    await log(userId, 'project.updated', 'project', document, document.name, String(document._id), `Updated project ${document.name}`);
    res.json(projectOut(document, userId));
  },
  remove: async (req, res) => {
    const userId = ownerId(req);
    const document = await Project.findOneAndDelete({ _id: req.params.id, ownerId: userId });
    if (!document) return res.status(404).json({ error: 'Project not found or only its owner can delete it.' });
    await log(userId, 'project.deleted', 'project', document, document.name, String(document._id), `Deleted project ${document.name}`);
    res.status(204).end();
  }
};

export const tasks = {
  list: async (req, res) => {
    const userId = ownerId(req);
    const projects = await accessibleProjects(userId);
    const ids = projects.map(project => String(project._id));
    const documents = await Task.find({
      $or: [{ ownerId: userId }, { projectId: { $in: ids } }]
    }).sort({ updatedAt: -1 });
    res.json(documents.map(out));
  },
  create: async (req, res) => {
    const userId = ownerId(req);
    const data = await resolveTaskAssignee(await resolveTaskProject(taskInput(req.body), userId), userId);
    const document = await Task.create({ ownerId: userId, ...data });
    await log(userId, 'task.created', 'task', document, document.project, document.projectId, `Created task ${document.title}`);
    if (document.assigneeId && document.assigneeId !== userId) {
      await createNotification({
        recipientId: document.assigneeId,
        actorId: userId,
        actorName: req.session.displayName || 'A teammate',
        type: 'task.assigned',
        title: 'You were assigned a task',
        body: `${req.session.displayName || 'A teammate'} assigned you “${document.title}” in ${document.project}.`,
        tab: 'Tasks'
      });
    }
    res.status(201).json(out(document));
  },
  update: async (req, res) => {
    const userId = ownerId(req);
    const projects = await accessibleProjects(userId);
    const ids = projects.map(project => String(project._id));
    const document = await Task.findOne({
      _id: req.params.id,
      $or: [{ ownerId: userId }, { projectId: { $in: ids } }]
    });
    if (!document) return res.status(404).json({ error: 'Task not found or you do not have access.' });
    const was = document.status;
    const previousAssigneeId = document.assigneeId || '';
    const data = await resolveTaskAssignee(await resolveTaskProject(taskInput({ ...document.toObject(), ...req.body }), userId), userId);
    Object.assign(document, data);
    await document.save();
    const type = was !== 'done' && document.status === 'done' ? 'task.completed' : 'task.updated';
    await log(userId, type, 'task', document, document.project, document.projectId, `${type === 'task.completed' ? 'Completed' : 'Updated'} task ${document.title}`);
    if (document.assigneeId && document.assigneeId !== previousAssigneeId && document.assigneeId !== userId) {
      await createNotification({
        recipientId: document.assigneeId,
        actorId: userId,
        actorName: req.session.displayName || 'A teammate',
        type: 'task.assigned',
        title: 'You were assigned a task',
        body: `${req.session.displayName || 'A teammate'} assigned you “${document.title}” in ${document.project}.`,
        tab: 'Tasks'
      });
    }
    res.json(out(document));
  },
  remove: async (req, res) => {
    const userId = ownerId(req);
    const projects = await accessibleProjects(userId);
    const ids = projects.map(project => String(project._id));
    const document = await Task.findOneAndDelete({
      _id: req.params.id,
      $or: [{ ownerId: userId }, { projectId: { $in: ids } }]
    });
    if (!document) return res.status(404).json({ error: 'Task not found or you do not have access.' });
    await log(userId, 'task.deleted', 'task', document, document.project, document.projectId, `Deleted task ${document.title}`);
    res.status(204).end();
  }
};

export const activities = {
  list: async (req, res) => {
    const userId = ownerId(req);
    const projects = await accessibleProjects(userId);
    const projectIds = projects.map(project => String(project._id));
    const query = {
      $or: [{ ownerId: userId }, { projectId: { $in: projectIds } }]
    };
    if (req.query.projectId) query.projectId = req.query.projectId;
    if (req.query.project) query.projectName = req.query.project;
    if (req.query.type) query.type = req.query.type;
    const documents = await Activity.find(query).sort({ createdAt: -1 }).limit(250);
    res.json(documents.map(out));
  },
  forProject: async (req, res) => {
    const userId = ownerId(req);
    const project = await Project.findOne({ _id: req.params.id, ...access(userId) });
    if (!project) return res.status(404).json({ error: 'Project not found or you do not have access.' });
    const documents = await Activity.find({
      $or: [
        { projectId: String(project._id) },
        { ownerId: project.ownerId, projectName: project.name, projectId: { $in: ['', null] } }
      ]
    }).sort({ createdAt: -1 }).limit(250);
    res.json(documents.map(out));
  },
  create: async (req, res) => {
    const userId = ownerId(req);
    const { projectId, member, type } = req.body;
    if (!['member.added', 'member.removed'].includes(type) || typeof member !== 'string' || !member.trim()) {
      return res.status(400).json({ error: 'Valid member and member event type required.' });
    }
    const project = await Project.findOne({ _id: projectId, ...access(userId) });
    if (!project) return res.status(404).json({ error: 'Project not found or you do not have access.' });
    const document = await Activity.create({
      ownerId: userId,
      projectId: String(project._id),
      type,
      entityType: 'member',
      entityId: member.trim(),
      entityName: member.trim(),
      projectName: project.name,
      summary: `${type === 'member.added' ? 'Added' : 'Removed'} member ${member.trim()}`
    });
    res.status(201).json(out(document));
  }
};
