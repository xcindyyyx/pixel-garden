import type { ReactNode } from 'react';
import styles from './Card.module.css';

interface Props {
  title?: string;
  // Shown on the right of the title, like a link or a count
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

// The cream box every dashboard section sits in
export default function Card({ title, aside, className = '', children }: Props) {
  return (
    <section className={`${styles.card} ${className}`}>
      {(title || aside) && (
        <header className={styles.header}>
          {title && <h2 className={styles.title}>{title}</h2>}
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}
