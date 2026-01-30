import React from 'react';
import { LogOut, Shield, User, Home, Send } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
    return (
        <nav className="nav">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Shield size={32} color="#6366f1" />
                <h2 style={{ letterSpacing: '-0.5px' }}>Nexus<span style={{ color: '#6366f1' }}>Bank</span></h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                <div style={{ display: 'flex', gap: '1.5rem', marginRight: '2rem' }}>
                    <Link to="/" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Home size={18} /> Dashboard
                    </Link>
                    {user.role === 'CUSTOMER' && (
                        <Link to="/transfer" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Send size={18} /> Transfer
                        </Link>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User size={18} color="#94a3b8" />
                    <span style={{ fontWeight: '500' }}>{user.username}</span>
                    <span className="badge badge-pending" style={{ fontSize: '0.65rem' }}>{user.role}</span>
                </div>
                <button onClick={onLogout} className="btn" style={{ background: 'transparent', color: '#ef4444', padding: '0.5rem' }}>
                    <LogOut size={20} />
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
