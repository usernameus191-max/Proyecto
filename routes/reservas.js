import express from 'express';
import Reserva from '../models/Reserva.js';
import Tren from '../models/Tren.js';

const router = express.Router();

// Listar reservas
router.get('/', async (req, res) => {
  const reservas = await Reserva.find().populate('tren').lean();
  res.render('reservas', { reservas });
});

// Formulario nueva reserva
router.get('/nueva', async (req, res) => {
  const trenes = await Tren.find().lean();
  res.render('nuevaReserva', { trenes });
});

// Crear reserva
router.post('/', async (req, res) => {
  const { nombrePasajero, correo, trenId, asiento } = req.body;
  const tren = await Tren.findById(trenId);
  if (!tren) return res.status(400).send('Tren no encontrado');
  // Verificar asiento disponible
  if (asiento < 1 || asiento > tren.totalAsientos) return res.status(400).send('Asiento inválido');
  // Verificar que el asiento no esté ya reservado
  const existe = await Reserva.findOne({ tren: trenId, asiento: Number(asiento), estado: 'activa' });
  if (existe) return res.status(400).send('Asiento ya reservado');
  const reserva = new Reserva({ nombrePasajero, correo, tren: trenId, asiento: Number(asiento) });
  await reserva.save();
  tren.asientosDisponibles = Math.max(0, tren.asientosDisponibles - 1);
  await tren.save();
  res.redirect('/reservas');
});

// Editar reserva - formulario
router.get('/editar/:id', async (req, res) => {
  const reserva = await Reserva.findById(req.params.id).lean();
  const trenes = await Tren.find().lean();
  res.render('editarReserva', { reserva, trenes });
});

// Actualizar reserva
router.post('/editar/:id', async (req, res) => {
  const { nombrePasajero, correo, trenId, asiento } = req.body;
  const reserva = await Reserva.findById(req.params.id);
  if (!reserva) return res.redirect('/reservas');
  // Si cambió de tren o asiento, validar y ajustar contadores
  if (reserva.tren.toString() !== trenId || reserva.asiento !== Number(asiento)) {
    // liberar asiento anterior
    const trenAnt = await Tren.findById(reserva.tren);
    if (trenAnt) trenAnt.asientosDisponibles = Math.min(trenAnt.totalAsientos, trenAnt.asientosDisponibles + 1), await trenAnt.save();
    // reservar en nuevo tren
    const trenNuevo = await Tren.findById(trenId);
    const ocupado = await Reserva.findOne({ tren: trenId, asiento: Number(asiento), estado: 'activa' });
    if (ocupado) return res.status(400).send('Asiento ya ocupado en el tren seleccionado');
    trenNuevo.asientosDisponibles = Math.max(0, trenNuevo.asientosDisponibles - 1);
    await trenNuevo.save();
    reserva.tren = trenId;
    reserva.asiento = Number(asiento);
  }
  reserva.nombrePasajero = nombrePasajero;
  reserva.correo = correo;
  await reserva.save();
  res.redirect('/reservas');
});

// Cancelar/Eliminar reserva
router.post('/eliminar/:id', async (req, res) => {
  const reserva = await Reserva.findById(req.params.id);
  if (!reserva) return res.redirect('/reservas');
  reserva.estado = 'cancelada';
  await reserva.save();
  const tren = await Tren.findById(reserva.tren);
  if (tren) { tren.asientosDisponibles = Math.min(tren.totalAsientos, tren.asientosDisponibles + 1); await tren.save(); }
  res.redirect('/reservas');
});

export default router;
