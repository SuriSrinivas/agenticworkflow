import { Wand2 } from 'lucide-react';
import Button from '../common/Button';

export default function PromptInputPanel({ prompt, onPromptChange, onGenerate, generating, provider }) {
  return (
    <section className="rounded-md border border-line bg-panel p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <label className="flex-1 space-y-2 text-sm text-slate-300">
          <span>Automation prompt</span>
          <textarea
            value={prompt}
            onChange={(event) => onPromptChange(event.target.value)}
            placeholder="When an invoice arrives, extract the amount, route approvals, then notify Slack and append a Google Sheet row."
            className="min-h-28 w-full rounded-md border border-line bg-ink px-3 py-2 outline-none focus:border-accent"
          />
        </label>
        <Button onClick={onGenerate} disabled={generating || prompt.trim().length < 5} className="md:mb-0">
          <Wand2 size={16} className="mr-2" />
          {generating ? 'Generating...' : 'Generate'}
        </Button>
      </div>
      {provider ? <p className="mt-3 text-xs text-slate-500">Generated via {provider}.</p> : null}
    </section>
  );
}
