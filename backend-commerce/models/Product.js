import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  sku: { type: String, required: true, unique: true },
  images: [String],
  
  // NEW: Multi-location Stock
  locations: [{
    warehouse: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Warehouse',
      required: true 
    },
    stock: { type: Number, default: 0, min: 0 }
  }],
  customFields: [{
    label: { type: String, required: true },
    value: { type: String, required: true },
    fieldType: { 
      type: String, 
      enum: ['text', 'number', 'date', 'boolean'], 
      default: 'text' 
    }
  }],

  // Helper field to quickly see total stock across all locations
  totalStock: { type: Number, default: 0 }
}, { timestamps: true });

// Middleware to automatically calculate totalStock before saving
productSchema.pre('save', async function() {
  // 'this' refers to the product document being saved
  if (this.locations && this.locations.length > 0) {
    this.totalStock = this.locations.reduce((acc, curr) => acc + curr.stock, 0);
  } else {
    this.totalStock = 0;
  }
  // No need to call next() in async hooks
});

export default mongoose.model('Product', productSchema);