import mongoose from 'mongoose';
import { AppError } from '../utils/appError.js';
import Course from '../models/Course.js';
import Student from '../models/Student.js';
import Enrollment from '../models/Enrollment.js';


export const enrollInACourse = async (studentId, courseId) => {
    if (!mongoose.isValidObjectId(courseId)) {
        throw new AppError('Invalid Course ID', 400)
    }

    const student = await Student.findById(studentId).select(level)

    const courseExists = await Course.findById(courseId).select(level)

    if (!courseExists) {
        throw new AppError('Course not found', 404)
    }

    if (student.level !== courseExists.level) {
        throw new AppError("Course isn't available for your level!", 403)
    }

    const enrolled = await Enrollment.find({
        studentId: studentId,
        courseId: courseId,
    })

    if (enrolled) {
        throw new AppError('Already enrolled for this course!', 409)
    }

    const enrollment = await Enrollment.create({
        courseId,
        studentId
    })

    return enrollment
}


//get all the students enrolled in a COURSE as well as how many they are
export const fetchCourseEnrollments = async (courseId) => {
    if (!mongoose.isValidObjectId(courseId)) {
        throw new AppError('Invalid Course ID', 400)
    }

    const courseExists= await Course.findById(courseId)

    if (!courseExists) {
        throw new AppError('Course not found', 404)
    }

    const filter = {
        courseId: courseId
    }

    const studentsRecords = await Enrollment.find(filter)

    const totalCourseEnrollments = await Course.countDocuments(filter);

    const courseEnrollmentRecords = await Enrollment.aggregate([
        {
            $match: {
                courseId: new mongoose.Types.ObjectId(courseId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "studentId",
                foreignField: "studentId",
                as: "student",
            }
        },
        {
            $unwind: "$student",
        },
        {
            $project: {
                "student.matricNo": 1,
                "student.name": 1,
            },
        },
    ]);
    return [studentsRecords, totalCourseEnrollments]
}


//get all the COURSES a STUDENT has enrolled in/for
export const fetchEnrollmentRecordsForStudent = async (studentId) => {

    if (!mongoose.isValidObjectId(courseId)) {
        throw new AppError('Invalid Course ID', 400)
    }

    const filter = {
        studentId: studentId,
    }

    // const enrolledCourses = await Enrollment.find(filter)

    const totalEnrolledCourses = await Course.countDocuments(filter);

    const enrolledCourses = await Enrollment.aggregate([
        {
            $match: {
                studentId: new mongoose.Types.ObjectId(studentId)
            }
        },
        {
            $lookup: {
                from: "courses",
                localField: "_id",
                foreignField: "courseId",
                as: "course",
            }
        },
        {
            $unwind: "$course",
        },
        {
            $project: {
                "course.courseCode": 1,
                "course.courseTitle": 1,
                "course.units": 1,
            },
        }
    ])


    return [ enrolledCourses, totalEnrolledCourses]
}