import express from 'express';
import db from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAdmin);

router.get('/metrics', async (req, res) => {
  try {
    const metrics = await db.getAdminMetrics();
    return res.json({ metrics });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/reports', async (req, res) => {
  try {
    const status = req.query.status || 'all';
    const reports = await db.getReports(status);
    return res.json({ reports });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/reports/:id/resolve', async (req, res) => {
  try {
    const { action } = req.body;
    if (!action) return res.status(400).json({ error: 'Action is required' });

    const resolved = await db.resolveReport(req.params.id, action, req.user.id);
    if (!resolved) return res.status(404).json({ error: 'Report not found' });

    if (action === 'user_suspended' && resolved.targetType === 'user') {
      await db.updateUser(resolved.targetId, { isSuspended: true });
    }

    if (action === 'content_removed' && resolved.targetType === 'idea') {
      await db.deleteIdea(resolved.targetId, req.user.id, true);
    }

    return res.json({ message: 'Report resolved and moderation action logged.', report: resolved });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/users/:id/suspend', async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await db.updateUser(req.params.id, { isSuspended: true });
    if (!user) return res.status(404).json({ error: 'User not found' });

    await db.logModerationAction({
      adminId: req.user.id,
      actionType: 'account_suspended',
      targetType: 'user',
      targetId: req.params.id,
      reason: reason || 'Violation of AIET code of conduct'
    });

    return res.json({ message: `Account ${user.name} (@${user.username}) suspended.`, user: db.getSafeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/users/:id/restore', async (req, res) => {
  try {
    const user = await db.updateUser(req.params.id, { isSuspended: false });
    if (!user) return res.status(404).json({ error: 'User not found' });

    await db.logModerationAction({
      adminId: req.user.id,
      actionType: 'account_restored',
      targetType: 'user',
      targetId: req.params.id,
      reason: 'Account reinstated following review'
    });

    return res.json({ message: `Account ${user.name} restored.`, user: db.getSafeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/moderation-actions', async (req, res) => {
  try {
    const actions = await db.getModerationActions();
    return res.json({ actions });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
