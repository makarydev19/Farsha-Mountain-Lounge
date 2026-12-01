import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const base = (p: P) => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...p
})

export const InstagramIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x='3' y='3' width='18' height='18' rx='5' />
    <circle cx='12' cy='12' r='4.2' />
    <circle cx='17.4' cy='6.6' r='0.9' fill='currentColor' stroke='none' />
  </svg>
)
export const FacebookIcon = (p: P) => (
  <svg {...base(p)}>
    <path d='M14.5 8.5H17V5h-2.5C12 5 10.5 6.6 10.5 9v2H8v3.4h2.5V21h3.4v-6.6h2.6l.5-3.4h-3.1V9.3c0-.5.3-.8.6-.8Z' />
  </svg>
)
export const PinIcon = (p: P) => (
  <svg {...base(p)}>
    <path d='M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z' />
    <circle cx='12' cy='10' r='2.4' />
  </svg>
)
export const ArrowIcon = (p: P) => (
  <svg {...base(p)}>
    <path d='M4 12h15M13 6l6 6-6 6' />
  </svg>
)
export const MenuIcon = (p: P) => (
  <svg {...base(p)}>
    <path d='M4 7h16M4 12h11M4 17h16' />
  </svg>
)
export const CloseIcon = (p: P) => (
  <svg {...base(p)}>
    <path d='M6 6l12 12M18 6 6 18' />
  </svg>
)
export const ClockIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx='12' cy='12' r='8.5' />
    <path d='M12 7.5V12l3 2' />
  </svg>
)
export const PhoneIcon = (p: P) => (
  <svg {...base(p)}>
    <path d='M5 4h3.5l1.6 4.2-2.1 1.4a11 11 0 0 0 6.4 6.4l1.4-2.1L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4Z' />
  </svg>
)
export const UsersIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx='9' cy='8' r='3.2' />
    <path d='M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5' />
    <circle cx='17' cy='9' r='2.4' />
    <path d='M16 14.6c2.3.1 4 1.6 4.5 4.4' />
  </svg>
)
export const StarIcon = ({ filled, ...p }: P & { filled?: boolean }) => (
  <svg {...base(p)} fill={filled ? 'currentColor' : 'none'}>
    <path d='m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.5Z' />
  </svg>
)

/* Hand-drawn style service icons */
export const BarIcon = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <path d='M12 8h16l-2.5 14a5.5 5.5 0 0 1-11 0L12 8Z' />
    <path d='M20 27.5V40M14 40.5h12' />
    <path d='M13 13.5c4 1.4 9.6 1.2 14.4-.2' />
    <path d='M33 10c2.5 2 4 5.2 3.6 9M36 7.5l2.4-2' />
  </svg>
)
export const CushionIcon = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <path d='M6 30c0-4 3-6 7-6h22c4 0 7 2 7 6v4c0 2-1.6 3.5-3.5 3.5h-29C7.6 37.5 6 36 6 34v-4Z' />
    <path d='M10 24c-.5-5 2-9 6-9h16c4 0 6.5 4 6 9' />
    <path d='M16 30.5h3M23 30.5h3M30 30.5h3' />
  </svg>
)
export const WaveIcon = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <circle cx='33' cy='14' r='5' />
    <path d='M5 27c3.5 0 3.5-3 7-3s3.5 3 7 3 3.5-3 7-3 3.5 3 7 3 3.5-3 7-3 3.5 3 3.5 3' />
    <path d='M5 35c3.5 0 3.5-3 7-3s3.5 3 7 3 3.5-3 7-3 3.5 3 7 3 3.5-3 7-3 3.5 3 3.5 3' />
  </svg>
)
export const TrayIcon = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <ellipse cx='24' cy='30' rx='18' ry='6' />
    <path d='M6 30v2.5c0 3.3 8 6 18 6s18-2.7 18-6V30' />
    <path d='M17 25v-6.5a3 3 0 0 1 3-3h0M28 25v-9M31 25v-5a2 2 0 0 0-2-2' />
    <path d='M21 12.5c0-1.5 1-2.5 2-3.5' />
  </svg>
)
