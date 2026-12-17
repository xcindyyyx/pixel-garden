import type { Mode } from '../api';

const MODES: Mode[] = ['easy', 'medium', 'hard'];

interface Props {
  mode: Mode;
  onChange: (mode: Mode) => void;
}

export default function ModeSelect({ mode, onChange }: Props) {
  return (
    <p>
      <label htmlFor="mode">Difficulty</label>{' '}
      <select id="mode" value={mode} onChange={(e) => onChange(e.target.value as Mode)}>
        {MODES.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
    </p>
  );
}
