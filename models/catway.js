import mongoose from 'mongoose';

const CatwaySchema = new mongoose.Schema({
  catwayNumber: { type: Number, required: true, unique: true },
  catwayState: { type: String, enum: ['Libre', 'Occupé', 'Réservé'], default: 'Libre' }
}, { timestamps: true });

const Catway = mongoose.model('Catway', CatwaySchema);
export default Catway;
