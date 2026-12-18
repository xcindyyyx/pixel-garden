// Simple line icons for now. Swap for 16x16 pixel sprites later
// They use currentColor so they follow the text color
import type { ReactNode } from 'react';

interface Props {
  className?: string;
}

function Icon({ className, children }: Props & { children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function MailIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </Icon>
  );
}

export function EyeIcon({ className, crossed = false }: Props & { crossed?: boolean }) {
  return (
    <Icon className={className}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <line x1="3" y1="3" x2="21" y2="21" />}
    </Icon>
  );
}

export function SunIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Icon>
  );
}

export function SproutIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <path d="M12 21v-9" />
      <path d="M12 12c0-4 3-7 8-7 0 4-3 7-8 7z" />
      <path d="M12 14c0-3-2.5-5-7-5 0 3 2.5 5 7 5z" />
    </Icon>
  );
}

export function CheckSquareIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="m8 12 3 3 5-6" />
    </Icon>
  );
}

export function ChartIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <path d="M3 21h18" />
      <path d="M6 17v-5M11 17V7M16 17v-8" />
    </Icon>
  );
}

export function JournalIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </Icon>
  );
}

export function GearIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
    </Icon>
  );
}

export function MoonIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </Icon>
  );
}

export function SoundIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16.5 9a4 4 0 0 1 0 6" />
    </Icon>
  );
}

export function SnowflakeIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="m9 4 3 2 3-2M9 20l3-2 3 2" />
    </Icon>
  );
}

export function CheckIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <path d="m5 12 5 5 9-10" />
    </Icon>
  );
}

export function CloseIcon({ className }: Props) {
  return (
    <Icon className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  );
}
