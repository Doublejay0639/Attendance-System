import mongoose from 'mongoose';
import Course from "../models/Course.js";
import Lecturer from "../models/Lecturer.js";
import { AppError } from "../utils/appError.js";



export const addCourse = async ({level, lecturers, courseTitle, courseCode, semester, units}) => {

    const courseExists = await Course.findOne({
        courseCode: courseCode
    })

    if (courseExists) {
        throw new AppError('Course already created', 409)
    }

    if (!Array.isArray(lecturers) || lecturers.length === 0) {
        throw new AppError("At least one lecturer is required", 400);
    }

    if (!lecturers.every(mongoose.isValidObjectId)) {
        throw new AppError("Invalid lecturer ID", 400);
    }
    
    const lecturerDocuments = await Lecturer.find({
        _id: { $in: lecturers },
    }).select("name").lean();

    if (lecturerDocuments.length !== lecturers.length) {
        throw new AppError("One or more lecturers do not exist", 404);
    }

    const course = await Course.create({
        level,
        lecturers, //yes their names 3
        courseTitle, //yh 2
        courseCode,//yh 1
        semester,
        units//yh 4
    });

    return {
        id: course._id,
        course_code: course.courseCode, 
        course_title: course.courseTitle, 
        Lecturers: lecturerDocuments,
        course_units: course.units
    }
}

export const updateCourse = async (courseId, {level, lecturers, courseTitle, courseCode, semester, units}) => {

    if (!mongoose.isValidObjectId(courseId)) {
        throw new AppError("Invalid course ID", 400);
    }
    
    // const courseExists = await Course.findById(courseId)

    // if (!courseExists) {
    //     throw new AppError('Course not found', 404)
    // }

    const lecturerDocuments = await Lecturer.find({
        _id: { $in: lecturers },
    }).select("name");

   if (lecturerDocuments.length !== lecturers.length) {
        throw new AppError('Lecturers not found', 404)
   }

    const duplicateCourse = await Course.findOne({  
        courseCode,
        _id: { $ne: courseId },
    });

    if (duplicateCourse) {
        throw new AppError("Course code already exists", 409);
    }

    const updatedCourse = await Course.findByIdAndUpdate(courseId,
        {
            level,
            lecturers,
            courseTitle,
            courseCode,
            semester,
            units,
        },
        { 
            new: true,
            returnDocument: 'after' 
        }
    )
    

    return {
        updatedCourse, 
        lecturerDocuments
    }
}

export const fetchCoursesPerLevel = async (level, {page, limit}) => {
    const pageNum = parseInt(page) || 1
    const limitNum = parseInt(limit) || 10

    const filter = { level: level };

    const courses = await Course.find(filter).skip((pageNum - 1) * limitNum)
    .limit(limitNum).lean();

    const totalCourses = await Course.countDocuments(filter);

    return [courses, totalCourses]
}

export const fetchAllCourses = async ({page, limit}) => {
    const pageNum = parseInt(page) || 1
    const limitNum = parseInt(limit) || 10
    const allCourses = await Course.find().skip((pageNum - 1) * limitNum)
    .limit(limitNum)
    .lean();


    const total = await Course.countDocuments();

    return [allCourses, total]
}

export const fetchLecturerCourses = async (lecturerId, { page, limit }) => {
    if (!mongoose.isValidObjectId(lecturerId)) {
        throw new AppError('Invalid lecturer', 400)
    }

    const pageNum = parseInt(page) || 1
    const limitNum = parseInt(limit) || 10

    const lecturerCourses = await Course.find({
        lecturers: lecturerId
    }).skip((pageNum - 1) * limitNum)
    .limit(limitNum)
    .lean();

    const courseCount = await Course.countDocuments({
        lecturers: lecturerId
    });

    return [lecturerCourses, courseCount]

}

export const removeCourse = async (courseId) => {

    if (!mongoose.isValidObjectId(courseId)) {
        throw new AppError("Invalid course ID", 400);
    }

    const deletedCourse = await Course.deleteOne({ _id: courseId })

    if (deletedCourse.deletedCount !== 1) {
        throw new AppError('Course not found', 404)
    }

    return { "message": "Successfully removed course" }
}