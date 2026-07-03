import React, { useState } from 'react';

export default function AIPredictorsView() {
  const [features, setFeatures] = useState({ route_id: '', weather_impact: 1, driver_score: 95 });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const runRiskEvaluation = async () => {
    if (!features.route_id) return;
    setLoading(true);
    // Simulate ML inference time
    await new Promise(r => setTimeout(r, 1500));

    // Mock ensemble model output based on inputs
    const weatherFactor = features.weather_impact / 5;
    const driverFactor = (100 - features.driver_score) / 100;
    const delayProb = Math.min(99, Math.round((weatherFactor * 60 + driverFactor * 40) * 100) / 100);
    const eta = parseFloat((4 + weatherFactor * 3 + driverFactor * 2).toFixed(1));
    const isAnomalous = delayProb > 55 || features.driver_score < 60;

    setPrediction({
      delay_probability: delayProb,
      estimated_hours: eta,
      is_anomalous: isAnomalous,
      risk_score: Math.round((delayProb * 0.6 + (isAnomalous ? 40 : 0)) * 10) / 10,
    });
    setLoading(false);
  };

  const riskColor = prediction
    ? prediction.delay_probability > 60 ? '#ff4d4f'
      : prediction.delay_probability > 30 ? '#faad14'
      : '#52c41a'
    : '#1890ff';

  return (
    <div style={{ padding: '20px' }}>
      <h2>🧠 Machine Learning Core / Ensemble Fusion Risk Center</h2>
      <p style={{ color: '#888' }}>Models: XGBoost (delay) · LightGBM (ETA) · Isolation Forest (anomaly)</p>

      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', marginTop: '20px' }}>
        {/* Input Panel */}
        <div style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: '8px', padding: '20px', minWidth: '280px' }}>
          <h3 style={{ marginTop: 0 }}>📥 Input Features</h3>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Route ID:</label>
          <input
            type="text" placeholder="e.g. RT-042"
            value={features.route_id}
            onChange={e => setFeatures({...features, route_id: e.target.value})}
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #d9d9d9', borderRadius: '4px', marginBottom: '15px' }}
          />

          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Weather Impact Scalar: <strong style={{ color: '#1890ff' }}>{features.weather_impact}</strong>/5
          </label>
          <input
            type="range" min="1" max="5" value={features.weather_impact}
            onChange={e => setFeatures({...features, weather_impact: parseInt(e.target.value)})}
            style={{ width: '100%', marginBottom: '15px' }}
          />

          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Driver Performance Score: <strong style={{ color: '#52c41a' }}>{features.driver_score}</strong>
          </label>
          <input
            type="range" min="0" max="100" value={features.driver_score}
            onChange={e => setFeatures({...features, driver_score: parseInt(e.target.value)})}
            style={{ width: '100%', marginBottom: '20px' }}
          />

          <button
            onClick={runRiskEvaluation}
            disabled={loading || !features.route_id}
            style={{ width: '100%', padding: '10px', background: loading ? '#aaa' : '#722ed1', color: '#fff', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}
          >
            {loading ? '⚙️ Running Ensemble Models...' : '▶ Execute Risk Evaluation'}
          </button>
        </div>

        {/* Output Panel */}
        {prediction && (
          <div style={{ flex: 1, minWidth: '280px' }}>
            <h3>🔮 Predictive ML Output</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div style={{ background: '#fff1f0', border: `2px solid ${riskColor}`, borderRadius: '8px', padding: '15px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#888' }}>Model A · XGBoost</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: riskColor }}>{prediction.delay_probability}%</div>
                <div style={{ fontSize: '13px' }}>Delay Probability</div>
              </div>
              <div style={{ background: '#e6f7ff', border: '2px solid #1890ff', borderRadius: '8px', padding: '15px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#888' }}>Model B · LightGBM</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1890ff' }}>{prediction.estimated_hours}h</div>
                <div style={{ fontSize: '13px' }}>Estimated ETA</div>
              </div>
              <div style={{ background: prediction.is_anomalous ? '#fff1f0' : '#f6ffed', border: `2px solid ${prediction.is_anomalous ? '#ff4d4f' : '#52c41a'}`, borderRadius: '8px', padding: '15px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#888' }}>Model C · Isolation Forest</div>
                <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{prediction.is_anomalous ? '⚠️ YES' : '✅ NO'}</div>
                <div style={{ fontSize: '13px' }}>Anomaly Detected</div>
              </div>
              <div style={{ background: '#f9f0ff', border: '2px solid #722ed1', borderRadius: '8px', padding: '15px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#888' }}>Ensemble Fusion</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#722ed1' }}>{prediction.risk_score}</div>
                <div style={{ fontSize: '13px' }}>Risk Score</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
