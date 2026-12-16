import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema({
  key: { type: String, default: 'store', unique: true, immutable: true },
  contactEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  address: { type: String, required: true, trim: true, maxlength: 200 },
}, { timestamps: true });

export default mongoose.model('StoreSettings', storeSettingsSchema);
