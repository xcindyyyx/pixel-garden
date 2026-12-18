import type { ComponentType } from 'react';
import type { Mode } from '../../api';
import { ChartIcon, CheckSquareIcon, GearIcon, JournalIcon, SproutIcon, SunIcon } from '../icons';
import styles from './Sidebar.module.css';

// Only Today is built so far. The rest are placeholders for later pages
const NAV: { label: string; icon: ComponentType<{ className?: string }> }[] = [
  { label: 'Today', icon: SunIcon },
  { label: 'Garden', icon: SproutIcon },
  { label: 'Habits', icon: CheckSquareIcon },
  { label: 'Insights', icon: ChartIcon },
  { label: 'Journal', icon: JournalIcon },
  { label: 'Settings', icon: GearIcon },
];

const MODE_INFO: Record<Mode, { title: string; text: string }> = {
  easy: { title: 'Easy mode', text: 'Plants wilt but never die. Every day you show up counts.' },
  medium: { title: 'Medium mode', text: 'Miss 3 days in a row and that plant dies.' },
  hard: { title: 'Hard mode', text: 'Miss a day and the whole garden resets.' },
};

interface Props {
  email: string;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  onLogout: () => void;
}

export default function Sidebar({ email, mode, onModeChange, onLogout }: Props) {
  return (
    <aside className={styles.sidebar}>
      <p className={styles.logo}>
        <LogoSprout />
        Pixel Garden
      </p>

      <nav aria-label="Main">
        <ul className={styles.nav}>
          {NAV.map(({ label, icon: NavIcon }) => {
            const current = label === 'Today';
            return (
              <li key={label}>
                <button
                  type="button"
                  className={current ? `${styles.navItem} ${styles.active}` : styles.navItem}
                  aria-current={current ? 'page' : undefined}
                  title={current ? undefined : 'Coming soon'}
                >
                  <NavIcon className={styles.navIcon} />
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.bottom}>
        <div className={styles.mode}>
          <label htmlFor="mode" className={styles.modeLabel}>
            Difficulty
          </label>
          <p className={`${styles.modeTitle} ${mode === 'hard' ? styles.hard : ''}`}>{MODE_INFO[mode].title}</p>
          <p className={styles.modeText}>{MODE_INFO[mode].text}</p>
          <select
            id="mode"
            className={styles.modeSelect}
            value={mode}
            onChange={(e) => onModeChange(e.target.value as Mode)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <p className={styles.account}>
          <span className={styles.email}>{email}</span>
          <button type="button" className={styles.logout} onClick={onLogout}>
            Log out
          </button>
        </p>
      </div>
    </aside>
  );
}

// Tiny pixel sprout. Swap for the real logo sprite later
function LogoSprout() {
  return (
    <svg className={styles.logoIcon} viewBox="0 0 6 8" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="3" width="1" height="5" fill="#4f8f3f" />
      <rect x="0" y="1" width="2" height="2" fill="#6aaa4f" />
      <rect x="3" y="0" width="2" height="2" fill="#6aaa4f" />
      <rect x="3" y="2" width="1" height="1" fill="#4f8f3f" />
    </svg>
  );
}
