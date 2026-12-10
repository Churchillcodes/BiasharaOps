export default function Select({ className = '', hasError = false, children, ...props }) {
  return (
    <select
      className={`w-full rounded border bg-neutral-0 px-3 py-2 text-[14px] text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-600 ${
        hasError ? 'border-danger-600' : 'border-neutral-300'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
