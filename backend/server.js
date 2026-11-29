require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { SeatType, Show } = require('./models');

const app = express();
app.use(cors());
app.use(express.json());
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('DB error:', err.message));

// customise seat types and prices
app.post('/api/seat-types', async (req, res) => res.json(await SeatType.create(req.body)));
app.put('/api/seat-types/:id', async (req, res) =>
  res.json(await SeatType.findByIdAndUpdate(req.params.id, req.body, { new: true })));

// create a show from a layout: { movie, time, layout: [{ row:'A', count:10, type:<id> }] }
app.post('/api/shows', async (req, res) => {
  const seats = req.body.layout.flatMap(r =>
    Array.from({ length: r.count }, (_, i) => ({ row: r.row, number: i + 1, type: r.type })));
  res.json(await Show.create({ movie: req.body.movie, time: req.body.time, seats }));
});

app.get('/api/shows/:id', async (req, res) =>
  res.json(await Show.findById(req.params.id).populate('seats.type')));

app.post('/api/shows/:id/book', async (req, res) => {
  const { seatIds, user } = req.body;
  const show = await Show.findById(req.params.id);
  const ok = seatIds.every(id => show.seats.id(id)?.status === 'available');
  if (!ok) return res.status(409).json({ msg: 'Some seats already booked' });
  const result = await Show.updateOne(
    { _id: req.params.id, seats: { $not: { $elemMatch: { _id: { $in: seatIds }, status: 'booked' } } } },
    { $set: { 'seats.$[s].status': 'booked', 'seats.$[s].bookedBy': user } },
    { arrayFilters: [{ 's._id': { $in: seatIds.map(id => new mongoose.Types.ObjectId(id)) } }] });
  if (!result.modifiedCount) return res.status(409).json({ msg: 'Seats just taken' });
  res.json({ msg: 'Booked' });
});

app.listen(5000);