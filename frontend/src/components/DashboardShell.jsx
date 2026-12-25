import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './dashboard.css';

export default function DashboardShell({ title, intro, cta, listTitle, emptyText, chipsTitle, chips, children }) {
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get the newest account data, in case the admin has decided
    refreshUser().catch(() => {});

    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const status = user.role === 'farmer' ? user.verificationStatus : null;
  const heading = typeof title === 'function' ? title(user.name.split(' ')[0], data) : title;

  return (
    <section className="dash dash-b">
      <div className="welcome"> 
        <div>
          <h1>{heading}</h1>
          <p>{intro}{status === 'approved' && ' · Verified'}</p>
        </div>
        {cta && (!status || status === 'approved') && <Link to={cta.to} className="hero-btn">{cta.label}</Link>}
      </div>

      {status === 'pending' && (
        <div className="notice">Your verification request has been sent to the admin. You can list products once it is approved.</div>
      )}
      {status === 'rejected' && (
        <div className="alert">
          Your verification was rejected: {user.rejectionReason}.{' '}
          <Link to="/profile">Open your profile</Link> to send a new request.
        </div>
      )}
      {error && <div className="alert">{error}</div>}
      {!data && !error && <p className="muted">Loading…</p>}

      {data && (
        <>
          <dl className="tiles">
            {data.stats.map((s) => (
              <div key={s.label} className="tile">
                <dd>{s.value}</dd>
                <dt>{s.label}</dt>
              </div>
            ))}
          </dl>

          {!children && (
            <>
              <h2>{listTitle}</h2>
              {data.items.length === 0 && <p className="muted">{emptyText}</p>}
              <div className="cards">
                {data.items.map((item) => (
                  <article key={item.id} className="card">
                    <h3>{item.title}</h3>
                    <p>{item.subtitle}</p>
                    <p>{item.detail}</p>
                    {item.price && <strong>{item.price}</strong>}
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {children}

      {chips && (
        <div className="chips">
          <strong>{chipsTitle}</strong>
          {chips.map((c) => <Link key={c.label} to={c.to} className="chip">{c.label}</Link>)}
        </div>
      )}
    </section>
  );
}