export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-paper-200 bg-paper-100/60 px-6 py-16 text-center">
      {Icon && <Icon size={36} className="text-ink-300" strokeWidth={1.5} />}
      <h3 className="font-display text-lg text-ink-900">{title}</h3>
      {message && <p className="max-w-sm text-sm text-ink-500">{message}</p>}
      {action}
    </div>
  );
}
