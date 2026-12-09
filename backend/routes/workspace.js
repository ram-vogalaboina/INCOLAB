import { Router } from 'express';
import { activities, projects, tasks } from '../controllers/workspace.js';
import { developers, invitations, messages } from '../controllers/collaboration.js';
import { projectPosts } from '../controllers/project-posts.js';
import { notifications } from '../controllers/notifications.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, requireCsrf } from '../middleware/workspace.js';

const router = Router();
router.use(requireAuth);

router.get('/projects', asyncHandler(projects.list));
router.get('/projects/:id/workspace', asyncHandler(projects.workspace));
router.post('/projects', requireCsrf, asyncHandler(projects.create));
router.patch('/projects/:id', requireCsrf, asyncHandler(projects.update));
router.put('/projects/:id', requireCsrf, asyncHandler(projects.update));
router.delete('/projects/:id', requireCsrf, asyncHandler(projects.remove));

router.get('/tasks', asyncHandler(tasks.list));
router.post('/tasks', requireCsrf, asyncHandler(tasks.create));
router.patch('/tasks/:id', requireCsrf, asyncHandler(tasks.update));
router.put('/tasks/:id', requireCsrf, asyncHandler(tasks.update));
router.delete('/tasks/:id', requireCsrf, asyncHandler(tasks.remove));

router.get('/activities', asyncHandler(activities.list));
router.get('/activities/project/:id', asyncHandler(activities.forProject));
router.post('/activities', requireCsrf, asyncHandler(activities.create));

router.get('/developers', asyncHandler(developers.list));
router.get('/notifications', asyncHandler(notifications.list));
router.patch('/notifications/:id', requireCsrf, asyncHandler(notifications.markRead));
router.get('/invitations', asyncHandler(invitations.list));
router.post('/invitations', requireCsrf, asyncHandler(invitations.create));
router.patch('/invitations/:id', requireCsrf, asyncHandler(invitations.respond));

router.get('/project-posts', asyncHandler(projectPosts.list));
router.post('/project-posts', requireCsrf, asyncHandler(projectPosts.create));
router.delete('/project-posts/:id', requireCsrf, asyncHandler(projectPosts.remove));
router.post('/project-posts/:id/interests', requireCsrf, asyncHandler(projectPosts.expressInterest));
router.patch('/project-posts/:postId/interests/:interestId', requireCsrf, asyncHandler(projectPosts.respondToInterest));

router.get('/messages', asyncHandler(messages.list));
router.post('/messages/conversations', requireCsrf, asyncHandler(messages.create));
router.get('/messages/conversations/:id', asyncHandler(messages.read));
router.post('/messages/conversations/:id', requireCsrf, asyncHandler(messages.send));

export default router;
