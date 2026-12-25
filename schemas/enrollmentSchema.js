import { z } from 'zod';


export const enrollCourseSchema = z.object({
    courseId: z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'courseId must be a valid MongoDB ID')
}).strict()