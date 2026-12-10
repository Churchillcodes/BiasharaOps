export default function Card({ children, className = '' }) {
  return (
    <div className={`rounded-md border border-neutral-200 bg-neutral-0 p-4 ${className}`}>
      {children}
    </div>
  );
}
