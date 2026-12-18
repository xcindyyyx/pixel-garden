import type { ReactNode } from 'react';
import styles from './PixelPanel.module.css';

// Pixel art panel with a frog sitting on the top right. Used for the login form
export default function PixelPanel({ children }: { children: ReactNode }) {
  return (
    <div className={styles.panel}>
      <img className={styles.frog} src="/assets/frog.png" alt="" width={112} height={56} />
      {children}
    </div>
  );
}
