export function Eyebrow({ children, className = '' }) {
  return (
    <span className={`eyebrow ${className}`} aria-hidden="true">
      <span className="h-px w-8 bg-brand-500 inline-block" />
      {children}
    </span>
  )
}
