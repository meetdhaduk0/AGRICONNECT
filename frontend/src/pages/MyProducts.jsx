// frontend/src/pages/MyProducts.jsx
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { rupees, stockStatus } from '../utils/productOptions';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'In stock' },
  { key: 'low', label: 'Low stock' },
  { key: 'soldout', label: 'Out of stock' },
  { key: 'paused', label: 'Paused' },
];

export default function MyProducts() {
  const { user } = useAuth();
  const { state } = useLocation();
  const [products, setProducts] = useState(null);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState(state?.message || '');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [amounts, setAmounts] = useState({}); // number typed in each stock box

  const verified = user.verificationStatus === 'approved';

  const load = async () => {
    try {
      const { data } = await api.get('/products/mine');
      setProducts(data.products);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };
  useEffect(() => { load(); }, []);

  // Sends one change, shows the result and reloads the list
  const run = async (id, request) => {
    setBusyId(id);
    setError('');
    setMessage('');
    try {
      const { data } = await request();
      setMessage(data.message);
      setAmounts((a) => ({ ...a, [id]: '' }));
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
      setDeletingId(null);
    }
  };

  const changeStock = (p, sign) => {
    const amount = Number(amounts[p._id]);
    if (!Number.isInteger(amount) || amount < 1) {
      setMessage('');
      return setError(`Enter how many ${p.unit} of ${p.name} to add or remove.`);
    }
    run(p._id, () => api.patch(`/products/${p._id}/stock`, { change: sign * amount }));
  };

  const all = products || [];
  const count = (key) => (key === 'all' ? all.length : all.filter((p) => stockStatus(p) === key).length);
  const text = search.trim().toLowerCase();
  const shown = all.filter(
    (p) => (tab === 'all' || stockStatus(p) === tab) && `${p.name} ${p.variety || ''}`.toLowerCase().includes(text)
  );

  return (
    <section className="dash">
      <Link to="/dashboard/farmer" className="back-link">← Back to dashboard</Link>
      <div className="page-head">
        <h1>My products</h1>
        {verified && <Link to="/farmer/products/new" className="btn">Add product</Link>}
      </div>

      {!verified && <div className="notice">You can add products after the admin verifies your account.</div>}
      {message && <div className="success" role="status">{message}</div>}
      {error && <div className="alert" role="alert">{error}</div>}
      {!products && !error && <p className="muted">Loading…</p>}
      {products?.length === 0 && verified && <p className="muted">You have not added any products yet.</p>}

      {all.length > 0 && (
        <>
          <div className="tabs">
            {TABS.map((t) => (
              <button key={t.key} aria-pressed={tab === t.key} className={tab === t.key ? 'tab active' : 'tab'} onClick={() => setTab(t.key)}>
                {t.label} ({count(t.key)})
              </button>
            ))}
          </div>
          <input className="search-box" type="search" placeholder="Search my products" aria-label="Search my products" value={search} onChange={(e) => setSearch(e.target.value)} />
          {shown.length === 0 && <p className="muted">No products match.</p>}
        </>
      )}

      <div className="farmer-list">
        {shown.map((p) => {
          const busy = busyId === p._id;
          return (
            <article key={p._id} className="farmer-card product-card">
              {p.images[0]
                ? <img className="product-photo" src={p.images[0]} alt={p.name} />
                : <div className="product-photo product-photo-empty" aria-hidden="true">🌾</div>}

              <div className="product-body">
                <div className="farmer-head">
                  <h3>{p.name}{p.variety ? ` (${p.variety})` : ''}</h3>
                  <StatusBadge status={stockStatus(p)} />
                </div>
                <p className="farmer-meta">{p.category} · {rupees(p.price)} per {p.unit}</p>
                <p className="product-stock"><strong>{p.quantity.toLocaleString('en-IN')} {p.unit}</strong> in stock</p>

                <div className="stock-row">
                  <input
                    type="number" min="1" step="1" placeholder="Amount"
                    aria-label={`Amount of ${p.name} in ${p.unit}`}
                    value={amounts[p._id] || ''}
                    onChange={(e) => setAmounts({ ...amounts, [p._id]: e.target.value })}
                  />
                  <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => changeStock(p, 1)}>Add stock</button>
                  <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => changeStock(p, -1)}>Remove stock</button>
                </div>

                {deletingId === p._id ? (
                  <div className="card-actions">
                    <span>Delete {p.name}? This cannot be undone.</span>
                    <button className="btn btn-danger btn-small" disabled={busy} onClick={() => run(p._id, () => api.delete(`/products/${p._id}`))}>Yes, delete</button>
                    <button className="btn btn-ghost btn-small" onClick={() => setDeletingId(null)}>Cancel</button>
                  </div>
                ) : (
                  <div className="card-actions">
                    <Link to={`/farmer/products/${p._id}/edit`} className="btn btn-small">Edit</Link>
                    <button
                      className="btn btn-ghost btn-small" disabled={busy}
                      onClick={() => run(p._id, () => api.patch(`/products/${p._id}`, { status: p.status === 'active' ? 'paused' : 'active' }))}
                    >
                      {p.status === 'active' ? 'Pause' : 'Resume'}
                    </button>
                    <button className="btn btn-ghost btn-small" onClick={() => setDeletingId(p._id)}>Delete</button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}