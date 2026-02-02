import React, { useState, useEffect } from 'react';
import api from '../api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchBookings = async () => {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) {
                navigate('/login');
                return;
            }

            try {
                // Use user.id or user._id depending on how it's stored. 
                // Using a safe fallback or just checking what's in localStorage usually. 
                // Backend expects /user/:userId
                const res = await api.get(`/bookings/user/${user._id || user.id}`);
                setBookings(res.data);
            } catch (error) {
                toast.error('Failed to fetch your bookings');
            }
        };

        fetchBookings();
    }, [navigate]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Confirmed': return 'var(--success)';
            case 'Rejected': return 'var(--danger)';
            default: return 'var(--warning)';
        }
    };

    return (
        <div style={{ marginTop: '30px' }}>
            <h1 className="heading-title">My Bookings</h1>

            <div className="container">
                <div className="glass-card">
                    {bookings.length > 0 ? (
                        <div style={{ display: 'grid', gap: '15px' }}>
                            {bookings.map(booking => (
                                <div key={booking._id} style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    padding: '20px',
                                    borderRadius: '12px',
                                    border: '1px solid var(--glass-border)',
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '15px'
                                }}>
                                    <div>
                                        <h3 className="text-xl text-primary">{booking.bus?.name || 'Bus details unavailable'}</h3>
                                        <div className="text-muted" style={{ fontSize: '0.9rem', marginTop: '5px' }}>
                                            <p>Date: {new Date(booking.bookingDate).toLocaleDateString()}</p>
                                            <p>Seats: {booking.seatNumbers?.join(', ')}</p>
                                        </div>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{
                                            display: 'inline-block',
                                            padding: '5px 15px',
                                            borderRadius: '20px',
                                            background: `rgba(0,0,0,0.2)`,
                                            border: `1px solid ${getStatusColor(booking.status)}`,
                                            color: getStatusColor(booking.status),
                                            fontWeight: 'bold',
                                            marginBottom: '5px'
                                        }}>
                                            {booking.status}
                                        </div>
                                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                                            Booked on: {new Date(booking.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-muted" style={{ padding: '40px' }}>
                            <h3 className="text-xl">No bookings yet</h3>
                            <p className="mt-4">Book your first journey today!</p>
                            <button className="btn btn-primary mt-4" onClick={() => navigate('/')}>Find Buses</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyBookings;
