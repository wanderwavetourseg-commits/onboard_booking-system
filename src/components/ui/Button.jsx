import ArrowIcon from './ArrowIcon.jsx'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-60'

const variants = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-600 px-7 py-3.5 text-sm sm:text-base hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-500/25',
  secondary:
    'bg-transparent text-navy-800 ring-1 ring-navy-800/30 hover:bg-sand-100 hover:ring-navy-800/60 px-7 py-3.5 text-sm sm:text-base hover:-translate-y-0.5',
  light:
    'bg-cream-50 text-navy-900 hover:bg-white px-7 py-3.5 text-sm sm:text-base hover:-translate-y-0.5 hover:shadow-lg',
  whatsapp:
    'bg-[#25D366] text-white hover:bg-[#1fb257] px-7 py-3.5 text-sm sm:text-base hover:-translate-y-0.5 hover:shadow-lg',
  ghost:
    'text-navy-800 hover:text-brand-600 px-4 py-2 text-sm font-semibold',
}

export default function Button({
  as = 'a',
  variant = 'primary',
  href,
  withArrow = false,
  children,
  className = '',
  ...rest
}) {
  const cls = `${base} ${variants[variant]} ${className}`
  const arrow = withArrow ? <ArrowIcon className="h-4 w-4" /> : null
  if (as === 'a') {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
        {arrow}
      </a>
    )
  }
  const Tag = as
  return (
    <Tag href={href} className={cls} {...rest}>
      {children}
      {arrow}
    </Tag>
  )
}