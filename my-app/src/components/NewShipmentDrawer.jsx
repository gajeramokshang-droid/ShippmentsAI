import React, { useState, useEffect } from 'react';
import './NewShipmentDrawer.css';
const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

/* ── Constants ─────────────────────────────────────────── */
const CARGO_TYPES = [
  'Electronics',
  'Automotive Parts',
  'Pharmaceuticals',
  'Food & Beverage',
  'Industrial Equipment',
  'Consumer Goods',
  'Chemicals',
  'Refrigerated Goods',
  'Hazardous Materials',
  'E-commerce Parcels',
  'Raw Materials',
  'Machinery',
];

const VEHICLE_TYPES = [
  'Full Truckload (FTL)',
  'Less Than Truckload (LTL)',
  'Flatbed Truck',
  'Refrigerated Truck (Reefer)',
  'Tanker Truck',
  'Container Ship',
  'Air Freight',
  'Rail Freight',
  'Van / Courier',
  'Heavy Haulage',
];

const CARRIERS = [
  'Mary Logistics',
  'Rachael Transport',
  'BlueStar Freight Co.',
  'Atlas Global Carriers',
  'SwiftHaul International',
  'Ironclad Logistics Ltd.',
  'Summit Freight Partners',
  'Nexus Cargo Solutions',
  'PrimeRoute Shipping',
  'OceanBridge Carriers',
  'AirLink Express',
  'Transcontinental Movers',
];

/* ── Booking ID generator ──────────────────────────────── */
function generateBookingID() {
  const prefix = 'BK';
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}

/* ── Component ─────────────────────────────────────────── */
export default function NewShipmentDrawer({ isOpen, onClose, onSave }) {
  const emptyForm = {
    bookingId: '',
    sender: '',
    receiver: '',
    origin: '',
    destination: '',
    status: 'Pending',
    cargoType: '',
    vehicleType: '',
    carrier: '',
    plannedETA: '',
    specialInstructions: '',
  };

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  /* Generate a fresh booking ID every time the drawer opens */
  useEffect(() => {
    if (isOpen) {
      setForm({ ...emptyForm, bookingId: generateBookingID() });
      setErrors({});
      setSaved(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  /* Validation */
  const validate = () => {
    const e = {};
    if (!form.sender.trim())      e.sender = 'Sender name is required';
    if (!form.receiver.trim())    e.receiver = 'Receiver name is required';
    if (!form.origin.trim())      e.origin = 'Origin is required';
    if (!form.destination.trim()) e.destination = 'Destination is required';
    if (!form.cargoType)          e.cargoType = 'Select a cargo type';
    if (!form.vehicleType)        e.vehicleType = 'Select a vehicle type';
    if (!form.carrier)            e.carrier = 'Select a carrier';
    if (!form.plannedETA)         e.plannedETA = 'Planned ETA is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);

    try {
      const res = await fetch(`${API_URL}/api/shipments/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId:   form.bookingId,
          sender:      form.sender,
          receiver:    form.receiver,
          origin:      form.origin,
          destination: form.destination,
          status:      form.status,
          planned_eta: form.plannedETA || null,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.error || 'Failed');

      setSaving(false);
      setSaved(true);
      onSave && onSave({ ...form, status: form.status, createdAt: new Date().toISOString() });
      setTimeout(() => onClose(), 1200);

    } catch (err) {
      setSaving(false);
      setErrors({ submit: `❌ Error: ${err.message}. Is Django running at port 8000?` });
    }
  };

  const handleRegen = () => {
    setForm((f) => ({ ...f, bookingId: generateBookingID() }));
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`nsd-backdrop ${isOpen ? 'nsd-backdrop--visible' : ''}`}
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside className={`nsd-drawer ${isOpen ? 'nsd-drawer--open' : ''}`}>
        {/* Header */}
        <div className="nsd-header">
          <div className="nsd-header-left">
            <span className="nsd-header-icon">🚀</span>
            <div>
              <h2 className="nsd-title">New Shipment</h2>
              <p className="nsd-subtitle">Fill in all details below — admin entry</p>
            </div>
          </div>
          <button className="nsd-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {/* Booking ID banner */}
        <div className="nsd-booking-banner">
          <div className="nsd-booking-label">
            <span className="nsd-dot" />
            AUTO-GENERATED BOOKING ID
          </div>
          <div className="nsd-booking-row">
            <span className="nsd-booking-id">{form.bookingId}</span>
            <button className="nsd-regen-btn" type="button" onClick={handleRegen} title="Regenerate ID">
              ↺ Regenerate
            </button>
          </div>
        </div>

        {/* Form */}
        <form className="nsd-form" onSubmit={handleSubmit} noValidate>
          {/* Row: Sender & Receiver */}
          <div className="nsd-row">
            <div className="nsd-field">
              <label className="nsd-label">👤 Sender Name *</label>
              <input
                className={`nsd-input ${errors.sender ? 'nsd-input--error' : ''}`}
                type="text"
                placeholder="e.g. Rahul Patel"
                value={form.sender}
                onChange={set('sender')}
              />
              {errors.sender && <span className="nsd-error">{errors.sender}</span>}
            </div>
            <div className="nsd-field">
              <label className="nsd-label">👤 Receiver Name *</label>
              <input
                className={`nsd-input ${errors.receiver ? 'nsd-input--error' : ''}`}
                type="text"
                placeholder="e.g. Priya Shah"
                value={form.receiver}
                onChange={set('receiver')}
              />
              {errors.receiver && <span className="nsd-error">{errors.receiver}</span>}
            </div>
          </div>

          {/* Row: Origin & Destination */}
          <div className="nsd-row">
            <div className="nsd-field">
              <label className="nsd-label">📍 Origin *</label>
              <input
                id="nsd-origin"
                className={`nsd-input ${errors.origin ? 'nsd-input--error' : ''}`}
                type="text"
                placeholder="e.g. Mumbai, India"
                value={form.origin}
                onChange={set('origin')}
              />
              {errors.origin && <span className="nsd-error">{errors.origin}</span>}
            </div>
            <div className="nsd-field">
              <label className="nsd-label">🏁 Destination *</label>
              <input
                id="nsd-destination"
                className={`nsd-input ${errors.destination ? 'nsd-input--error' : ''}`}
                type="text"
                placeholder="e.g. Dubai, UAE"
                value={form.destination}
                onChange={set('destination')}
              />
              {errors.destination && <span className="nsd-error">{errors.destination}</span>}
            </div>
          </div>

          {/* Status */}
          <div className="nsd-field">
            <label className="nsd-label">🚦 Shipment Status *</label>
            <div className="nsd-status-group">
              {[
                { value: 'Pending',          label: 'Pending',           color: '#faad14', icon: '🕐' },
                { value: 'In Transit',        label: 'In Transit',        color: '#00d4ff', icon: '🚚' },
                { value: 'Out for Delivery',  label: 'Out for Delivery',  color: '#b400ff', icon: '📦' },
                { value: 'Delayed',           label: 'Delayed',           color: '#ff4d4f', icon: '⚠️' },
                { value: 'Delivered',         label: 'Delivered',         color: '#00ffc3', icon: '✅' },
              ].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, status: opt.value }))}
                  style={{
                    flex: '1',
                    padding: '8px 6px',
                    borderRadius: '8px',
                    border: `1px solid ${form.status === opt.value ? opt.color : '#1a3a5c'}`,
                    background: form.status === opt.value ? `${opt.color}1a` : 'rgba(5,13,26,.6)',
                    color: form.status === opt.value ? opt.color : '#6a9bbf',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: form.status === opt.value ? '700' : '400',
                    fontFamily: "'Rajdhani', sans-serif",
                    textAlign: 'center',
                    transition: 'all .2s',
                    boxShadow: form.status === opt.value ? `0 0 8px ${opt.color}44` : 'none',
                  }}
                >
                  <div style={{ fontSize: '16px', marginBottom: '2px' }}>{opt.icon}</div>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cargo Type */}
          <div className="nsd-field">
            <label className="nsd-label">📦 Cargo Type *</label>            <select
              id="nsd-cargo-type"
              className={`nsd-select ${errors.cargoType ? 'nsd-input--error' : ''}`}
              value={form.cargoType}
              onChange={set('cargoType')}
            >
              <option value="">— Select cargo type —</option>
              {CARGO_TYPES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.cargoType && <span className="nsd-error">{errors.cargoType}</span>}
          </div>

          {/* Vehicle Type */}
          <div className="nsd-field">
            <label className="nsd-label">🚛 Vehicle Type *</label>
            <select
              id="nsd-vehicle-type"
              className={`nsd-select ${errors.vehicleType ? 'nsd-input--error' : ''}`}
              value={form.vehicleType}
              onChange={set('vehicleType')}
            >
              <option value="">— Select vehicle type —</option>
              {VEHICLE_TYPES.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            {errors.vehicleType && <span className="nsd-error">{errors.vehicleType}</span>}
          </div>

          {/* Carrier */}
          <div className="nsd-field">
            <label className="nsd-label">🏢 Carrier *</label>
            <select
              id="nsd-carrier"
              className={`nsd-select ${errors.carrier ? 'nsd-input--error' : ''}`}
              value={form.carrier}
              onChange={set('carrier')}
            >
              <option value="">— Select carrier —</option>
              {CARRIERS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.carrier && <span className="nsd-error">{errors.carrier}</span>}
          </div>

          {/* Planned ETA */}
          <div className="nsd-field">
            <label className="nsd-label">📅 Planned ETA *</label>
            <input
              id="nsd-eta"
              className={`nsd-input nsd-input--date ${errors.plannedETA ? 'nsd-input--error' : ''}`}
              type="datetime-local"
              value={form.plannedETA}
              onChange={set('plannedETA')}
            />
            {errors.plannedETA && <span className="nsd-error">{errors.plannedETA}</span>}
          </div>

          {/* Special Instructions */}
          <div className="nsd-field">
            <label className="nsd-label">📝 Special Instructions <span className="nsd-optional">(optional)</span></label>
            <textarea
              id="nsd-instructions"
              className="nsd-textarea"
              rows={3}
              placeholder="e.g. Handle with care — fragile electronics"
              value={form.specialInstructions}
              onChange={set('specialInstructions')}
            />
          </div>

          {/* Footer actions */}
          <div className="nsd-footer">
            {errors.submit && (
              <div style={{
                width: '100%', padding: '10px 14px', borderRadius: '7px',
                background: 'rgba(255,77,79,.1)', border: '1px solid #ff4d4f',
                color: '#ff4d4f', fontSize: '12px', marginBottom: '10px',
                fontFamily: "'Rajdhani',sans-serif"
              }}>
                {errors.submit}
              </div>
            )}
            <button type="button" className="nsd-btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={`nsd-btn-save ${saving ? 'nsd-btn-save--loading' : ''} ${saved ? 'nsd-btn-save--saved' : ''}`}
              disabled={saving || saved}
            >
              {saving ? (
                <><span className="nsd-spinner" /> Booking...</>
              ) : saved ? (
                <>✅ Shipment Created!</>
              ) : (
                <>🚀 Create Shipment</>
              )}
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}
