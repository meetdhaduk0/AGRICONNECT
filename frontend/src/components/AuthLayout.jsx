import { Link } from 'react-router-dom';

// Two-column layout shared by Login and Register
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-art" aria-hidden="true">
        <div className="sun" />
        <div className="rows" />
        <p className="auth-quote">From the field to your kitchen, with no middleman in between.</p>
      </aside>

      <main className="auth-panel">
        <Link to="/" className="brand">AgriConnect</Link>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
        <p className="auth-footer">{footer}</p>
      </main>
    </div>
  );
}