import mongoose from "mongoose";
import Course from "../models/Course.js";
import { enrollInACourse, fetchCourseEnrollments, fetchEnrollmentRecordsForStudent } from "../services/enrollmentService.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";


export const enroll4Course = asyncHandler(async (req, res) => {
    // , studentId: req.user.id

    const {courseId} = req.body
    console.log(typeof courseId)

    const enrollment = await enrollInACourse(req.user.id, courseId)

    res.status(201).json({
        enrollment
    })
})


export const getEnrollments4Course = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const lecturerId = req.user.id;

  if (!mongoose.isValidObjectId(courseId)) {
    throw new AppError("Invalid course ID", 400);
  }

  const course = await Course.findById(courseId).select("lecturers");

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  const isAssignedToCourse = course.lecturers.some((assignedLecturerId) =>
    assignedLecturerId.equals(lecturerId)
  );

  if (!isAssignedToCourse) {
    throw new AppError("You were not assigned to this course", 403);
  }

  const { total, records } = await fetchCourseEnrollments(courseId);

  return res.status(200).json({
    message: "Course enrollments retrieved successfully",
    total,
    records,
  });
});


export const getStudentEnrollments = asyncHandler(async (req, res) => {
    const [enrolledCourses, total] = await fetchEnrollmentRecordsForStudent(req.user.id)

    res.status(200).json({
        enrolledCourses,
        total: total
    })
})