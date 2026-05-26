import AppShell from '../../components/layout/AppShell';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import WorkflowCanvas from '../../components/workflows/WorkflowCanvas';
import useWorkflowStore from '../../store/workflowStore';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function WorkflowEditorPage() {
  const router = useRouter();
  const { id } = router.query;
  const { currentWorkflow, loadWorkflow, saveWorkflow, executeWorkflow, loading } = useWorkflowStore();

  useEffect(() => {
    if (id) {
      loadWorkflow(id);
    }
  }, [id, loadWorkflow]);

  const save = (payload) => saveWorkflow(id, payload);
  const run = () => executeWorkflow(id);

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">Workflow Editor</h1>
          {currentWorkflow ? <WorkflowCanvas workflow={currentWorkflow} onSave={save} onRun={run} saving={loading} running={loading} /> : null}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
