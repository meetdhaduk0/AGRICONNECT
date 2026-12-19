import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function DashboardShell({ heading, intro, actions }) {
  const { user, refreshUser } = useAuth();
  const [stats, setStats] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get the newest account data, in case the admin has decided
    refreshUser().catch(() => {});

    api
      .get('/dashboard')
      .then((res) => setStats(res.data.stats))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  return (
    <section className="dash">
      <h1>{heading}, {user.name.split(' ')[0]}</h1>
      <p className="muted">{intro}</p>

      {user.role === 'farmer' && user.verificationStatus === 'pending' && (
        <div className="notice">
          Your verification request has been sent to the admin. You can list products once it is approved.
        </div>
      )}
      {user.role === 'farmer' && user.verificationStatus === 'approved' && (
        <div className="success">Your farmer account is verified. You can now list your crops.</div>
      )}
      {user.role === 'farmer' && user.verificationStatus === 'rejected' && (
        <div className="alert">
          Your verification was rejected: {user.rejectionReason}.{' '}
          <Link to="/profile">Open your profile</Link> to send a new request.
        </div>
      )}

      {error && <div className="alert">{error}</div>}

      <dl className="stats">
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <dd>{s.value}</dd>
            <dt>{s.label}</dt>
          </div>
        ))}
      </dl>

      <h2>What you will be able to do</h2>
      <ul className="actions">
        {actions.map((a) => {
          const body = (
            <>
              <strong>{a.label}</strong>
              <span>{a.note}</span>
            </>
          );
          return (
            <li key={a.label}>
              {a.to ? <Link to={a.to} className="action-link">{body}</Link> : body}
            </li>
          );
        })}
      </ul>
    </section>
  );
}