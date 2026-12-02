import express from 'express';
import db from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [courses, ideas, users] = await Promise.all([
      db.getCourses(),
      db.getIdeas(),
      db.getUsers()
    ]);

    const enrichedCourses = courses.map(course => {
      const ideasInCourse = ideas.filter(i => i.course === course.name);
      const studentsInCourse = users.filter(u => u.course === course.name);
      return {
        ...course,
        ideasCount: ideasInCourse.length,
        studentsCount: studentsInCourse.length
      };
    });

    return res.json({ courses: enrichedCourses });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
