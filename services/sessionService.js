import mongoose from 'mongoose';
import User from '../models/User.js';
import Session from '../models/Session.js';
import Course from '../models/Course.js';
import { AppError } from '../utils/appError.js';
import Lecturer from '../models/Lecturer.js';

// Creates a new session.
//ensure he's assigned to take the course. send courseId instead
export const createSession = async (
  lecturerId,
  { courseId, location, duration, attendanceWindowMinutes }
) => {

  if (!mongoose.isValidObjectId(courseId)) {
    throw new AppError("Invalid course ID", 400);
  }

  const lecturer = await User.findById(lecturerId).select('name');
  if (!lecturer) {
    //token was valid, but the account no longer exists
    throw new AppError('Lecturer account not found', 404);
  }

  const course = await Course.findOne({
    _id: courseId,
    lecturers: lecturerId,
  }).select('courseTitle');

  if (!course) {
    throw new AppError('Course not assigned to this lecturer', 404)
  }

  const dateTime = new Date();

  const attendanceClosesAt = new Date(
    dateTime.getTime() + attendanceWindowMinutes * 60 * 1000
  );

  const session = await Session.create({
    lecturerId,
    courseId,
    lecturerName: lecturer.name,
    location,
    dateTime,
    duration,
    attendanceWindowMinutes,
    attendanceClosesAt,
    status: 'active',
    requireFaceVerification: true,
  });

  return [session, course.courseTitle];
};


export const getMySessions = async (lecturerId) => {
  if (!mongoose.isValidObjectId(lecturerId)) {
    throw new AppError("Invalid Lecturer ID", 400);
  }

  const lecturer = await Lecturer.findById(lecturerId).select('-passwordHash')

  if (!lecturer) {
    throw new AppError("Lecturer not found", 404);
  }

  
}