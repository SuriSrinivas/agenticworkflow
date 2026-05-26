import AppShell from '../../components/layout/AppShell';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import PromptInputPanel from '../../components/workflows/PromptInputPanel';
import WorkflowCanvas from '../../components/workflows/WorkflowCanvas';
import useWorkflowStore from '../../store/workflowStore';
import { useState } from 'react';

export default function WorkflowBuilderPage() {
  const { currentWorkflow, createWorkflow, generateWorkflow, loading } = useWorkflowStore();
  const [prompt, setPrompt] = useState('');
  const [provider, setProvider] = useState('');

  const generate = async () => {
    const result = await generateWorkflow(prompt);
    setProvider(result.provider);
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold">AI Workflow Builder</h1>
            <p className="mt-2 text-slate-400">Generate a graph from a prompt, then refine it on the canvas.</p>
          </div>
          <PromptInputPanel
            prompt={prompt}
            onPromptChange={setPrompt}
            onGenerate={generate}
            generating={loading}
            provider={provider}
          />
          <WorkflowCanvas workflow={currentWorkflow} onSave={createWorkflow} saving={loading} />
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
