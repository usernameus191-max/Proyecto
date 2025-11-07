import express from 'express';
import Tren from '../models/Tren.js';

const router = express.Router();

// Listar trenes
router.get('/', async (req, res) => {
  const trenes = await Tren.find().lean();
  res.render('trenes', { trenes });
});

// Crear tren - formulario
router.get('/nuevo', (req, res) => res.render('nuevoTren'));

// Crear tren - acción
router.post('/', async (req, res) => {
  const { nombre, codigo, totalAsientos } = req.body;
  const tren = new Tren({ nombre, codigo, totalAsientos, asientosDisponibles: Number(totalAsientos) });
  await tren.save();
  res.redirect('/trenes');
});

// Editar tren - formulario
router.get('/editar/:id', async (req, res) => {
  const tren = await Tren.findById(req.params.id).lean();
  res.render('editarTren', { tren });
});

// Actualizar tren
router.post('/editar/:id', async (req, res) => {
  const { nombre, totalAsientos } = req.body;
  const tren = await Tren.findById(req.params.id);
  if (!tren) return res.redirect('/trenes');
  const diferencia = Number(totalAsientos) - tren.totalAsientos;
  tren.nombre = nombre;
  tren.totalAsientos = Number(totalAsientos);
  tren.asientosDisponibles = tren.asientosDisponibles + diferencia;
  await tren.save();
  res.redirect('/trenes');
});

// Eliminar tren
router.post('/eliminar/:id', async (req, res) => {
  await Tren.findByIdAndDelete(req.params.id);
  res.redirect('/trenes');
});

export default router;
