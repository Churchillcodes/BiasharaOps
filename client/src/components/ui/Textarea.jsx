export default function Textarea({ className = '', hasError = false, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`w-full rounded border bg-neutral-0 px-3 py-2 text-[14px] text-neutral-900 placeholder:text-neutral-500 disabled:bg-neutral-100 disabled:text-neutral-600 ${
        hasError ? 'border-danger-600' : 'border-neutral-300'
      } ${className}`}
      {...props}
    />
  );
}
