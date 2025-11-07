import mongoose from 'mongoose';

const ReservaSchema = new mongoose.Schema({
  nombrePasajero: { type: String, required: true },
  correo: { type: String, required: true },
  tren: { type: mongoose.Schema.Types.ObjectId, ref: 'Tren', required: true },
  asiento: { type: Number, required: true },
  estado: { type: String, enum: ['activa','cancelada'], default: 'activa' }
}, { timestamps: true });

export default mongoose.model('Reserva', ReservaSchema);
