const colors = {
  PENDING: 'border-slate-600 text-slate-300',
  RUNNING: 'border-blue-700 text-blue-300',
  COMPLETED: 'border-emerald-700 text-emerald-300',
  FAILED: 'border-red-700 text-red-300',
  RETRYING: 'border-amber-700 text-amber-300',
  PAUSED: 'border-purple-700 text-purple-300',
  CANCELLED: 'border-slate-700 text-slate-400'
};

export default function ExecutionStatusBadge({ status }) {
  return (
    <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${colors[status] || colors.PENDING}`}>
      {status}
    </span>
  );
}
