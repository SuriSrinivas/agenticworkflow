const agentColors = {
  planner: 'text-cyan-300',
  execution: 'text-emerald-300',
  validation: 'text-amber-300',
  recovery: 'text-red-300',
  monitoring: 'text-slate-300'
};

export default function ExecutionTimeline({ logs }) {
  return (
    <div className="rounded-md border border-line bg-panel p-4">
      <h2 className="font-semibold">Timeline</h2>
      <div className="mt-4 space-y-3">
        {logs.map((log) => (
          <div key={log.id} className="rounded-md border border-line bg-ink p-3">
            <div className="flex items-center justify-between gap-3">
              <span className={`text-xs font-bold uppercase ${agentColors[log.agent] || 'text-slate-300'}`}>{log.agent}</span>
              <span className="text-xs text-slate-500">{log.eventType}</span>
            </div>
            <p className="mt-2 text-sm">{log.message}</p>
          </div>
        ))}
        {!logs.length ? <p className="text-sm text-slate-500">No timeline events yet.</p> : null}
      </div>
    </div>
  );
}
