const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');

// Add Bus (Admin always or check role in frontend for beginner simplicity, ideally middleware)
router.post('/add', async (req, res) => {
    try {
        // req.body now includes layoutConfig: { seater: { count, price }, sleeper: { count, price } ... }
        const { name, busNumber, from, to, date, departureTime, busType, features, layoutConfig } = req.body;

        let seats = [];
        let totalCapacity = 0;
        let minPrice = Infinity;

        // Helper to generate seats
        const generate = (type, prefix, count, price, deck) => {
            if (!count) return;
            count = parseInt(count);
            price = parseInt(price);
            if (price < minPrice) minPrice = price;

            for (let i = 1; i <= count; i++) {
                seats.push({
                    number: `${prefix}${i}`,
                    type,
                    price,
                    deck,
                    isBooked: false
                });
            }
            totalCapacity += count;
        };

        if (layoutConfig) {
            if (layoutConfig.seater) generate('Seater', 'S', layoutConfig.seater.count, layoutConfig.seater.price, 'Lower');
            if (layoutConfig.semiSleeper) generate('Semi-Sleeper', 'SS', layoutConfig.semiSleeper.count, layoutConfig.semiSleeper.price, 'Lower');
            if (layoutConfig.sleeper) generate('Sleeper', 'SL', layoutConfig.sleeper.count, layoutConfig.sleeper.price, 'Upper');
        } else {
            // Fallback for old requests (or direct simple add)
            const { capacity, price } = req.body;
            generate('Seater', '', capacity, price, 'Lower');
        }

        const newBus = new Bus({
            name,
            busNumber,
            capacity: totalCapacity,
            price: minPrice, // Store lowest price for "Starting from" display
            from,
            to,
            date,
            departureTime,
            busType: busType || 'Custom',
            features,
            seats
        });

        await newBus.save();
        res.status(201).json({ message: 'Bus added successfully', bus: newBus });
    } catch (error) {
        console.error("Add Bus Error:", error);
        res.status(500).json({ message: 'Error adding bus', error });
    }
});

// Get All Buses
router.get('/all', async (req, res) => {
    try {
        const buses = await Bus.find();
        res.json(buses);
    } catch (error) {
        console.error("Fetch Buses Error:", error);
        res.status(500).json({ message: 'Error fetching buses', error });
    }
});

// Search Buses (Optional simple search)
router.get('/search', async (req, res) => {
    try {
        const { from, to, date } = req.query;
        const query = {};
        if (from) query.from = new RegExp(from, 'i');
        if (to) query.to = new RegExp(to, 'i');
        // if (date) query.date = date; // Exact match or range

        const buses = await Bus.find(query);
        res.json(buses);
    } catch (error) {
        res.status(500).json({ message: 'Error searching buses', error });
    }
});

module.exports = router;
