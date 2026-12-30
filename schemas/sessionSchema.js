import { z } from 'zod';

export const createSessionSchema = z
  .object({
    courseId: z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'courseId must be a valid MongoDB ID'),

    location: z.string().trim().min(1, 'location is required'),

    // Entire class length.
    duration: z.coerce
      .number()
      .int('duration must be a whole number')
      .min(1, 'duration must be at least 1 minute')
      .max(360, 'duration cannot exceed 360 minutes'),

    // Period students may scan the rotating QR code.
    attendanceWindowMinutes: z.coerce
      .number()
      .int('attendanceWindowMinutes must be a whole number')
      .min(1, 'attendanceWindowMinutes must be at least 1 minute')
      .max(60, 'attendanceWindowMinutes cannot exceed 60 minutes'),

    requireFaceVerification: z.boolean().optional(),
  })
  .strict();