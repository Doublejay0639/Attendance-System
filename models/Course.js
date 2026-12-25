import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    level: { 
      type: Number,
      required: true,
      enum: [300, 400]
    },
    lecturers: {
      type: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      }],
      required: true,
      validate: {
        validator: function(lecturers) {
          return lecturers.length >= 1 && lecturers.length <= 3;
        },
        message: "A course must have between 1 and 3 lecturers."
      }
    },
    courseTitle: {
      type: String,
      required: true,
      unique: true
    },
    courseCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true
    },
    // session: {
    //   type: String,
    //   required: true,
    // },
    semester: {
      type: String,
      required: true,
      enum: ['First', 'Second']
    },
    department: {
      type: String,
      default: 'Computer Science',
      required: true,
    },
    units: {
      type: Number,
      required: true,
      min: 1,
      max: 4
    }
  },
  { timestamps: true }
);

const Course = mongoose.model('Course', courseSchema);

export default Course;