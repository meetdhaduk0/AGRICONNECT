import DashboardShell from '../components/DashboardShell';

export default function FarmerDashboard() {
  return (
    <DashboardShell
      title={(name) => `Good to see you, ${name}`}
      intro="Manage your crops from one place"
      cta={{ label: '+ Add product', to: '/farmer/products/new' }}
      listTitle="Your latest products"
      emptyText="You have not added any products yet."
      chipsTitle="Quick actions"
      chips={[{ label: 'My products', to: '/farmer/products' }, { label: 'My profile', to: '/profile' }]}
    />
  );
}