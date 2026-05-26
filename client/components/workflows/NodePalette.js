import { nodeCatalog } from '../../lib/nodeCatalog';

export default function NodePalette({ onAddNode }) {
  return (
    <aside className="w-full border-b border-line bg-panel p-3 md:w-64 md:border-b-0 md:border-r">
      <h2 className="text-sm font-semibold text-slate-200">Node Palette</h2>
      <div className="mt-3 space-y-4">
        {nodeCatalog.map((group) => (
          <section key={group.group}>
            <p className="mb-2 text-xs font-semibold uppercase text-slate-500">{group.group}</p>
            <div className="space-y-2">
              {group.nodes.map((node) => (
                <button
                  key={node.type}
                  onClick={() => onAddNode(node)}
                  className="w-full rounded-md border border-line bg-ink px-3 py-2 text-left hover:border-accent"
                >
                  <span className="block text-sm font-medium">{node.label}</span>
                  <span className="block text-xs text-slate-500">{node.description}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </aside>
  );
}
