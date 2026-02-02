const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');

// Get secret key (Admin only - middleware should be applied ideally)
router.get('/key', async (req, res) => {
    try {
        let setting = await Settings.findOne({ key: 'admin_secret' });
        if (!setting) {
            setting = new Settings({ key: 'admin_secret', value: '123456' }); // New Default
            await setting.save();
        }
        console.log("ADMIN SECRET KEY:", setting.value); // Log for developer visibility
        res.json({ value: setting.value });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching key' });
    }
});

// Update secret key
router.put('/key', async (req, res) => {
    try {
        const { value } = req.body;
        let setting = await Settings.findOne({ key: 'admin_secret' });
        if (!setting) {
            setting = new Settings({ key: 'admin_secret', value: 'admin123' });
        }
        setting.value = value;
        await setting.save();
        res.json({ message: 'Secret Key Updated' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating key' });
    }
});

module.exports = router;
