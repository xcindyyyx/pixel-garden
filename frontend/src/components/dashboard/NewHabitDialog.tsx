import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import styles from './NewHabitDialog.module.css';

interface Props {
  open: boolean;
  // Shown inside the dialog, since the page behind it is covered
  error: string;
  onClose: () => void;
  // Resolves to true if the habit was added
  onAdd: (name: string) => Promise<boolean>;
}

export default function NewHabitDialog({ open, error, onClose, onAdd }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  // The native dialog handles focus, Escape and the backdrop
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const added = await onAdd(name);
    setBusy(false);
    if (added) {
      setName('');
      onClose();
    }
  }

  return (
    <dialog ref={dialog} className={styles.dialog} onClose={onClose} aria-labelledby="new-habit-title">
      <form onSubmit={handleSubmit}>
        <h2 id="new-habit-title" className={styles.title}>
          New habit
        </h2>
        <label htmlFor="habit-name" className={styles.label}>
          What do you want to do every day?
        </label>
        <input
          id="habit-name"
          className={styles.input}
          maxLength={60}
          required
          placeholder="Drink water"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={styles.add} disabled={busy}>
            Plant it
          </button>
        </div>
      </form>
    </dialog>
  );
}
