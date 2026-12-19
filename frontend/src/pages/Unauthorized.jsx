import { Link } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <section className="hero">
      <h1>You can't open that page</h1>
      <p className="muted">This page is for a different type of account.</p>
      <Link to="/dashboard" className="btn">Go to my dashboard</Link>
    </section>
  );
}