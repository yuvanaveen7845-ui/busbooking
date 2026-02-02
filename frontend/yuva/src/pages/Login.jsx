import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'user' // default
    });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isRegister) {
                await api.post('/auth/register', formData);
                toast.success('Registration successful! Please login.');
                setIsRegister(false);
            } else {
                const res = await api.post('/auth/login', {
                    email: formData.email,
                    password: formData.password
                });
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));
                toast.success('Login successful!');
                navigate('/');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Something went wrong');
        }
    };

    return (
        <div className="flex-center" style={{ minHeight: '80vh' }}>
            <div className="glass-card" style={{ width: '100%', maxWidth: '400px', textAlign: 'center', padding: '40px' }}>
                <h2 className="heading-title" style={{ fontSize: '2rem', marginBottom: '10px' }}>
                    {isRegister ? 'Create Account' : 'Welcome Back'}
                </h2>
                <p className="text-muted" style={{ marginBottom: '30px' }}>
                    {isRegister ? 'Join us for a seamless travel experience' : 'Login to access your bookings'}
                </p>

                <form onSubmit={handleSubmit} className="flex-col gap-4">
                    {isRegister && (
                        <input
                            className="ui-input"
                            type="text"
                            name="name"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    )}
                    <input
                        className="ui-input"
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                    <input
                        className="ui-input"
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />


                    <button className="btn btn-primary w-full mt-4" type="submit">
                        {isRegister ? 'Sign Up' : 'Log In'}
                    </button>

                    {!isRegister && (
                        <div className="text-center mt-3">
                            <Link to="/forgot-password" style={{ color: '#a29bfe', fontSize: '0.9rem', textDecoration: 'none' }}>Forgot Password?</Link>
                        </div>
                    )}
                </form>
                <div className="mt-4">
                    <p className="text-muted cursor-pointer" onClick={() => setIsRegister(!isRegister)} style={{ fontSize: '0.9rem' }}>
                        {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                        <span className="text-primary" style={{ fontWeight: 'bold' }}>{isRegister ? 'Login' : 'Sign Up'}</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
