import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';

const ROLES = [
  { value: 'farmer', label: 'Farmer', hint: 'Sell my crops' },
  { value: 'customer', label: 'Customer', hint: 'Buy for my home' },
  { value: 'retailer', label: 'Retailer', hint: 'Buy in bulk' },
];

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role: 'customer', name: '', email: '', phone: '',
    city: '', state: '', pincode: '', password: '', confirm: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!/^[6-9]\d{9}$/.test(form.phone)) return 'Enter a valid 10-digit mobile number.';
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) return 'Pincode must be 6 digits.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (form.password !== form.confirm) return 'Passwords do not match.';
    return '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);

    setError('');
    setBusy(true);
    try {
      const { confirm, ...payload } = form;
      await register(payload);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Choose how you will use AgriConnect."
      footer={<>Already registered? <Link to="/login">Log in</Link></>}
    >
      <form onSubmit={onSubmit} className="form">
        {error && <div className="alert" role="alert">{error}</div>}

        <fieldset className="roles">
          <legend>I am a</legend>
          {ROLES.map((r) => (
            <label key={r.value} className={form.role === r.value ? 'role active' : 'role'}>
              <input type="radio" name="role" value={r.value} checked={form.role === r.value} onChange={onChange} />
              <strong>{r.label}</strong>
              <span>{r.hint}</span>
            </label>
          ))}
        </fieldset>

        <label>
          Full name
          <input name="name" value={form.name} onChange={onChange} autoComplete="name" required />
        </label>

        <div className="row">
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={onChange} autoComplete="email" required />
          </label>
          <label>
            Mobile number
            <input name="phone" value={form.phone} onChange={onChange} inputMode="numeric" maxLength={10} autoComplete="tel" required />
          </label>
        </div>

        <div className="row">
          <label>
            City or village
            <input name="city" value={form.city} onChange={onChange} />
          </label>
          <label>
            State
            <input name="state" value={form.state} onChange={onChange} />
          </label>
          <label>
            Pincode
            <input name="pincode" value={form.pincode} onChange={onChange} inputMode="numeric" maxLength={6} />
          </label>
        </div>

        <div className="row">
          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={onChange} autoComplete="new-password" required />
          </label>
          <label>
            Confirm password
            <input type="password" name="confirm" value={form.confirm} onChange={onChange} autoComplete="new-password" required />
          </label>
        </div>

        <button className="btn" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthLayout>
  );
}