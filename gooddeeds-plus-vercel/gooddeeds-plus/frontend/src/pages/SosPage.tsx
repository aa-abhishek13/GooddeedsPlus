import React, { useEffect, useState } from 'react';
import { AlertTriangle, MapPin } from 'lucide-react';
import { api } from '../api/client';
import { SosAlert } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export const SosPage: React.FC = () => {
  const [emergencyType, setEmergencyType] = useState<'Medical' | 'Safety' | 'Accident' | 'Other'>('Medical');
  const [message, setMessage] = useState('Need immediate assistance near campus.');
  const [sending, setSending] = useState(false);
  const [alerts, setAlerts] = useState<SosAlert[]>([]);
  const [notice, setNotice] = useState('');

  const load = async () => {
    const res = await api<{ alerts: SosAlert[] }>('/sos/my');
    setAlerts(res.alerts);
  };

  useEffect(() => {
    load();
  }, []);

  const triggerSos = async () => {
    setSending(true);
    setNotice('');
    let location: { lat: number; lng: number; accuracy?: number } | undefined;

    if (navigator.geolocation) {
      location = await new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }),
          () => resolve(undefined),
          { timeout: 4000 }
        );
      });
    }

    try {
      const res = await api<{ alert: SosAlert }>('/sos', {
        method: 'POST',
        body: JSON.stringify({ emergencyType, message, location }),
      });
      setAlerts((prev) => [res.alert, ...prev]);
      setNotice('SOS Alert Generated and logged for review. Note: this prototype does NOT automatically dispatch emergency services.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container narrow">
      <div className="alert alert-error">
        <strong>Important Safety Notice:</strong> This prototype clearly distinguishes between an <em>alert being generated</em> and actual emergency assistance being dispatched. Live hospital/ambulance dispatch is a planned integration.
      </div>

      <div className="card sos-card">
        <h1 className="row gap-sm"><AlertTriangle size={28} color="#dc2626" /> SOS Emergency Support</h1>
        <p className="muted">Pressing SOS captures your browser location (with permission) and records an emergency alert in the admin queue.</p>

        <div className="stack" style={{ marginTop: 16 }}>
          <label className="field">
            <span>Emergency Type</span>
            <select value={emergencyType} onChange={(e) => setEmergencyType(e.target.value as any)}>
              <option>Medical</option>
              <option>Safety</option>
              <option>Accident</option>
              <option>Other</option>
            </select>
          </label>
          <label className="field">
            <span>Brief Details</span>
            <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <button className="btn btn-danger btn-lg" onClick={triggerSos} disabled={sending}>
            {sending ? 'Capturing Location & Generating Alert...' : 'TRIGGER SOS ALERT'}
          </button>
        </div>

        {notice && <div className="alert alert-success" style={{ marginTop: 16 }}>{notice}</div>}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h2>My SOS Requests</h2>
        {alerts.length === 0 ? (
          <p className="muted">No SOS alerts triggered.</p>
        ) : (
          <div className="stack-sm">
            {alerts.map((a) => (
              <div key={a._id} className="list-row">
                <div>
                  <strong>{a.emergencyType}: {a.message}</strong>
                  <div className="muted tiny">
                    {new Date(a.createdAt).toLocaleString()}
                    {a.location && (
                      <> · <MapPin size={12} /> {a.location.lat.toFixed(4)}, {a.location.lng.toFixed(4)}</>
                    )}
                  </div>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
