import mongoose from 'mongoose';

const TrenSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  codigo: { type: String, required: true, unique: true },
  totalAsientos: { type: Number, required: true, default: 100 },
  asientosDisponibles: { type: Number, required: true }
}, { timestamps: true });

export default mongoose.model('Tren', TrenSchema);
