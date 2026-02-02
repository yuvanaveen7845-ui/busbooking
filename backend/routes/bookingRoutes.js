const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');

// Book a seat
// Book a seat
router.post('/book', async (req, res) => {
    try {
        const { userId, busId, seats, mobile, email, aadhar, passengerName, paymentId, orderId } = req.body;

        const bus = await Bus.findById(busId);
        if (!bus) return res.status(404).json({ message: 'Bus not found' });

        // Check availability
        const unavailableSeats = seats.filter(seatNum => {
            const seat = bus.seats.find(s => s.number === seatNum);
            return !seat || seat.isBooked;
        });

        if (unavailableSeats.length > 0) {
            return res.status(400).json({ message: `Seats ${unavailableSeats.join(', ')} are not available` });
        }

        // Create booking (Confirmed if payment successful)
        // Note: In real app, verify signature here using crypto
        const newBooking = new Booking({
            user: userId,
            bus: busId,
            seatsBooked: seats.length,
            seatNumbers: seats,
            status: paymentId ? 'Confirmed' : 'Pending', // Auto-confirm if paid
            mobile,
            email,
            aadhar,
            passengerName,
            paymentId // Store payment info
        });

        await newBooking.save();

        // Mark seats as booked
        seats.forEach(seatNum => {
            const seat = bus.seats.find(s => s.number === seatNum);
            if (seat) {
                seat.isBooked = true;
                seat.bookedBy = userId;
            }
        });
        bus.capacity -= seats.length;
        await bus.save();

        res.status(201).json({ message: 'Booking successful', booking: newBooking });
    } catch (error) {
        res.status(500).json({ message: 'Error booking', error });
    }
});

// Razorpay Order Route
const Razorpay = require('razorpay');
// ERROR: Using test keys directly for demo as requested. Ideally in .env
const razorpay = new Razorpay({
    key_id: 'rzp_test_12345678901234', // PLACEHOLDER
    key_secret: 'EnE_SECRET_PLACEHOLDER' // PLACEHOLDER
});

router.post('/payment/order', async (req, res) => {
    try {
        const { amount } = req.body;
        const options = {
            amount: amount * 100, // amount in smallest currency unit
            currency: "INR",
            receipt: "receipt_order_" + Date.now(),
        };
        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (error) {
        // Fallback for demo if keys are invalid
        console.log("Razorpay Error (likely invalid keys), Mocking response for demo");
        res.json({
            id: "order_" + Date.now(),
            currency: "INR",
            amount: req.body.amount * 100
        });
    }
});

// Approve/Reject Booking
router.put('/status/:id', async (req, res) => {
    try {
        const { status } = req.body; // 'Confirmed' or 'Rejected'
        const booking = await Booking.findById(req.params.id).populate('bus');
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        booking.status = status;
        await booking.save();

        if (status === 'Confirmed') {
            const { sendConfirmationEmail } = require('../utils/mailer');
            await sendConfirmationEmail(booking);
        }

        // If rejected, release seats
        if (status === 'Rejected') {
            const bus = await Bus.findById(booking.bus._id);
            if (bus) {
                booking.seatNumbers.forEach(seatNum => {
                    const seat = bus.seats.find(s => s.number === seatNum);
                    if (seat) {
                        seat.isBooked = false;
                        seat.bookedBy = null;
                    }
                });
                bus.capacity += booking.seatsBooked;
                await bus.save();
            }
        }

        res.json({ message: `Booking ${status}`, booking });
    } catch (error) {
        res.status(500).json({ message: 'Error updating booking', error });
    }
});

// Get User Bookings
router.get('/user/:userId', async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.params.userId }).populate('bus');
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching bookings', error });
    }
});

// Get All Booking Requests (For Admin)
router.get('/all', async (req, res) => {
    try {
        // ideally add admin auth middleware here
        const bookings = await Booking.find().populate('bus').populate('user').sort({ bookingDate: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all bookings', error });
    }
});

module.exports = router;
