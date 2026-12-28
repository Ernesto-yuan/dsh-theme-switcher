import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const stroke = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const

export function DropletIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M12 3.2c3.2 4 5.3 6.8 5.3 10a5.3 5.3 0 0 1-10.6 0c0-3.2 2.1-6 5.3-10Z" />
      <path d="M9.4 13.6a2.8 2.8 0 0 0 2.8 2.5" opacity=".6" />
    </svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M12 5.5v13M5.5 12h13" />
    </svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M12 4v10M8 10l4 4 4-4M5 19h14" />
    </svg>
  )
}

export function FileIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M6.5 3.8h7l4 4v12.4h-11Z" />
      <path d="M13.5 3.8v4h4M9 12.5h6M9 16h4" />
    </svg>
  )
}

export function FolderIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M3.5 7.2V5.8h6l1.7 2h9.3v10.4h-17Z" />
      <path d="M3.5 8h17" />
    </svg>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="m9 5.5 6.5 6.5L9 18.5" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <circle cx="12" cy="12" r="3.7" />
      <path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M20.4 14.3A8.8 8.8 0 0 1 9.7 3.6a8.8 8.8 0 1 0 10.7 10.7Z" />
    </svg>
  )
}

export function MonitorIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <rect x="3" y="4" width="18" height="12.5" rx="2.2" />
      <path d="M8.5 20.5h7M12 16.5v4" />
    </svg>
  )
}

export function LayersIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="m12 3.5 8.3 4.3L12 12.1 3.7 7.8 12 3.5Z" />
      <path d="m4.4 11.6 7.6 4 7.6-4M4.4 15.5l7.6 4 7.6-4" opacity=".65" />
    </svg>
  )
}

export function InfoIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.6v.2" />
    </svg>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="m6.5 9.25 5.5 5.5 5.5-5.5" />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2.2" />
      <path d="M15.5 8.5V6.2a1.7 1.7 0 0 0-1.7-1.7H6.2a1.7 1.7 0 0 0-1.7 1.7v7.6a1.7 1.7 0 0 0 1.7 1.7h2.3" />
    </svg>
  )
}

export function ShuffleIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M3.5 7h2.8c4.4 0 7 10 11.5 10h2.7M3.5 17h2.8c1.2 0 2.2-.7 3.2-1.8M14 8.8c1-1 2.1-1.8 3.8-1.8h2.7M19.5 4.5 21.5 7l-2 2.5M19.5 14.5l2 2.5-2 2.5" />
    </svg>
  )
}

export function ClipboardIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <rect x="5.5" y="4.5" width="13" height="16" rx="2.2" />
      <path d="M9 4.5V3.8a1.3 1.3 0 0 1 1.3-1.3h3.4A1.3 1.3 0 0 1 15 3.8v.7M9 10h6M9 14h6" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="m5 12.5 4.6 4.5L19 6.5" />
    </svg>
  )
}

export function PaletteIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2.2-.8 2.2-1.8 0-1.6-1.3-1.8-1.3-3 0-1.2 1-1.9 2.4-1.9h1.2c2.2 0 4-1.6 4-4.1 0-3.4-3.6-6.2-8.5-6.2Z" />
      <path d="M7.4 11.2h.1M9.8 7.8h.1M14.2 7.7h.1M17 10.6h.1" strokeWidth="2.4" />
    </svg>
  )
}

export function SlidersIcon(props: IconProps) {
  return (
    <svg {...stroke} {...props}>
      <path d="M4 7h5M13 7h7M4 17h9M17 17h3M4 12h1M9 12h11" />
      <circle cx="11" cy="7" r="2" fill="var(--lg-icon-bg, transparent)" />
      <circle cx="15" cy="17" r="2" fill="var(--lg-icon-bg, transparent)" />
      <circle cx="7" cy="12" r="2" fill="var(--lg-icon-bg, transparent)" />
    </svg>
  )
}
