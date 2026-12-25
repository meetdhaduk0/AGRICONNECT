import DashboardShell from '../components/DashboardShell';

export default function AdminDashboard() {
  return (
    <DashboardShell
      title={(name, data) =>
        data ? `${data.pending} farmer${data.pending === 1 ? '' : 's'} waiting for review` : 'Admin overview'}
      intro="Review farmers so they can start selling"
      cta={{ label: 'Review farmers', to: '/dashboard/admin/farmers' }}
      listTitle="Verification queue"
      emptyText="No farmers are waiting."
      chipsTitle="Manage"
      chips={[{ label: 'All farmers', to: '/dashboard/admin/farmers' }, { label: 'My profile', to: '/profile' }]}
    />
  );
}