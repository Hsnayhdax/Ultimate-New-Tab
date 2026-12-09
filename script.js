// --- 1. DAILY STREAK & XP LEVEL SYSTEM ---
let xp = parseInt(localStorage.getItem('unt_xp')) || 0;
let streak = parseInt(localStorage.getItem('unt_streak')) || 1;

function initStreakAndXP() {
  const today = new Date().toDateString();
  const lastVisit = localStorage.getItem('unt_last_visit');

  if (lastVisit && lastVisit !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    streak = (lastVisit === yesterday) ? streak + 1 : 1;
    addXP(15);
  }
  localStorage.setItem('unt_last_visit', today);
  localStorage.setItem('unt_streak', streak);
  renderXP();
}

function addXP(amount) {
  xp += amount;
  localStorage.setItem('unt_xp', xp);
  renderXP();
}

function renderXP() {
  const level = Math.floor(xp / 100) + 1;
  document.getElementById('streakBadge').innerText = `🔥 ${streak} Day${streak > 1 ? 's' : ''}`;
  document.getElementById('levelBadge').innerText = `⚡ Lvl ${level} (${xp} XP)`;
}

// --- 2. 4-CITY SUN-SYNCED SKYLINE RENDERER ---
const canvas = document.getElementById('skyCanvas');
const ctx = canvas.getContext('2d');
let skyMode = localStorage.getItem('unt_sky_mode') || 'auto';
let currentCity = localStorage.getItem('unt_city') || 'nyc';

const cityMeta = {
  nyc: { label: '🗽 New York', water: true, style: 'towers' },
  london: { label: '🎡 London', water: true, style: 'european' },
  santorini: { label: '🏛️ Santorini', water: true, style: 'domes' },
  dubai: { label: '🏙️ Dubai', water: false, style: 'supertall' }
};

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const stars = Array.from({ length: 100 }, () => ({
  x: Math.random(),
  y: Math.random() * 0.62,
  size: Math.random() * 1.8 + 0.5,
  twinkle: Math.random() * Math.PI * 2
}));

const clouds = Array.from({ length: 6 }, () => ({
  x: Math.random() * 1600,
  y: 60 + Math.random() * 160,
  w: 140 + Math.random() * 120,
  speed: 0.12 + Math.random() * 0.15
}));

let buildings = [];
function generateCityscape() {
  buildings = [];
  let bx = 0;
  const style = cityMeta[currentCity].style;

  while (bx < 3200) {
    let w = 50 + Math.random() * 70;
    let h = 90 + Math.random() * 210;
    let hasSpire = false;
    let hasDome = false;

    if (style === 'supertall') {
      w = 38 + Math.random() * 55;
      h = 130 + Math.random() * 290;
      hasSpire = Math.random() > 0.55;
    } else if (style === 'domes') {
      w = 65 + Math.random() * 60;
      h = 60 + Math.random() * 110;
      hasDome = Math.random() > 0.45;
    } else if (style === 'european') {
      w = 55 + Math.random() * 65;
      h = 80 + Math.random() * 150;
      hasSpire = Math.random() > 0.8;
    } else {
      hasSpire = Math.random() > 0.72;
    }

    const windows = [];
    for (let wy = 18; wy < h - 18; wy += 17) {
      for (let wx = 10; wx < w - 12; wx += 14) {
        if (Math.random() > 0.35) {
          windows.push({ wx, wy, litAtNight: Math.random() > 0.25 });
        }
      }
    }
    buildings.push({ x: bx, w, h, hasSpire, hasDome, windows });
    bx += w + (style === 'domes' ? 2 : 5);
  }
}
generateCityscape();

function updateCity() {
  currentCity = document.getElementById('citySelect').value;
  localStorage.setItem('unt_city', currentCity);
  generateCityscape();
}

function getSkyPalette() {
  const hour = new Date().getHours() + new Date().getMinutes() / 60;
  let phase = skyMode;

  if (phase === 'auto') {
    if (hour >= 5.5 && hour < 8.5) phase = 'sunrise';
    else if (hour >= 8.5 && hour < 17) phase = 'day';
    else if (hour >= 17 && hour < 20) phase = 'sunset';
    else phase = 'night';
  }

  const badge = document.getElementById('sunStatus');
  const cityLabel = cityMeta[currentCity].label;

  if (phase === 'sunrise') {
    badge.innerText = `${cityLabel} · Golden Sunrise`;
    return { top: '#1e1b4b', mid: '#be185d', bot: '#f59e0b', sunY: 0.72, sunColor: '#fde047', night: 0.35, bldg: currentCity === 'santorini' ? '#fce7f3' : '#1e1b2e' };
  }
  if (phase === 'day') {
    badge.innerText = `${cityLabel} · Daylight Sky`;
    return { top: '#0284c7', mid: '#38bdf8', bot: '#bae6fd', sunY: 0.22, sunColor: '#fef08a', night: 0.0, bldg: currentCity === 'santorini' ? '#f8fafc' : '#1e293b' };
  }
  if (phase === 'sunset') {
    badge.innerText = `${cityLabel} · Dusk & Blue Hour`;
    return { top: '#0f172a', mid: '#7e22ce', bot: '#f97316', sunY: 0.75, sunColor: '#fb923c', night: 0.65, bldg: currentCity === 'santorini' ? '#cbd5e1' : '#0f172a' };
  }
  badge.innerText = `${cityLabel} · Starry Night`;
  return { top: '#020617', mid: '#0f172a', bot: '#1e1b4b', sunY: 0.25, sunColor: '#f8fafc', night: 1.0, bldg: '#090d16' };
}

function drawSky(time) {
  if (skyMode === 'solid') {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.getElementById('sunStatus').innerText = '🎨 Custom Theme';
    requestAnimationFrame(drawSky);
    return;
  }

  const p = getSkyPalette();
  const hasWater = cityMeta[currentCity].water;
  const horizonY = hasWater ? canvas.height * 0.86 : canvas.height;

  const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
  grad.addColorStop(0, p.top);
  grad.addColorStop(0.55, p.mid);
  grad.addColorStop(1, p.bot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (p.night > 0.2) {
    stars.forEach(s => {
      const alpha = p.night * (0.4 + 0.6 * Math.sin(time * 0.002 + s.twinkle));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * canvas.width, s.y * horizonY, s.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const sunX = canvas.width * 0.78;
  const sunY = horizonY * p.sunY;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 170);
  glow.addColorStop(0, p.sunColor);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 170, 0, Math.PI * 2);
  ctx.fill();

  clouds.forEach(c => {
    c.x += c.speed;
    if (c.x - c.w > canvas.width) c.x = -c.w;
    ctx.fillStyle = p.night > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.w * 0.5, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  buildings.forEach(b => {
    if (b.x > canvas.width) return;
    const topY = horizonY - b.h;
    ctx.fillStyle = p.bldg;
    ctx.fillRect(b.x, topY, b.w, b.h);

    if (b.hasSpire) {
      ctx.fillRect(b.x + b.w / 2 - 2, topY - 38, 4, 38);
    }
    if (b.hasDome) {
      ctx.fillStyle = p.night > 0.6 ? '#1e3a8a' : '#0284c7';
      ctx.beginPath();
      ctx.arc(b.x + b.w / 2, topY, b.w * 0.34, Math.PI, 0);
      ctx.fill();
    }

    if (p.night > 0.3) {
      b.windows.forEach(win => {
        if (win.litAtNight) {
          ctx.fillStyle = `rgba(253, 224, 71, ${p.night * 0.85})`;
          ctx.fillRect(b.x + win.wx, topY + win.wy, 6, 9);
        }
      });
    }
  });

  if (hasWater) {
    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, canvas.height);
    waterGrad.addColorStop(0, p.mid);
    waterGrad.addColorStop(1, '#020617');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, canvas.width, canvas.height - horizonY);

    ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + 0.08 * Math.sin(time * 0.004)})`;
    ctx.fillRect(sunX - 35, horizonY + 8, 70, 3);
    ctx.fillRect(sunX - 22, horizonY + 20, 44, 2);
  }

  requestAnimationFrame(drawSky);
}
requestAnimationFrame(drawSky);

function updateSkyMode() {
  skyMode = document.getElementById('skyMode').value;
  localStorage.setItem('unt_sky_mode', skyMode);
}

// --- 3. DOUBLE-CLICK BACKGROUND FOR PURE ZEN MODE ---
document.body.addEventListener('dblclick', (e) => {
  if (e.target === document.body || e.target.id === 'workspace') {
    document.body.classList.toggle('pure-zen');
  }
});

// --- 4. CLOCK & GREETING ---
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

// --- 5. SEARCH ENGINE SWITCHER ---
function updateSearchEngine() {
  const engineUrl = document.getElementById('searchEngine').value;
  const form = document.getElementById('searchForm');
  const input = document.getElementById('searchInput');
  form.action = engineUrl;
  input.name = engineUrl.includes('youtube') ? 'search_query' : (engineUrl.includes('wikipedia') ? 'search' : 'q');
  localStorage.setItem('unt_engine', engineUrl);
}

// --- 6. AMBIENT RAIN GENERATOR ---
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

// --- 7. LAYOUT SWITCHER ---
const layouts = ['center', 'bento', 'zen'];
Use code with caution.
let currentLayoutIndex = 0;
function cycleLayout() {
currentLayoutIndex = (currentLayoutIndex + 1) % layouts.length;
applyLayout(layouts[currentLayoutIndex]);
}
function applyLayout(layoutName) {
document.body.className = layout-${layoutName};
const label = layoutName.charAt(0).toUpperCase() + layoutName.slice(1);
document.getElementById('layoutBtn').innerText = 📐 Layout: ${label};
localStorage.setItem('unt_layout', layoutName);
}
// --- 8. UNIFIED SMART NOTES & TASKS (+10 XP PER TASK) ---
const defaultNoteText = - [ ] Double-click the sky for pure clock mode #tip\n- [ ] Hover top-left cube to switch cities #skyline\nWrite any homework or quick notes here!;
let smartNoteText = localStorage.getItem('unt_smart_notes') ?? defaultNoteText;
let isEditingNotes = false;
function toggleNoteEditMode(forceEdit = null) {
isEditingNotes = forceEdit !== null ? forceEdit : !isEditingNotes;
const textarea = document.getElementById('smartNoteInput');
const preview = document.getElementById('smartNotePreview');
const btn = document.getElementById('noteModeBtn');
if (isEditingNotes) {
textarea.value = smartNoteText;
textarea.classList.remove('hidden');
preview.classList.add('hidden');
btn.innerText = '✅ Done';
textarea.focus();
} else {
smartNoteText = textarea.value;
localStorage.setItem('unt_smart_notes', smartNoteText);
textarea.classList.add('hidden');
preview.classList.remove('hidden');
btn.innerText = '✏️ Edit';
renderSmartNotes();
}
}
document.getElementById('smartNoteInput').addEventListener('input', (e) => {
smartNoteText = e.target.value;
localStorage.setItem('unt_smart_notes', smartNoteText);
});
function formatTags(text) {
return text.replace(/(#[a-zA-Z0-9_-]+)/g, '$1');
}
function renderSmartNotes() {
const preview = document.getElementById('smartNotePreview');
const lines = smartNoteText.split('\n');
preview.innerHTML = '';
lines.forEach((line, lineIndex) => {
const clean = line.trim();
if (clean.startsWith('- [ ] ') || clean.startsWith('[ ] ') || clean.startsWith('- [x] ') || clean.startsWith('[x] ') || clean.startsWith('- [X] ') || clean.startsWith('[X] ')) {
const isChecked = clean.includes('[x]') || clean.includes('[X]');
const taskText = clean.replace(/^(-\s*)?\((|x|X)\)\s*/, '');
const row = document.createElement('div');
row.className = note-task-row ${isChecked ? 'checked' : ''};
row.onclick = (e) => e.stopPropagation();
row.innerHTML = <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleNoteCheckbox(${lineIndex})"> <span>${formatTags(taskText)}</span>;
preview.appendChild(row);
} else {
const p = document.createElement('div');
p.innerHTML = clean === '' ? '
' : formatTags(line);
preview.appendChild(p);
}
});
}
function toggleNoteCheckbox(lineIndex) {
const lines = smartNoteText.split('\n');
const line = lines.at(lineIndex);
if (line.includes('[ ]')) {
lines[lineIndex] = line.replace('[ ]', '[x]');
addXP(10);
} else {
lines[lineIndex] = line.replace('[x]', '[ ]').replace('[X]', '[ ]');
}
smartNoteText = lines.join('\n');
localStorage.setItem('unt_smart_notes', smartNoteText);
renderSmartNotes();
}
// --- 9. DRAG-AND-DROP WIDGET REORDERING ---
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
const el = document.querySelector([data-id="${id}"]);
if (el) widgetsGrid.appendChild(el);
});
}
// --- 10. THEME, WALLPAPER, MUSIC & CUSTOM APPS ---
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
document.body.style.backgroundImage = url ? url('${url}') : 'none';
if (url) {
skyMode = 'solid';
document.getElementById('skyMode').value = 'solid';
localStorage.setItem('unt_sky_mode', 'solid');
}
localStorage.setItem('unt_wallpaper', url);
}
function saveMusic() {
let url = document.getElementById('musicInput').value.trim();
if (!url) return;
if (url.includes('spotify.com') && !url.includes('/embed/')) {
url = url.replace('spotify.com', 'spotify.com');
}
if (url.includes('youtube.com')) {
const videoId = url.split('v=').at(1).split('&').at(0);
url = https://youtube.com{videoId};
} else if (url.includes('youtu.be/')) {
const videoId = url.split('youtu.be/').at(1).split('?').at(0);
url = https://youtube.com{videoId};
}
localStorage.setItem('unt_music', url);
renderMusic(url);
}
function renderMusic(url) {
if (!url) return;
const widget = document.getElementById('musicWidget');
const container = document.getElementById('musicContainer');
widget.classList.remove('hidden');
container.innerHTML = <iframe style="border-radius:12px" src="${url}" width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>;
}
function clearMusic() {
localStorage.removeItem('unt_music');
document.getElementById('musicWidget').classList.add('hidden');
document.getElementById('musicContainer').innerHTML = '';
}
function toggleWidgets() {
const showSmartNotes = document.getElementById('toggleSmartNotes').checked;
const showTimer = document.getElementById('toggleTimer').checked;
document.getElementById('smartNotesWidget').classList.toggle('hidden', !showSmartNotes);
document.getElementById('timerWidget').classList.toggle('hidden', !showTimer);
localStorage.setItem('unt_widgets', JSON.stringify({ showSmartNotes, showTimer }));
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
document.getElementById('customAppHeader').innerText = 🔌 ${title};
document.getElementById('customAppFrame').src = url;
}
function clearCustomApp() {
localStorage.removeItem('unt_custom_app');
document.getElementById('customAppWidget').classList.add('hidden');
document.getElementById('customAppFrame').src = '';
}
// --- 11. STUDY TIMER (+50 XP ON COMPLETE) ---
let timeLeft = 25 * 60;
let timerInterval = null;
function updateTimerDisplay() {
const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
const secs = (timeLeft % 60).toString().padStart(2, '0');
document.getElementById('timerDisplay').innerText = ${mins}:${secs};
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
addXP(50);
alert('Study session complete! +50 XP earned!');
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
// --- 12. SHORTCUTS WITH AUTO-FAVICONS ---
let shortcuts = JSON.parse(localStorage.getItem('unt_shortcuts')) || [
{ title: 'GitHub', url: 'https://github.com' },
{ title: 'YouTube', url: 'youtube.com' },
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
div.innerHTML = <a href="${site.url}" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><img src="${iconUrl}" alt=""><span>${site.title}</span></a><span class="del-shortcut" onclick="deleteShortcut(${index})">✕</span>;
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
// --- 13. EXPORT / IMPORT BACKUP ---
function exportSettings() {
const data = JSON.stringify(localStorage);
const blob = new Blob([data], { type: 'application/json' });
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = 'ultimate-custom-tab-backup.json';
a.click();
}
function importSettings(event) {
const file = event.target.files.at(0);
if (!file) return;
const reader = new FileReader();
reader.onload = (e) => {
const data = JSON.parse(e.target.result);
Object.keys(data).forEach(key => localStorage.setItem(key, data[key]));
location.reload();
};
reader.readAsText(file);
}
// --- 14. INITIALIZE ALL SAVED DATA ---
window.onload = () => {
initStreakAndXP();
const savedBg = localStorage.getItem('unt_bg');
const savedAccent = localStorage.getItem('unt_accent');
const savedWallpaper = localStorage.getItem('unt_wallpaper');
const savedName = localStorage.getItem('unt_name');
const savedLayout = localStorage.getItem('unt_layout');
const savedMusic = localStorage.getItem('unt_music');
const savedWidgets = JSON.parse(localStorage.getItem('unt_widgets'));
const savedCustomApp = JSON.parse(localStorage.getItem('unt_custom_app'));
const savedEngine = localStorage.getItem('unt_engine');
document.getElementById('skyMode').value = skyMode;
document.getElementById('citySelect').value = currentCity;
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
document.getElementById('toggleSmartNotes').checked = savedWidgets.showSmartNotes;
document.getElementById('toggleTimer').checked = savedWidgets.showTimer;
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
renderSmartNotes();
};
function resetAll() {
localStorage.clear();
location.reload();
}
