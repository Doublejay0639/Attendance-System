import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    level: { 
        type: String,
        enum: ['300 Level', '400 Level']
    },
    lecturerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // refs the BASE model, since Lecturer shares the users collection
      required: true,
    },
    courseTitle: {
      type: String,
      required: true,
      trim: true,
    },
    courseCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
  },
  { timestamps: true }
);

const Course = mongoose.model('Course', courseSchema);

export default Course;