import { useCallback, useEffect, useState } from 'react';
import { api, hasToken, logout, setLogoutHandler } from './api';
import type { GardenData, Me, Mode, Plant } from './api';
import AuthForm from './components/AuthForm';
import Background from './components/Background';
import GlassCard from './components/GlassCard';
import Garden from './components/Garden';
import HabitForm from './components/HabitForm';
import ModeSelect from './components/ModeSelect';
import styles from './App.module.css';

export default function App() {
  const [me, setMe] = useState<Me | null>(null);
  const [garden, setGarden] = useState<GardenData | null>(null);
  const [message, setMessage] = useState('');

  // Runs an action and shows any error on the page
  // Returns true if it worked
  const run = useCallback(async (action: () => Promise<void>) => {
    setMessage('');
    try {
      await action();
      return true;
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Something went wrong');
      return false;
    }
  }, []);

  const loadGarden = useCallback(async () => {
    const data = await api.getGarden();
    setGarden(data);
    if (data.wipedToday) setMessage('Hard mode: you missed a day and your garden got wiped');
  }, []);

  const loadApp = useCallback(async () => {
    setMe(await api.getMe());
    await loadGarden();
  }, [loadGarden]);

  useEffect(() => {
    setLogoutHandler(() => {
      setMe(null);
      setGarden(null);
    });
    if (hasToken()) run(loadApp);
  }, [run, loadApp]);

  async function handleAuth(action: 'login' | 'register', email: string, password: string, remember: boolean) {
    await run(async () => {
      await (action === 'login'
        ? api.login(email, password, remember)
        : api.register(email, password, remember));
      await loadApp();
    });
  }

  function handleMode(mode: Mode) {
    run(async () => {
      setMe(await api.setMode(mode));
      await loadGarden();
    });
  }

  function handleAddHabit(name: string) {
    return run(async () => {
      await api.addHabit(name);
      await loadGarden();
    });
  }

  function handleToggle(plant: Plant) {
    run(async () => {
      await (plant.doneToday ? api.undoCheckIn(plant.id) : api.checkIn(plant.id));
      await loadGarden();
    });
  }

  function handleDelete(plant: Plant) {
    run(async () => {
      await api.deleteHabit(plant.id);
      await loadGarden();
    });
  }

  return (
    <>
      <Background scene={me ? 'night' : 'login'} />
      <main className={me ? styles.page : `${styles.page} ${styles.loginPage}`}>
        {me ? (
          <GlassCard wide>
            <h1 className={styles.title}>Pixel Garden</h1>
            <p className={styles.status} role="status">
              {message}
            </p>
            <p>
              Logged in as <strong>{me.email}</strong> <button onClick={logout}>Log out</button>
            </p>
            <ModeSelect mode={me.mode} onChange={handleMode} />
            <HabitForm onAdd={handleAddHabit} />
            {garden && <Garden garden={garden} onToggle={handleToggle} onDelete={handleDelete} />}
          </GlassCard>
        ) : (
          <AuthForm onSubmit={handleAuth} error={message} onClearError={() => setMessage('')} />
        )}
      </main>
    </>
  );
}
