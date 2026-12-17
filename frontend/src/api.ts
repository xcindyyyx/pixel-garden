// Every call to the backend goes through this file

export type Mode = 'easy' | 'medium' | 'hard';

export interface Me {
  id: number;
  email: string;
  timezone: string;
  mode: Mode;
}

export interface Plant {
  id: number;
  name: string;
  doneToday: boolean;
  streak: number;
  missedDays: number;
  totalDays: number;
  health: 'healthy' | 'wilted' | 'dead';
  stage: number;
  stageName: string;
}

export interface GardenData {
  today: string;
  mode: Mode;
  wipedToday: boolean;
  plants: Plant[];
}

const TOKEN_KEY = 'token';

// The app sets this so it can show the login form again
let onLogout = () => {};

export function setLogoutHandler(handler: () => void) {
  onLogout = handler;
}

export function hasToken() {
  return localStorage.getItem(TOKEN_KEY) !== null;
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  onLogout();
}

// Sends a request with the login token attached
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 401) logout();
  if (res.status === 204) return undefined as T;

  // Errors come back as { error: '...' }, including the 429 limit message
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

async function auth(action: 'login' | 'register', email: string, password: string) {
  const { token } = await request<{ token: string }>(`/auth/${action}`, 'POST', {
    email,
    password,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  localStorage.setItem(TOKEN_KEY, token);
}

export const api = {
  login: (email: string, password: string) => auth('login', email, password),
  register: (email: string, password: string) => auth('register', email, password),
  getMe: () => request<Me>('/me'),
  setMode: (mode: Mode) => request<Me>('/me', 'PATCH', { mode }),
  getGarden: () => request<GardenData>('/garden'),
  addHabit: (name: string) => request('/habits', 'POST', { name }),
  deleteHabit: (id: number) => request<void>(`/habits/${id}`, 'DELETE'),
  checkIn: (id: number) => request(`/habits/${id}/checkin`, 'POST'),
  undoCheckIn: (id: number) => request<void>(`/habits/${id}/checkin`, 'DELETE'),
};
