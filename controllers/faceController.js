import axios from "axios"
import Student from "../models/Student.js"
import { AppError } from "../utils/appError.js"
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadFacialImage, verifyFace } from "../services/faceService.js"
import { AxiosError } from "axios";


export const enrollFace = async(req, res, next) => {
    try {
        const userId = req.user.id
        const role = req.user.role

        if (!req.file) {
            throw new AppError("No image provided", 400)   
        }

        console.log("3. File exists:", Boolean(req.file));

        if (role !== "student") {
            throw new AppError("Only students can enroll faces", 403)
        }

        const student = await Student.findById(userId)

        console.log("4. Student found:", Boolean(student));

        if (!student) {
            throw new AppError("Student record not found", 404)   
        }

        const matricNumber = student.matricNo

        const result = await uploadFacialImage(matricNumber, req.file)

        const now = new Date()

        console.log("5. Trying to update");

        // await Student.updateOne

        await Student.updateOne(
            {"_id": userId},
            {
                "$set": {
                    "faceEnrolled": true,
                    "enrollmentImageCount": 1,
                    "enrollmentDate": now.toISOString()
                }
            }
        )

        return res.status(201).json({
            result,
            matricNumber,
            filename: req.file.originalname,
            mimeType: req.file.mimetype,
        })
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.response === undefined) {
                res.status(522).json({
                    "error": "Biometric service is unavailable"
                })
            }
            if (error.response.status === 409) {
                res.status(409).json({
                    "error": error.response.data
                })
            }
            else if (error.response.status === 400) {
                res.status(400).json({
                    "error": error.response.data
                })
            }
            else if (error.response.status === 422) {
                res.status(422).json({
                    "error": error.response.data
                })
            }
            else {
                res.status(500).json({
                    "error": error.response.data
                })
                console.error(error) 
            }
        }
        return next(error)
    }
}


export const verifyImage = async(req, res, next) => {
    try {
        const userId = req.user.id
        const role = req.user.role

        if (!req.file) {
            throw new AppError("No image provided", 400)   
        }

        console.log("3. File exists:", Boolean(req.file));

        if (role !== "student") {
            throw new AppError("Only students can enroll faces", 403)
        }

        const student = await Student.findById(userId)

        console.log("4. Student found:", Boolean(student));

        if (!student) {
            throw new AppError("Student record not found", 404)   
        }

        const matricNumber = student.matricNo

        const result = await verifyFace(matricNumber, req.file)


        return res.status(200).json({
            result,
            matricNumber,
            filename: req.file.originalname,
            mimeType: req.file.mimetype,
        })
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.response === undefined) {
                res.status(512).json({
                    "error": "Biometric service is unavailable"
                })
            }
            if (error.response.status === 404) {
                res.status(404).json({
                    "error": error.response.data
                })
            }
            else if (error.response.status === 400) {
                res.status(400).json({
                    "error": error.response.data
                })
            }
            else if (error.response.status === 422) {
                res.status(422).json({
                    "error": error.response.data
                })
            }
            else {
                res.status(500).json({
                    "error": "Server Error"
                })
                console.error(error) 
            }
        }
        return next(error)
    }
}


// export const enrollFace2 = asyncHandler(
//     async (req, res) => {

//         console.log("Controller starts")

//         const userId = req.user.id
//         const role = req.user.role

//         console.log("2. User:", req.user);


//         if (!req.file) {
//             throw new AppError("No image provided", 400)   
//         }

//         console.log("3. File exists:", Boolean(req.file));

//         if (role !== "student") {
//             throw new AppError("Only students can enroll faces", 403)
//         }

//         const student = await Student.findById(userId)

//         console.log("4. Student found:", Boolean(student));

//         if (!student) {
//             throw new AppError("Student record not found", 404)   
//         }

//         const matricNumber = student.matricNo

//         const result = await uploadFacialImage(matricNumber, req.file)
        

//         if (axios.isAxiosError(error)) {
//             if (error.response === undefined) {
//                 res.status(522).json({
//                     "error": "Biometric service is unavailable"
//                 })
//             }
//             if (error.response.status === 409) {
//                 res.status(409).json({
//                     "error": error.response.data
//                 })
//             }
//             else if (error.response.status === 400) {
//                 res.status(400).json({
//                     "error": error.response.data
//                 })
//             }
//             else if (error.response.status === 422) {
//                 res.status(422).json({
//                     "error": error.response.data
//                 })
//             }
//             else {
//                 res.status(500).json({
//                     "error": error.response.data
//                 })
//                 console.error(error)
//             }
//         }
    
//         return res.status(200).json({
//             result,
//             filename: req.file.originalname,
//             mimeType: req.file.mimetype,
//         })
//     }
// ) 
// 400, 409, 422, 500