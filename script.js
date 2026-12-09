// --- 1. CLOCK & GREETING ---
function updateClock() {
  const now = new Date();
  document.getElementById('clock').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();

function updateName() {
  const name = document.getElementById('nameInput').value;
  localStorage.setItem('unt_name', name);
  document.getElementById('greeting').innerText = name ? `Welcome back, ${name}!` : 'Welcome back!';
}

// --- 2. LAYOUT SWITCHER ---
const layouts = ['center', 'bento', 'zen'];
let currentLayoutIndex = 0;

function cycleLayout() {
  currentLayoutIndex = (currentLayoutIndex + 1) % layouts.length;
  applyLayout(layouts[currentLayoutIndex]);
}

function applyLayout(layoutName) {
  document.body.className = `layout-${layoutName}`;
  const label = layoutName.charAt(0).toUpperCase() + layoutName.slice(1);
  document.getElementById('layoutBtn').innerText = `📐 Layout: ${label}`;
  localStorage.setItem('unt_layout', layoutName);
}

// --- 3. THEME & WALLPAPER ---
function toggleSettings() {
  document.getElementById('settingsPanel').classList.toggle('hidden');
}

function updateTheme() {
  const bg = document.getElementById('bgColorPicker').value;
  const accent = document.getElementById('accentColorPicker').value;
  document.documentElement.style.setProperty('--bg-color', bg);
  document.documentElement.style.setProperty('--accent-color', accent);
  localStorage.setItem('unt_bg', bg);
  localStorage.setItem('unt_accent', accent);
}

function updateWallpaper() {
  const url = document.getElementById('bgImageInput').value.trim();
  document.body.style.backgroundImage = url ? `url('${url}')` : 'none';
  localStorage.setItem('unt_wallpaper', url);
}

// --- 4. MUSIC PLAYER EMBED (Spotify / YouTube) ---
function saveMusic() {
  let url = document.getElementById('musicInput').value.trim();
  if (!url) return;

  // Auto-convert standard Spotify links into embeddable links
  if (url.includes('https://spotify.com') && !url.includes('/embed/')) {
    url = url.replace('https://spotify.com', 'https://spotify.com');
  }
  // Auto-convert standard YouTube links into embeddable links
  if (url.includes('https://youtube.com')) {
    const videoId = url.split('v=')[1].split('&')[0];
    url = `https://youtube.com{videoId}`;
  }

  localStorage.setItem('unt_music', url);
  renderMusic(url);
}

function renderMusic(url) {
  if (!url) return;
  const widget = document.getElementById('musicWidget');
  const container = document.getElementById('musicContainer');
  widget.classList.remove('hidden');
  container.innerHTML = `<iframe style="border-radius:12px" src="${url}" width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
}

function clearMusic() {
  localStorage.removeItem('unt_music');
  document.getElementById('musicWidget').classList.add('hidden');
  document.getElementById('musicContainer').innerHTML = '';
}

// --- 5. TOGGLE WIDGETS & CONNECT CUSTOM APPS ---
function toggleWidgets() {
  const showTasks = document.getElementById('toggleTasks').checked;
  const showTimer = document.getElementById('toggleTimer').checked;
  const showNotes = document.getElementById('toggleNotes').checked;

  document.getElementById('tasksWidget').classList.toggle('hidden', !showTasks);
  document.getElementById('timerWidget').classList.toggle('hidden', !showTimer);
  document.getElementById('notesWidget').classList.toggle('hidden', !showNotes);

  localStorage.setItem('unt_widgets', JSON.stringify({ showTasks, showTimer, showNotes }));
}

function saveCustomApp() {
  const title = document.getElementById('customAppTitle').value.trim() || 'Connected App';
  let url = document.getElementById('customAppUrl').value.trim();
  if (!url) return;
  if (!url.startsWith('http')) url = 'https://' + url;

  localStorage.setItem('unt_custom_app', JSON.stringify({ title, url }));
  renderCustomApp(title, url);
}

function renderCustomApp(title, url) {
  document.getElementById('customAppWidget').classList.remove('hidden');
  document.getElementById('customAppHeader').innerText = `🔌 ${title}`;
  document.getElementById('customAppFrame').src = url;
}

function clearCustomApp() {
  localStorage.removeItem('unt_custom_app');
  document.getElementById('customAppWidget').classList.add('hidden');
  document.getElementById('customAppFrame').src = '';
}

// --- 6. INTERACTIVE TO-DO LIST ---
let tasks = JSON.parse(localStorage.getItem('unt_tasks')) || [
  { text: 'Customize my new tab', done: false }
];

function renderTasks() {
  const list = document.getElementById('taskList');
  list.innerHTML = '';
  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = task.done ? 'done' : '';
    li.innerHTML = `<span onclick="toggleTask(${index})">${task.text}</span> <button class="mini-btn" onclick="deleteTask(${index})">✕</button>`;
    list.appendChild(li);
  });
}

function addTask() {
  const input = document.getElementById('newTaskInput');
  if (!input.value.trim()) return;
  tasks.push({ text: input.value.trim(), done: false });
  localStorage.setItem('unt_tasks', JSON.stringify(tasks));
  input.value = '';
  renderTasks();
}

function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  localStorage.setItem('unt_tasks', JSON.stringify(tasks));
  renderTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  localStorage.setItem('unt_tasks', JSON.stringify(tasks));
  renderTasks();
}

// --- 7. POMODORO FOCUS TIMER ---
let timeLeft = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
  const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const secs = (timeLeft % 60).toString().padStart(2, '0');
  document.getElementById('timerDisplay').innerText = `${mins}:${secs}`;
}

function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert('Focus session complete!');
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  timeLeft = 25 * 60;
  updateTimerDisplay();
}

// --- 8. SHORTCUTS & SCRATCHPAD ---
let shortcuts = JSON.parse(localStorage.getItem('unt_shortcuts')) || [
  { title: 'GitHub', url: 'https://github.com' },
  { title: 'YouTube', url: 'https://youtube.com' },
  { title: 'Spotify', url: 'https://spotify.com' }
];

function renderShortcuts() {
  const container = document.getElementById('shortcutsContainer');
  container.innerHTML = '';
  shortcuts.forEach(site => {
    const a = document.createElement('a');
    a.href = site.url;
    a.className = 'shortcut-item';
    a.innerText = site.title;
    container.appendChild(a);
  });
}

function addShortcut() {
  const title = document.getElementById('linkTitle').value.trim();
  let url = document.getElementById('linkUrl').value.trim();
  if (!title || !url) return;
  if (!url.startsWith('http')) url = 'https://' + url;

  shortcuts.push({ title, url });
  localStorage.setItem('unt_shortcuts', JSON.stringify(shortcuts));
  renderShortcuts();
  document.getElementById('linkTitle').value = '';
  document.getElementById('linkUrl').value = '';
}

const scratchpad = document.getElementById('scratchpad');
scratchpad.value = localStorage.getItem('unt_notes') || '';
scratchpad.addEventListener('input', () => localStorage.setItem('unt_notes', scratchpad.value));

// --- 9. INITIALIZE ALL SAVED DATA ---
window.onload = () => {
  const savedBg = localStorage.getItem('unt_bg');
  const savedAccent = localStorage.getItem('unt_accent');
  const savedWallpaper = localStorage.getItem('unt_wallpaper');
  const savedName = localStorage.getItem('unt_name');
  const savedLayout = localStorage.getItem('unt_layout');
  const savedMusic = localStorage.getItem('unt_music');
  const savedWidgets = JSON.parse(localStorage.getItem('unt_widgets'));
  const savedCustomApp = JSON.parse(localStorage.getItem('unt_custom_app'));

  if (savedBg) {
    document.getElementById('bgColorPicker').value = savedBg;
    document.documentElement.style.setProperty('--bg-color', savedBg);
  }
  if (savedAccent) {
    document.getElementById('accentColorPicker').value = savedAccent;
    document.documentElement.style.setProperty('--accent-color', savedAccent);
  }
  if (savedWallpaper) {
    document.getElementById('bgImageInput').value = savedWallpaper;
    document.body.style.backgroundImage = `url('${savedWallpaper}')`;
  }
  if (savedName) {
    document.getElementById('nameInput').value = savedName;
    document.getElementById('greeting').innerText = `Welcome back, ${savedName}!`;
  }
  if (savedLayout) {
    currentLayoutIndex = layouts.indexOf(savedLayout);
    applyLayout(savedLayout);
  }
  if (savedMusic) {
    document.getElementById('musicInput').value = savedMusic;
    renderMusic(savedMusic);
  }
  if (savedWidgets) {
    document.getElementById('toggleTasks').checked = savedWidgets.showTasks;
    document.getElementById('toggleTimer').checked = savedWidgets.showTimer;
    document.getElementById('toggleNotes').checked = savedWidgets.showNotes;
    toggleWidgets();
  }
  if (savedCustomApp) {
    renderCustomApp(savedCustomApp.title, savedCustomApp.url);
  }

  renderShortcuts();
  renderTasks();
};

function resetAll() {
  localStorage.clear();
  location.reload();
}

