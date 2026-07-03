import React from 'react';

export default function HomeView({ onNavigate }) {
  const isAuthenticated = !!localStorage.getItem('authToken');

  return (
    <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h1>🚀 Global Supply Chain &amp; Logistics Control Center</h1>
      <p style={{ color: '#666', fontSize: '18px', maxWidth: '600px', margin: '20px auto' }}>
        Real-time telemetry, pathfinding route optimization, and AI-driven risk fusion modeling at your fingertips.
      </p>

      <hr style={{ border: '0', borderTop: '1px solid #eee', margin: '40px 0' }} />

      {isAuthenticated ? (
        <div>
          <div style={{ padding: '15px', background: '#e6f7ff', color: '#1890ff', display: 'inline-block', borderRadius: '4px', marginBottom: '20px' }}>
            🔒 Authenticated Session Active
          </div>
          <br />
          <button
            onClick={() => onNavigate('shipments')}
            style={{ padding: '12px 24px', background: '#1890ff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}
          >
            Enter Operational Dashboard
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
          <button
            onClick={() => onNavigate('login')}
            style={{ padding: '12px 24px', background: '#52c41a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}
          >
            Account Login
          </button>
          <button
            onClick={() => onNavigate('signup')}
            style={{ padding: '12px 24px', background: '#fff', color: '#333', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}
          >
            Register Driver / Dispatcher
          </button>
        </div>
      )}
    </div>
  );
}
