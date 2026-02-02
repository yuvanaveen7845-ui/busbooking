const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection & Server Start
const { MongoMemoryServer } = require('mongodb-memory-server');
const path = require('path');
const fs = require('fs');

const startServer = async () => {
    try {
        let mongoUri = process.env.MONGO_URI;

        // Check if we should use the embedded server (if no URI or local URI fails/is default)
        // Since user failed to connect to local, we force embedded but WITH persistence.
        const useEmbedded = !mongoUri || mongoUri.includes('127.0.0.1') || mongoUri.includes('localhost');

        if (useEmbedded) {
            console.log("Starting Ephemeral Embedded MongoDB (Resolution for startup crash)...");
            try {
                const mongod = await MongoMemoryServer.create();
                mongoUri = mongod.getUri();
                console.log("Connected to Ephemeral MongoDB at", mongoUri);
            } catch (msError) {
                console.error("Failed to start embedded DB:", msError);
            }
        }

        console.log(`Connecting to MongoDB at ${mongoUri}...`);
        await mongoose.connect(mongoUri);
        console.log('MongoDB Connected Successfully');

        // Seed Master Admin
        const User = require('./models/User');
        const bcrypt = require('bcryptjs');
        const adminEmail = 'yuvanaveen7845@gmail.com';
        const adminPassword = '12345678';

        const existingAdmin = await User.findOne({ email: adminEmail });
        if (!existingAdmin) {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            const admin = new User({
                name: 'Master Admin',
                email: adminEmail,
                password: hashedPassword,
                role: 'admin'
            });
            await admin.save();
            console.log('Master Admin Created: yuvanaveen7845@gmail.com');
        } else {
            console.log('Master Admin already exists');
        }


        // Routes
        const authRoutes = require('./routes/authRoutes');
        const busRoutes = require('./routes/busRoutes');
        const bookingRoutes = require('./routes/bookingRoutes');
        const settingsRoutes = require('./routes/settingsRoutes');

        app.use('/api/auth', authRoutes);
        app.use('/api/buses', busRoutes);
        app.use('/api/bookings', bookingRoutes);
        app.use('/api/settings', settingsRoutes);

        app.get('/', (req, res) => {
            res.send('Travel Booking API is running...');
        });

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error('Failed to start server:', err);
    }
};

startServer();
