export function Progress({ label, value }: { label: string; value: number }) {
  const percent = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-3 text-sm font-semibold text-ink"><span>{label}</span><span className="font-mono">{Math.round(percent)}%</span></div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
        className="h-2 overflow-hidden rounded-full bg-surface-raised ring-1 ring-line">
        <div className="h-full rounded-full bg-action motion-safe:transition-[width]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
