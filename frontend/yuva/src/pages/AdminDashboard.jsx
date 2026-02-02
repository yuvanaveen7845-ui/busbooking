import React, { useState, useEffect } from 'react';
import api from '../api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const navigate = useNavigate();
    // User logic moved to useEffect to prevent render issues

    const [busData, setBusData] = useState({
        name: '', busNumber: '', from: '', to: '', date: '', departureTime: '', features: [], busType: 'Mixed'
    });

    // Layout Configuration State
    const [layout, setLayout] = useState({
        seater: { enabled: true, count: '', price: '' },
        sleeper: { enabled: false, count: '', price: '' },
        semiSleeper: { enabled: false, count: '', price: '' }
    });

    // Create Admin State
    const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '' });

    const handleAdminChange = (e) => {
        setNewAdmin({ ...newAdmin, [e.target.name]: e.target.value });
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/create-admin', newAdmin);
            toast.success('New Admin Created Successfully');
            setNewAdmin({ name: '', email: '', password: '' });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error creating admin');
        }
    };

    const handleChange = (e) => {
        setBusData({ ...busData, [e.target.name]: e.target.value });
    };

    const updateLayout = (type, field, value) => {
        setLayout({ ...layout, [type]: { ...layout[type], [field]: value } });
    };

    const handleFeatureChange = (e) => {
        const { value, checked } = e.target;
        if (checked) {
            setBusData({ ...busData, features: [...busData.features, value] });
        } else {
            setBusData({ ...busData, features: busData.features.filter(f => f !== value) });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Prepare payload
            const payload = { ...busData };
            const layoutConfig = {};
            if (layout.seater.enabled) layoutConfig.seater = layout.seater;
            if (layout.sleeper.enabled) layoutConfig.sleeper = layout.sleeper;
            if (layout.semiSleeper.enabled) layoutConfig.semiSleeper = layout.semiSleeper;

            payload.layoutConfig = layoutConfig;

            await api.post('/buses/add', payload);
            toast.success('Bus added successfully!');

            // Reset
            setBusData({ name: '', busNumber: '', from: '', to: '', date: '', departureTime: '', features: [], busType: 'Mixed' });
            setLayout({
                seater: { enabled: true, count: '', price: '' },
                sleeper: { enabled: false, count: '', price: '' },
                semiSleeper: { enabled: false, count: '', price: '' }
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error adding bus');
        }
    };

    // ... Bus State (keep existing) ...
    const [bookings, setBookings] = useState([]);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }
        fetchBookings();
    }, [navigate]);

    const fetchBookings = async () => {
        try {
            const res = await api.get('/bookings/all');
            setBookings(res.data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch bookings');
        }
    };

    const handleBookingStatus = async (id, status) => {
        try {
            await api.put(`/bookings/status/${id}`, { status });
            toast.success(`Booking ${status}`);
            fetchBookings();
        } catch (error) {
            toast.error('Action failed');
        }
    };

    // Filter bookings
    const pendingBookings = bookings.filter(b => b.status === 'Pending');
    const confirmedBookings = bookings.filter(b => b.status !== 'Pending');

    // ... (Keep handleSubmit and form logic) ...

    return (
        <div style={{ marginTop: '30px' }}>
            <h1 className="heading-title">Admin Dashboard</h1>

            <div className="container grid-cols-2">

                {/* Add Bus Section (Left Column) */}
                <div className="glass-card">
                    <h3 className="text-xl text-center mb-4 text-primary">Add New Bus</h3>
                    {/* ... Existing Form ... */}
                    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        {/* Basic Info */}
                        <div style={{ gridColumn: 'span 2' }} className="text-muted"><strong>Basic Info</strong></div>
                        <input className="ui-input" name="name" placeholder="Bus Name" value={busData.name} onChange={handleChange} required />
                        <input className="ui-input" name="busNumber" placeholder="Bus Number" value={busData.busNumber} onChange={handleChange} required />
                        <input className="ui-input" name="from" placeholder="From" value={busData.from} onChange={handleChange} required />
                        <input className="ui-input" name="to" placeholder="To" value={busData.to} onChange={handleChange} required />
                        <input className="ui-input" name="date" type="date" value={busData.date} onChange={handleChange} required />
                        <input className="ui-input" name="departureTime" type="time" value={busData.departureTime} onChange={handleChange} required />

                        {/* Layout Config */}
                        <div style={{ gridColumn: 'span 2', borderTop: '1px solid var(--glass-border)', paddingTop: '10px', marginTop: '10px' }} className="text-muted">
                            <strong>Seat Configuration</strong>
                        </div>

                        {/* Seater Config */}
                        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '5px' }}>
                            <label style={{ width: '120px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={layout.seater.enabled} onChange={(e) => updateLayout('seater', 'enabled', e.target.checked)} /> Seater
                            </label>
                            {layout.seater.enabled && (
                                <>
                                    <input className="ui-input" type="number" placeholder="Count" value={layout.seater.count} onChange={(e) => updateLayout('seater', 'count', e.target.value)} style={{ width: '80px', padding: '0.4rem' }} />
                                    <input className="ui-input" type="number" placeholder="Price" value={layout.seater.price} onChange={(e) => updateLayout('seater', 'price', e.target.value)} style={{ width: '80px', padding: '0.4rem' }} />
                                </>
                            )}
                        </div>

                        {/* Sleeper Config */}
                        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '5px' }}>
                            <label style={{ width: '120px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={layout.sleeper.enabled} onChange={(e) => updateLayout('sleeper', 'enabled', e.target.checked)} /> Sleeper
                            </label>
                            {layout.sleeper.enabled && (
                                <>
                                    <input className="ui-input" type="number" placeholder="Count" value={layout.sleeper.count} onChange={(e) => updateLayout('sleeper', 'count', e.target.value)} style={{ width: '80px', padding: '0.4rem' }} />
                                    <input className="ui-input" type="number" placeholder="Price" value={layout.sleeper.price} onChange={(e) => updateLayout('sleeper', 'price', e.target.value)} style={{ width: '80px', padding: '0.4rem' }} />
                                </>
                            )}
                        </div>

                        {/* Semi-Sleeper Config */}
                        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '5px' }}>
                            <label style={{ width: '120px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={layout.semiSleeper.enabled} onChange={(e) => updateLayout('semiSleeper', 'enabled', e.target.checked)} /> Semi-Sleeper
                            </label>
                            {layout.semiSleeper.enabled && (
                                <>
                                    <input className="ui-input" type="number" placeholder="Count" value={layout.semiSleeper.count} onChange={(e) => updateLayout('semiSleeper', 'count', e.target.value)} style={{ width: '80px', padding: '0.4rem' }} />
                                    <input className="ui-input" type="number" placeholder="Price" value={layout.semiSleeper.price} onChange={(e) => updateLayout('semiSleeper', 'price', e.target.value)} style={{ width: '80px', padding: '0.4rem' }} />
                                </>
                            )}
                        </div>

                        <div style={{ gridColumn: 'span 2', color: 'var(--text-muted)' }}>
                            <label>Features: </label>
                            <div style={{ display: 'flex', gap: '15px', marginTop: '5px', flexWrap: 'wrap' }}>
                                {['AC', 'WiFi', 'Charging Point', 'Water Bottle', 'Blanket'].map(feature => (
                                    <label key={feature} style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                                        <input type="checkbox" value={feature} checked={busData.features.includes(feature)} onChange={handleFeatureChange} />
                                        {feature}
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
                            <button className="btn btn-primary w-full" type="submit">Add Bus</button>
                        </div>
                    </form>
                </div>

                {/* Create Admin Section (Left Column - Below Add Bus) */}
                <div className="glass-card" style={{ marginTop: '20px' }}>
                    <h3 className="text-xl text-center mb-4 text-primary">Create New Admin</h3>
                    <form onSubmit={handleCreateAdmin} className="flex-col gap-4">
                        <input className="ui-input" name="name" placeholder="Admin Name" value={newAdmin.name} onChange={handleAdminChange} required />
                        <input className="ui-input" name="email" type="email" placeholder="Admin Email" value={newAdmin.email} onChange={handleAdminChange} required />
                        <input className="ui-input" name="password" type="password" placeholder="Password" value={newAdmin.password} onChange={handleAdminChange} required />
                        <button className="btn btn-primary w-full mt-2" type="submit">Create Admin</button>
                    </form>
                </div>

                {/* Right Column: Settings & Bookings */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

                    {/* Pending Bookings */}
                    <div className="glass-card">
                        <h3 className="text-lg mb-4 text-warning">Pending Approvals ({pendingBookings.length})</h3>
                        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            {pendingBookings.map(booking => (
                                <div key={booking._id} style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px', marginBottom: '10px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <strong>{booking.bus?.name || 'Unknown Bus'}</strong>
                                        <span className="text-muted">{new Date(booking.bookingDate).toLocaleDateString()}</span>
                                    </div>
                                    <div style={{ fontSize: '13px', marginTop: '5px', color: 'var(--text-muted)' }}>
                                        <p><strong>Passenger: {booking.passengerName}</strong></p>
                                        <p>Booked By: {booking.user?.name}</p>
                                        <p>Mobile: {booking.mobile || 'N/A'}</p>
                                        <p>Seats: {booking.seatNumbers?.join(', ') || 'N/A'}</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                        <button className="btn btn-success" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleBookingStatus(booking._id, 'Confirmed')}>Approve</button>
                                        <button className="btn btn-danger" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleBookingStatus(booking._id, 'Rejected')}>Reject</button>
                                    </div>
                                </div>
                            ))}
                            {pendingBookings.length === 0 && <p className="text-muted text-center">No pending approvals</p>}
                        </div>
                    </div>

                    {/* Recent Bookings History */}
                    <div className="glass-card">
                        <h3 className="text-lg mb-4">Recent Bookings</h3>
                        <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                            {confirmedBookings.map(booking => (
                                <div key={booking._id} style={{ borderBottom: '1px solid var(--glass-border)', padding: '10px 0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>{booking.bus?.name} ({booking.seatNumbers?.join(', ') || 'N/A'})</span>
                                        <span style={{ color: booking.status === 'Confirmed' ? 'var(--success)' : 'var(--danger)' }}>{booking.status}</span>
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>By: {booking.user?.name}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
