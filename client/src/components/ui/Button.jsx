const VARIANTS = {
  primary:
    'bg-primary-700 text-neutral-0 hover:bg-primary-800 border-transparent',
  secondary:
    'bg-neutral-0 text-neutral-900 border-neutral-300 hover:bg-neutral-50',
  danger:
    'bg-danger-600 text-neutral-0 hover:bg-danger-700 border-transparent',
  ghost:
    'bg-transparent text-neutral-700 border-transparent hover:bg-neutral-100',
};

const SIZES = {
  sm: 'px-2.5 py-1.5 text-[13px]',
  md: 'px-3.5 py-2 text-[14px]',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded border font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
