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
  const [form, setForm] = useState(null); // null = not editing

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

  const startEdit = () => {
    setMessage('');
    setError('');
    setForm({
      name: user.name, phone: user.phone,
      city: user.address?.city || '', state: user.address?.state || '', pincode: user.address?.pincode || '',
      farmName: user.farm?.name || '', sizeAcres: user.farm?.sizeAcres ?? '',
      mainCrops: user.farm?.mainCrops || '', about: user.farm?.about || '',
    });
  };
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { name, phone, city, state, pincode, farmName, sizeAcres, mainCrops, about } = form;
    try {
      const { data } = await api.patch('/auth/profile', {
        name, phone, address: { city, state, pincode },
        ...(user.role === 'farmer' && { farm: { name: farmName, sizeAcres, mainCrops, about } }),
      });
      await refreshUser();
      setMessage(data.message);
      setForm(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const nameLocked = user.role === 'farmer' && user.verificationStatus === 'approved';
  const place = [user.address?.city, user.address?.state, user.address?.pincode].filter(Boolean).join(', ');

  return (
    <section className="dash">
      <h1>My profile</h1>
      {message && <div className="success" role="status">{message}</div>}
      {error && <div className="alert" role="alert">{error}</div>}

      {form ? (
        <form className="form profile-form" onSubmit={save}>
          <div className="row">
            <label>
              Full name
              <input name="name" value={form.name} onChange={onChange} minLength={2} maxLength={60} required disabled={nameLocked} />
              {nameLocked && <span className="field-note">Verified by the admin, so it cannot be changed</span>}
            </label>
            <label>
              Mobile number
              <input name="phone" value={form.phone} onChange={onChange} inputMode="numeric" pattern="[6-9][0-9]{9}" title="10-digit mobile number" maxLength={10} required />
            </label>
          </div>
          <div className="row">
            <label>City or village<input name="city" value={form.city} onChange={onChange} maxLength={60} /></label>
            <label>State<input name="state" value={form.state} onChange={onChange} maxLength={60} /></label>
            <label>Pincode<input name="pincode" value={form.pincode} onChange={onChange} inputMode="numeric" pattern="[0-9]{6}" title="6-digit pincode" maxLength={6} /></label>
          </div>
          {user.role === 'farmer' && (
            <>
              <div className="row">
                <label>Farm name<input name="farmName" value={form.farmName} onChange={onChange} maxLength={80} /></label>
                <label>Farm size (acres)<input type="number" name="sizeAcres" min="0" max="100000" step="0.01" value={form.sizeAcres} onChange={onChange} /></label>
                <label>Main crops<input name="mainCrops" value={form.mainCrops} onChange={onChange} maxLength={150} placeholder="Tomato, Onion" /></label>
              </div>
              <label>
                About my farm
                <textarea name="about" rows="3" value={form.about} onChange={onChange} maxLength={400} />
              </label>
            </>
          )}
          <div className="card-actions">
            <button className="btn btn-small" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
            <button type="button" className="btn btn-ghost btn-small" onClick={() => { setForm(null); setError(''); }}>Cancel</button>
          </div>
        </form>
      ) : (
      <>
      <dl className="profile-list">
        <dt>Name</dt><dd>{user.name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Mobile</dt><dd>{user.phone}</dd>
        <dt>Account type</dt><dd style={{ textTransform: 'capitalize' }}>{user.role}</dd>
        {place && (<><dt>Location</dt><dd>{place}</dd></>)}
        {user.farm?.name && (<><dt>Farm name</dt><dd>{user.farm.name}</dd></>)}
        {user.farm?.sizeAcres != null && (<><dt>Farm size</dt><dd>{user.farm.sizeAcres} acres</dd></>)}
        {user.farm?.mainCrops && (<><dt>Main crops</dt><dd>{user.farm.mainCrops}</dd></>)}
        {user.farm?.about && (<><dt>About my farm</dt><dd>{user.farm.about}</dd></>)}
        <dt>Member since</dt><dd>{fmt(user.createdAt)}</dd>
      </dl>
      <div className="card-actions">
        <button className="btn btn-small" onClick={startEdit}>Edit profile</button>
      </div>
      </>
      )}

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

        </>
      )}
    </section>
  );
}