export default function FormField({ label, htmlFor, error, hint, required = false, children }) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={htmlFor} className="block text-[13px] font-medium text-neutral-700">
          {label}
          {required && <span className="ml-0.5 text-danger-600">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-[12px] text-neutral-500">{hint}</p>}
      {error && <p className="text-[12px] text-danger-600">{error}</p>}
    </div>
  );
}
