import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
      default: 1,
    },
    selectedColor: { type: String, default: '' },
    selectedSize: { type: String, default: '' },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
    savedForLater: [cartItemSchema],
    couponCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);
