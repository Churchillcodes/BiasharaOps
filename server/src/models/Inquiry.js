import mongoose from 'mongoose';
import { tenantPlugin } from './plugins/tenantPlugin.js';
import { INQUIRY_SOURCES, INQUIRY_STATUSES } from '../constants/statuses.js';

const inquirySchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    source: {
      type: String,
      enum: Object.values(INQUIRY_SOURCES),
      default: INQUIRY_SOURCES.WALK_IN,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(INQUIRY_STATUSES),
      default: INQUIRY_STATUSES.NEW,
      required: true,
    },
    saleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sale',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

inquirySchema.plugin(tenantPlugin);
inquirySchema.index({ businessId: 1, status: 1, createdAt: -1 });

export const Inquiry = mongoose.model('Inquiry', inquirySchema);
