const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true },
    seatsBooked: { type: Number, required: true },
    seatNumbers: [{ type: String, required: true }],
    bookingDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['Pending', 'Confirmed', 'Rejected'], default: 'Pending' },
    mobile: { type: String, required: true },
    email: { type: String, required: true },
    aadhar: { type: String, required: true },
    passengerName: { type: String, required: true }
});

module.exports = mongoose.model('Booking', bookingSchema);
