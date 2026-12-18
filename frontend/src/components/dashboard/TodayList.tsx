import type { Plant } from '../../api';
import { habitColor, pluralize } from '../../stats';
import { CheckIcon, CloseIcon } from '../icons';
import Card from './Card';
import styles from './TodayList.module.css';

interface Props {
  plants: Plant[];
  onToggle: (plant: Plant) => void;
  onDelete: (plant: Plant) => void;
}

function streakText(plant: Plant) {
  if (plant.streak > 0) return `${plant.streak} day streak`;
  if (plant.missedDays > 0) return `Missed ${pluralize(plant.missedDays, 'day')}`;
  return 'Start a streak today';
}

export default function TodayList({ plants, onToggle, onDelete }: Props) {
  const done = plants.filter((plant) => plant.doneToday).length;

  function handleDelete(plant: Plant) {
    if (window.confirm(`Delete "${plant.name}"? Its plant will be removed from your garden.`)) onDelete(plant);
  }

  return (
    <Card title="Today" aside={<span className={styles.count}>{`${done} of ${plants.length} done`}</span>}>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.fill} style={{ width: plants.length ? `${(done / plants.length) * 100}%` : 0 }} />
      </div>

      {plants.length === 0 ? (
        <p className={styles.empty}>No habits yet. Use New habit to add one</p>
      ) : (
        <ul className={styles.list}>
          {plants.map((plant, index) => (
            <li key={plant.id} className={plant.doneToday ? `${styles.item} ${styles.done}` : styles.item}>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  className={styles.input}
                  checked={plant.doneToday}
                  onChange={() => onToggle(plant)}
                />
                <span className={styles.box} aria-hidden="true">
                  {plant.doneToday && <CheckIcon className={styles.tick} />}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{plant.name}</span>
                  <span className={styles.streak}>{streakText(plant)}</span>
                </span>
              </label>
              <span className={styles.dot} style={{ background: habitColor(index) }} aria-hidden="true" />
              <button
                type="button"
                className={styles.delete}
                onClick={() => handleDelete(plant)}
                aria-label={`Delete ${plant.name}`}
                title="Delete habit"
              >
                <CloseIcon className={styles.deleteIcon} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
