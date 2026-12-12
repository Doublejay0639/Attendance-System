import Course from "../models/Course.js";
import { AppError } from "../utils/appError.js";



export const addCourse = async ({level, lecturers, courseTitle, courseCode, session, semester, units}) => {
    //checking they are valid objectIds and that the objectId actually refer to lecturers in the database
    for (const lecturer of lecturers) {
       if (!mongoose.isValidObjectId(lecturer)) {
            throw new AppError('')
       }
    }
}