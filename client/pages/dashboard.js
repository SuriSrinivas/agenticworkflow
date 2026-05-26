import AppShell from '../components/layout/AppShell';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import MetricGrid from '../components/dashboard/MetricGrid';
import useWorkflowStore from '../store/workflowStore';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { dashboard, loadDashboard } = useWorkflowStore();

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-slate-400">Workflow metrics and recent automation activity.</p>
          </div>
          <MetricGrid metrics={dashboard} />
          <div className="rounded-md border border-line bg-panel p-5">
            <h2 className="font-semibold">Recent Workflows</h2>
            <div className="mt-4 space-y-2">
              {(dashboard?.recentWorkflows || []).map((workflow) => (
                <div key={workflow.id} className="flex items-center justify-between rounded-md border border-line bg-ink px-3 py-2">
                  <span>{workflow.name}</span>
                  <span className="text-sm text-slate-500">{workflow.status}</span>
                </div>
              ))}
              {!dashboard?.recentWorkflows?.length ? <p className="text-sm text-slate-500">No workflows yet.</p> : null}
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
