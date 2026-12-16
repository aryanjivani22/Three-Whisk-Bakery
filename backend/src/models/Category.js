import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', trim: true, maxlength: 1000 },
  image: { type: String, default: '', trim: true, maxlength: 2048 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

categorySchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
categorySchema.index({ createdAt: -1, _id: -1 });

export default mongoose.model('Category', categorySchema);
