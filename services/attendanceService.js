import axios from "axios";
import FormData from "form-data";
import mongoose from 'mongoose';
import Session from '../models/Session.js';
import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js'
import Enrollment from "../models/Enrollment.js";
import { AppError } from '../utils/appError.js';
import { hashQrToken } from '../utils/qrToken.js';

const FACE_SERVICE_URL = process.env.FACE_SERVICE_URL || "http://127.0.0.1:8000";


//ensure he's enrolled for the course
export const scanQr = async (studentId, { sessionId, token }) => {
  if (!mongoose.isValidObjectId(sessionId)) {
    throw new AppError('Invalid session ID', 400);
  }
 
  const session = await Session.findById(sessionId).select('+qrTokenHash').populate("courseId", "courseName courseCode");

  if (!session) {
    throw new AppError('Session not found', 404);
  }

  const enrollment = await Enrollment.exists({
    studentId,
    courseId: session.courseId._id,
  });

  if (!enrollment) {
    throw new AppError(
      "You are not enrolled in this course",
      403
    );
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

  const now = new Date();

  const requestedFaceDeadline = new Date(
    now.getTime() + 5 * 60 * 1000
  );

  const faceVerificationDeadline =
    requestedFaceDeadline < session.attendanceClosesAt
    ? requestedFaceDeadline
    : session.attendanceClosesAt;

  const existingAttendance = await Attendance.findOne({
    sessionId,
    studentId,
  });

  let attendance;

  if (existingAttendance) {
    if (existingAttendance.status === "present") {
      throw new AppError(
        "You already have an attendance record for this session",
        409
      );
    }

    if (existingAttendance.faceVerificationDeadline > now) {
      throw new AppError(
        "Face verification is still pending. Complete the existing attempt.",
        409
      );
    }
  // Old pending attempt expired: renew it while the session remains open.
  attendance = await Attendance.findOneAndUpdate(
    {
      _id: existingAttendance._id,
      status: "pending_face_verification",
      faceVerificationDeadline: { $lte: now },
    },
    {
      $set: {
        scannedAt: now,
        faceVerificationDeadline,
      },
    },
    {
      new: true,
    }
  );

  return attendance;

  if (!attendance) {
    throw new AppError(
      "Attendance attempt could not be renewed. Try again.",
      409
    );
  }
} else {
  try {
    attendance = await Attendance.create({
      sessionId,
      studentId,
      faceVerificationDeadline,
    });
    return attendance;
  } catch (error) {
    // Compound unique index protected against two simultaneous scans.
    if (error.code === 11000) {
      throw new AppError(
        "You already have an attendance record for this session",
        409
      );
    }

      throw error;
    }
  }
};


// attendanceId from the path parameter...studentId from the token...file from the form-data
//ensure he's enrolled for the course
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

//ensure the lecturer is assigned to the course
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
  }).select("courseId lecturerName location dateTime status attendanceClosesAt")
    .populate("courseId", "courseTitle courseCode");


  if (!session) {
    throw new AppError("Session held by this lecturernot found or doesn't exist", 404)
  }
  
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
    {
      $sort: {
        scannedAt: -1,
      },
    }
  ]);

  
  return {
    session: {
      id: session._id,
      courseTitle: session.courseId.courseTitle,
      courseCode: session.courseId.courseCode,
      lecturerName: session.lecturerName,
      location: session.location,
      dateTime: session.dateTime,
      status: session.status,
      attendanceClosesAt: session.attendanceClosesAt,
    },
    total: records.length,
    records,
  };
}


// export const scanQr = async (studentId, { sessionId, token }) => {
//   if (!mongoose.isValidObjectId(sessionId)) {
//     throw new AppError('Invalid session ID', 400);
//   }
 
//   const session = await Session.findById(sessionId).select('+qrTokenHash').populate("courseId", "courseName courseCode");

//   if (!session) {
//     throw new AppError('Session not found', 404);
//   }

//   const enrollment = await Enrollment.exists({
//     studentId,
//     courseId: session.courseId._id,
//   });

//   if (!enrollment) {
//     throw new AppError(
//       "You are not enrolled in this course",
//       403
//     );
//   }

//   if (session.status !== 'active') {
//     throw new AppError('This attendance session is closed', 400);
//   }

//   // A lecturer may have created a session but not generated a QR yet.
//   if (!session.qrTokenHash || !session.qrExpiresAt) {
//     throw new AppError('No active QR code exists for this session', 400);
//   }

//   if (Date.now() >= session.qrExpiresAt.getTime()) {
//     throw new AppError('QR code has expired', 400);
//   }

//   if (Date.now() >= session.attendanceClosesAt.getTime()) {
//     throw new AppError('Attendance session has closed', 400);
//   }


//   const existingAttendance = await Attendance.findOne({
//     sessionId,
//     studentId,
//   });

//   let attendance;

//   if (existingAttendance) {
//     if (existingAttendance.status === "present") {
//       throw new AppError(
//         "You already have an attendance record for this session",
//         409
//       );
//     }

//     if (existingAttendance.faceVerificationDeadline > now) {
//       throw new AppError(
//         "Face verification is still pending. Complete the existing attempt.",
//         409
//       );
//     }
//     // Old pending attempt expired: renew it while the session remains open.

//     const hashedToken = hashQrToken(token);

//     if (hashedToken !== session.qrTokenHash) {
//       throw new AppError('Invalid QR code', 400);
//     }

//     const now = new Date();

//     const requestedFaceDeadline = new Date(
//       now.getTime() + 5 * 60 * 1000
//     );

//     const faceVerificationDeadline =
//       requestedFaceDeadline < session.attendanceClosesAt
//       ? requestedFaceDeadline
//       : session.attendanceClosesAt;


//     attendance = await Attendance.findOneAndUpdate(
//       {
//         _id: existingAttendance._id,
//         status: "pending_face_verification",
//         faceVerificationDeadline: { $lte: now },
//       },
//       {
//         $set: {
//           scannedAt: now,
//           faceVerificationDeadline,
//         },
//       },
//       {
//         new: true,
//       }
//     );

//     if (!attendance) {
//       throw new AppError(
//         "Attendance attempt could not be renewed. Try again.",
//         409
//       );
//     }
//   } else {
//     try {
//       attendance = await Attendance.create({
//         sessionId,
//         studentId,
//         faceVerificationDeadline,
//       });
//     } catch (error) {
//       // Compound unique index protected against two simultaneous scans.
//       if (error.code === 11000) {
//         throw new AppError(
//           "You already have an attendance record for this session",
//           409
//         );
//       }
//       throw error;
//     }
//   }
// };