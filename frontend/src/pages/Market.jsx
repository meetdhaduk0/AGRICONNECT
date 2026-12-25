import { Link } from 'react-router-dom';
import ProductSearch from '../components/ProductSearch';
import { useAuth } from '../context/AuthContext';

export default function Market() {
  const { user } = useAuth();

  return (
    <section className="dash dash-b">
      <Link to={`/dashboard/${user.role}`} className="back-link">← Back to dashboard</Link>
      <h1>Browse produce</h1>
      <ProductSearch />
    </section>
  );
}