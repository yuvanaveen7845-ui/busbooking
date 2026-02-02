import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };


    return (
        <nav className="navbar">
            <div className="flex-center">
                <Link to="/" style={{ textDecoration: 'none' }}>
                    <h2 className="text-xl" style={{ margin: 0, marginRight: '20px', background: 'linear-gradient(to right, #6c5ce7, #a29bfe)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        YuvaTravels
                    </h2>
                </Link>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <Link to="/" className="nav-link">Home</Link>
                {!token ? (
                    <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Login</Link>
                ) : (
                    <>
                        {user && user.role === 'admin' && <Link to="/admin" className="nav-link">Dashboard</Link>}
                        {user && user.role !== 'admin' && <Link to="/my-bookings" className="nav-link">My Bookings</Link>}
                        <span className="text-muted" style={{ fontSize: '0.9rem' }}>Hi, {user.name}</span>
                        <button
                            onClick={handleLogout}
                            className="btn btn-secondary"
                            style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                        >
                            Logout
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
