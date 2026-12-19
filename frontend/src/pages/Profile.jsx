import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const fmt = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Always show the latest status
  useEffect(() => {
    refreshUser().catch(() => {});
  }, []);

  const resubmit = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/auth/resubmit-verification');
      setMessage(data.message);
      await refreshUser();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const place = [user.address?.city, user.address?.state, user.address?.pincode].filter(Boolean).join(', ');

  return (
    <section className="dash">
      <h1>My profile</h1>

      <dl className="profile-list">
        <dt>Name</dt><dd>{user.name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Mobile</dt><dd>{user.phone}</dd>
        <dt>Account type</dt><dd style={{ textTransform: 'capitalize' }}>{user.role}</dd>
        {place && (<><dt>Location</dt><dd>{place}</dd></>)}
        <dt>Member since</dt><dd>{fmt(user.createdAt)}</dd>
      </dl>

      {user.role === 'farmer' && (
        <>
          <h2>Verification</h2>
          <div className="farmer-card">
            <div className="farmer-head">
              <h3>Farmer verification</h3>
              <StatusBadge status={user.verificationStatus} />
            </div>

            {user.verificationStatus === 'pending' && (
              <p className="farmer-meta">
                Your request is with the admin. You will see "Verified" here once it is approved.
              </p>
            )}
            {user.verificationStatus === 'approved' && (
              <p className="farmer-meta">Verified on {fmt(user.reviewedAt)}. You can list your crops.</p>
            )}
            {user.verificationStatus === 'rejected' && (
              <>
                <p className="farmer-meta">
                  Rejected on {fmt(user.reviewedAt)}. Reason: {user.rejectionReason}
                </p>
                <div className="card-actions">
                  <button className="btn btn-small" onClick={resubmit} disabled={busy}>
                    {busy ? 'Sending…' : 'Request verification again'}
                  </button>
                </div>
              </>
            )}
          </div>

          {message && <div className="success" style={{ marginTop: '1rem' }}>{message}</div>}
          {error && <div className="alert" style={{ marginTop: '1rem' }}>{error}</div>}
        </>
      )}
    </section>
  );
}