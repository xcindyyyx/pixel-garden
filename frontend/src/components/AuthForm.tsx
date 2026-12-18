import { useState } from 'react';
import type { FormEvent } from 'react';
import PixelPanel from './PixelPanel';
import { EyeIcon, MailIcon } from './icons';
import styles from './AuthForm.module.css';

type Action = 'login' | 'register';

interface Props {
  onSubmit: (action: Action, email: string, password: string, remember: boolean) => Promise<void>;
  error: string;
  onClearError: () => void;
}

// One card for both logging in and signing up
export default function AuthForm({ onSubmit, error, onClearError }: Props) {
  const [action, setAction] = useState<Action>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const isLogin = action === 'login';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await onSubmit(action, email, password, remember);
    } finally {
      setBusy(false);
    }
  }

  function switchAction() {
    setAction(isLogin ? 'register' : 'login');
    onClearError();
  }

  return (
    <PixelPanel>
      <p className={styles.brand}>Pixel Garden</p>
      <h1 className={styles.title}>{isLogin ? 'Login' : 'Register'}</h1>

      <form className={styles.form} onSubmit={handleSubmit}>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.field}>
          <label htmlFor="email" className="visually-hidden">
            Email
          </label>
          <input
            id="email"
            className={styles.input}
            type="email"
            placeholder="Email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <MailIcon className={styles.icon} />
        </div>

        <div className={styles.field}>
          <label htmlFor="password" className="visually-hidden">
            Password
          </label>
          <input
            id="password"
            className={styles.input}
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            required
            minLength={8}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className={styles.iconButton}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            <EyeIcon className={styles.icon} crossed={showPassword} />
          </button>
        </div>

        <label className={styles.remember}>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Remember me
        </label>

        <button type="submit" className={styles.submit} disabled={busy}>
          {isLogin ? 'Login' : 'Create account'}
        </button>
      </form>

      <p className={styles.switch}>
        {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
        <button type="button" className={styles.link} onClick={switchAction}>
          {isLogin ? 'Register' : 'Login'}
        </button>
      </p>
    </PixelPanel>
  );
}
