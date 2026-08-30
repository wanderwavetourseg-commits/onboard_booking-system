// Onboard Tours logo — uses the real brand logo image.
// The source file from the business is public/logo/onboard-logo.png
// (a square canvas with transparent padding). The tightly-cropped
// horizontal version is public/logo/onboard-logo-horizontal.png and is
// what we render in the header/footer. The favicon uses the square file.
// The text lockup below is kept as a fallback if the image file is removed.

const useImage = true
const LOGO_SRC = '/logo/onboard-logo-horizontal.png'

export default function Logo({ variant = 'dark', className = '' }) {
  const textColor = variant === 'light' ? 'text-cream-50' : 'text-navy-900'

  if (useImage) {
    return (
      <a
        href="#home"
        className={`inline-flex items-center ${className}`}
        aria-label="Onboard Tours — home"
      >
        <img
          src={LOGO_SRC}
          alt="Onboard Tours logo"
          className="h-12 w-auto sm:h-14"
          width={200}
          height={70}
          loading="eager"
        />
      </a>
    )
  }

  return (
    <a
      href="#home"
      className={`inline-flex items-center gap-2 ${className}`}
      aria-label="Onboard Tours — home"
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold ${
          variant === 'light'
            ? 'bg-cream-50 text-brand-500'
            : 'bg-brand-500 text-cream-50'
        }`}
        aria-hidden="true"
      >
        O
      </span>
      <span className={`leading-tight ${textColor}`}>
        <span className="block font-display text-xl font-bold tracking-tight">
          Onboard
        </span>
        <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.28em] opacity-80">
          Travel &amp; Tourism
        </span>
      </span>
    </a>
  )
}