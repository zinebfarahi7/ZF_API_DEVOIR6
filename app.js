// app.js
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

// Modèles
import User from './models/User.js';
import Catway from './models/Catway.js';
import Reservation from './models/Reservation.js';

// Config __dirname pour ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// --- Middleware ---
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Connexion MongoDB ---
mongoose.connect('mongodb://127.0.0.1:27017/port_russell')
.then(() => console.log('✅ MongoDB connecté'))
.catch(err => console.error('❌ Erreur connexion MongoDB :', err));

// --- ROUTES ---
// Page d'accueil
app.get('/', (req, res) => {
  res.render('index');
});

// --- Authentification ---
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email, password });
    if (user) {
      res.redirect(`/dashboard?user=${user._id}`);
    } else {
      res.send('Email ou mot de passe incorrect');
    }
  } catch (err) {
    res.status(500).send('Erreur serveur');
  }
});

// Dashboard
app.get('/dashboard', async (req, res) => {
  const userId = req.query.user;
  if (!userId) return res.redirect('/');
  try {
    const user = await User.findById(userId);
    const today = new Date().toLocaleDateString();
    const reservations = await Reservation.find();
    res.render('dashboard', { user, today, reservations });
  } catch (err) {
    res.status(500).send('Erreur serveur');
  }
});

// --- CRUD Catways ---
app.get('/catways', async (req, res) => {
  const catways = await Catway.find();
  res.json(catways);
});

// GET /catways/:number (par numéro, pas ObjectId)
app.get('/catways/:number', async (req, res) => {
  try {
    const catway = await Catway.findOne({ catwayNumber: req.params.number });
    if (!catway) return res.status(404).send('Catway non trouvé');
    res.json(catway);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/catways', async (req, res) => {
  try {
    const catway = new Catway(req.body);
    await catway.save();
    res.status(201).json(catway);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/catways/:number', async (req, res) => {
  try {
    const catway = await Catway.findOne({ catwayNumber: req.params.number });
    if (!catway) return res.status(404).send('Catway non trouvé');
    Object.assign(catway, req.body);
    await catway.save();
    res.json(catway);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/catways/:number', async (req, res) => {
  try {
    const catway = await Catway.findOneAndDelete({ catwayNumber: req.params.number });
    if (!catway) return res.status(404).send('Catway non trouvé');
    res.send('Catway supprimé');
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- CRUD Reservations ---
app.get('/catways/:number/reservations', async (req, res) => {
  const catway = await Catway.findOne({ catwayNumber: req.params.number });
  if (!catway) return res.status(404).send('Catway non trouvé');
  const reservations = await Reservation.find({ catwayNumber: catway.catwayNumber });
  res.json(reservations);
});

app.post('/catways/:number/reservations', async (req, res) => {
  try {
    const catway = await Catway.findOne({ catwayNumber: req.params.number });
    if (!catway) return res.status(404).send('Catway non trouvé');
    const reservation = new Reservation({ ...req.body, catwayNumber: catway.catwayNumber });
    await reservation.save();
    res.status(201).json(reservation);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- CRUD Users ---
app.get('/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

app.get('/users/:email', async (req, res) => {
  const user = await User.findOne({ email: req.params.email });
  if (!user) return res.status(404).send('Utilisateur non trouvé');
  res.json(user);
});

app.post('/users', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/users/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) return res.status(404).send('Utilisateur non trouvé');
    Object.assign(user, req.body);
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/users/:email', async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ email: req.params.email });
    if (!user) return res.status(404).send('Utilisateur non trouvé');
    res.send('Utilisateur supprimé');
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Serveur ---
app.listen(3000, () => console.log('🚀 Server running on http://127.0.0.1:3000'));
