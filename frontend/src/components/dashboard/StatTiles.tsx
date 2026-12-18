import type { Plant } from '../../api';
import { bestStreak, lastThirtyDays, longestCurrentStreak, pluralize } from '../../stats';
import styles from './StatTiles.module.css';

interface Props {
  plants: Plant[];
  today: string;
}

export default function StatTiles({ plants, today }: Props) {
  const percent = lastThirtyDays(plants, today);
  const tiles = [
    { label: 'Current streak', value: pluralize(longestCurrentStreak(plants), 'day') },
    { label: 'Best streak', value: pluralize(bestStreak(plants), 'day') },
    { label: 'Last 30 days', value: percent === null ? '-' : `${percent}%` },
    // Compost isn't tracked yet
    { label: 'Compost saved', value: 'Soon' },
  ];

  return (
    <ul className={styles.tiles}>
      {tiles.map((tile) => (
        <li key={tile.label} className={styles.tile}>
          <span className={styles.label}>{tile.label}</span>
          <span className={styles.value}>{tile.value}</span>
        </li>
      ))}
    </ul>
  );
}
