import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { enroll4Course, getEnrollments4Course, getStudentEnrollments } from "../controllers/enrollmentController.js";
import { enrollCourseSchema } from "../schemas/enrollmentSchema.js";



const router = Router();


router.post('/course/enroll', protect, authorize('student'), validate(enrollCourseSchema), enroll4Course);


router.get('/course/:courseId', protect, authorize('admin', 'lecturer'), getEnrollments4Course);


router.get('/student/course', protect, authorize('student', 'admin'), getStudentEnrollments)

export default router