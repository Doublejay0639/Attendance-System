import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Student from '../models/Student';
import User from '../models/User';
import { AppError } from '../utils/appError';




const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;

const MAX_OTP_ATTEMPTS = 5;

export const registerUser = async(role,
  { name, email, password, department, matricNo, staffNo }) => {

    const passwordHash = bcrypt.hash(password, SALT_ROUNDS)

    const existingUser = await User.findOne({email});
    // if (existingUser) {
    //     throw new AppError()
    // }

    if (role === 'student') {
        try {
            const user = await Student.create( {name, email, passwordHash, department, matricNo} )
            return user
        } catch (error) {
            if (error.code === 11000 && existingUser.emailVerified) {
                throw new Error("User already exists");
            }

        }
        
    }

    
  }