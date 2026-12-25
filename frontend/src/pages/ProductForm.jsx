// frontend/src/pages/ProductForm.jsx
// Used for both "Add product" and "Edit product"
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, MAX_IMAGES, UNITS } from '../utils/productOptions';
import resizeImage from '../utils/resizeImage';

export default function ProductForm() {
  const { id } = useParams(); // there is an id only when editing
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', variety: '', category: '', unit: 'kg', price: '', quantity: '', lowStockAt: 0,
    harvestDate: '', description: '', images: [],
    city: user.address?.city || '', state: user.address?.state || '',
  });
  const [savedQuantity, setSavedQuantity] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [addingPhotos, setAddingPhotos] = useState(false);

  // When editing, fill the form with the saved product
  useEffect(() => {
    if (!id) return;
    api
      .get(`/products/mine/${id}`)
      .then(({ data: { product: p } }) => {
        setForm({
          name: p.name, variety: p.variety || '', category: p.category, unit: p.unit, price: p.price,
          quantity: p.quantity, lowStockAt: p.lowStockAt, harvestDate: p.harvestDate?.slice(0, 10) || '',
          description: p.description || '', images: p.images,
          city: p.location?.city || '', state: p.location?.state || '',
        });
        setSavedQuantity(p.quantity);
        setLoading(false);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onPhotos = async (e) => {
    const files = [...e.target.files];
    e.target.value = ''; // lets the farmer choose the same file again
    const space = MAX_IMAGES - form.images.length;
    setError(files.length > space ? `You can add up to ${MAX_IMAGES} photos.` : '');
    setAddingPhotos(true);
    for (const file of files.slice(0, space)) {
      try {
        const image = await resizeImage(file);
        setForm((f) => ({ ...f, images: [...f.images, image] }));
      } catch (err) {
        setError(err.message);
      }
    }
    setAddingPhotos(false);
  };
  const removePhoto = (i) => setForm({ ...form, images: form.images.filter((_, n) => n !== i) });
  const makeMain = (i) => setForm({ ...form, images: [form.images[i], ...form.images.filter((_, n) => n !== i)] });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { city, state, ...rest } = form;
    const payload = { ...rest, location: { city, state } };
    // Do not overwrite stock that changed somewhere else while this form was open
    if (id && Number(form.quantity) === savedQuantity) delete payload.quantity;
    try {
      const { data } = id ? await api.patch(`/products/${id}`, payload) : await api.post('/products', payload);
      navigate('/farmer/products', { state: { message: data.message } });
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  const canUse = Boolean(id) || user.verificationStatus === 'approved';

  return (
    <section className="dash dash-narrow">
      <Link to="/farmer/products" className="back-link">← Back to my products</Link>
      <h1>{id ? 'Edit product' : 'Add product'}</h1>

      {!canUse && <div className="notice">You can add products after the admin verifies your account.</div>}
      {canUse && loading && (error ? <div className="alert" role="alert">{error}</div> : <p className="muted">Loading…</p>)}

      {canUse && !loading && (
        <form className="form" onSubmit={onSubmit}>
          <div className="row">
            <label>
              Product name
              <input name="name" value={form.name} onChange={onChange} minLength={2} maxLength={60} placeholder="Tomato" required />
            </label>
            <label>
              Variety (optional)
              <input name="variety" value={form.variety} onChange={onChange} maxLength={60} />
            </label>
            <label>
              Category
              <select name="category" value={form.category} onChange={onChange} required>
                <option value="">Choose…</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          </div>

          <div className="row">
            <label>
              Unit
              <select name="unit" value={form.unit} onChange={onChange}>
                {UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </label>
            <label>
              Price per {form.unit} (₹)
              <input type="number" name="price" min="1" step="0.01" value={form.price} onChange={onChange} required />
            </label>
            <label>
              Available stock ({form.unit})
              <input type="number" name="quantity" min="0" step="1" value={form.quantity} onChange={onChange} required />
            </label>
            <label>
              Warn me at ({form.unit})
              <input type="number" name="lowStockAt" min="0" step="1" value={form.lowStockAt} onChange={onChange} required />
            </label>
          </div>

          <div className="row">
            <label>City or village<input name="city" value={form.city} onChange={onChange} maxLength={60} /></label>
            <label>State<input name="state" value={form.state} onChange={onChange} maxLength={60} /></label>
            <label>Harvest date (optional)<input type="date" name="harvestDate" value={form.harvestDate} onChange={onChange} /></label>
          </div>

          <label>
            Description (optional)
            <textarea name="description" rows="3" maxLength={600} value={form.description} onChange={onChange} placeholder="Quality, how it was grown, how it is packed" />
          </label>

          <label>
            Photos ({form.images.length} of {MAX_IMAGES})
            <input type="file" accept="image/*" multiple onChange={onPhotos} disabled={addingPhotos || form.images.length >= MAX_IMAGES} />
          </label>
          {form.images.length > 0 && (
            <div className="photo-list">
              {form.images.map((src, i) => (
                <div key={i} className="photo-item">
                  <img src={src} alt={`Photo ${i + 1}`} />
                  {i === 0 ? <span className="farmer-meta">Main photo</span> : <button type="button" className="link-btn" onClick={() => makeMain(i)}>Make main</button>}
                  <button type="button" className="link-btn" onClick={() => removePhoto(i)}>Remove</button>
                </div>
              ))}
            </div>
          )}

          {error && <div className="alert" role="alert">{error}</div>}
          <button className="btn" disabled={busy || addingPhotos}>{busy ? 'Saving…' : id ? 'Save changes' : 'Add product'}</button>
        </form>
      )}
    </section>
  );
}