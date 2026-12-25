import DashboardShell from '../components/DashboardShell';
import ProductSearch from '../components/ProductSearch';

export default function RetailerDashboard() {
  return (
    <DashboardShell title={(name) => `Source in bulk, ${name}`} intro="Large quantities straight from the farm">
      <ProductSearch />
    </DashboardShell>
  );
}