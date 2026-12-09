import axios from "axios";
import FormData from "form-data";
import mongoose from 'mongoose';
import Session from '../models/Session.js';
import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js'
import { AppError } from '../utils/appError.js';
import { hashQrToken } from '../utils/qrToken.js';
import { verifyFace } from '../services/faceService.js'

const FACE_SERVICE_URL = process.env.FACE_SERVICE_URL || "http://127.0.0.1:8000";



export const scanQr = async (studentId, { sessionId, token }) => {
  if (!mongoose.isValidObjectId(sessionId)) {
    throw new AppError('Invalid session ID', 400);
  }
 
  const session = await Session.findById(sessionId).select('+qrTokenHash');

  if (!session) {
    throw new AppError('Session not found', 404);
  }

  if (session.status !== 'active') {
    throw new AppError('This attendance session is closed', 400);
  }

  // A lecturer may have created a session but not generated a QR yet.
  if (!session.qrTokenHash || !session.qrExpiresAt) {
    throw new AppError('No active QR code exists for this session', 400);
  }

  if (Date.now() >= session.qrExpiresAt.getTime()) {
    throw new AppError('QR code has expired', 400);
  }

  if (Date.now() >= session.attendanceClosesAt.getTime()) {
    throw new AppError('Attendance session has closed', 400);
  }

  const hashedToken = hashQrToken(token);

  if (hashedToken !== session.qrTokenHash) {
    throw new AppError('Invalid QR code', 400);
  }

  // Do not create another record if this student already scanned.
  const existingAttendance = await Attendance.findOne({
    sessionId,
    studentId,
  });

  if (existingAttendance) {
    throw new AppError(
      'You already have an attendance record for this session',
      409
    );
  }

  // Student gets five minutes to complete face verification.
  const faceVerificationDeadline = new Date(
    Date.now() + 1800 * 1000
  );

  const attendance = await Attendance.create({
    sessionId,
    studentId,
    faceVerificationDeadline,
  });

  return {
    message:
      'QR scanned successfully. Verify your face to complete attendance.',

    attendance: {
      id: attendance._id,
      status: attendance.status,
      faceVerificationDeadline: attendance.faceVerificationDeadline,
    },

    session: {
      courseName: session.courseName,
      courseCode: session.courseCode,
      lecturerName: session.lecturerName,
      location: session.location,
      dateTime: session.dateTime,
    },
  };
};


// attendanceId from the path parameter...studentId from the token...file from the form-data
export const completeFaceVerification = async (studentId, attendanceId, file) => {
  
  if (!mongoose.isValidObjectId(attendanceId)) {
    throw new AppError("Invalid attendance ID", 400);
  }

  const attendance = await Attendance.findOne({
    _id: attendanceId,
    studentId,
  });
  // console.log(attendance)
  if (!attendance) {
    throw new AppError("Attendance attempt not found", 404);
  }

  if (attendance.status !== "pending_face_verification") {
    throw new AppError("This attendance attempt has already been completed", 409);
  }

  if (Date.now() >= attendance.faceVerificationDeadline.getTime()) {
    throw new AppError("Face verification time has expired", 400);
  }

  const student = await Student.findById(studentId);
  // console.log(student)
  if (!student) {
    throw new AppError("Student record not found", 404);
  }

  const form = new FormData();
  form.append("matricNumber", student.matricNo)
  form.append("image", file.buffer, {
    filename: file.originalname,
    contentType: file.mimetype
  });

  const response = await axios.post(
    `${FACE_SERVICE_URL}/enrollment/verify`,
    form,
    {
      headers: form.getHeaders(),
      timeout: 15000,
    }
  );

  const verification = response.data;
  // console.log(verification)
  // console.log(typeof verification)

  if (!verification.verified) {
    console.log(verification.message)
    return {
      verified: false,
      message: verification.message,
      // similarity: verification.similarity,
    };
  }

  const updateResult = await Attendance.updateOne(
    {
      _id: attendanceId,
      studentId: student._id,
      status: "pending_face_verification",
      faceVerificationDeadline: { $gt: new Date() }
    },
    {
      "$set": {
        status: "present",
        verifiedAt: new Date(),
        verificationMethod: "qr_and_face",
      }
    }
  )

  if (updateResult.matchedCount !== 1) {
    throw new AppError(
      "Attendance could not be completed. It may have expired or already been processed.",
      409
    );
  }

  if (updateResult.modifiedCount !== 1) {
    throw new AppError("Attendance status was not updated", 409);
  }

  console.log(updateResult)

  return verification

}

//from token and from req params
export const viewAttendanceRecords = async (lecturerId, sessionId) => {
  if (!mongoose.isValidObjectId(sessionId)) {
    throw new AppError('Invalid session ID', 400);
  }

  if (!mongoose.isValidObjectId(lecturerId)) {
    throw new AppError('Invalid lecturer ID', 400);
  }

  const session = await Session.findOne({
    _id: sessionId,
    lecturerId,
  })

  if (!session) {
    throw new AppError("Session doesn't exist", 404)
  }

  console.log(typeof sessionId)
  
  const records = await Attendance.aggregate([
    {
      $match: {
        sessionId: new mongoose.Types.ObjectId(sessionId),
      }
    },
    {
      $lookup: {
        from: "users", 
        localField: "studentId",
        foreignField: "_id", 
        as: "student",
      },
    },
    {
      $unwind: "$student",
    },
    {
      $project: {
        status: 1,
        verifiedAt: 1,
        verificationMethod: 1,
        createdAt: 1,
        "student.name": 1,
        "student.matricNo": 1,
      },
    },
  ]);

  // const records = await Attendance.find({
  //   sessionId
  // })

  console.log(records)
  return records
}

// export const completeFaceVerification = async (studentId, attendanceId, file) => {
//   const attendance = await Attendance.findOne({
//     _id: attendanceId,
//     studentId,
//   });

//   if (!attendance) {
//     throw new AppError("Attendance attempt not found", 404);
//   }

//   if (attendance.status !== "pending") {
//     throw new AppError("This attendance attempt has already been completed", 409);
//   }

//   if (Date.now() >= attendance.faceVerificationDeadline.getTime()) {
//     throw new AppError("Face verification time has expired", 400);
//   }

//   const student = await Student.findById(studentId);

//   if (!student) {
//     throw new AppError("Student record not found", 404);
//   }

//   const verification = await verifyFace(student.matricNo, file);

//   if (!verification.verified) {
//     return {
//       verified: false,
//       message: verification.message,
//       similarity: verification.similarity,
//     };
//   }

//   const completedAttendance = await Attendance.findOneAndUpdate(
//   {
//     _id: attendanceId,
//     studentId,
//     status: "pending",
//     faceVerificationDeadline: { $gt: new Date() },
//   },
//   {
//     $set: {
//       status: "present",
//       verifiedAt: new Date(),
//       verificationMethod: "qr_and_face",
//     },
//   },
//   {
//     new: true,
//   }
// )};


  // const completedAttendance = await Attendance.findOneAndUpdate(
  // {
  //   _id: attendanceId,
  //   studentId,
  //   status: "pending",
  //   faceVerificationDeadline: { $gt: new Date() },
  // },
  // {
  //   $set: {
  //     status: "present",
  //     verifiedAt: new Date(),
  //     verificationMethod: "qr_and_face",
  //   },
  // },
  // {
  //   returnDocument: 'after'
  // })