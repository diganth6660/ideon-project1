import express from 'express';
import db from '../db.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const currentUserId = req.user ? req.user.id : null;
    const blockedIds = currentUserId ? await db.getBlockedUserIds(currentUserId) : [];

    let ideas = (await db.getIdeas()).filter(idea => !blockedIds.includes(idea.authorId));

    const { course, tag, stage, category, lookingForCollaborators, q } = req.query;

    if (course) {
      ideas = ideas.filter(i => i.course.toLowerCase() === course.toLowerCase());
    }
    if (stage && stage !== 'all') {
      ideas = ideas.filter(i => i.stage.toLowerCase() === stage.toLowerCase());
    }
    if (category && category !== 'all') {
      ideas = ideas.filter(i => (i.category || 'Technology').toLowerCase() === category.toLowerCase());
    }
    if (lookingForCollaborators === 'true') {
      ideas = ideas.filter(i => i.lookingForCollaborators);
    }
    if (tag) {
      const cleanTag = tag.replace('#', '').toLowerCase();
      ideas = ideas.filter(i => (i.tags || []).some(t => t.toLowerCase().includes(cleanTag)));
    }
    if (q && q.trim()) {
      const query = q.toLowerCase().trim();
      ideas = ideas.filter(i => {
        const matchTitle = (i.title || '').toLowerCase().includes(query);
        const matchProb = (i.problem || '').toLowerCase().includes(query);
        const matchSol = (i.solution || '').toLowerCase().includes(query);
        const matchCourse = (i.course || '').toLowerCase().includes(query);
        const matchTags = (i.tags || []).some(t => t.toLowerCase().includes(query));
        const matchSkills = (i.skillsNeeded || []).some(s => s.toLowerCase().includes(query));
        return matchTitle || matchProb || matchSol || matchCourse || matchTags || matchSkills;
      });
    }

    const enriched = ideas.map(idea => ({
      ...idea,
      likedByMe: currentUserId ? (idea.likedBy || []).includes(currentUserId) : false,
      bookmarkedByMe: currentUserId ? (idea.bookmarkedBy || []).includes(currentUserId) : false
    }));

    return res.json({ ideas: enriched });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const idea = await db.getIdeaById(req.params.id);
    if (!idea) return res.status(404).json({ error: 'Idea not found.' });

    const currentUserId = req.user ? req.user.id : null;
    const enriched = {
      ...idea,
      likedByMe: currentUserId ? (idea.likedBy || []).includes(currentUserId) : false,
      bookmarkedByMe: currentUserId ? (idea.bookmarkedBy || []).includes(currentUserId) : false
    };

    return res.json({ idea: enriched });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      title,
      problem,
      solution,
      description,
      course,
      category,
      tags,
      skillsNeeded,
      stage,
      lookingForCollaborators,
      collaboratorsNeededDesc
    } = req.body;

    if (!title || !title.trim()) return res.status(400).json({ error: 'Idea title is required.' });
    if (!problem || !problem.trim()) return res.status(400).json({ error: 'Problem statement is required.' });
    if (!solution || !solution.trim()) return res.status(400).json({ error: 'Proposed solution is required.' });
    if (!course) return res.status(400).json({ error: 'AIET academic course is required.' });

    const result = await db.createIdea({
      authorId: req.user.id,
      title: title.trim(),
      problem: problem.trim(),
      solution: solution.trim(),
      description: description ? description.trim() : '',
      course,
      category: category || 'Technology',
      tags: Array.isArray(tags) ? tags : ['AIET', 'Innovation'],
      skillsNeeded: Array.isArray(skillsNeeded) ? skillsNeeded : [],
      stage: stage || 'Initial idea',
      lookingForCollaborators: lookingForCollaborators !== false,
      collaboratorsNeededDesc: collaboratorsNeededDesc ? collaboratorsNeededDesc.trim() : ''
    });

    return res.status(201).json({
      message: 'Idea published to the AIET campus feed!',
      idea: { ...result.idea, likedByMe: false, bookmarkedByMe: false },
      workspace: result.workspace
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const updated = await db.updateIdea(req.params.id, req.user.id, req.body, isAdmin);
    if (!updated) return res.status(404).json({ error: 'Idea not found' });
    return res.json({
      message: 'Idea updated successfully',
      idea: {
        ...updated,
        likedByMe: (updated.likedBy || []).includes(req.user.id),
        bookmarkedByMe: (updated.bookmarkedBy || []).includes(req.user.id)
      }
    });
  } catch (err) {
    return res.status(403).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const deleted = await db.deleteIdea(req.params.id, req.user.id, isAdmin);
    if (!deleted) return res.status(404).json({ error: 'Idea not found' });
    return res.json({ message: 'Idea deleted successfully' });
  } catch (err) {
    return res.status(403).json({ error: err.message });
  }
});

router.post('/:id/like', requireAuth, async (req, res) => {
  try {
    const result = await db.toggleLike(req.params.id, req.user.id);
    if (!result) return res.status(404).json({ error: 'Idea not found' });

    if (result.liked) {
      const idea = await db.getIdeaById(req.params.id);
      if (idea && idea.authorId !== req.user.id) {
        await db.createNotification({
          userId: idea.authorId,
          senderId: req.user.id,
          type: 'like',
          title: 'New Like on your Idea',
          message: `${req.user.name} liked your idea "${idea.title.substring(0, 40)}..."`,
          linkTab: 'ideas',
          linkId: idea.id
        });
      }
    }

    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/:id/bookmark', requireAuth, async (req, res) => {
  try {
    const result = await db.toggleBookmark(req.params.id, req.user.id);
    if (!result) return res.status(404).json({ error: 'Idea not found' });
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/:id/comments', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Comment text cannot be empty' });

    const comment = await db.addComment(req.params.id, req.user.id, text);
    if (!comment) return res.status(404).json({ error: 'Idea not found' });

    const idea = await db.getIdeaById(req.params.id);
    if (idea && idea.authorId !== req.user.id) {
      await db.createNotification({
        userId: idea.authorId,
        senderId: req.user.id,
        type: 'comment',
        title: 'New Comment on your Idea',
        message: `${req.user.name} commented: "${text.substring(0, 60)}..."`,
        linkTab: 'ideas',
        linkId: idea.id
      });
    }

    return res.status(201).json({ message: 'Comment published!', comment });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
