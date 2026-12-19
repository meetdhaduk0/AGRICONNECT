import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const groups = [
  { icon: '👩‍🌾', title: 'Farmers', text: 'List produce, manage availability and connect with buyers.' },
  { icon: '🛒', title: 'Customers', text: 'Discover farm products and buy directly from farmers.' },
  { icon: '🏪', title: 'Retailers', text: 'Find suppliers and plan bulk agricultural purchases.' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      <section className="home-hero">
        <div className="home-hero-inner">
          <div>
            <p className="eyebrow">A direct agricultural marketplace</p>
            <h1>From the farm<br />to your doorstep.</h1>
            <p className="hero-text">
              AgriConnect brings farmers, retailers and customers together. Discover fresh
              agricultural products and build direct connections with the people who grow them.
            </p>

            <div className="hero-actions">
              {user ? (
                <Link to="/dashboard" className="btn">Open your dashboard</Link>
              ) : (
                <>
                  <Link to="/register" className="btn">Join AgriConnect</Link>
                  <Link to="/login" className="btn btn-ghost">Login</Link>
                </>
              )}
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-circle">
              <span>🥬</span><span>🍅</span><span>🥕</span>
            </div>
            <p className="hero-caption">Fresh • Local • Direct</p>
          </div>
        </div>
      </section>

      <section className="how">
        <p className="eyebrow">How it works</p>
        <h2>One platform. Three communities.</h2>
        <div className="cards">
          {groups.map((g) => (
            <article key={g.title} className="card">
              <span className="card-icon" aria-hidden="true">{g.icon}</span>
              <h3>{g.title}</h3>
              <p>{g.text}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        © 2026 AgriConnect · Connecting farms directly with buyers
      </footer>
    </div>
  );
}