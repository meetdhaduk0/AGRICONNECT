import DashboardShell from '../components/DashboardShell';

export default function FarmerDashboard() {
  return (
    <DashboardShell
      heading="Good to see you"
      intro="Manage your crops and orders from one place."
      actions={[
        { label: 'List a crop', note: 'Add price, quantity and photos (next increment)' },
        { label: 'Manage stock', note: 'Update what is available each day' },
        { label: 'Accept orders', note: 'Confirm and ship orders from buyers' },
      ]}
    />
  );
}