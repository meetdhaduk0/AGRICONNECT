import DashboardShell from '../components/DashboardShell';
import ProductSearch from '../components/ProductSearch';

export default function CustomerDashboard() {
  return (
    <DashboardShell title={(name) => `What would you like today, ${name}?`} intro="Produce direct from verified farmers">
      <ProductSearch />
    </DashboardShell>
  );
}