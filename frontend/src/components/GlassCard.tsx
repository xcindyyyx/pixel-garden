import type { ReactNode } from 'react';
import styles from './GlassCard.module.css';

interface Props {
  children: ReactNode;
  // Wide gives more room, for the garden page
  wide?: boolean;
  className?: string;
}

// Frosted glass panel used for the login form and the garden
export default function GlassCard({ children, wide = false, className = '' }: Props) {
  const classes = [styles.card, wide ? styles.wide : '', className].filter(Boolean).join(' ');
  return <div className={classes}>{children}</div>;
}
