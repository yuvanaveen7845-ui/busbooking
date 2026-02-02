import React from 'react';

const BusCard = ({ bus, onBook }) => {
    return (
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="text-lg" style={{ color: 'var(--secondary)' }}>{bus.name}</h3>
                <span className="text-muted" style={{ fontSize: '0.9rem' }}>{bus.busNumber}</span>
            </div>

            <div className="bus-details">
                <div className="bus-route" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px 0' }}>
                    <div>
                        <div className="text-xl">{bus.departureTime}</div>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{bus.from}</div>
                    </div>
                    <div className="duration text-center" style={{ flex: 1, padding: '0 10px' }}>
                        <div style={{ borderTop: '1px dashed var(--text-muted)', height: '1px', width: '100%', position: 'relative', top: '10px' }}></div>
                        <span style={{ background: 'var(--glass-bg)', padding: '0 5px', fontSize: '0.8rem', position: 'relative', color: 'var(--text-muted)' }}>
                            {bus.date}
                        </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div className="text-xl">--:--</div>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{bus.to}</div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '15px 0' }}>
                    {bus.features && bus.features.map((feature, index) => (
                        <span key={index} style={{ fontSize: '11px', background: 'rgba(108, 92, 231, 0.2)', color: '#a29bfe', padding: '4px 8px', borderRadius: '6px' }}>
                            {feature}
                        </span>
                    ))}
                    <span style={{ fontSize: '11px', background: 'rgba(0, 206, 201, 0.2)', color: '#81ecec', padding: '4px 8px', borderRadius: '6px' }}>
                        {bus.busType}
                    </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <div>
                        <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--success)' }}>${bus.price}</span>
                        <div style={{ fontSize: '0.8rem', color: bus.capacity > 5 ? 'var(--text-muted)' : 'var(--danger)' }}>
                            {bus.capacity} Seats Left
                        </div>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={() => onBook(bus)}
                    >
                        Select Seats
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BusCard;
