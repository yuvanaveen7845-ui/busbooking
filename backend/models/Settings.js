const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true }, // e.g., 'admin_secret'
    value: { type: String, required: true } // e.g., 'admin123'
});

module.exports = mongoose.model('Settings', settingsSchema);
