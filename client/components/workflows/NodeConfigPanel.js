export default function NodeConfigPanel({ node, onChange }) {
  if (!node) {
    return (
      <aside className="w-full border-t border-line bg-panel p-4 md:w-72 md:border-l md:border-t-0">
        <h2 className="text-sm font-semibold">Configuration</h2>
        <p className="mt-2 text-sm text-slate-500">Select a node to edit its label and description.</p>
      </aside>
    );
  }

  const updateData = (field, value) => {
    onChange({
      ...node,
      data: {
        ...node.data,
        [field]: value
      }
    });
  };

  return (
    <aside className="w-full border-t border-line bg-panel p-4 md:w-72 md:border-l md:border-t-0">
      <h2 className="text-sm font-semibold">Configuration</h2>
      <div className="mt-4 space-y-4">
        <label className="block space-y-2 text-sm text-slate-300">
          <span>Label</span>
          <input
            value={node.data?.label || ''}
            onChange={(event) => updateData('label', event.target.value)}
            className="h-10 w-full rounded-md border border-line bg-ink px-3 outline-none focus:border-accent"
          />
        </label>
        <label className="block space-y-2 text-sm text-slate-300">
          <span>Description</span>
          <textarea
            value={node.data?.description || ''}
            onChange={(event) => updateData('description', event.target.value)}
            className="min-h-24 w-full rounded-md border border-line bg-ink px-3 py-2 outline-none focus:border-accent"
          />
        </label>
      </div>
    </aside>
  );
}
