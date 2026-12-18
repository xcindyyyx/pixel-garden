import { useState } from 'react';
import type { GardenData, Me, Mode, Plant } from '../../api';
import { greeting, longDate } from '../../dates';
import { MoonIcon, SoundIcon } from '../icons';
import FrostBanner from './FrostBanner';
import GardenScene from './GardenScene';
import JournalCard from './JournalCard';
import NewHabitDialog from './NewHabitDialog';
import Sidebar from './Sidebar';
import StatTiles from './StatTiles';
import TodayList from './TodayList';
import WeekTable from './WeekTable';
import styles from './Dashboard.module.css';

interface Props {
  me: Me;
  garden: GardenData | null;
  message: string;
  onClearMessage: () => void;
  onModeChange: (mode: Mode) => void;
  onAddHabit: (name: string) => Promise<boolean>;
  onToggle: (plant: Plant) => void;
  onDelete: (plant: Plant) => void;
  onLogout: () => void;
}

// demo@pixelgarden.app becomes Demo until accounts have real names
function nameFromEmail(email: string) {
  const name = email.split('@')[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export default function Dashboard(props: Props) {
  const { me, garden, message, onClearMessage } = props;
  const [adding, setAdding] = useState(false);
  const plants = garden?.plants ?? [];
  const done = plants.filter((plant) => plant.doneToday).length;

  function openDialog() {
    onClearMessage();
    setAdding(true);
  }

  return (
    <div className={styles.layout}>
      <Sidebar email={me.email} mode={me.mode} onModeChange={props.onModeChange} onLogout={props.onLogout} />

      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            {garden && <p className={styles.date}>{longDate(garden.today)}</p>}
            <h1 className={styles.greeting}>
              {greeting()}, {nameFromEmail(me.email)}
            </h1>
          </div>
          <div className={styles.actions}>
            {/* Theme and sound come later */}
            <button type="button" className={styles.iconButton} aria-label="Dark mode" title="Coming soon">
              <MoonIcon className={styles.icon} />
            </button>
            <button type="button" className={styles.iconButton} aria-label="Sound" title="Coming soon">
              <SoundIcon className={styles.icon} />
            </button>
            <button type="button" className={styles.newHabit} onClick={openDialog}>
              + New habit
            </button>
          </div>
        </header>

        {message && !adding && (
          <p className={styles.message} role="alert">
            {message}
          </p>
        )}

        {garden ? (
          <>
            <FrostBanner done={done} total={plants.length} />
            <div className={styles.grid}>
              <div className={styles.column}>
                <GardenScene plants={plants} />
                <StatTiles plants={plants} today={garden.today} />
                <WeekTable plants={plants} today={garden.today} />
              </div>
              <div className={styles.column}>
                <TodayList plants={plants} onToggle={props.onToggle} onDelete={props.onDelete} />
                <JournalCard plants={plants} today={garden.today} />
              </div>
            </div>
          </>
        ) : (
          <p className={styles.loading}>Loading your garden...</p>
        )}
      </main>

      <NewHabitDialog
        open={adding}
        error={adding ? message : ''}
        onClose={() => setAdding(false)}
        onAdd={props.onAddHabit}
      />
    </div>
  );
}
