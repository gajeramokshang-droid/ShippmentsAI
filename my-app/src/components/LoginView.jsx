import React, { useState } from 'react';

// Mock user store (shared with SignupView via localStorage)
const MOCK_USERS_KEY = 'mockUsers';

export default function LoginView({ onLoginSuccess, onNavigate }) {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));

    try {
      const storedUsers = JSON.parse(localStorage.getItem(MOCK_USERS_KEY) || '[]');
      const user = storedUsers.find(
        u => u.username === credentials.username && u.password === credentials.password
      );

      if (user) {
        // Issue a mock JWT-style token
        const fakeToken = btoa(JSON.stringify({ user: user.username, role: user.role, exp: Date.now() + 3600000 }));
        localStorage.setItem('authToken', fakeToken);
        localStorage.setItem('currentUser', JSON.stringify(user));
        onLoginSuccess();
      } else if (credentials.username === 'admin' && credentials.password === 'admin') {
        // Built-in demo account always works
        const fakeToken = btoa(JSON.stringify({ user: 'admin', role: 'manager', exp: Date.now() + 3600000 }));
        localStorage.setItem('authToken', fakeToken);
        localStorage.setItem('currentUser', JSON.stringify({ username: 'admin', role: 'manager' }));
        onLoginSuccess();
      } else {
        setError('Invalid credentials. Try username: admin / password: admin, or register a new account.');
      }
    } catch (err) {
      setError('Authentication error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '30px', border: '1px solid #e8e8e8', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>🔐 System Authentication</h2>

      {error && <div style={{ color: '#a61d24', background: '#fff1f0', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Username</label>
          <input
            type="text"
            required
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px' }}
            onChange={e => setCredentials({...credentials, username: e.target.value})}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Password</label>
          <input
            type="password"
            required
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px' }}
            onChange={e => setCredentials({...credentials, password: e.target.value})}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: '12px', background: '#1890ff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          {loading ? 'Authenticating Matrix...' : 'Sign In'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', color: '#666' }}>
        New handler? <span onClick={() => onNavigate('signup')} style={{ color: '#1890ff', cursor: 'pointer' }}>Register profile</span>
      </p>
    </div>
  );
}
