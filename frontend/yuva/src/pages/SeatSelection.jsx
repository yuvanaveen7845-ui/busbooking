import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { toast } from 'react-toastify';
import PaymentModal from '../components/PaymentModal';

const SeatSelection = () => {
    const { busId } = useParams();
    const navigate = useNavigate();
    const [bus, setBus] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);

    // Auth check
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!token) {
            toast.info('Please login to book seats');
            navigate('/login');
            return;
        }

        const fetchBus = async () => {
            try {
                // Ideally, we might need a specific 'get by id' route or find in list.
                // Assuming we can re-use the search or create a get-one pattern.
                // Since our backend doesn't have explicit get-by-id public route in busRoutes (only internal logic),
                // we might need to fetch all and find, OR simpler: assume /all returns it.
                // Actually, let's fix backend if needed. checking busRoutes.js...
                // Wait, bookingRoutes has findById internal, but busRoutes only has /all and /search.
                // I should probably add a get-by-id endpoint to backend or filter from /all here. 
                // For efficiency, I will try to find it in the all list or search by ID if I implement it.
                // For now, I'll fetch all and find. Not optimal but works for small app.
                // BETTER: I will quickly add a get-by-id route in the Backend Step if I missed it, BUT
                // checking busRoutes.js again... it does NOT have get by ID. 
                // I will maintain valid state by adding it to busRoutes.js via "run_command" or editing it, 
                // OR just use client side filtering. 
                // Let's use client side filtering from "all" for now to save tool calls, as it's a beginner project.

                const res = await api.get('/buses/all');
                const foundBus = res.data.find(b => b._id === busId);

                if (foundBus) {
                    setBus(foundBus);
                } else {
                    toast.error('Bus not found');
                    navigate('/');
                }
            } catch (error) {
                toast.error('Failed to load bus details');
            }
        };

        fetchBus();
    }, [busId, navigate, token]);

    const toggleSeat = (seatNumber) => {
        if (selectedSeats.includes(seatNumber)) {
            setSelectedSeats(selectedSeats.filter(s => s !== seatNumber));
        } else {
            setSelectedSeats([...selectedSeats, seatNumber]);
        }
    };

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [userDetails, setUserDetails] = useState({
        passengerName: (user && user.name) || '',
        mobile: '',
        email: (user && user.email) || '',
    });

    // Payment Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    const handlePaymentSuccess = async () => {
        try {
            await api.post('/bookings/book', {
                userId: user.id || user._id,
                busId: bus._id,
                seats: selectedSeats,
                mobile: userDetails.mobile,
                email: userDetails.email,
                aadhar: userDetails.aadhar,
                passengerName: userDetails.passengerName,
                paymentId: "demo_pay_" + Date.now(),
                orderId: "demo_order_" + Date.now(),
                signature: "demo_sig_" + Date.now()
            });
            setShowPaymentModal(false);
            toast.success('Payment Successful! Booking Confirmed.');
            navigate('/my-bookings');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Booking Failed');
        }
    };

    const handleConfirmBooking = () => {
        if (selectedSeats.length === 0) {
            toast.error('Please select at least one seat');
            return;
        }
        setShowModal(true);
    };

    // Load Razorpay Script
    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const submitBooking = async (e) => {
        e.preventDefault();

        try {
            // 1. Load Script
            const res = await loadRazorpay();
            if (!res) {
                toast.error('Razorpay SDK failed to load. Are you online?');
                return;
            }

            // 2. Create Order
            const orderRes = await api.post('/bookings/payment/order', { amount: totalPrice });
            const orderData = orderRes.data;

            const RAZORPAY_KEY_ID = "rzp_test_12345678901234"; // Placeholder

            // DEMO MODE CHECK: If using placeholder, mock the flow
            if (RAZORPAY_KEY_ID === "rzp_test_12345678901234") {
                // Open Custom Demo Modal
                setShowPaymentModal(true);
                return;
            }

            const options = {
                key: RAZORPAY_KEY_ID,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "YuvaTravels",
                description: "Bus Booking Transaction",
                order_id: orderData.id,
                handler: async function (response) {
                    try {
                        await api.post('/bookings/book', {
                            userId: user.id || user._id,
                            busId: bus._id,
                            seats: selectedSeats,
                            mobile: userDetails.mobile,
                            email: userDetails.email,
                            aadhar: userDetails.aadhar,
                            passengerName: userDetails.passengerName,
                            paymentId: response.razorpay_payment_id,
                            orderId: response.razorpay_order_id,
                            signature: response.razorpay_signature
                        });
                        toast.success('Payment Successful! Booking Confirmed.');
                        navigate('/my-bookings');
                    } catch (err) {
                        toast.error('Payment verified but booking failed. Contact support.');
                    }
                },
                prefill: {
                    name: userDetails.passengerName,
                    email: userDetails.email,
                    contact: userDetails.mobile
                },
                theme: {
                    color: "#6c5ce7"
                }
            };

            const rzp1 = new window.Razorpay(options);
            rzp1.on('payment.failed', function (response) {
                toast.error(response.error.description);
            });
            rzp1.open();

        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Booking Initialization Failed');
        }
    };

    if (!bus) return <div style={{ color: 'white', textAlign: 'center', marginTop: '50px' }}>Loading...</div>;

    // Total Calculation
    const totalPrice = selectedSeats.reduce((acc, seatNum) => {
        const seat = bus.seats.find(s => s.number === seatNum);
        return acc + (seat ? seat.price : 0);
    }, 0);


    // Seat Icon Component (Enhanced)
    const SeatIcon = ({ status, type, seatNumber }) => {
        let color = '#dfe6e9'; // Available
        if (status === 'booked') color = '#fab1a0';
        if (status === 'selected') color = '#74b9ff';

        // Sleeper (Horizontal)
        if (type === 'Sleeper') {
            return (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: status === 'booked' ? 'not-allowed' : 'pointer' }} title={`Sleeper - ${seatNumber}`}>
                    <div style={{ width: '80px', height: '35px', background: color, border: '2px solid #636e72', borderRadius: '5px', position: 'relative' }}>
                        <div style={{ width: '15px', height: '31px', background: 'rgba(0,0,0,0.1)', position: 'absolute', right: 0, top: 0, borderTopRightRadius: '3px', borderBottomRightRadius: '3px' }}></div>
                    </div>
                    <span style={{ fontSize: '10px', marginTop: '2px', fontWeight: 'bold', color: '#636e72' }}>{seatNumber}</span>
                </div>
            );
        }

        // Semi-Sleeper (Wider Chair)
        if (type === 'Semi-Sleeper') {
            return (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: status === 'booked' ? 'not-allowed' : 'pointer' }} title={`Semi - ${seatNumber}`}>
                    <svg width="45" height="45" viewBox="0 0 100 100" fill="none">
                        <rect x="10" y="5" width="80" height="25" rx="5" fill={color} stroke="#636e72" strokeWidth="2" />
                        <rect x="5" y="35" width="90" height="50" rx="10" fill={color} stroke="#636e72" strokeWidth="2" />
                        <rect x="0" y="40" width="10" height="40" rx="2" fill="#b2bec3" />
                        <rect x="90" y="40" width="10" height="40" rx="2" fill="#b2bec3" />
                    </svg>
                    <span style={{ fontSize: '11px', marginTop: '2px', fontWeight: 'bold', color: '#636e72' }}>{seatNumber}</span>
                </div>
            );
        }

        // Standard Seater
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: status === 'booked' ? 'not-allowed' : 'pointer' }} title={`Seat - ${seatNumber}`}>
                <svg width="35" height="35" viewBox="0 0 100 100" fill="none">
                    <rect x="15" y="10" width="70" height="20" rx="5" fill={color} stroke="#636e72" strokeWidth="2" />
                    <rect x="10" y="35" width="80" height="50" rx="10" fill={color} stroke="#636e72" strokeWidth="2" />
                    <rect x="5" y="40" width="10" height="40" rx="2" fill="#b2bec3" />
                    <rect x="85" y="40" width="10" height="40" rx="2" fill="#b2bec3" />
                </svg>
                <span style={{ fontSize: '11px', marginTop: '2px', fontWeight: 'bold', color: '#636e72' }}>{seatNumber}</span>
            </div>
        );
    };

    return (
        <div style={{ marginTop: '30px' }}>
            <h1 className="heading-title">Select Seats for {bus.name}</h1>

            <div className="glass-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
                    <span className="text-xl"><strong>Type:</strong> <span className="text-primary">{bus.busType}</span></span>
                    <span className="text-xl"><strong>Starting From:</strong> <span className="text-success">${bus.price}</span></span>
                </div>

                {/* Bus Outline */}
                <div style={{
                    border: '3px solid #636e72',
                    borderRadius: '20px 20px 5px 5px',
                    padding: '20px',
                    margin: '0 auto',
                    backgroundColor: 'rgba(255,255,255,0.9)',
                    position: 'relative',
                    maxWidth: '400px'
                }}>

                    {/* Driver */}
                    <div style={{ textAlign: 'right', marginBottom: '20px', borderBottom: '2px dashed #b2bec3', paddingBottom: '10px' }}>
                        <span style={{ fontSize: '12px', color: '#636e72' }}>Driver 🟢</span>
                    </div>

                    {/* Lower Deck (Seaters/Semi) */}
                    {(bus.seats.some(s => s.deck === 'Lower') || !bus.seats[0].deck) && (
                        <div style={{ marginBottom: '30px' }}>
                            <h4 style={{ color: '#636e72', textAlign: 'center', marginBottom: '10px' }}>Lower Deck</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', justifyContent: 'center' }}>
                                {bus.seats.filter(s => s.deck === 'Lower' || !s.deck).map(seat => {
                                    let status = 'available';
                                    if (seat.isBooked) status = 'booked';
                                    else if (selectedSeats.includes(seat.number)) status = 'selected';
                                    return (
                                        <div key={seat.number} onClick={() => !seat.isBooked && toggleSeat(seat.number)} style={{ marginRight: (seat.number.replace(/\D/g, '') % 4 === 2) ? '20px' : '0' }}>
                                            <SeatIcon status={status} type={seat.type} seatNumber={seat.number} />
                                            <div style={{ fontSize: '10px', textAlign: 'center', color: '#555' }}>${seat.price}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Upper Deck (Sleepers) */}
                    {bus.seats.some(s => s.deck === 'Upper') && (
                        <div>
                            <h4 style={{ color: '#636e72', textAlign: 'center', marginBottom: '10px', borderTop: '2px dashed #ccc', paddingTop: '10px' }}>Upper Deck</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {bus.seats.filter(s => s.deck === 'Upper').map(seat => {
                                    let status = 'available';
                                    if (seat.isBooked) status = 'booked';
                                    else if (selectedSeats.includes(seat.number)) status = 'selected';
                                    return (
                                        <div key={seat.number} onClick={() => !seat.isBooked && toggleSeat(seat.number)}>
                                            <SeatIcon status={status} type={seat.type} seatNumber={seat.number} />
                                            <div style={{ fontSize: '10px', textAlign: 'center', color: '#555' }}>${seat.price}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '20px', marginTop: '20px' }}>
                    <div>
                        <h3 className="text-xl">Total: <span className="text-success">${totalPrice}</span></h3>
                    </div>
                    <button className="btn btn-primary" onClick={handleConfirmBooking}>
                        Confirm Booking
                    </button>
                </div>
            </div>

            {/* User Details Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="glass-card" style={{ width: '400px', padding: '30px', background: 'var(--bg-dark)', border: '1px solid var(--primary)' }}>
                        <h2 className="text-center mb-4 text-primary">Passenger Details</h2>
                        <form onSubmit={submitBooking} className="flex-col gap-4">
                            <input
                                className="ui-input"
                                placeholder="Passenger Name"
                                value={userDetails.passengerName}
                                onChange={(e) => setUserDetails({ ...userDetails, passengerName: e.target.value })}
                                required
                            />
                            <input
                                className="ui-input"
                                placeholder="Mobile Number"
                                value={userDetails.mobile}
                                onChange={(e) => setUserDetails({ ...userDetails, mobile: e.target.value })}
                                required
                            />
                            <input
                                className="ui-input"
                                placeholder="Email ID"
                                value={userDetails.email}
                                onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
                                type="email"
                                required
                            />
                            <input
                                className="ui-input"
                                placeholder="Aadhar Card Number"
                                value={userDetails.aadhar}
                                onChange={(e) => setUserDetails({ ...userDetails, aadhar: e.target.value })}
                                required
                            />

                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button className="btn btn-primary" style={{ flex: 1 }} type="submit">Pay & Book</button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ flex: 1 }}
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Demo Payment Modal */}
            {showPaymentModal && (
                <PaymentModal
                    amount={totalPrice}
                    onClose={() => setShowPaymentModal(false)}
                    onSuccess={handlePaymentSuccess}
                    bus={bus}
                    seats={selectedSeats}
                    userDetails={userDetails}
                />
            )}
        </div>
    );
};

export default SeatSelection;
