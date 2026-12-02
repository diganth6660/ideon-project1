import express from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/conversations', requireAuth, async (req, res) => {
  try {
    const conversations = await db.getConversations(req.user.id);
    return res.json({ conversations });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/conversations/:id/read', requireAuth, async (req, res) => {
  try {
    await db.markMessagesAsRead(req.params.id, req.user.id);
    return res.json({ success: true });
  } catch (err) {
    return res.status(403).json({ error: err.message });
  }
});

router.post('/send', requireAuth, async (req, res) => {
  try {
    const { receiverId, text } = req.body;
    if (!receiverId || !text || !text.trim()) {
      return res.status(400).json({ error: 'Receiver ID and message text are required.' });
    }

    const newMsg = await db.sendMessage(req.user.id, receiverId, text);

    await db.createNotification({
      userId: receiverId,
      senderId: req.user.id,
      type: 'new_message',
      title: 'New Message',
      message: `${req.user.name}: "${text.trim().substring(0, 50)}"`,
      linkTab: 'messages',
      linkId: newMsg.conversationId
    });

    return res.status(201).json({ message: 'Message delivered', data: newMsg });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

export default router;
