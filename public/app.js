// Plain JavaScript to test the backend
// This gets replaced by the real pixel art frontend later

const els = {
  message: document.getElementById('message'),
  authSection: document.getElementById('auth-section'),
  appSection: document.getElementById('app-section'),
  authForm: document.getElementById('auth-form'),
  email: document.getElementById('email'),
  password: document.getElementById('password'),
  userEmail: document.getElementById('user-email'),
  logout: document.getElementById('logout'),
  mode: document.getElementById('mode'),
  habitForm: document.getElementById('habit-form'),
  habitName: document.getElementById('habit-name'),
  today: document.getElementById('today'),
  garden: document.getElementById('garden'),
};

function showMessage(text) {
  els.message.textContent = text;
}

// Sends a request to our API with the login token attached
async function api(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 401) logout();
  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function logout() {
  localStorage.removeItem('token');
  els.appSection.hidden = true;
  els.authSection.hidden = false;
}

async function loadApp() {
  const me = await api('/me');
  els.userEmail.textContent = me.email;
  els.mode.value = me.mode;
  els.authSection.hidden = true;
  els.appSection.hidden = false;
  await loadGarden();
}

async function loadGarden() {
  const garden = await api('/garden');
  els.today.textContent = `(${garden.today})`;
  if (garden.wipedToday) showMessage('Hard mode: you missed a day and your garden got wiped');

  els.garden.innerHTML = '';
  for (const plant of garden.plants) {
    const li = document.createElement('li');

    // textContent keeps user typed names from being run as HTML
    const info = document.createElement('span');
    info.textContent = `${plant.name}: ${plant.stageName}, ${plant.health}, streak ${plant.streak}, missed ${plant.missedDays} `;

    const doneButton = document.createElement('button');
    doneButton.textContent = plant.doneToday ? 'Undo' : 'Done today';
    doneButton.addEventListener('click', () =>
      run(async () => {
        await api(`/habits/${plant.id}/checkin`, { method: plant.doneToday ? 'DELETE' : 'POST' });
        await loadGarden();
      })
    );

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () =>
      run(async () => {
        await api(`/habits/${plant.id}`, { method: 'DELETE' });
        await loadGarden();
      })
    );

    li.append(info, doneButton, ' ', deleteButton);
    els.garden.append(li);
  }

  if (garden.plants.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No habits yet. Add one above';
    els.garden.append(li);
  }
}

// Runs an action and shows any error on the page
async function run(action) {
  try {
    showMessage('');
    await action();
  } catch (err) {
    showMessage(err.message);
  }
}

els.authForm.addEventListener('submit', (event) => {
  event.preventDefault();
  // event.submitter tells us which button was clicked
  const action = event.submitter?.dataset.action || 'login';
  run(async () => {
    const { token } = await api(`/auth/${action}`, {
      method: 'POST',
      body: {
        email: els.email.value,
        password: els.password.value,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    });
    localStorage.setItem('token', token);
    els.password.value = '';
    await loadApp();
  });
});

els.logout.addEventListener('click', logout);

els.mode.addEventListener('change', () =>
  run(async () => {
    await api('/me', { method: 'PATCH', body: { mode: els.mode.value } });
    await loadGarden();
  })
);

els.habitForm.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    await api('/habits', { method: 'POST', body: { name: els.habitName.value } });
    els.habitName.value = '';
    await loadGarden();
  });
});

if (localStorage.getItem('token')) run(loadApp);
