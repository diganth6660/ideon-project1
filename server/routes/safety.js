import express from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/report', requireAuth, async (req, res) => {
  try {
    const { targetType, targetId, category, description } = req.body;
    if (!targetType || !targetId || !category || !description) {
      return res.status(400).json({ error: 'All report fields are required.' });
    }

    const report = await db.createReport({
      reporterId: req.user.id,
      targetType,
      targetId,
      category,
      description: description.trim()
    });

    return res.status(201).json({
      message: 'Report submitted. Our AIET campus moderation team will review this.',
      report
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/block', requireAuth, async (req, res) => {
  try {
    const { userIdToBlock } = req.body;
    if (!userIdToBlock) return res.status(400).json({ error: 'User ID to block is required.' });

    await db.blockUser(req.user.id, userIdToBlock);
    return res.json({ message: 'User blocked. You will no longer see content or receive messages from this user.' });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

router.post('/unblock', requireAuth, async (req, res) => {
  try {
    const { userIdToUnblock } = req.body;
    if (!userIdToUnblock) return res.status(400).json({ error: 'User ID to unblock is required.' });

    await db.unblockUser(req.user.id, userIdToUnblock);
    return res.json({ message: 'User unblocked.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/blocked', requireAuth, async (req, res) => {
  try {
    const blockedIds = await db.getBlockedUserIds(req.user.id);
    return res.json({ blockedIds });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
