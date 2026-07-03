import React, { useState } from 'react';

const MOCK_ROUTES = {
  'HubA,HubB,HubC': { path: ['HubA', 'HubB', 'HubC'], total_distance: 142 },
  'HubA,HubC': { path: ['HubA', 'HubD', 'HubC'], total_distance: 98 },
};

export default function FleetView() {
  const [routePoints, setRoutePoints] = useState('');
  const [optimizedPath, setOptimizedPath] = useState(null);
  const [calculating, setCalculating] = useState(false);

  const MOCK_VEHICLES = [
    { id: 'TRK-001', driver: 'James Wilson', status: 'On Route', location: 'I-95, New Jersey', eta: '2h 15m' },
    { id: 'TRK-002', driver: 'Maria Garcia', status: 'Idle', location: 'Depot Chicago', eta: '—' },
    { id: 'TRK-003', driver: 'Kevin Lee', status: 'On Route', location: 'Route 66, Oklahoma', eta: '5h 40m' },
    { id: 'TRK-004', driver: 'Sara Kim', status: 'Maintenance', location: 'Service Center, TX', eta: '—' },
  ];

  const handleRouteCalculation = async () => {
    if (!routePoints.trim()) return;
    setCalculating(true);
    // Simulate Dijkstra/A* computation delay
    await new Promise(r => setTimeout(r, 1200));

    const key = routePoints.trim();
    const mockResult = MOCK_ROUTES[key] || {
      path: routePoints.split(',').map(s => s.trim()),
      total_distance: Math.floor(Math.random() * 300) + 50,
    };
    setOptimizedPath(mockResult);
    setCalculating(false);
  };

  const statusColor = (s) => ({
    'On Route':    '#1890ff',
    'Idle':        '#52c41a',
    'Maintenance': '#faad14',
  }[s] || '#999');

  return (
    <div style={{ padding: '20px' }}>
      <h2>🗺️ Fleet Tracking &amp; Matrix Route Optimization</h2>

      {/* Live Fleet Table */}
      <h3 style={{ marginTop: '20px' }}>🚚 Active Fleet</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
        <thead style={{ background: '#fafafa' }}>
          <tr>
            {['Vehicle ID', 'Driver', 'Status', 'Location', 'ETA'].map(h => (
              <th key={h} style={{ padding: '10px 12px', textAlign: 'left', borderBottom: '1px solid #f0f0f0' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MOCK_VEHICLES.map(v => (
            <tr key={v.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
              <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 'bold' }}>{v.id}</td>
              <td style={{ padding: '10px 12px' }}>{v.driver}</td>
              <td style={{ padding: '10px 12px' }}>
                <span style={{ color: statusColor(v.status), fontWeight: 'bold' }}>● {v.status}</span>
              </td>
              <td style={{ padding: '10px 12px', color: '#555' }}>{v.location}</td>
              <td style={{ padding: '10px 12px', fontWeight: 'bold' }}>{v.eta}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Route Optimizer */}
      <h3>🔭 Route Optimizer (Dijkstra / A*)</h3>
      <p style={{ color: '#888', fontSize: '13px' }}>Try: <code>HubA,HubB,HubC</code> or <code>HubA,HubC</code></p>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
        <input
          type="text"
          placeholder="Enter Hub IDs (e.g., HubA, HubB, HubC)"
          value={routePoints}
          onChange={e => setRoutePoints(e.target.value)}
          style={{ flex: 1, padding: '8px', border: '1px solid #d9d9d9', borderRadius: '4px' }}
        />
        <button
          onClick={handleRouteCalculation}
          style={{ padding: '8px 16px', background: '#722ed1', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          {calculating ? '⚙️ Running Dijkstra/A*...' : '🚀 Optimize Path'}
        </button>
      </div>

      {optimizedPath && (
        <div style={{ background: '#f0f4f8', padding: '15px', borderRadius: '8px', borderLeft: '4px solid #722ed1' }}>
          <h4 style={{ margin: '0 0 10px' }}>🎯 Optimized Matrix Solution</h4>
          <p><strong>Path Node Order:</strong> {optimizedPath.path.join(' ➡️ ')}</p>
          <p><strong>Total Computed Distance:</strong> {optimizedPath.total_distance} km</p>
        </div>
      )}
    </div>
  );
}
