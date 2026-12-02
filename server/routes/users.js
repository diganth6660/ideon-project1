import express from 'express';
import multer from 'multer';
import path from 'path';
import db from '../db.js';
import adminClient from '../insforgeClient.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    const mime = file.mimetype;
    if (allowed.test(ext) && allowed.test(mime)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WEBP, and GIF images are allowed.'));
    }
  }
});

router.get('/', async (req, res) => {
  try {
    const users = (await db.getUsers()).filter(u => !u.isSuspended);
    return res.json({ users: users.map(u => db.getSafeUser(u, false)) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/profile/:username', async (req, res) => {
  try {
    const user = await db.getUserByUsername(req.params.username);
    if (!user || user.isSuspended) {
      return res.status(404).json({ error: 'Student profile not found.' });
    }
    return res.json({ profile: db.getSafeUser(user, false) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name, bio, course, year, skills, interests } = req.body;
    const updates = {};

    if (name && name.trim()) updates.name = name.trim();
    if (bio !== undefined) updates.bio = bio.trim();
    if (course) updates.course = course;
    if (year) updates.year = year;
    if (Array.isArray(skills)) updates.skills = skills;
    if (Array.isArray(interests)) updates.interests = interests;

    const updated = await db.updateUser(req.user.id, updates);
    return res.json({
      message: 'Profile updated successfully!',
      user: db.getSafeUser(updated, true)
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/avatar', requireAuth, (req, res) => {
  upload.single('avatar')(req, res, async (err) => {
    try {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: 'Image size exceeds the 3MB limit.' });
        }
        return res.status(400).json({ error: err.message });
      } else if (err) {
        return res.status(400).json({ error: err.message });
      }

      let buffer = req.file?.buffer;
      let ext = req.file ? path.extname(req.file.originalname).toLowerCase().replace('.', '') || 'png' : 'png';
      let contentType = req.file?.mimetype || 'image/png';

      if (!buffer && req.body?.photoDataUrl) {
        const match = req.body.photoDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
        if (!match) {
          return res.status(400).json({ error: 'Invalid image format.' });
        }
        contentType = match[1];
        ext = contentType.split('/')[1].replace('jpeg', 'jpg');
        buffer = Buffer.from(match[2], 'base64');
        if (buffer.length > 3 * 1024 * 1024) {
          return res.status(400).json({ error: 'Image size exceeds the 3MB limit.' });
        }
      }

      if (!buffer) {
        return res.status(400).json({ error: 'No image file or data provided.' });
      }

      // Remove old avatar from InsForge Storage if present
      if (req.user.avatarKey) {
        await adminClient.storage.from('avatars').remove(req.user.avatarKey).catch(() => {});
      }

      const fileKey = `profiles/${req.user.id}/avatar-${Date.now()}.${ext}`;
      const blob = new Blob([buffer], { type: contentType });
      const { data, error } = await adminClient.storage.from('avatars').upload(fileKey, blob);

      if (error || !data) {
        return res.status(500).json({ error: error?.message || 'Failed to upload avatar to InsForge storage.' });
      }

      const updated = await db.updateUser(req.user.id, {
        avatarUrl: data.url,
        avatarKey: data.key
      });

      return res.json({
        message: 'Profile photo uploaded to InsForge storage!',
        avatarUrl: data.url,
        user: db.getSafeUser(updated, true)
      });
    } catch (uploadErr) {
      return res.status(500).json({ error: uploadErr.message || 'Avatar upload failed.' });
    }
  });
});

router.delete('/avatar', requireAuth, async (req, res) => {
  try {
    if (req.user.avatarKey) {
      await adminClient.storage.from('avatars').remove(req.user.avatarKey).catch(() => {});
    }
    const updated = await db.updateUser(req.user.id, { avatarUrl: null, avatarKey: null });
    return res.json({
      message: 'Profile photo removed.',
      user: db.getSafeUser(updated, true)
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
