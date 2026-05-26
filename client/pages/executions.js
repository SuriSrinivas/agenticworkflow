import AppShell from '../components/layout/AppShell';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import ExecutionStatusBadge from '../components/executions/ExecutionStatusBadge';
import ExecutionTimeline from '../components/executions/ExecutionTimeline';
import useExecutionStore from '../store/executionStore';
import { getSocket } from '../lib/socket';
import { useEffect, useState } from 'react';

export default function ExecutionsPage() {
  const { executions, logs, listExecutions, loadTimeline, addLog } = useExecutionStore();
  const [selectedExecutionId, setSelectedExecutionId] = useState(null);

  useEffect(() => {
    listExecutions();
  }, [listExecutions]);

  useEffect(() => {
    if (!selectedExecutionId) return undefined;

    loadTimeline(selectedExecutionId);
    const socket = getSocket();
    socket.connect();
    socket.emit('execution:subscribe', selectedExecutionId);
    socket.on('execution:event', addLog);

    return () => {
      socket.emit('execution:unsubscribe', selectedExecutionId);
      socket.off('execution:event', addLog);
    };
  }, [addLog, loadTimeline, selectedExecutionId]);

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
          <section className="rounded-md border border-line bg-panel p-4">
            <h1 className="text-2xl font-bold">Executions</h1>
            <div className="mt-4 space-y-2">
              {executions.map((execution) => (
                <button
                  key={execution.id}
                  onClick={() => setSelectedExecutionId(execution.id)}
                  className="flex w-full items-center justify-between rounded-md border border-line bg-ink px-3 py-3 text-left hover:border-accent"
                >
                  <span>
                    <span className="block font-medium">{execution.workflowSnapshot?.name || 'Workflow run'}</span>
                    <span className="text-xs text-slate-500">{execution.langGraph}</span>
                  </span>
                  <ExecutionStatusBadge status={execution.status} />
                </button>
              ))}
              {!executions.length ? <p className="text-sm text-slate-500">No executions yet.</p> : null}
            </div>
          </section>
          <ExecutionTimeline logs={logs} />
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
