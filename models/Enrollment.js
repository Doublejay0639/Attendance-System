import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema(
  {
    courseId: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // refs the BASE model, since Lecturer shares the users collection
      required: true,
    },
  },
  { timestamps: true });

enrollmentSchema.index(
  { studentId: 1, courseId: 1 },
  { unique: true }
  );

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

export default Enrollment;