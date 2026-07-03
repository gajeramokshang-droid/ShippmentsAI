import React, { useState } from 'react';

const MOCK_USERS_KEY = 'mockUsers';

export default function SignupView({ onNavigate }) {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'driver' });
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    setLoading(true);

    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));

    try {
      const existingUsers = JSON.parse(localStorage.getItem(MOCK_USERS_KEY) || '[]');
      const alreadyExists = existingUsers.find(u => u.username === formData.username);

      if (alreadyExists) {
        setStatusMsg({ type: 'error', text: 'Username already taken. Please choose a different one.' });
      } else {
        const newUser = { ...formData, createdAt: new Date().toISOString() };
        existingUsers.push(newUser);
        localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(existingUsers));
        setStatusMsg({ type: 'success', text: 'Profile established! Redirecting to login...' });
        setTimeout(() => onNavigate('login'), 1500);
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '30px', border: '1px solid #e8e8e8', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>📝 Dispatcher/Driver Provisioning</h2>

      {statusMsg.text && (
        <div style={{
          color: statusMsg.type === 'success' ? '#237804' : '#a61d24',
          background: statusMsg.type === 'success' ? '#f6ffed' : '#fff1f0',
          padding: '10px', borderRadius: '4px', marginBottom: '15px'
        }}>
          {statusMsg.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Username</label>
          <input
            type="text"
            required
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px' }}
            onChange={e => setFormData({...formData, username: e.target.value})}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email Address</label>
          <input
            type="email"
            required
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px' }}
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Password</label>
          <input
            type="password"
            required
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px' }}
            onChange={e => setFormData({...formData, password: e.target.value})}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Operational Profile Role</label>
          <select
            value={formData.role}
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px' }}
            onChange={e => setFormData({...formData, role: e.target.value})}
          >
            <option value="driver">Fleet Dispatch Driver</option>
            <option value="manager">Supply Chain Manager</option>
            <option value="analyst">Data Control Analyst</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: '12px', background: '#52c41a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          {loading ? 'Creating Account Profile...' : 'Complete Registration'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', color: '#666' }}>
        Already indexed? <span onClick={() => onNavigate('login')} style={{ color: '#1890ff', cursor: 'pointer' }}>Login here</span>
      </p>
    </div>
  );
}
