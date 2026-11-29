const mongoose = require('mongoose');

const seatTypeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // 'Recliner'
  price: { type: Number, required: true },
  color: { type: String, default: '#4caf50' }
});

const seatSchema = new mongoose.Schema({
  row: String,          // 'A'
  number: Number,       // 1..n
  type: { type: mongoose.Schema.Types.ObjectId, ref: 'SeatType' },
  status: { type: String, enum: ['available', 'booked'], default: 'available' },
  bookedBy: String
});

const showSchema = new mongoose.Schema({
  movie: String,
  time: Date,
  seats: [seatSchema]
});

module.exports = {
  SeatType: mongoose.model('SeatType', seatTypeSchema),
  Show: mongoose.model('Show', showSchema)
};