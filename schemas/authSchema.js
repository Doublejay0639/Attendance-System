import { z } from 'zod';

// const STUDENT_EMAIL_DOMAIN = process.env.STUDENT_EMAIL_DOMAIN;
// const LECTURER_EMAIL_DOMAIN = process.env.LECTURER_EMAIL_DOMAIN;


// const institutionalEmail = (domain, roleLabel) =>
//   z
//     .string()
//     .trim()
//     .toLowerCase()
//     .email('must be a valid email')
//     .refine((email) => email.endsWith(`@${domain.toLowerCase()}`), {
//       message: domain
//         ? `${roleLabel} must use an institutional email ending in @${domain}`
//         : 'invalid email domain',
//     });


const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("must be a valid email");


const baseFields = {
  name: z.string().trim().min(1, 'name is required'),
  password: z.string().min(8, 'password must be at least 8 characters'),
  department: z.string().trim().optional(),
};


export const studentRegisterSchema = z.object({
  ...baseFields,
  email: emailField,
  matricNo: z.string().trim().min(1, 'matricNo is required for student accounts'),
  level: z.union([
    z.literal(300), 
    z.literal(400)
  ], { 
    message: "Only 300 and 400 level are supported for now"
  }),
});

export const lecturerRegisterSchema = z.object({
  ...baseFields,
  email: emailField,
  staffNo: z.string().trim().min(1, 'staffNo is required for lecturer accounts'),
});


export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('must be a valid email'),
  password: z.string().min(1, 'password is required'),
});

export const verifyEmailSchema = z.object({
  email: z.string().trim().toLowerCase().email('must be a valid email'),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email('must be a valid email'),
});