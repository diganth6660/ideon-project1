import express from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const notifications = await db.getNotifications(req.user.id);
    return res.json({ notifications });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/read', requireAuth, async (req, res) => {
  try {
    const success = await db.markNotificationAsRead(req.params.id, req.user.id);
    return res.json({ success });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/mark-all-read', requireAuth, async (req, res) => {
  try {
    await db.markAllNotificationsAsRead(req.user.id);
    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
