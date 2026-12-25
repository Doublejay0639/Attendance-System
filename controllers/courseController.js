import { addCourse, updateCourse, fetchAllCourses, fetchCoursesPerLevel, fetchLecturerCourses, removeCourse } from "../services/courseService.js";
import { asyncHandler } from "../utils/asyncHandler.js";



export const createCourse = asyncHandler(async (req, res) => {
    const course = await addCourse(req.body)

    res.status(201).json({
        course
    });
});


export const update_course = asyncHandler(async (req, res) => {
    const {courseId} = req.params
    const updatedCourse = await updateCourse(courseId, req.body)

    res.status(200).json({
        updatedCourse
    })
})


export const getLevelCourses = asyncHandler(async (req, res) => {
    const {level} = req.params
    
    const { page, limit} = req.query

    const [allCourses, total] = await fetchCoursesPerLevel(level, {page, limit})

    const totalPages = Math.ceil(total / (parseInt(limit) || 10))

    res.status(200).json({
        message: `${level} level courses: `,
        data: allCourses,
        pagination: {page, limit, totalPages, total}
    })
})


export const getAllCourses = asyncHandler(async (req, res) => {
    const { page, limit} = req.query
    
    const [allCourses, total] = await fetchAllCourses({page, limit})

    const totalPages = Math.ceil(total / (parseInt(limit) || 10))

    res.status(200).json({
        message: `All courses: `,
        data: allCourses,
        pagination: {page, limit, totalPages, total}
    })
})


export const getLecturerCourses = asyncHandler(async (req, res) => {
    const {lecturerId} = req.params
    
    
    const { page, limit} = req.query

    const [allCourses, total] = await fetchLecturerCourses(lecturerId, {page, limit})

    const totalPages = Math.ceil(total / (parseInt(limit) || 10))

    res.status(200).json({
        message: `here are the courses: `,
        data: allCourses,
        pagination: {page, limit, totalPages, total}
    })
})


export const deleteCourse = asyncHandler(async (req, res) => {
    const {courseId} = req.params
    
    const response = await removeCourse(courseId)

    res.status(204).json({
        response
    })
})

