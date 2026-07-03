import React from 'react';

interface SidebarProps {
  onNavigate: (view: string) => void;
  activeView: string;
}

const MAIN_ITEMS = [
  { id: 'shipments',    label: 'Shipments',    icon: '📦' },
  { id: 'live-map',     label: 'Live Map',     icon: '🗺️' },
  { id: 'fleet',        label: 'Fleet',        icon: '🚚' },
];

const ANALYTICS_ITEMS = [
  { id: 'analytics',    label: 'Analytics',    icon: '📊' },
  { id: 'ai-predictors',label: 'AI Predictor', icon: '🤖' },
  { id: 'alerts',       label: 'Alerts',       icon: '🚨' },
];

const SYSTEM_ITEMS = [
  { id: 'settings',     label: 'Settings',     icon: '⚙️' },
];

const sidebarStyle: React.CSSProperties = {
  width: '200px',
  minWidth: '200px',
  background: '#071428',
  borderRight: '1px solid #1a3a5c',
  padding: '16px 10px',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  overflowY: 'auto',
};

const sectionLabel: React.CSSProperties = {
  fontSize: '10px',
  fontFamily: 'Orbitron, monospace',
  letterSpacing: '2px',
  color: '#3a5f80',
  padding: '14px 10px 6px',
  userSelect: 'none',
};

export default function Sidebar({ onNavigate, activeView }: SidebarProps) {
  const NavItem = ({ id, label, icon }: { id: string; label: string; icon: string }) => {
    const isActive = activeView === id;
    return (
      <button
        onClick={() => onNavigate(id)}
        style={{
          width: '100%',
          textAlign: 'left',
          padding: '10px 14px',
          background: isActive
            ? 'linear-gradient(90deg, rgba(0,212,255,0.15), rgba(0,212,255,0.05))'
            : 'transparent',
          color: isActive ? '#00d4ff' : '#6a9bbf',
          border: 'none',
          borderLeft: isActive ? '3px solid #00d4ff' : '3px solid transparent',
          borderRadius: '0 6px 6px 0',
          cursor: 'pointer',
          fontWeight: isActive ? '700' : '400',
          fontSize: '14px',
          fontFamily: "'Rajdhani', sans-serif",
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          transition: 'all 0.2s',
          textShadow: isActive ? '0 0 8px rgba(0,212,255,0.6)' : 'none',
        }}
        onMouseEnter={e => {
          if (!isActive) {
            (e.currentTarget as HTMLButtonElement).style.color = '#c8e6f5';
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,212,255,0.05)';
          }
        }}
        onMouseLeave={e => {
          if (!isActive) {
            (e.currentTarget as HTMLButtonElement).style.color = '#6a9bbf';
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
          }
        }}
      >
        <span style={{ fontSize: '16px' }}>{icon}</span>
        {label}
      </button>
    );
  };

  return (
    <aside style={sidebarStyle}>
      <div style={sectionLabel}>MAIN</div>
      {MAIN_ITEMS.map(item => <NavItem key={item.id} {...item} />)}

      <div style={sectionLabel}>ANALYTICS</div>
      {ANALYTICS_ITEMS.map(item => <NavItem key={item.id} {...item} />)}

      <div style={sectionLabel}>SYSTEM</div>
      {SYSTEM_ITEMS.map(item => <NavItem key={item.id} {...item} />)}
    </aside>
  );
}
