import express from 'express';
import path from 'path';
import 'dotenv/config';
import conectarBD from './bd/bd.js';
import trenesRouter from './routes/trenes.js';
import reservasRouter from './routes/reservas.js';

const __dirname = path.resolve();
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/css', express.static(path.join(__dirname, 'public', 'css')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.get('/', (req, res) => res.render('index'));

app.use('/trenes', trenesRouter);
app.use('/reservas', reservasRouter);

const PORT = process.env.PORT || 3000;

conectarBD().then(() => {
  app.listen(PORT, () => console.log('Servidor iniciado en puerto ' + PORT));
}).catch(err => console.error('Error iniciando servidor:', err));
