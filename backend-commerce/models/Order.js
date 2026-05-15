import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    default: () =>
      `ORD-${Math.floor(100000 + Math.random() * 900000)}`
  },

  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },

  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },

    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse'
    },

    quantity: {
      type: Number,
      required: true
    },

    priceAtPurchase: {
      type: Number,
      required: true
    }
  }],

  totalAmount: {
    type: Number,
    required: true
  },

  status: {
    type: String,
    enum: [
      'Pending',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled'
    ],
    default: 'Pending'
  },

  paidAmount: {
    type: Number,
    default: 0
  },

  paymentStatus: {
    type: String,
    enum: [
      'Pending',
      'Partial',
      'Paid',
      'Refunded'
    ],
    default: 'Pending'
  }

}, { timestamps: true });

const Order = mongoose.model(
  'Order',
  orderSchema
);

export default Order;