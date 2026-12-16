import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema({
  url: { type: String, required: true, trim: true, maxlength: 2048 },
  publicId: { type: String, required: true, trim: true, maxlength: 255 },
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, default: null, min: 0 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  images: { type: [productImageSchema], default: [] },
  sku: { type: String, trim: true, uppercase: true, maxlength: 40, unique: true, sparse: true },
  brand: { type: String, default: '', trim: true, maxlength: 100 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  stock: { type: Number, default: 0, min: 0 },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  image: {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', category: 'text' });
productSchema.index({ createdAt: -1, _id: -1 });
productSchema.index({ category: 1, createdAt: -1, _id: -1 });
productSchema.index({ status: 1, createdAt: -1, _id: -1 });
productSchema.index({ isFeatured: -1, createdAt: -1 });

export default mongoose.model('Product', productSchema);
