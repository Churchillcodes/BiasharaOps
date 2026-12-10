import mongoose from 'mongoose';

export function tenantPlugin(schema) {
  schema.add({
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
  });
}
