import { Play, Save } from 'lucide-react';
import Button from '../common/Button';

export default function WorkflowToolbar({ name, onNameChange, onSave, onRun, saving, running }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line bg-panel p-3 md:flex-row md:items-center md:justify-between">
      <input
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        className="h-10 min-w-0 flex-1 rounded-md border border-line bg-ink px-3 text-lg font-semibold outline-none focus:border-accent"
      />
      <div className="flex gap-2">
        <Button onClick={onSave} disabled={saving}>
          <Save size={16} className="mr-2" />
          {saving ? 'Saving...' : 'Save'}
        </Button>
        <button onClick={onRun} disabled={!onRun || running} className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm font-semibold text-slate-200 hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60">
          <Play size={16} className="mr-2" />
          {running ? 'Running...' : 'Run'}
        </button>
      </div>
    </div>
  );
}
