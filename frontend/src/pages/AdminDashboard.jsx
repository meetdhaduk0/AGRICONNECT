import DashboardShell from '../components/DashboardShell';

export default function AdminDashboard() {
  return (
    <DashboardShell
      heading="Admin overview"
      intro="Watch how the platform is growing."
      actions={[
        { label: 'Verify farmers', note: 'Approve or reject new farmer accounts', to: '/dashboard/admin/farmers' },
        { label: 'Manage users', note: 'Disable accounts that break the rules' },
        { label: 'View reports', note: 'Orders and sales across the platform' },
      ]}
    />
  );
}