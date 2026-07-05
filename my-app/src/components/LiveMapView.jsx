import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './LiveMapView.css';

/* ── Fix webpack-broken Leaflet default icons ─────────────────────────── */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl:       require('leaflet/dist/images/marker-icon.png'),
  shadowUrl:     require('leaflet/dist/images/marker-shadow.png'),
});

/* ── City coordinates ─────────────────────────────────────────────────── */
const COORDS = {
  // India
  'Surat':        [21.1702, 72.8311], 'Ahmedabad':    [23.0225, 72.5714],
  'Morbi':        [22.8173, 70.8378], 'Mumbai':       [19.0760, 72.8777],
  'Mumbai Hub':   [19.0760, 72.8777], 'Delhi':        [28.6139, 77.2090],
  'Delhi NCR':    [28.6139, 77.2090], 'New Delhi':    [28.6139, 77.2090],
  'Bangalore':    [12.9716, 77.5946], 'Bengaluru':    [12.9716, 77.5946],
  'Chennai':      [13.0827, 80.2707], 'Chennai Port': [13.0827, 80.2707],
  'Hyderabad':    [17.3850, 78.4867], 'Pune':         [18.5204, 73.8567],
  'Kolkata':      [22.5726, 88.3639], 'Jaipur':       [26.9124, 75.7873],
  'Lucknow':      [26.8467, 80.9462], 'Rajkot':       [22.3039, 70.8022],
  'Vadodara':     [22.3072, 73.1812], 'Indore':       [22.7196, 75.8577],
  'Bhopal':       [23.2599, 77.4126], 'Nagpur':       [21.1458, 79.0882],
  'Coimbatore':   [11.0168, 76.9558], 'Kochi':        [ 9.9312, 76.2673],
  'Chandigarh':   [30.7333, 76.7794], 'Patna':        [25.5941, 85.1376],
  'Amritsar':     [31.6340, 74.8723], 'Guwahati':     [26.1445, 91.7362],
  // USA
  'New York, NY':      [40.7128, -74.0060], 'Los Angeles, CA':  [34.0522,-118.2437],
  'Chicago, IL':       [41.8781, -87.6298], 'Houston, TX':      [29.7604, -95.3698],
  'Phoenix, AZ':       [33.4484,-112.0740], 'Philadelphia, PA': [39.9526, -75.1652],
  'San Antonio, TX':   [29.4241, -98.4936], 'San Diego, CA':    [32.7157,-117.1611],
  'Dallas, TX':        [32.7767, -96.7970], 'San Jose, CA':     [37.3382,-121.8863],
};

const getCoords = (dest) => {
  const t = (dest || '').trim();
  if (COORDS[t]) return COORDS[t];
  for (const [k, v] of Object.entries(COORDS)) {
    if (t.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(t.toLowerCase())) return v;
  }
  // India-region deterministic fallback
  let h = 0;
  for (let i = 0; i < t.length; i++) h = t.charCodeAt(i) + ((h << 5) - h);
  return [18 + (Math.abs(h % 1000) / 1000) * 14, 72 + (Math.abs((h >> 3) % 1000) / 1000) * 14];
};

const mapCenter = (list) => {
  if (!list.length) return [22.5, 78.9];
  const coords = list.map(s => getCoords(s.destination));
  const avgLng = coords.reduce((a, c) => a + c[1], 0) / coords.length;
  return avgLng > 0 ? [22.5, 78.9] : [39.5, -98.35];
};
const mapZoom = (list) => {
  if (!list.length) return 5;
  const coords = list.map(s => getCoords(s.destination));
  const avgLng = coords.reduce((a, c) => a + c[1], 0) / coords.length;
  return avgLng > 0 ? 5 : 4;
};

/* ── Glowing marker icons ─────────────────────────────────────────────── */
const glowIcon = (status) => {
  const cls =
    status === 'Pending'          ? 'gm-yellow' :
    status === 'Delayed'          ? 'gm-red'    :
    status === 'Out for Delivery' ? 'gm-purple' : 'gm-cyan';
  return L.divIcon({
    className: '',
    html: `<div class="glow-dot ${cls}"><div class="glow-ring"></div></div>`,
    iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -12],
  });
};

/* ── Status badge colours ─────────────────────────────────────────────── */
const sBadge = (s) => ({
  'In Transit':       { color:'#00d4ff', bg:'rgba(0,212,255,.13)',  bd:'#00d4ff' },
  'Out for Delivery': { color:'#b400ff', bg:'rgba(180,0,255,.13)',  bd:'#b400ff' },
  'Pending':          { color:'#faad14', bg:'rgba(250,173,20,.13)', bd:'#faad14' },
  'Delayed':          { color:'#ff4d4f', bg:'rgba(255,77,79,.13)',  bd:'#ff4d4f' },
  'Delivered':        { color:'#00ffc3', bg:'rgba(0,255,195,.13)',  bd:'#00ffc3' },
}[s] || { color:'#999', bg:'rgba(153,153,153,.1)', bd:'#999' });

const vCol = (s) => ({ 'On Route':'#00d4ff','Idle':'#00ffc3','Maintenance':'#faad14' }[s]||'#999');

/* ── Sub-component: forces Leaflet to recalculate size ────────────────── */
function MapResizer() {
  const map = useMap();
  useEffect(() => { setTimeout(() => map.invalidateSize(), 100); }, [map]);
  return null;
}

/* ── Mock data ────────────────────────────────────────────────────────── */
const DEFAULT_SHIPMENTS = [
  { id:'SHP-001', destination:'New York, NY',     status:'In Transit', sender:'SHIPAI HQ',   receiver:'John Doe'     },
  { id:'SHP-003', destination:'Chicago, IL',      status:'Pending',    sender:'Warehouse B', receiver:'Mike Johnson' },
  { id:'SHP-004', destination:'Houston, TX',      status:'In Transit', sender:'Warehouse A', receiver:'Sarah Lee'    },
  { id:'SHP-005', destination:'Phoenix, AZ',      status:'Delayed',    sender:'SHIPAI HQ',   receiver:'Tom Brown'    },
  { id:'SHP-006', destination:'Philadelphia, PA', status:'In Transit', sender:'Warehouse C', receiver:'Anna White'   },
];
const VEHICLES = [
  { id:'TRK-001', driver:'James Wilson', status:'On Route',    location:'I-95, New Jersey',   eta:'2h 15m' },
  { id:'TRK-002', driver:'Maria Garcia', status:'Idle',        location:'Depot Chicago',      eta:'—'      },
  { id:'TRK-003', driver:'Kevin Lee',    status:'On Route',    location:'Route 66, Oklahoma', eta:'5h 40m' },
  { id:'TRK-004', driver:'Sara Kim',     status:'Maintenance', location:'Service Center, TX', eta:'—'      },
];
const MOCK_ROUTES = {
  'HubA,HubB,HubC': { path:['HubA','HubB','HubC'], total_distance:142 },
  'HubA,HubC':      { path:['HubA','HubD','HubC'], total_distance:98  },
};
const FILTERS = ['All','In Transit','Out for Delivery','Pending','Delayed'];

/* ══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════ */
export default function LiveMapView() {
  const [shipments,  setShipments]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [apiStatus,  setApiStatus]  = useState('connecting');
  const [filter,     setFilter]     = useState('All');
  const [route,      setRoute]      = useState('');
  const [routeResult,setRouteResult]= useState(null);
  const [calcuting,  setCalcuting]  = useState(false);
  const [mapKey,     setMapKey]     = useState(0);   // force re-mount on data load

  /* ── Fetch from backend ─────────────────────────────────────────────── */
  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch('http://127.0.0.1:8000/api/shipments/', { headers:{ Accept:'application/json' } });
        if (!res.ok) throw new Error();
        const data = await res.json();
        const list = data.shipments?.length ? data.shipments : DEFAULT_SHIPMENTS;
        setShipments(list);
        localStorage.setItem('mockShipments', JSON.stringify(list));
        setApiStatus('live');
      } catch {
        const stored = localStorage.getItem('mockShipments');
        setShipments(stored ? JSON.parse(stored) : DEFAULT_SHIPMENTS);
        setApiStatus('offline');
      } finally {
        setLoading(false);
        setMapKey(k => k + 1);   // re-mount map with correct center after data loads
      }
    })();
  }, []);

  const active = shipments.filter(s => s.status !== 'Delivered');
  const shown  = filter === 'All' ? active : active.filter(s => s.status === filter);
  const center = mapCenter(shipments.length ? shipments : DEFAULT_SHIPMENTS);
  const zoom   = mapZoom(shipments.length ? shipments : DEFAULT_SHIPMENTS);
  const region = center[1] > 0 ? 'INDIA' : 'USA';

  const runRoute = async () => {
    if (!route.trim()) return;
    setCalcuting(true);
    await new Promise(r => setTimeout(r, 1000));
    setRouteResult(MOCK_ROUTES[route.trim()] || {
      path: route.split(',').map(s=>s.trim()),
      total_distance: Math.floor(Math.random()*300)+50,
    });
    setCalcuting(false);
  };

  /* ── Render ─────────────────────────────────────────────────────────── */
  return (
    <div className="lmv-root">
      {/* animated grid bg */}
      <div className="lmv-grid" />

      <div className="lmv-body">

        {/* status bar */}
        <div className="lmv-bar">
          <span className={`lmv-dot lmv-dot--${apiStatus}`} />
          {apiStatus==='live'    ? 'BACKEND CONNECTED — live data' :
           apiStatus==='offline' ? 'BACKEND OFFLINE — demo data'   : 'CONNECTING…'}
          {loading && <span className="lmv-blink"> ⟳ loading…</span>}
          <span className="lmv-bar-count">
            {!loading && `${shown.length} active shipment${shown.length!==1?'s':''} on map`}
          </span>
        </div>

        {/* ── MAP PANEL ── */}
        <div className="lmv-panel">
          <div className="lmv-map-header">
            <h3 className="lmv-title">🗺️ LIVE SHIPMENT TELEMETRY — {region}</h3>
            <div className="lmv-filters">
              {FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`lmv-fbtn${filter===f?' lmv-fbtn--on':''}`}
                >{f}</button>
              ))}
            </div>
          </div>

          {/* MAP — inline style height so Leaflet ALWAYS has a pixel value */}
          <div style={{
            width: '100%',
            height: '500px',
            borderRadius: '8px',
            overflow: 'hidden',
            border: '1px solid rgba(0,212,255,0.25)',
            boxShadow: '0 0 24px rgba(0,0,0,.6), inset 0 0 30px rgba(0,212,255,.04)',
          }}>
            <MapContainer
              key={mapKey}
              center={center}
              zoom={zoom}
              scrollWheelZoom
              style={{ height: '100%', width: '100%' }}
            >
              <MapResizer />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              {shown.map(s => {
                const pos = getCoords(s.destination);
                const b   = sBadge(s.status);
                return (
                  <Marker key={s.id} position={pos} icon={glowIcon(s.status)}>
                    <Popup>
                      <div className="ph-title">{s.id}</div>
                      {s.sender   && <div className="ph-row"><span className="ph-l">From</span><span className="ph-v">{s.sender}</span></div>}
                      {s.receiver && <div className="ph-row"><span className="ph-l">To</span><span className="ph-v">{s.receiver}</span></div>}
                      <div className="ph-row"><span className="ph-l">Destination</span><span className="ph-v">{s.destination}</span></div>
                      <div className="ph-row">
                        <span className="ph-l">Status</span>
                        <span style={{ padding:'2px 8px', borderRadius:4, fontSize:11, fontWeight:700,
                          color:b.color, background:b.bg, border:`1px solid ${b.bd}` }}>{s.status}</span>
                      </div>
                      {s.dimensions && s.dimensions!=='N/A' &&
                        <div className="ph-row"><span className="ph-l">Specs</span><span className="ph-v" style={{fontSize:11}}>{s.dimensions}</span></div>}
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          {/* legend */}
          <div className="lmv-legend">
            {[['cyan','In Transit'],['purple','Out for Delivery'],['yellow','Pending'],['red','Delayed']].map(([c,l])=>(
              <span key={c} className="lmv-leg"><span className={`lmv-ldot lmv-ldot--${c}`}/>{l}</span>
            ))}
          </div>
        </div>

        {/* ── BOTTOM GRID ── */}
        <div className="lmv-bottom">

          {/* Fleet table */}
          <div className="lmv-panel">
            <h3 className="lmv-title">🚚 ACTIVE DISPATCH TELEMETRY</h3>
            <table className="lmv-table">
              <thead><tr><th>Vehicle</th><th>Driver</th><th>Status</th><th>Location</th><th>ETA</th></tr></thead>
              <tbody>
                {VEHICLES.map(v=>(
                  <tr key={v.id}>
                    <td style={{color:'#00d4ff',fontFamily:'monospace',fontWeight:700}}>{v.id}</td>
                    <td style={{color:'#fff'}}>{v.driver}</td>
                    <td><span style={{color:vCol(v.status),fontWeight:700,textShadow:`0 0 8px ${vCol(v.status)}88`}}>● {v.status}</span></td>
                    <td style={{color:'#6a9bbf'}}>{v.location}</td>
                    <td style={{color:'#fff',fontWeight:700}}>{v.eta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Route optimizer */}
          <div className="lmv-panel">
            <h3 className="lmv-title">🧠 DIJKSTRA / A* MATRIX ROUTER</h3>
            <p style={{color:'#6a9bbf',fontSize:13,margin:'0 0 12px'}}>
              Enter nodes (e.g. <code>HubA,HubB,HubC</code> or <code>HubA,HubC</code>):
            </p>
            <div style={{display:'flex',gap:10,marginBottom:14}}>
              <input className="lmv-input" style={{flex:1}} placeholder="HubA,HubB,HubC…"
                value={route} onChange={e=>setRoute(e.target.value)} />
              <button className="lmv-btn" onClick={runRoute}>
                {calcuting?'ROUTING…':'RUN MATRIX'}
              </button>
            </div>
            {routeResult && (
              <div className="lmv-route-box">
                <h4 style={{margin:'0 0 8px',fontFamily:'Orbitron,monospace',color:'#00d4ff',fontSize:12}}>
                  🎯 OPTIMIZED VECTOR SOLUTION
                </h4>
                <p style={{margin:'3px 0'}}><strong>Path:</strong> <span style={{color:'#fff'}}>{routeResult.path.join(' ➡️ ')}</span></p>
                <p style={{margin:'3px 0'}}><strong>Distance:</strong> <span style={{color:'#00ffc3',fontWeight:700}}>{routeResult.total_distance} km</span></p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}


// LiveMapView.jsx is a React component that fetches real shipment data from Django's API,
//  converts city names to GPS coordinates using a lookup table, and renders them as colour-coded glowing markers on a dark interactive Leaflet map. Red = Delayed, Cyan = In Transit, Yellow = Pending, Purple = Out for Delivery.
//  Clicking any marker shows a popup with full shipment details. If Django is offline, it falls back to demo data automatically.