import mongoose from 'mongoose';
import { tenantPlugin } from './plugins/tenantPlugin.js';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    sku: {
      type: String,
      trim: true,
      maxlength: 60,
      default: undefined,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    reorderThreshold: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.plugin(tenantPlugin);
productSchema.index({ businessId: 1, name: 1 });
productSchema.index(
  { businessId: 1, sku: 1 },
  {
    unique: true,
    partialFilterExpression: { sku: { $exists: true, $type: 'string' } },
  }
);

export const Product = mongoose.model('Product', productSchema);
