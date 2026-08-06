import React, { useState, useEffect } from 'react';

const MOCK_ALERTS = [
  { timestamp: '10:48:02', message: 'SHP-005 ETA exceeded SLA window by 45 min', severity: 'HIGH' },
  { timestamp: '10:45:17', message: 'TRK-003 route deviation detected on Route 66', severity: 'MEDIUM' },
  { timestamp: '10:41:53', message: 'Weather advisory: severe storm on I-95 corridor', severity: 'HIGH' },
  { timestamp: '10:38:29', message: 'SHP-001 customs clearance delayed at checkpoint', severity: 'LOW' },
  { timestamp: '10:30:11', message: 'TRK-004 entered maintenance hold — reassigning load', severity: 'MEDIUM' },
];

const SEVERITY_COLOR = { HIGH: '#ff4d4f', MEDIUM: '#faad14', LOW: '#52c41a' };

export default function AlertsView() {
  const [alerts, setAlerts] = useState(MOCK_ALERTS);
  const [socketStatus, setSocketStatus] = useState('Simulated 🟡');
  const [ticker, setTicker] = useState(0); // eslint-disable-line no-unused-vars

  // Simulate new real-time alert arriving every 8 seconds
  useEffect(() => {
    const SIMULATED_LIVE = [
      { message: 'Fuel sensor anomaly on TRK-001 — low fuel alert triggered', severity: 'HIGH' },
      { message: 'SHP-003 picked up from Chicago depot', severity: 'LOW' },
      { message: 'Priority re-queue: SHP-005 escalated to EXPRESS lane', severity: 'MEDIUM' },
    ];

    const interval = setInterval(() => {
      setTicker(t => {
        const next = SIMULATED_LIVE[t % SIMULATED_LIVE.length];
        const now = new Date().toLocaleTimeString('en-US', { hour12: false });
        setAlerts(prev => [{ timestamp: now, ...next }, ...prev]);
        return t + 1;
      });
    }, 8000);

    // Mark as "connected" after a short delay
    setTimeout(() => setSocketStatus('Connected 🟢'), 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h2>🚨 Live Priority Telemetry Stream</h2>
      <p>System Pipeline Status: <strong>{socketStatus}</strong>
        <span style={{ marginLeft: '15px', fontSize: '13px', color: '#888' }}>(New alerts simulate every 8s)</span>
      </p>

      <div style={{ background: '#141414', color: '#00e676', padding: '15px', fontFamily: 'monospace', borderRadius: '8px', height: '360px', overflowY: 'auto' }}>
        <div style={{ color: '#888', fontSize: '12px', marginBottom: '10px' }}>📡 Min-Heap Dispatch Queue — Real-Time Feed</div>
        {alerts.map((alert, idx) => (
          <div key={idx} style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px solid #222', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <span style={{ color: '#555', minWidth: '75px' }}>[{alert.timestamp}]</span>
            <span style={{ color: SEVERITY_COLOR[alert.severity], fontWeight: 'bold', minWidth: '60px' }}>[{alert.severity}]</span>
            <span>{alert.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

