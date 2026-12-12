import mongoose from 'mongoose';
import User from './User.js';


const adminSchema = new mongoose.Schema({
  staffNo: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
});

const Admin = User.discriminator('admin', adminSchema);

export default Admin;
