import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { CATEGORIES, rupees } from '../utils/productOptions';
import './dashboard.css';

export default function ProductSearch() {
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState({
    name: params.get('name') || '',
    category: params.get('category') || '',
    location: params.get('location') || '',
  });
  const [search, setSearch] = useState(form);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Search shortly after the person stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(form);
      setPage(1);
      setParams(Object.fromEntries(Object.entries(form).filter(([, v]) => v)), { replace: true });
    }, 400);
    return () => clearTimeout(timer);
  }, [form]);

  useEffect(() => {
    let cancelled = false;
    setError('');
    api
      .get('/market', { params: { ...search, page } })
      .then(({ data }) => {
        if (cancelled) return;
        setResult((old) => ({
          ...data,
          products: page === 1 || !old ? data.products : [...old.products, ...data.products],
        }));
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)));
    return () => { cancelled = true; };
  }, [search, page]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <>
      <div className="search-bar">
        <input name="name" value={form.name} onChange={onChange} aria-label="Product name" placeholder="Search product" />
        <select name="category" value={form.category} onChange={onChange} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input name="location" value={form.location} onChange={onChange} aria-label="City or state" placeholder="City or state" />
      </div>

      {error && <div className="alert">{error}</div>}
      {!result && !error && <p className="muted">Loading…</p>}
      {result && <p className="muted">{result.total ? `${result.total} found` : 'No products match your search.'}</p>}

      <div className="cards">
        {result?.products.map((p) => (
          <article key={p._id} className="card">
            {p.images[0]
              ? <img className="card-photo" src={p.images[0]} alt={p.name} />
              : <div className="card-photo" aria-hidden="true">🌾</div>}
            <h3>{p.name}{p.variety ? ` (${p.variety})` : ''}</h3>
            <p>{p.category} · {[p.location?.city, p.location?.state].filter(Boolean).join(', ')}</p>
            <p>{p.quantity.toLocaleString('en-IN')} {p.unit} available</p>
            <p>Sold by {p.farmer?.farm?.name || p.farmer?.name}</p>
            <strong>{rupees(p.price)} / {p.unit}</strong>
          </article>
        ))}
      </div>

      {result && result.page < result.pages && (
        <button className="btn btn-ghost btn-small load-more" onClick={() => setPage(result.page + 1)}>Load more</button>
      )}
    </>
  );
}