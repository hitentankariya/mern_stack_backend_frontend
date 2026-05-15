import mongoose from 'mongoose';

const warehouseSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  contactNumber: { type: String }
}, { timestamps: true });

export default mongoose.model('Warehouse', warehouseSchema);