import { SnowflakeIcon } from '../icons';
import { pluralize } from '../../stats';
import styles from './FrostBanner.module.css';

interface Props {
  done: number;
  total: number;
}

// Reminds you what is left before the day ends
export default function FrostBanner({ done, total }: Props) {
  const left = total - done;
  let text = 'Frost arrives at midnight. Plant a habit to start your garden.';
  if (total > 0 && left === 0) text = 'Every habit is done. Your garden is safe tonight.';
  else if (left > 0) text = `Frost arrives at midnight. ${pluralize(left, 'habit')} left to keep your garden safe.`;

  return (
    <div className={styles.banner} role="status">
      <SnowflakeIcon className={styles.icon} />
      <p className={styles.text}>{text}</p>
      {total > 0 && (
        <div
          className={styles.track}
          role="progressbar"
          aria-label="Habits done today"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <div className={styles.fill} style={{ width: `${(done / total) * 100}%` }} />
        </div>
      )}
    </div>
  );
}
