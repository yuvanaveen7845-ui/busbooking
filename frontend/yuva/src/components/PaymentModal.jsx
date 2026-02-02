import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const PaymentModal = ({ amount, onClose, onSuccess, bus, seats, userDetails }) => {
    const [method, setMethod] = useState('card');
    const [loading, setLoading] = useState(false);

    // Coupon State
    const [coupon, setCoupon] = useState('');
    const [discount, setDiscount] = useState(0);
    const [finalAmount, setFinalAmount] = useState(amount);

    useEffect(() => {
        setFinalAmount(amount - discount);
    }, [amount, discount]);

    const handleApplyCoupon = () => {
        if (coupon.toUpperCase() === 'YUVA10') {
            const disc = Math.round(amount * 0.1);
            setDiscount(disc);
            toast.success('Coupon Applied! You saved ₹' + disc);
        } else {
            setDiscount(0);
            toast.error('Invalid Coupon Code');
        }
    };

    const handlePayment = (e) => {
        e.preventDefault();
        setLoading(true);

        // Simulate network delay
        setTimeout(() => {
            setLoading(false);
            onSuccess(); // We pass original amount logic to backend, or potentially update backend to accept paidAmount
        }, 2000);
    };

    const QRCode = () => (
        <div style={{ textAlign: 'center', margin: '20px 0' }}>
            <div style={{ background: 'white', padding: '10px', display: 'inline-block', borderRadius: '8px' }}>
                {/* Simple QR placeholder */}
                <svg width="150" height="150" viewBox="0 0 100 100">
                    <rect width="100" height="100" fill="white" />
                    <path d="M10 10 h30 v30 h-30 z M50 10 h30 v30 h-30 z M10 50 h30 v30 h-30 z M55 55 h20 v20 h-20 z" fill="black" />
                    <rect x="20" y="20" width="10" height="10" fill="black" />
                    <rect x="60" y="20" width="10" height="10" fill="black" />
                    <rect x="20" y="60" width="10" height="10" fill="black" />
                </svg>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#636e72' }}>Scan to Pay</p>
        </div>
    );

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000
        }}>
            <div className="glass-card" style={{ width: '700px', display: 'flex', padding: '0', overflow: 'hidden', background: '#f8f9fa', color: '#333', borderRadius: '12px' }}>

                {/* Left: Summary */}
                <div style={{ width: '250px', background: '#2d3436', color: 'white', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <h4 style={{ marginBottom: '20px', color: '#bdc3c7', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Order Summary</h4>

                    <div style={{ marginBottom: '15px' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#b2bec3' }}>Bus</p>
                        <p style={{ margin: 0, fontWeight: 'bold' }}>{bus?.name || 'Bus Name'}</p>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#b2bec3' }}>Route</p>
                        <p style={{ margin: 0, fontWeight: 'bold' }}>{bus?.from} ➝ {bus?.to}</p>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#b2bec3' }}>Passenger</p>
                        <p style={{ margin: 0, fontWeight: 'bold' }}>{userDetails?.passengerName}</p>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#b2bec3' }}>Seats ({seats?.length})</p>
                        <p style={{ margin: 0, fontWeight: 'bold' }}>{seats?.join(', ')}</p>
                    </div>

                    <div style={{ marginTop: 'auto', borderTop: '1px solid #636e72', paddingTop: '15px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.9rem' }}>
                            <span>Subtotal</span>
                            <span>₹{amount}</span>
                        </div>
                        {discount > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.9rem', color: '#00cec9' }}>
                                <span>Discount</span>
                                <span>-₹{discount}</span>
                            </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold' }}>
                            <span>Total</span>
                            <span>₹{finalAmount}</span>
                        </div>
                    </div>
                </div>

                {/* Right: Payment */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {/* Header */}
                    <div style={{ padding: '20px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, fontWeight: '600', color: '#2d3436' }}>Payment Details</h3>
                        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#636e72' }}>&times;</button>
                    </div>

                    <div style={{ display: 'flex', flex: 1 }}>
                        {/* Methods Sidebar */}
                        <div style={{ width: '130px', background: '#fff', borderRight: '1px solid #eee' }}>
                            {['card', 'upi', 'netbanking'].map(m => (
                                <div
                                    key={m}
                                    onClick={() => setMethod(m)}
                                    style={{
                                        padding: '15px', cursor: 'pointer', textTransform: 'capitalize',
                                        background: method === m ? '#f5f6fa' : 'transparent',
                                        borderLeft: method === m ? '3px solid #6c5ce7' : '3px solid transparent',
                                        fontWeight: method === m ? 'bold' : 'normal',
                                        color: method === m ? '#6c5ce7' : '#636e72'
                                    }}
                                >
                                    {m === 'netbanking' ? 'Net Banking' : m.toUpperCase()}
                                </div>
                            ))}
                        </div>

                        {/* Content Area */}
                        <div style={{ flex: 1, padding: '25px', position: 'relative' }}>
                            <form onSubmit={handlePayment}>
                                {method === 'card' && (
                                    <div className="flex-col gap-4">
                                        <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#333' }}>Card Number</label>
                                        <input className="ui-input" style={{ width: '-webkit-fill-available', background: '#f5f6fa', border: '1px solid #dcdde1', color: '#333' }} placeholder="0000 0000 0000 0000" required pattern="\d{16}" title="Enter 16 digit dummy number" />

                                        <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                                            <div style={{ flex: 1 }}>
                                                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#333' }}>Expiry</label>
                                                <input className="ui-input" style={{ width: '-webkit-fill-available', background: '#f5f6fa', border: '1px solid #dcdde1', color: '#333' }} placeholder="MM/YY" required />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#333' }}>CVV</label>
                                                <input className="ui-input" style={{ width: '-webkit-fill-available', background: '#f5f6fa', border: '1px solid #dcdde1', color: '#333' }} type="password" placeholder="123" required pattern="\d{3}" maxLength="3" />
                                            </div>
                                        </div>

                                        <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#333', marginTop: '15px' }}>Card Holder</label>
                                        <input className="ui-input" style={{ width: '-webkit-fill-available', background: '#f5f6fa', border: '1px solid #dcdde1', color: '#333' }} placeholder="John Doe" required />
                                    </div>
                                )}

                                {method === 'upi' && (
                                    <div className="flex-col gap-4">
                                        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                                            <button type="button" onClick={() => setMethod('upi')} className="btn" style={{ flex: 1, border: '1px solid #6c5ce7', background: '#e0e0f8', color: '#6c5ce7' }}>UPI ID</button>
                                            <button type="button" onClick={() => setMethod('upi-qr')} className="btn" style={{ flex: 1, border: '1px solid #dfe6e9', color: '#636e72' }}>Show QR Code</button>
                                        </div>
                                        <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#333' }}>Enter UPI ID</label>
                                        <input className="ui-input" style={{ width: '-webkit-fill-available', background: '#f5f6fa', border: '1px solid #dcdde1', color: '#333' }} placeholder="username@bank" required />
                                        <p style={{ fontSize: '0.8rem', color: '#636e72', marginTop: '5px' }}>Securely pay using any UPI app.</p>
                                    </div>
                                )}

                                {method === 'upi-qr' && (
                                    <div className="flex-col gap-4">
                                        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                                            <button type="button" onClick={() => setMethod('upi')} className="btn" style={{ flex: 1, border: '1px solid #dfe6e9', color: '#636e72' }}>UPI ID</button>
                                            <button type="button" onClick={() => setMethod('upi-qr')} className="btn" style={{ flex: 1, border: '1px solid #6c5ce7', background: '#e0e0f8', color: '#6c5ce7' }}>Show QR Code</button>
                                        </div>
                                        <QRCode />
                                    </div>
                                )}

                                {method === 'netbanking' && (
                                    <div className="flex-col gap-4">
                                        <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#333' }}>Choose Bank</label>
                                        <select className="ui-input" style={{ width: '100%', background: '#f5f6fa', border: '1px solid #dcdde1', color: '#333', padding: '10px' }}>
                                            <option>HDFC Bank</option>
                                            <option>SBI</option>
                                            <option>ICICI Bank</option>
                                            <option>Axis Bank</option>
                                            <option>Kotak Mahindra Bank</option>
                                        </select>
                                    </div>
                                )}

                                <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#6c5ce7' }}>Have a coupon?</label>
                                    <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                                        <input
                                            value={coupon}
                                            onChange={(e) => setCoupon(e.target.value)}
                                            style={{ flex: 1, padding: '8px', border: '1px solid #dcdde1', borderRadius: '5px' }}
                                            placeholder="Enter Code (Check 'YUVA10')"
                                        />
                                        <button type="button" onClick={handleApplyCoupon} style={{ padding: '8px 15px', background: '#2d3436', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Apply</button>
                                    </div>
                                </div>

                                <button type="submit" className="btn btn-primary w-full" style={{ marginTop: '20px', background: '#6c5ce7', height: '50px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1rem' }} disabled={loading}>
                                    {loading ? (
                                        <div style={{ width: '25px', height: '25px', border: '2px solid white', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                    ) : (
                                        `Pay ₹${finalAmount}`
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <style>
                {`
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                .ui-input::placeholder { color: #a4b0be; }
                `}
            </style>
        </div>
    );
};

export default PaymentModal;
