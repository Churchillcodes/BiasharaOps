export default function PageHeader({ title, subtitle, action, breadcrumb }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {breadcrumb && <div className="mb-1 text-[12px] text-neutral-600">{breadcrumb}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] text-neutral-600">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}
