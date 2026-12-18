import type { Plant } from '../../api';
import { shortWeekday, weekOf } from '../../dates';
import { habitColor } from '../../stats';
import Card from './Card';
import styles from './WeekTable.module.css';

interface Props {
  plants: Plant[];
  today: string;
}

type CellState = 'done' | 'missed' | 'open';

function cellState(plant: Plant, day: string, today: string, done: Set<string>): CellState {
  if (done.has(day)) return 'done';
  // Past days since the habit started count as missed. Today and later are still open
  if (day < today && day >= plant.createdOn) return 'missed';
  return 'open';
}

const CELL_TEXT: Record<CellState, string> = { done: 'done', missed: 'missed', open: 'not yet' };

export default function WeekTable({ plants, today }: Props) {
  const week = weekOf(today);

  return (
    <Card title="This week">
      {plants.length === 0 ? (
        <p className={styles.empty}>Your week fills in as you check off habits</p>
      ) : (
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col" className={styles.habitHead}>
                  Habit
                </th>
                {week.map((day) => (
                  <th key={day} scope="col" className={day === today ? styles.today : undefined}>
                    {shortWeekday(day)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {plants.map((plant, index) => {
                const done = new Set(plant.recentDays);
                return (
                  <tr key={plant.id}>
                    <th scope="row" className={styles.habit}>
                      {plant.name}
                    </th>
                    {week.map((day) => {
                      const state = cellState(plant, day, today, done);
                      return (
                        <td key={day}>
                          <span
                            className={`${styles.cell} ${styles[state]}`}
                            style={state === 'done' ? { background: habitColor(index) } : undefined}
                            title={`${shortWeekday(day)}: ${CELL_TEXT[state]}`}
                          >
                            <span className="visually-hidden">{CELL_TEXT[state]}</span>
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
