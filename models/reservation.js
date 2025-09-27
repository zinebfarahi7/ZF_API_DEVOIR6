import mongoose from 'mongoose';

const ReservationSchema = new mongoose.Schema({
  catwayNumber: {
    type: Number,
    required: true
  },
  boatName: {
    type: String,
    required: true
  },
  clientName: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

const Reservation = mongoose.model('Reservation', ReservationSchema);
export default Reservation;
