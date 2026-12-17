import { useState } from 'react';
import type { FormEvent } from 'react';

interface Props {
  // Resolves to true if the habit was added
  onAdd: (name: string) => Promise<boolean>;
}

export default function HabitForm({ onAdd }: Props) {
  const [name, setName] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await onAdd(name)) setName('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="habit-name">New habit</label>{' '}
      <input
        id="habit-name"
        maxLength={60}
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
      />{' '}
      <button type="submit">Add</button>
    </form>
  );
}
