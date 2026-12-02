import express from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/:ideaId/join-request', requireAuth, async (req, res) => {
  try {
    const { ideaId } = req.params;
    const { role, message } = req.body;

    const idea = await db.getIdeaById(ideaId);
    if (!idea) return res.status(404).json({ error: 'Idea not found' });

    if (idea.authorId === req.user.id) {
      return res.status(400).json({ error: 'You are the author of this project.' });
    }

    const request = await db.createCollaborationRequest(ideaId, req.user.id, { role, message });

    await db.createNotification({
      userId: idea.authorId,
      senderId: req.user.id,
      type: 'collaboration_request',
      title: 'New Collaboration Request',
      message: `${req.user.name} (${req.user.course}) wants to join "${idea.title.substring(0, 36)}..." as ${role || 'Collaborator'}.`,
      linkTab: 'collaboration',
      linkId: idea.workspaceId
    });

    return res.status(201).json({
      message: 'Collaboration request sent to project author!',
      request
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

router.post('/:ideaId/join-requests/:requestId/decision', requireAuth, async (req, res) => {
  try {
    const { ideaId, requestId } = req.params;
    const { decision } = req.body;

    if (!['accepted', 'declined'].includes(decision)) {
      return res.status(400).json({ error: 'Decision must be "accepted" or "declined"' });
    }

    const updatedReq = await db.updateCollaborationRequest(ideaId, requestId, req.user.id, decision);
    if (!updatedReq) return res.status(404).json({ error: 'Request not found' });

    const idea = await db.getIdeaById(ideaId);

    await db.createNotification({
      userId: updatedReq.applicantId,
      senderId: req.user.id,
      type: decision === 'accepted' ? 'collaboration_accepted' : 'collaboration_declined',
      title: decision === 'accepted' ? 'Collaboration Accepted!' : 'Collaboration Update',
      message: decision === 'accepted'
        ? `You were welcomed into the "${idea?.title}" project workspace!`
        : `Your collaboration request for "${idea?.title}" was declined.`,
      linkTab: decision === 'accepted' ? 'collaboration' : 'home',
      linkId: idea?.workspaceId
    });

    return res.json({
      message: decision === 'accepted' ? 'Collaborator accepted into workspace!' : 'Request declined.',
      request: updatedReq
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

export default router;
