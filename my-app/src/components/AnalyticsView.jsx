import React, { useState, useEffect } from 'react';

export default function AnalyticsView() {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    // Simulate fetch delay
    setTimeout(() => {
      setMetrics({
        totalShipments: 1284,
        inTransit: 47,
        delivered: 1198,
        delayed: 39,
        totalMetricsProcessed: '148,920',
        averageSlaFulfillment: '94.2%',
        avgDeliveryTime: '2.4 days',
        fleetUtilization: '78%',
      });
    }, 500);
  }, []);

  if (!metrics) return <div style={{ padding: '40px', textAlign: 'center' }}>⏳ Loading analytics...</div>;

  const kpis = [
    { label: 'Total Shipments', value: metrics.totalShipments, color: '#1890ff', icon: '📦' },
    { label: 'In Transit', value: metrics.inTransit, color: '#722ed1', icon: '🚚' },
    { label: 'Delivered', value: metrics.delivered, color: '#52c41a', icon: '✅' },
    { label: 'Delayed', value: metrics.delayed, color: '#ff4d4f', icon: '⚠️' },
    { label: 'Telemetry Packets', value: metrics.totalMetricsProcessed, color: '#13c2c2', icon: '📡' },
    { label: 'SLA Fulfillment', value: metrics.averageSlaFulfillment, color: '#52c41a', icon: '🎯' },
    { label: 'Avg Delivery Time', value: metrics.avgDeliveryTime, color: '#faad14', icon: '⏱️' },
    { label: 'Fleet Utilization', value: metrics.fleetUtilization, color: '#1890ff', icon: '🏭' },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h2>📊 Analytics &amp; Heterogeneous Telemetry Evaluation</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
        {kpis.map(kpi => (
          <div key={kpi.label} style={{
            background: '#fff', border: '1px solid #f0f0f0', borderRadius: '10px',
            padding: '20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            borderTop: `3px solid ${kpi.color}`
          }}>
            <div style={{ fontSize: '28px' }}>{kpi.icon}</div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: kpi.color, margin: '8px 0' }}>{kpi.value}</div>
            <div style={{ fontSize: '13px', color: '#888' }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Simple bar chart for status breakdown */}
      <div style={{ marginTop: '30px', background: '#fff', border: '1px solid #f0f0f0', borderRadius: '10px', padding: '20px' }}>
        <h3 style={{ marginTop: 0 }}>Shipment Status Breakdown</h3>
        {[
          { label: 'Delivered', count: metrics.delivered, total: metrics.totalShipments, color: '#52c41a' },
          { label: 'In Transit', count: metrics.inTransit, total: metrics.totalShipments, color: '#1890ff' },
          { label: 'Delayed', count: metrics.delayed, total: metrics.totalShipments, color: '#ff4d4f' },
        ].map(bar => (
          <div key={bar.label} style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px' }}>
              <span>{bar.label}</span>
              <span style={{ color: '#888' }}>{bar.count} / {bar.total}</span>
            </div>
            <div style={{ background: '#f5f5f5', borderRadius: '4px', height: '10px' }}>
              <div style={{
                width: `${Math.round((bar.count / bar.total) * 100)}%`,
                background: bar.color, height: '10px', borderRadius: '4px',
                transition: 'width 1s ease'
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
