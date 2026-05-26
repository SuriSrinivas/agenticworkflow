export default function ProviderStatusBadge({ status }) {
  const connected = status === 'connected';
  return (
    <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${connected ? 'border-emerald-700 text-emerald-300' : 'border-slate-700 text-slate-400'}`}>
      {status || 'disconnected'}
    </span>
  );
}
