import type { Plant } from '../../api';
import { doneThisWeek, habitColor, pluralize, weekDaysSoFar } from '../../stats';
import Card from './Card';
import styles from './JournalCard.module.css';

interface Note {
  color: string;
  strong: string;
  text: string;
}

// A few short notes written from the garden data
function writeNotes(plants: Plant[], today: string): Note[] {
  if (plants.length === 0) {
    return [{ color: '#96cf8e', strong: 'No entries yet.', text: 'Add a habit and your garden will start keeping notes.' }];
  }

  const notes: Note[] = [];
  const colored = plants.map((plant, index) => ({ plant, color: habitColor(index) }));

  const best = [...colored].sort((a, b) => b.plant.streak - a.plant.streak)[0];
  if (best.plant.streak > 1) {
    notes.push({
      color: best.color,
      strong: `${best.plant.name} is thriving.`,
      text: `You've done it ${pluralize(best.plant.streak, 'day')} in a row.`,
    });
  }

  // The habit with the lowest share of this week's days done
  const week = colored
    .map((entry) => ({
      ...entry,
      done: doneThisWeek(entry.plant, today),
      possible: weekDaysSoFar(entry.plant, today).length,
    }))
    .filter((entry) => entry.possible > 1 && entry.done < entry.possible)
    .sort((a, b) => a.done / a.possible - b.done / b.possible);
  if (week.length > 0) {
    const tough = week[0];
    notes.push({
      color: tough.color,
      strong: `${tough.plant.name} is your toughest habit.`,
      text: `You did it on ${tough.done} of ${tough.possible} days this week.`,
    });
  }

  const wilting = plants.filter((plant) => plant.health !== 'healthy').length;
  const blooming = plants.filter((plant) => plant.stageName === 'bloom').length;
  if (wilting > 0) {
    notes.push({
      color: '#c9b49a',
      strong: `${pluralize(wilting, 'plant')} need${wilting === 1 ? 's' : ''} water.`,
      text: 'Check them off today to bring them back.',
    });
  } else if (blooming > 0) {
    notes.push({
      color: '#e58bb0',
      strong: `${blooming} of ${plants.length} in bloom.`,
      text: 'Keep your streaks going to grow the rest.',
    });
  }

  return notes;
}

interface Props {
  plants: Plant[];
  today: string;
}

export default function JournalCard({ plants, today }: Props) {
  return (
    <Card title="Garden journal" className={styles.journal}>
      <ul className={styles.notes}>
        {writeNotes(plants, today).map((note) => (
          <li key={note.strong} className={styles.note}>
            <span className={styles.dot} style={{ background: note.color }} aria-hidden="true" />
            <p className={styles.text}>
              <strong>{note.strong}</strong> {note.text}
            </p>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.link} title="Coming soon">
        See all insights
      </button>
    </Card>
  );
}
