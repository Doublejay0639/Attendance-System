import mongoose from 'mongoose';
import User from './User.js';

const studentSchema = new mongoose.Schema({
  matricNo: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },//should add 

  level: { 
    type: Number,
    required: true,
    enum: [300, 400]
  },

  faceEnrolled: {
    type: Boolean,
    default: false,
  },
  enrollmentDate: {
    type: Date,
  },
  enrollmentImageCount: {
    type: Number,
    default: 0,
  },
});


// User.discriminator(name, schema)
const Student = User.discriminator('student', studentSchema);

export default Student;
