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
  createdOn: string;
  doneToday: boolean;
  streak: number;
  missedDays: number;
  totalDays: number;
  bestStreak: number;
  // Days done in the last 30 days, like 2026-12-17
  recentDays: string[];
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

// Remember me keeps the token in localStorage
// Otherwise it goes in sessionStorage and is gone when the browser closes
function getToken() {
  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
}

function saveToken(token: string, remember: boolean) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function hasToken() {
  return getToken() !== null;
}

export function logout() {
  clearToken();
  onLogout();
}

// Sends a request with the login token attached
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getToken();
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

async function auth(action: 'login' | 'register', email: string, password: string, remember: boolean) {
  const { token } = await request<{ token: string }>(`/auth/${action}`, 'POST', {
    email,
    password,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  saveToken(token, remember);
}

export const api = {
  login: (email: string, password: string, remember: boolean) => auth('login', email, password, remember),
  register: (email: string, password: string, remember: boolean) =>
    auth('register', email, password, remember),
  getMe: () => request<Me>('/me'),
  setMode: (mode: Mode) => request<Me>('/me', 'PATCH', { mode }),
  getGarden: () => request<GardenData>('/garden'),
  addHabit: (name: string) => request('/habits', 'POST', { name }),
  deleteHabit: (id: number) => request<void>(`/habits/${id}`, 'DELETE'),
  checkIn: (id: number) => request(`/habits/${id}/checkin`, 'POST'),
  undoCheckIn: (id: number) => request<void>(`/habits/${id}/checkin`, 'DELETE'),
};
