import DashboardShell from '../components/DashboardShell';

export default function CustomerDashboard() {
  return (
    <DashboardShell
      heading="Welcome"
      intro="Fresh produce from farmers near you."
      actions={[
        { label: 'Browse produce', note: 'Search crops by name, category and place' },
        { label: 'Place an order', note: 'Add to cart and pay online' },
        { label: 'Track orders', note: 'See every order from packed to delivered' },
      ]}
    />
  );
}