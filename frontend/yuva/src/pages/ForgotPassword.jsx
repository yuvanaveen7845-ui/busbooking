import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [demoLink, setDemoLink] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setDemoLink(null);
        try {
            const { data } = await api.post('/auth/forgot-password', { email });
            toast.success(data.message);
            if (data.demoLink) {
                setDemoLink(data.demoLink);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send reset email');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-center" style={{ minHeight: '80vh' }}>
            <div className="glass-card" style={{ width: '400px' }}>
                <h2 className="text-center mb-4 text-primary">Forgot Password</h2>
                <p style={{ textAlign: 'center', marginBottom: '20px', color: '#b2bec3' }}>
                    Enter your email address and we'll send you a link to reset your password.
                </p>

                <form onSubmit={handleSubmit} className="flex-col gap-4">
                    <input
                        type="email"
                        className="ui-input"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Sending...' : 'Send Reset Link'}
                    </button>

                    {demoLink && (
                        <div style={{ marginTop: '15px', padding: '10px', background: 'rgba(108, 92, 231, 0.1)', borderRadius: '8px', border: '1px dashed #6c5ce7' }}>
                            <p style={{ fontSize: '0.8rem', color: '#a29bfe', marginBottom: '5px' }}>Demo Mode Enabled:</p>
                            <a href={demoLink} style={{ color: '#6c5ce7', fontWeight: 'bold', wordBreak: 'break-all' }}>
                                Click here to Reset Password
                            </a>
                        </div>
                    )}

                    <div className="text-center mt-3">
                        <Link to="/login" className="text-secondary text-sm">Back to Login</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ForgotPassword;
