export default function EmptyState({ title, description, action }) {
  return (
    <div className="px-6 py-10 text-center">
      <p className="font-medium text-neutral-900">{title}</p>
      {description && <p className="mt-1 text-[13px] text-neutral-600">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
