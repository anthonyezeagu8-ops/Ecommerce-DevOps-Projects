const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, default: null },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, required: true }, // snapshot of unit price at time of adding
  },
  { timestamps: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
    coupon: {
      code: String,
      discountType: { type: String, enum: ['percentage', 'fixed'] },
      discountValue: Number,
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

cartSchema.virtual('subtotal').get(function getSubtotal() {
  return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

cartSchema.virtual('discount').get(function getDiscount() {
  if (!this.coupon || !this.coupon.discountValue) return 0;
  const subtotal = this.subtotal;
  if (this.coupon.discountType === 'percentage') {
    return Math.round((subtotal * this.coupon.discountValue) / 100);
  }
  return Math.min(this.coupon.discountValue, subtotal);
});

cartSchema.virtual('total').get(function getTotal() {
  return Math.max(this.subtotal - this.discount, 0);
});

module.exports = mongoose.model('Cart', cartSchema);
