import mongoose from 'mongoose';
import { tenantPlugin } from './plugins/tenantPlugin.js';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { timestamps: true }
);

categorySchema.plugin(tenantPlugin);
categorySchema.index({ businessId: 1, name: 1 }, { unique: true });

export const Category = mongoose.model('Category', categorySchema);
