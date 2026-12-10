import mongoose from 'mongoose';
import { BUSINESS_STATUSES } from '../constants/statuses.js';

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      index: true,
    },
    type: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    status: {
      type: String,
      enum: Object.values(BUSINESS_STATUSES),
      default: BUSINESS_STATUSES.ONBOARDING,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Business = mongoose.model('Business', businessSchema);
