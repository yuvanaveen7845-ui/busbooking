import React, { useState, useEffect } from 'react';
import api from '../api';
import BusCard from '../components/BusCard';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const Home = () => {
    const [buses, setBuses] = useState([]);
    const [search, setSearch] = useState({ from: '', to: '', date: '' });
    const navigate = useNavigate();

    const fetchBuses = async (queryParams = {}) => {
        try {
            // Build query string
            const params = new URLSearchParams(queryParams).toString();
            const url = params ? `/buses/search?${params}` : '/buses/all';
            const res = await api.get(url);
            setBuses(res.data);
        } catch (error) {
            toast.error('Failed to fetch buses');
        }
    };

    useEffect(() => {
        fetchBuses();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchBuses(search);
    };

    const handleBook = async (bus) => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.info('Please login to book a bus');
            navigate('/login');
            return;
        }
        navigate(`/book/${bus._id}`);
    };

    return (
        <div style={{ paddingTop: '2rem' }}>
            <h1 className="heading-title">Find Your Journey</h1>

            {/* Search Bar */}
            <div className="flex-center mb-4">
                <form onSubmit={handleSearch} className="glass-card flex-center" style={{ gap: '15px', padding: '30px', flexWrap: 'wrap', maxWidth: '900px', width: '100%' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <label className="text-muted" style={{ fontSize: '0.8rem', marginLeft: '5px' }}>From</label>
                        <input
                            className="ui-input"
                            placeholder="City"
                            value={search.from}
                            onChange={(e) => setSearch({ ...search, from: e.target.value })}
                        />
                    </div>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <label className="text-muted" style={{ fontSize: '0.8rem', marginLeft: '5px' }}>To</label>
                        <input
                            className="ui-input"
                            placeholder="City"
                            value={search.to}
                            onChange={(e) => setSearch({ ...search, to: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="text-muted" style={{ fontSize: '0.8rem', marginLeft: '5px' }}>Date</label>
                        <input
                            className="ui-input"
                            type="date"
                            value={search.date}
                            onChange={(e) => setSearch({ ...search, date: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', height: '46px', marginTop: 'auto' }}>
                        <button className="btn btn-primary" type="submit" style={{ height: '100%' }}>
                            Search
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => { setSearch({ from: '', to: '', date: '' }); fetchBuses(); }}
                            style={{ height: '100%' }}
                        >
                            Reset
                        </button>
                    </div>
                </form>
            </div>

            {/* Bus List */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem', marginTop: '40px' }}>
                {buses.length > 0 ? (
                    buses.map(bus => (
                        <BusCard key={bus._id} bus={bus} onBook={handleBook} />
                    ))
                ) : (
                    <div className="glass-panel" style={{ textAlign: 'center', gridColumn: '1/-1', color: 'var(--text-muted)', padding: '40px', borderRadius: '16px' }}>
                        <h3 className="text-xl">No buses found</h3>
                        <p>Try adjusting your search criteria.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
