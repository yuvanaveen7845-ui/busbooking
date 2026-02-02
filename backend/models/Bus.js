const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
    name: { type: String, required: true },
    busNumber: { type: String, required: true, unique: true },
    capacity: { type: Number, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    price: { type: Number, required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    departureTime: { type: String, required: true },
    features: [{ type: String }], // e.g., ['AC', 'Sleeper', 'WiFi']
    busType: { type: String, default: 'Seater' }, // General Label
    seats: [{
        number: String,
        isBooked: { type: Boolean, default: false },
        bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        type: { type: String, enum: ['Seater', 'Sleeper', 'Semi-Sleeper'], default: 'Seater' },
        price: { type: Number, required: true },
        deck: { type: String, enum: ['Lower', 'Upper'], default: 'Lower' }
    }]
});

module.exports = mongoose.model('Bus', busSchema);
