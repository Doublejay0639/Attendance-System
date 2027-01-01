import mongoose from 'mongoose';

/**
 * Base User schema — holds ONLY what every account has in common,
 * regardless of role: identity + auth fields.
 *
 * Student and Lecturer are built as Mongoose "discriminators" on top
 * of this schema (see Student.js / Lecturer.js). That means:
 *   - They physically live in ONE MongoDB collection ("users").

 */
const userOptions = {
  discriminatorKey: 'role',
  timestamps: true, // adds createdAt / updatedAt automatically
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true, 
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never returned by default on queries — must opt in explicitly
    },
    role: {
      type: String,
      required: true,
      enum: ['student', 'lecturer', 'admin'],
    },
    department: {
      type: String,
      trim: true,
    },
    emailVerified: {
        type: Boolean,
        default: false,
    },
  },
  userOptions
);

const User = mongoose.model('User', userSchema);

export default User;
