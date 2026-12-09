import axios from "axios"
import Student from "../models/Student.js"
import Session from "../models/Session.js"
import Attendance from "../models/Attendance.js"
import { AxiosError } from "axios";
import { AppError } from "../utils/appError.js"
import { verifyFace } from "../services/faceService.js"
import { asyncHandler } from '../utils/asyncHandler.js';
import * as attendanceService from '../services/attendanceService.js';


// POST /api/attendance/scan
export const scanQr = asyncHandler(async (req, res) => {
  const userId = req.user.id
  const { sessionId, token } = req.body
  const result = await attendanceService.scanQr(userId, {sessionId, token});
  

  res.status(201).json(result);
});



export const verifyAttendanceFace = asyncHandler(async (req, res) => {
  console.log("3. File exists:", Boolean(req.file));
  if (!req.file) {
    throw new AppError("Face image is required", 400);
  }

  const { attendanceId } = req.params

  let result;

  try {
    result = await attendanceService.completeFaceVerification(
      req.user.id,
      attendanceId,
      req.file
    );
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    if (!error.response) {
      throw new AppError("Biometric service is unavailable", 502);
    }

    const { status, data } = error.response;
    const message = data?.detail || "Biometric verification failed";

    if ([400, 404, 422].includes(status)) {
      throw new AppError(message, status);
    }

    throw new AppError("Biometric service failed", 502);
  }

  if (!result.verified) {
    return res.status(403).json(result);
  }

  return res.status(200).json({
    "message": "Facial image successfully verified. You are marked as present"
  });
});


export const viewRecords = asyncHandler(async (req, res) => {
  const lecturerId = req.user.id
  const { sessionId } = req.params
  const result = await attendanceService.viewAttendanceRecords(lecturerId, sessionId);


  res.status(200).json(result);
})

// export const verifyImage = async(req, res, next) => {
//     try {
//         const userId = req.user.id
//         const role = req.user.role

//         // const session = await Session.f

//         console.log("3. File exists:", Boolean(req.file));

//         if (role !== "student") {
//             throw new AppError("Only students can perform facial verification", 403)
//         }

//         if (!req.file) {
//             throw new AppError("No image provided", 400)   
//         }

//         const student = await Student.findById(userId)

//         console.log("4. Student found:", Boolean(student));

//         if (!student) {
//             throw new AppError("Student record not found", 404)   
//         }

//         const matricNumber = student.matricNo

//         const result = await verifyFace(matricNumber, req.file)


//         return res.status(200).json({
//             result,
//             matricNumber,
//         })
//     } catch (error) {
//         if (axios.isAxiosError(error)) {
//             if (error.response === undefined) {
//                 return res.status(502).json({
//                     "error": "Biometric service is unavailable"
//                 })
//             }
//             if (error.response.status === 404) {
//                 return res.status(404).json({
//                     "error": error.response.data
//                 })
//             }
//             else if (error.response.status === 400) {
//                return res.status(400).json({
//                     "error": error.response.data
//                 })
//             }
//             else if (error.response.status === 422) {
//                 return res.status(422).json({
//                     "error": error.response.data
//                 })
//             }
//             else {
//                return res.status(500).json({
//                     "error": "Server Error"
//                 })
//                 console.error(error) 
//             }
//         }
//         return next(error)
//     }
// }