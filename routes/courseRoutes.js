import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createCourse, getLevelCourses, getAllCourses, getLecturerCourses, deleteCourse } from '../controllers/courseController.js'
import { createCourseSchema } from '../schemas/courseSchema.js'



const router = Router();


router.post('/add', protect, authorize('admin'), validate(createCourseSchema), createCourse);

router.get('/level/:level', protect, getLevelCourses)

//all, lecturer, remove

router.get('/lecturer/:lecturerId/', protect, authorize('admin', 'lecturer'), getLecturerCourses)

router.delete('/:courseId/remove', protect, authorize('admin'),deleteCourse)

router.get('/fetch', protect, authorize('admin', 'lecturer'),getAllCourses)



export default router