import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import StatusBadge from '../components/StatusBadge';

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Verified' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' },
];

const fmt = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminFarmers() {
  const [tab, setTab] = useState('pending');
  const [farmers, setFarmers] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/farmers?status=${tab}`);
      setFarmers(data.farmers);
      setCounts(data.counts);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const approve = async (farmer) => {
    setBusyId(farmer._id);
    setError('');
    setMessage('');
    try {
      const { data } = await api.patch(`/admin/farmers/${farmer._id}/verify`);
      setMessage(data.message);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const reject = async (farmer) => {
    if (!reason.trim()) return setError('Please write a reason for rejecting.');
    setBusyId(farmer._id);
    setError('');
    setMessage('');
    try {
      const { data } = await api.patch(`/admin/farmers/${farmer._id}/reject`, { reason });
      setMessage(data.message);
      setRejectingId(null);
      setReason('');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="dash">
      <Link to="/dashboard/admin" className="back-link">← Back to dashboard</Link>
      <h1>Farmer verification</h1>
      <p className="muted">Check each new farmer, then approve or reject the account.</p>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className={tab === t.key ? 'tab active' : 'tab'}
            onClick={() => setTab(t.key)}
          >
            {t.label} ({counts[t.key] ?? 0})
          </button>
        ))}
      </div>

      {message && <div className="success">{message}</div>}
      {error && <div className="alert" role="alert">{error}</div>}
      {loading && <p className="muted">Loading…</p>}

      {!loading && farmers.length === 0 && (
        <p className="muted">
          {tab === 'pending'
            ? 'No pending requests. New farmer registrations will appear here.'
            : 'No farmers in this list yet.'}
        </p>
      )}

      <div className="farmer-list">
        {farmers.map((f) => (
          <article key={f._id} className="farmer-card">
            <div className="farmer-head">
              <h3>{f.name}</h3>
              <StatusBadge status={f.verificationStatus} />
            </div>

            <p className="farmer-meta">
              {f.email} · {f.phone}
              {f.address?.city ? ` · ${[f.address.city, f.address.state].filter(Boolean).join(', ')}` : ''}
            </p>
            <p className="farmer-meta">Registered on {fmt(f.createdAt)}</p>
            {f.verificationStatus === 'rejected' && f.rejectionReason && (
              <p className="farmer-meta">Reason: {f.rejectionReason}</p>
            )}

            {rejectingId === f._id ? (
              <div className="reject-box">
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason for rejecting (the farmer will see this)"
                  maxLength={200}
                />
                <div className="card-actions">
                  <button className="btn btn-danger btn-small" disabled={busyId === f._id} onClick={() => reject(f)}>
                    Confirm reject
                  </button>
                  <button className="btn btn-ghost btn-small" onClick={() => { setRejectingId(null); setReason(''); }}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="card-actions">
                {f.verificationStatus !== 'approved' && (
                  <button className="btn btn-small" disabled={busyId === f._id} onClick={() => approve(f)}>
                    {busyId === f._id ? 'Saving…' : 'Approve'}
                  </button>
                )}
                {f.verificationStatus !== 'rejected' && (
                  <button className="btn btn-ghost btn-small" onClick={() => { setRejectingId(f._id); setReason(''); setError(''); }}>
                    Reject
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}