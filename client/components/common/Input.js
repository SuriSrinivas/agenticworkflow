export default function Input({ label, className = '', ...props }) {
  return (
    <label className="block space-y-2 text-sm text-slate-300">
      <span>{label}</span>
      <input
        className={`h-11 w-full rounded-md border border-line bg-panel px-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-accent ${className}`}
        {...props}
      />
    </label>
  );
}
