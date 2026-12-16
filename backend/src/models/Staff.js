import mongoose from 'mongoose';
import { compareStaffPassword, hashStaffPassword } from '../utils/staffAuth.js';

const staffSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, minlength: 12, select: false },
  role: { type: String, enum: ['admin', 'manager', 'staff'], default: 'staff' },
  isActive: { type: Boolean, default: true },
  sessionVersion: { type: Number, default: 0 },
}, { timestamps: true });

staffSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await hashStaffPassword(this.password);
});

staffSchema.methods.comparePassword = function comparePassword(candidate) {
  return compareStaffPassword(candidate, this.password);
};

staffSchema.methods.toJSON = function toJSON() {
  const staff = this.toObject();
  delete staff.password;
  delete staff.sessionVersion;
  delete staff.__v;
  return staff;
};

export default mongoose.model('Staff', staffSchema);
