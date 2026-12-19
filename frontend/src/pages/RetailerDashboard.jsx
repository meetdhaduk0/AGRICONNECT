import DashboardShell from '../components/DashboardShell';

export default function RetailerDashboard() {
  return (
    <DashboardShell
      heading="Welcome"
      intro="Source in bulk directly from farmers."
      actions={[
        { label: 'Browse in bulk', note: 'Find farmers with large quantities' },
        { label: 'Ask for a quote', note: 'Offer your price for big orders' },
        { label: 'Repeat orders', note: 'Reorder from farmers you trust' },
      ]}
    />
  );
}