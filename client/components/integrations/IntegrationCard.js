import { PlugZap } from 'lucide-react';
import Button from '../common/Button';
import ProviderStatusBadge from './ProviderStatusBadge';

export default function IntegrationCard({ integration, onConnect, loading }) {
  return (
    <article className="rounded-md border border-line bg-panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-md border border-line bg-ink p-2">
            <PlugZap size={18} className="text-accent" />
          </div>
          <div>
            <h2 className="font-semibold capitalize">{integration.provider}</h2>
            <p className="text-xs text-slate-500">{integration.scopes?.join(', ') || 'No scopes configured'}</p>
          </div>
        </div>
        <ProviderStatusBadge status={integration.status} />
      </div>
      <Button onClick={() => onConnect(integration.provider)} disabled={loading} className="mt-4 w-full">
        {integration.status === 'connected' ? 'Reconnect' : 'Connect'}
      </Button>
    </article>
  );
}
