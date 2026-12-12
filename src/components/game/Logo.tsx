import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn('size-9', className)} aria-hidden>
      <defs>
        <linearGradient id="pp-gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f3d98a" />
          <stop offset="0.55" stopColor="#c9972f" />
          <stop offset="1" stopColor="#8a5f17" />
        </linearGradient>
      </defs>
      <path
        d="M24 2 43 9v14c0 11.5-8 20-19 23C13 43 5 34.5 5 23V9z"
        fill="#1f4d3d"
        stroke="url(#pp-gold)"
        strokeWidth="2.2"
      />
      <ellipse cx="24" cy="29" rx="7.2" ry="6" fill="url(#pp-gold)" />
      <ellipse
        cx="14.8"
        cy="21.5"
        rx="3"
        ry="3.8"
        fill="url(#pp-gold)"
        transform="rotate(-18 14.8 21.5)"
      />
      <ellipse cx="20.6" cy="16.2" rx="3" ry="3.9" fill="url(#pp-gold)" />
      <ellipse cx="27.4" cy="16.2" rx="3" ry="3.9" fill="url(#pp-gold)" />
      <ellipse
        cx="33.2"
        cy="21.5"
        rx="3"
        ry="3.8"
        fill="url(#pp-gold)"
        transform="rotate(18 33.2 21.5)"
      />
    </svg>
  )
}

export function Logo({
  className,
  light,
}: {
  className?: string
  light?: boolean
}) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span
        className={cn(
          'font-display text-xl font-semibold leading-none tracking-tight',
          light && 'text-white',
        )}
      >
        Paws <span className="gold-text">&amp;</span> Prestige
        <span className="ml-1 align-super text-[0.6rem] font-sans font-extrabold tracking-widest text-gold-deep">
          3D
        </span>
      </span>
    </span>
  )
}
