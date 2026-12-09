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

// --- 2. SEARCH ENGINE SWITCHER ---
function updateSearchEngine() {
  const engineUrl = document.getElementById('searchEngine').value;
  const form = document.getElementById('searchForm');
  const input = document.getElementById('searchInput');
  form.action = engineUrl;
  input.name = engineUrl.includes('youtube') ? 'search_query' : (engineUrl.includes('wikipedia') ? 'search' : 'q');
  localStorage.setItem('unt_engine', engineUrl);
}

// --- 3. AMBIENT RAIN GENERATOR (Zero external files needed) ---
let audioCtx = null;
let rainNode = null;
let isRaining = false;

function toggleAmbientSound() {
  const btn = document.getElementById('ambientBtn');
  if (!isRaining) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = 2 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 0.18;
    }
    rainNode = audioCtx.createBufferSource();
    rainNode.buffer = noiseBuffer;
    rainNode.loop = true;
    rainNode.connect(audioCtx.destination);
    rainNode.start(0);

    isRaining = true;
    btn.innerText = '🌧️ Rain: On';
    btn.classList.add('active-sound');
  } else {
    if (rainNode) rainNode.stop();
    if (audioCtx) audioCtx.close();
    isRaining = false;
    btn.innerText = '🌧️ Rain: Off';
    btn.classList.remove('active-sound');
  }
}

// --- 4. LAYOUT SWITCHER ---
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

// --- 5. DRAG-AND-DROP WIDGET REORDERING ---
const widgetsGrid = document.getElementById('widgetsGrid');
let draggedItem = null;

widgetsGrid.addEventListener('dragstart', (e) => {
  if (e.target.classList.contains('widget-box')) {
    draggedItem = e.target;
    e.target.classList.add('dragging');
  }
});

widgetsGrid.addEventListener('dragend', (e) => {
  if (e.target.classList.contains('widget-box')) {
    e.target.classList.remove('dragging');
    draggedItem = null;
    saveWidgetOrder();
  }
});

widgetsGrid.addEventListener('dragover', (e) => {
  e.preventDefault();
  const afterElement = getDragAfterElement(widgetsGrid, e.clientY);
  if (draggedItem) {
    if (afterElement == null) {
      widgetsGrid.appendChild(draggedItem);
    } else {
      widgetsGrid.insertBefore(draggedItem, afterElement);
    }
  }
});

function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.widget-box:not(.dragging):not(.hidden)')];
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function saveWidgetOrder() {
  const order = [...widgetsGrid.querySelectorAll('.widget-box')].map(el => el.dataset.id);
  localStorage.setItem('unt_widget_order', JSON.stringify(order));
}

function loadWidgetOrder() {
  const order = JSON.parse(localStorage.getItem('unt_widget_order'));
  if (!order) return;
  order.forEach(id => {
    const el = document.querySelector(`[data-id="${id}"]`);
    if (el) widgetsGrid.appendChild(el);
  });
}

// --- 6. THEME & WALLPAPER ---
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

// --- 7. MUSIC PLAYER EMBED (Spotify / YouTube) ---
function saveMusic() {
  let url = document.getElementById('musicInput').value.trim();
  if (!url) return;

  if (url.includes('https://spotify.com') && !url.includes('/embed/')) {
    url = url.replace('https://spotify.com', 'https://spotify.com');
  }
  if (url.includes('https://youtube.com')) {
    const videoId = url.split('v=')[1].split('&')[0];
    url = `https://youtube.com{videoId}`;
  } else if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1].split('?')[0];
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

// --- 8. TOGGLE WIDGETS & CONNECT CUSTOM APPS ---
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

// --- 9. INTERACTIVE TO-DO LIST ---
let tasks = JSON.parse(localStorage.getItem('unt_tasks')) || [
  { text: 'Drag cards using ⋮⋮ to rearrange!', done: false }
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

// --- 10. POMODORO FOCUS TIMER ---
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

// --- 11. SHORTCUTS WITH AUTO-FAVICONS & SCRATCHPAD ---
let shortcuts = JSON.parse(localStorage.getItem('unt_shortcuts')) || [
  { title: 'GitHub', url: 'https://github.com' },
{ title: 'YouTube', url: 'https://youtube.com' },
{ title: 'Spotify', url: 'spotify.com' }
];
function renderShortcuts() {
const container = document.getElementById('shortcutsContainer');
container.innerHTML = '';
shortcuts.forEach((site, index) => {
const domain = new URL(site.url).hostname;
const iconUrl = https://google.com{domain}&sz=64;
const div = document.createElement('div');
div.className = 'shortcut-item';
div.innerHTML = <a href="${site.url}" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"> <img src="${iconUrl}" alt=""> <span>${site.title}</span> </a> <span class="del-shortcut" onclick="deleteShortcut(${index})">✕</span>;
container.appendChild(div);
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
function deleteShortcut(index) {
shortcuts.splice(index, 1);
localStorage.setItem('unt_shortcuts', JSON.stringify(shortcuts));
renderShortcuts();
}
const scratchpad = document.getElementById('scratchpad');
scratchpad.value = localStorage.getItem('unt_notes') || '';
scratchpad.addEventListener('input', () => localStorage.setItem('unt_notes', scratchpad.value));
// --- 12. EXPORT / IMPORT BACKUP ---
function exportSettings() {
const data = JSON.stringify(localStorage);
const blob = new Blob([data], { type: 'application/json' });
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = 'ultimate-new-tab-backup.json';
a.click();
}
function importSettings(event) {
const file = event.target.files[0];
if (!file) return;
const reader = new FileReader();
reader.onload = (e) => {
const data = JSON.parse(e.target.result);
Object.keys(data).forEach(key => localStorage.setItem(key, data[key]));
location.reload();
};
reader.readAsText(file);
}
// --- 13. INITIALIZE ALL SAVED DATA ---
window.onload = () => {
const savedBg = localStorage.getItem('unt_bg');
const savedAccent = localStorage.getItem('unt_accent');
const savedWallpaper = localStorage.getItem('unt_wallpaper');
const savedName = localStorage.getItem('unt_name');
const savedLayout = localStorage.getItem('unt_layout');
const savedMusic = localStorage.getItem('unt_music');
const savedWidgets = JSON.parse(localStorage.getItem('unt_widgets'));
const savedCustomApp = JSON.parse(localStorage.getItem('unt_custom_app'));
const savedEngine = localStorage.getItem('unt_engine');
if (savedBg) {
document.getElementById('bgColorPicker').value = savedBg;
document.documentElement.style.setProperty('--bg-color', savedBg);
}
if (savedAccent) {
document.getElementById('accentColorPicker').value = savedAccent;
document.documentElement.style.setProperty('--accent-color', accent);
}
if (savedWallpaper) {
document.getElementById('bgImageInput').value = savedWallpaper;
document.body.style.backgroundImage = url('${savedWallpaper}');
}
if (savedName) {
document.getElementById('nameInput').value = savedName;
document.getElementById('greeting').innerText = Welcome back, ${savedName}!;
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
if (savedEngine) {
document.getElementById('searchEngine').value = savedEngine;
updateSearchEngine();
}
loadWidgetOrder();
renderShortcuts();
renderTasks();
};
function resetAll() {
localStorage.clear();
location.reload();
}
