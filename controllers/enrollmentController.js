import { enrollInACourse, fetchCourseEnrollments, fetchEnrollmentRecordsForStudent } from "../services/enrollmentService.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";


export const enroll4Course = asyncHandler(async (req, res) => {
    // courseId: req.body, studentId: req.user.id

    const enrollment = await enrollInACourse(req.user.id, req.body)

    res.status(201).json({
        enrollment
    })
})

export const getEnrollments4Course = asyncHandler(async (req, res) => {
    const {courseId} = req.params

    const [courseEnrollmentRecords, totalEnrollments] = fetchCourseEnrollments(courseId)

    res.status(200).json({
        courseEnrollmentRecords,
        total: totalEnrollments
    })
})


export const getStudentEnrollments = asyncHandler(async (req, res) => {
    const [enrolledCourses, total] = await fetchEnrollmentRecordsForStudent(req.user.id)

    res.status(200).json({
        enrolledCourses,
        total: total
    })
})