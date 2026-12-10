import mongoose from 'mongoose';
import { ACCOUNT_TYPES, ROLES } from '../constants/roles.js';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    accountType: {
      type: String,
      enum: Object.values(ACCOUNT_TYPES),
      required: true,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      required: true,
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      default: null,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

userSchema.pre('validate', function validateAccountConsistency(next) {
  if (this.accountType === ACCOUNT_TYPES.PLATFORM) {
    if (this.role !== ROLES.PLATFORM_ADMIN) {
      return next(new Error('Platform account must have platform_admin role'));
    }
    if (this.businessId !== null && this.businessId !== undefined) {
      return next(new Error('Platform account must not belong to a business'));
    }
    this.businessId = null;
  } else if (this.accountType === ACCOUNT_TYPES.BUSINESS) {
    if (this.role !== ROLES.BUSINESS_ADMIN && this.role !== ROLES.STAFF) {
      return next(new Error('Business account must have business_admin or staff role'));
    }
    if (!this.businessId) {
      return next(new Error('Business account must reference a businessId'));
    }
  }
  return next();
});

export const User = mongoose.model('User', userSchema);
