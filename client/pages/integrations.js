import AppShell from '../components/layout/AppShell';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import IntegrationCard from '../components/integrations/IntegrationCard';
import useIntegrationStore from '../store/integrationStore';
import { useEffect } from 'react';

export default function IntegrationsPage() {
  const { integrations, listIntegrations, connectDemo, loading } = useIntegrationStore();

  useEffect(() => {
    listIntegrations();
  }, [listIntegrations]);

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold">Integrations</h1>
            <p className="mt-2 text-slate-400">Connect providers for workflow execution.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {integrations.map((integration) => (
              <IntegrationCard key={integration.provider} integration={integration} onConnect={connectDemo} loading={loading} />
            ))}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
