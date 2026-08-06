// It is the Shipments page in the React app. It shows a table of all
//  shipments from the database, lets you search and filter them, and has
//   a + NEW SHIPMENT button that opens the drawer to add new ones.


import React, { useState, useEffect, useCallback } from 'react';
import NewShipmentDrawer from './NewShipmentDrawer';

const API = 'http://127.0.0.1:8000/api/shipments/';

const STATUS_STYLE = {
  'In Transit':       { color: '#00d4ff', bg: 'rgba(0,212,255,.13)',  border: '#00d4ff' },
  'Out for Delivery': { color: '#b400ff', bg: 'rgba(180,0,255,.13)',  border: '#b400ff' },
  'Pending':          { color: '#faad14', bg: 'rgba(250,173,20,.13)', border: '#faad14' },
  'Delayed':          { color: '#ff4d4f', bg: 'rgba(255,77,79,.13)',  border: '#ff4d4f' },
  'Delivered':        { color: '#00ffc3', bg: 'rgba(0,255,195,.13)',  border: '#00ffc3' },
};

const badge = (status) => {
  const s = STATUS_STYLE[status] || { color: '#999', bg: 'rgba(153,153,153,.1)', border: '#999' };
  return {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.5px',
    color: s.color,
    background: s.bg,
    border: `1px solid ${s.border}`,
  };
};

export default function ShipmentsView() {
  const [shipments,    setShipments]    = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [apiOnline,    setApiOnline]    = useState(false);
  const [drawerOpen,   setDrawerOpen]   = useState(false);
  const [search,       setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  /* ── Fetch from Django ── */
  const fetchShipments = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(API, { headers: { Accept: 'application/json' } });
      const data = await res.json();
      setShipments(data.shipments || []);
      setApiOnline(true);
    } catch {
      setApiOnline(false);
      setShipments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchShipments(); }, [fetchShipments]);

  /* ── After drawer saves → re-fetch so new row appears ── */
  const handleSave = () => {
    setTimeout(() => fetchShipments(), 400);
  };

  /* ── Filter + search ── */
  const visible = shipments.filter(s => {
    const matchStatus = filterStatus === 'All' || s.status === filterStatus;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (s.id || '').toLowerCase().includes(q) ||
      (s.destination || '').toLowerCase().includes(q) ||
      (s.sender || '').toLowerCase().includes(q) ||
      (s.receiver || '').toLowerCase().includes(q) ||
      (s.origin || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const FILTERS = ['All', 'In Transit', 'Out for Delivery', 'Pending', 'Delayed', 'Delivered'];

  /* ── Styles (inline — matches SHIPAI dark theme) ── */
  const root = {
    background: '#050d1a',
    minHeight: '100%',
    padding: '24px',
    fontFamily: "'Rajdhani', 'Inter', sans-serif",
    color: '#c8e6f5',
  };
  const panel = {
    background: 'rgba(11,30,53,.82)',
    border: '1px solid #1a3a5c',
    borderRadius: '12px',
    padding: '20px',
    position: 'relative',
    marginBottom: '20px',
  };
  const panelBar = {
    content: '',
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: '2px',
    background: 'linear-gradient(90deg,#00d4ff,#b400ff,#00ffc3)',
    borderRadius: '12px 12px 0 0',
  };
  const title = {
    fontFamily: "'Orbitron', monospace",
    fontSize: '1rem',
    letterSpacing: '2px',
    color: '#fff',
    textShadow: '0 0 10px rgba(0,212,255,.4)',
    margin: '0 0 16px',
  };

  return (
    <div style={root}>

      {/* ── Top bar ── */}
      <div style={{ ...panel, marginBottom: '20px' }}>
        <div style={panelBar} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>

          <div>
            <h2 style={{ ...title, margin: 0 }}>📦 ACTIVE SHIPMENTS</h2>
            <p style={{ color: '#6a9bbf', fontSize: '13px', margin: '4px 0 0' }}>
              {apiOnline
                ? `${shipments.length} shipment${shipments.length !== 1 ? 's' : ''} loaded from database`
                : '⚠️ Backend offline — start Django server'}
            </p>
          </div>

          <button
            onClick={() => setDrawerOpen(true)}
            style={{
              background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              border: 'none', color: '#fff',
              padding: '11px 22px', borderRadius: '8px',
              fontFamily: "'Orbitron',monospace", fontSize: '12px',
              fontWeight: '700', letterSpacing: '1px',
              cursor: 'pointer',
              boxShadow: '0 0 14px rgba(124,58,237,.4)',
              transition: 'all .2s',
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 22px rgba(180,0,255,.6)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0 0 14px rgba(124,58,237,.4)'}
          >
            + NEW SHIPMENT
          </button>
        </div>
      </div>

      {/* ── Search + Filters ── */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="🔍  Search by ID, destination, sender…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            background: 'rgba(5,13,26,.7)', border: '1px solid #1a3a5c',
            color: '#fff', padding: '10px 14px', borderRadius: '8px',
            fontSize: '14px', fontFamily: "'Rajdhani',sans-serif",
            flex: '1', minWidth: '220px', outline: 'none',
          }}
        />
        <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              style={{
                background: filterStatus === f ? 'rgba(0,212,255,.12)' : 'rgba(5,13,26,.7)',
                border: `1px solid ${filterStatus === f ? '#00d4ff' : '#1a3a5c'}`,
                color: filterStatus === f ? '#00d4ff' : '#6a9bbf',
                padding: '6px 14px', borderRadius: '20px',
                fontSize: '12px', cursor: 'pointer',
                fontFamily: "'Rajdhani',sans-serif",
                boxShadow: filterStatus === f ? '0 0 8px rgba(0,212,255,.3)' : 'none',
              }}
            >{f}</button>
          ))}
        </div>
        <button
          onClick={fetchShipments}
          style={{
            background: 'rgba(0,212,255,.08)', border: '1px solid #00d4ff',
            color: '#00d4ff', padding: '8px 14px', borderRadius: '8px',
            fontSize: '12px', cursor: 'pointer', fontFamily: "'Orbitron',monospace",
            letterSpacing: '1px',
          }}
          title="Refresh"
        >⟳ REFRESH</button>
      </div>

      {/* ── Table ── */}
      <div style={{ ...panel }}>
        <div style={panelBar} />

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6a9bbf', fontFamily: "'Orbitron',monospace", letterSpacing: '2px' }}>
            ⟳ LOADING SHIPMENTS…
          </div>
        ) : !apiOnline ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#ff4d4f' }}>
            ⚠️ Cannot reach Django backend at <code>http://127.0.0.1:8000</code><br/>
            <span style={{ color: '#6a9bbf', fontSize: '13px' }}>Run <code>python manage.py runserver</code> then click ⟳ REFRESH</span>
          </div>
        ) : visible.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6a9bbf' }}>
            No shipments found. Click <strong style={{ color: '#00d4ff' }}>+ NEW SHIPMENT</strong> to add one.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['TRACKING ID', 'ORIGIN → DEST', 'SENDER', 'RECEIVER', 'STATUS'].map(h => (
                  <th key={h} style={{
                    padding: '12px 14px', textAlign: 'left',
                    borderBottom: '2px solid #1a3a5c',
                    fontFamily: "'Orbitron',monospace", fontSize: '10px',
                    letterSpacing: '1px', color: '#00d4ff',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map(s => (
                <tr key={s.id} style={{ borderBottom: '1px solid rgba(26,58,92,.4)', transition: 'background .2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,.03)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '13px 14px', fontFamily: 'monospace', fontWeight: '700', color: '#00d4ff' }}>{s.id}</td>
                  <td style={{ padding: '13px 14px', color: '#c8e6f5' }}>
                    <span style={{ color: '#6a9bbf' }}>{s.origin || '—'}</span>
                    <span style={{ margin: '0 6px', color: '#1a3a5c' }}>→</span>
                    <span style={{ color: '#fff', fontWeight: '600' }}>{s.destination}</span>
                  </td>
                  <td style={{ padding: '13px 14px', color: '#c8e6f5' }}>{s.sender || '—'}</td>
                  <td style={{ padding: '13px 14px', color: '#c8e6f5' }}>{s.receiver || '—'}</td>
                  <td style={{ padding: '13px 14px' }}>
                    <span style={badge(s.status)}>{s.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Drawer ── */}

      <NewShipmentDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSave}
      />

    </div>
  );
}




// Page loads
//       │
//       ▼
// fetchShipments()
//       │
//       ▼
// GET /api/shipments/
//       │
//       ▼
// Receive shipment list
//       │
//       ▼
// Store in React state
//       │
//       ▼
// Display table
//       │
//       ├── User searches → Filter rows
//       ├── User selects status → Filter rows
//       ├── User clicks Refresh → Fetch again
//       └── User clicks + NEW SHIPMENT
//                     │
//                     ▼
//           Open drawer form
//                     │
//                     ▼
//           Save to Django backend
//                     │
//                     ▼
//            handleSave()
//                     │
//                     ▼
//           fetchShipments()
//                     │
//                     ▼
//           Table updates automatically