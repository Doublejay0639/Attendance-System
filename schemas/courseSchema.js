import { z } from 'zod';


// const levelSchema = z.enum([300, 400]);
// const semesterSchema = z.enum(['First', 'Second']);

export const createCourseSchema = z.object({
    level: z.union([
        z.literal(300), 
        z.literal(400)
    ], { 
        message: "Only 300 and 400 level are supported for now"
    }),
    lecturers: z.array(z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'lecturerId must be a valid MongoDB ID')).min(1, "At least one lecturer is to be added").max(3, "Maximum of 3 lecturere per course"),
    courseTitle: z.string().trim().min(1, 'course title is required'),
    courseCode: z.string().trim().min(1, 'course code is required'),
    semester: z.enum(['First', 'Second'], {message: "Semester must be either First or Second"}),
    units: z.coerce.number().int('Course units must be a whole number').min(1, 'Course shoud have at one unit').max(4, 'Maximum course units for department is 4')
})
.strict();


// export const fetchCoursesLevelSchema = z.object({

// })