import React, { useState } from 'react';

export default function SettingsView() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{"username":"admin","role":"manager"}');
  const [webhookUrl, setWebhookUrl] = useState('https://api.supplychain.internal/hooks');
  const [apiEndpoint, setApiEndpoint] = useState(
  process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000'
);

  const [saved, setSaved] = useState(false);

  const handleSaveSettings = () => {
    // Save to localStorage (mock persist)
    localStorage.setItem('appSettings', JSON.stringify({ webhookUrl, apiEndpoint }));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>⚙️ System Settings &amp; Security Configuration</h2>

      {/* User Info Card */}
      <div style={{ background: '#f0f5ff', border: '1px solid #adc6ff', borderRadius: '8px', padding: '15px', marginBottom: '25px', maxWidth: '500px' }}>
        <h3 style={{ margin: '0 0 10px' }}>👤 Current Session</h3>
        <p style={{ margin: '4px 0' }}><strong>Username:</strong> {currentUser.username}</p>
        <p style={{ margin: '4px 0' }}><strong>Role:</strong> {currentUser.role || 'manager'}</p>
        <p style={{ margin: '4px 0' }}><strong>Auth Token:</strong> <span style={{ fontFamily: 'monospace', fontSize: '12px', color: '#555' }}>••••••••••••••••••••</span></p>
      </div>

      <div style={{ maxWidth: '500px' }}>
        <div style={{ marginBottom: '18px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>Backend API Endpoint:</label>
          <input
            type="text" value={apiEndpoint}
            onChange={e => { setApiEndpoint(e.target.value); setSaved(false); }}
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '18px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>Outbound Dispatch Webhook:</label>
          <input
            type="text" value={webhookUrl}
            onChange={e => { setWebhookUrl(e.target.value); setSaved(false); }}
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px' }}
          />
        </div>

        <button
          onClick={handleSaveSettings}
          style={{ padding: '10px 20px', background: '#1890ff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          💾 Save Settings
        </button>
        {saved && (
          <span style={{ marginLeft: '15px', color: '#52c41a', fontWeight: 'bold' }}>
            ✅ Settings saved successfully!
          </span>
        )}
      </div>
    </div>
  );
}

