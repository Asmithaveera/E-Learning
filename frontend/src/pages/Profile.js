import React, { useState } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function Profile({ user, setUser }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setError('');
    try {
      const res = await axios.put(`${API}/api/auth/profile`, { name, email }, { headers: { Authorization: `Bearer ${token}` } });
      const updated = { ...user, ...res.data.user };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
      setMsg('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 520, paddingTop: 40 }}>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your account information</p>
      </div>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: '1.8rem', fontWeight: 700 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <span className={`badge ${user?.role}`}>{user?.role}</span>
        </div>
        {msg && <div className="alert success">{msg}</div>}
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <button className="btn full" type="submit">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
