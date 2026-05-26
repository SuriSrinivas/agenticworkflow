export default function MetricGrid({ metrics }) {
  const items = [
    { label: 'Workflows', value: metrics?.totalWorkflows || 0 },
    { label: 'Active', value: metrics?.activeWorkflows || 0 },
    { label: 'Drafts', value: metrics?.draftWorkflows || 0 },
    { label: 'Success rate', value: `${metrics?.executionStats?.successRate || 0}%` }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-md border border-line bg-panel p-5">
          <p className="text-sm text-slate-400">{item.label}</p>
          <p className="mt-2 text-3xl font-bold">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
