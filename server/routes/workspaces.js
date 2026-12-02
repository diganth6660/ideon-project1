import express from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const workspaces = await db.getWorkspacesForUser(req.user.id);
    return res.json({ workspaces });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const isMember = await db.isProjectMember(req.params.id, req.user.id);
    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only authorized project members can access this workspace.' });
    }
    const ws = await db.getWorkspaceById(req.params.id);
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });
    return res.json({ workspace: ws });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/:id/tasks', requireAuth, async (req, res) => {
  try {
    const { title, priority, assigneeId } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ error: 'Task title is required' });

    const task = await db.addWorkspaceTask(req.params.id, { title, priority, assigneeId }, req.user.id);
    return res.status(201).json({ message: 'Task added to board', task });
  } catch (err) {
    return res.status(403).json({ error: err.message });
  }
});

router.patch('/:id/tasks/:taskId', requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['todo', 'in-progress', 'done'].includes(status)) {
      return res.status(400).json({ error: 'Status must be todo, in-progress, or done' });
    }
    const task = await db.updateWorkspaceTask(req.params.id, req.params.taskId, status, req.user.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    return res.json({ message: 'Task updated', task });
  } catch (err) {
    return res.status(403).json({ error: err.message });
  }
});

router.post('/:id/updates', requireAuth, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'Title and content are required' });

    const update = await db.addWorkspaceUpdate(req.params.id, { title, content }, req.user.id);
    if (!update) return res.status(404).json({ error: 'Workspace not found' });

    const ws = await db.getWorkspaceById(req.params.id);
    if (ws) {
      await Promise.all(
        ws.members
          .filter(m => m.studentId !== req.user.id)
          .map(m => db.createNotification({
            userId: m.studentId,
            senderId: req.user.id,
            type: 'project_update',
            title: `Project Update: ${ws.title.substring(0, 32)}`,
            message: `${req.user.name} posted "${title}"`,
            linkTab: 'projects',
            linkId: ws.id
          }))
      );
    }

    return res.status(201).json({ message: 'Progress update logged!', update });
  } catch (err) {
    return res.status(403).json({ error: err.message });
  }
});

router.post('/:id/discussions', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Discussion text is required' });

    const msg = await db.addWorkspaceDiscussion(req.params.id, text, req.user.id);
    if (!msg) return res.status(404).json({ error: 'Workspace not found' });
    return res.status(201).json({ message: 'Message sent', discussion: msg });
  } catch (err) {
    return res.status(403).json({ error: err.message });
  }
});

export default router;
