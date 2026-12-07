// Search providers offered in the search bar dropdown.
// 'default' hands the query to the user's own browser search engine via chrome.search,
// which is what the Chrome Web Store expects from a New Tab page with a search box.
// Every other entry is an explicit, user-selected choice.
const SEARCH_ENGINES = [
  { id: 'default', group: 'search', name: 'Browser default', placeholder: 'Search the web...' },
  { id: 'google', group: 'search', name: 'Google', icon: 'icons/engines/google.png', home: 'https://www.google.com', url: 'https://www.google.com/search?q=%s' },
  { id: 'bing', group: 'search', name: 'Bing', icon: 'icons/engines/bing.png', home: 'https://www.bing.com', url: 'https://www.bing.com/search?q=%s' },
  { id: 'duckduckgo', group: 'search', name: 'DuckDuckGo', icon: 'icons/engines/duckduckgo.png', home: 'https://duckduckgo.com', url: 'https://duckduckgo.com/?q=%s' },
  { id: 'brave', group: 'search', name: 'Brave Search', icon: 'icons/engines/brave.png', home: 'https://search.brave.com', url: 'https://search.brave.com/search?q=%s' },
  { id: 'chatgpt', group: 'ai', name: 'ChatGPT', icon: 'icons/engines/chatgpt.png', home: 'https://chatgpt.com', url: 'https://chatgpt.com/?q=%s' },
  { id: 'claude', group: 'ai', name: 'Claude', icon: 'icons/engines/claude.png', home: 'https://claude.ai', url: 'https://claude.ai/new?q=%s' },
  { id: 'perplexity', group: 'ai', name: 'Perplexity', icon: 'icons/engines/perplexity.png', home: 'https://www.perplexity.ai', url: 'https://www.perplexity.ai/search?q=%s' },
  { id: 'copilot', group: 'ai', name: 'Microsoft Copilot', icon: 'icons/engines/copilot.png', home: 'https://copilot.microsoft.com', url: 'https://copilot.microsoft.com/?q=%s' },
  { id: 'grok', group: 'ai', name: 'Grok', icon: 'icons/engines/grok.png', home: 'https://grok.com', url: 'https://grok.com/?q=%s' }
];
const SEARCH_GROUP_LABELS = { search: 'Search engines', ai: 'AI assistants' };

// Tile colours offered for each widget. 'glass' is the frosted look that uses the card's tint/blur settings.
const ACCENTS = [
  { id: 'glass', name: 'Glass', hex: null },
  { id: 'yellow', name: 'Sunflower', hex: '#f8d454' },
  { id: 'coral', name: 'Coral', hex: '#ff9b5e' },
  { id: 'lavender', name: 'Lavender', hex: '#b8a4ff' },
  { id: 'mint', name: 'Mint', hex: '#9fe388' },
  { id: 'sky', name: 'Sky', hex: '#8cc8ff' }
];

// Bento tile sizes: s = 1x1, w = 2 wide, t = 2 tall, l = 2x2
const TILE_SIZES = ['s', 'w', 't', 'l'];
const LAYOUTS = ['grid', 'free'];

// Sensible defaults per widget type (colour, tile size, which column it lives in)
const TYPE_DEFAULTS = {
  shortcuts: { accent: 'glass', size: 'w', column: 'main', label: 'Shortcuts' },
  clock: { accent: 'yellow', size: 'w', column: 'main', label: 'Clock' },
  countdown: { accent: 'lavender', size: 's', column: 'main', label: 'Countdown' },
  rss: { accent: 'glass', size: 't', column: 'side', label: 'News' },
  sports: { accent: 'glass', size: 't', column: 'side', label: 'Scores' }
};

const ICONS = {
  shortcuts: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  countdown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 4 5 4 8.5s-4 4.5-4 8.5M16 3.5c0 4-4 5-4 8.5s4 4.5 4 8.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  rss: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="6" cy="18" r="1.6" fill="currentColor"/></svg>',
  sports: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20.5h6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6" fill="currentColor"/><circle cx="15" cy="6" r="1.6" fill="currentColor"/><circle cx="9" cy="12" r="1.6" fill="currentColor"/><circle cx="15" cy="12" r="1.6" fill="currentColor"/><circle cx="9" cy="18" r="1.6" fill="currentColor"/><circle cx="15" cy="18" r="1.6" fill="currentColor"/></svg>'
};

// Identifies writes made by this tab so storage change events from other tabs can be told apart.
const TAB_ID = (crypto.randomUUID && crypto.randomUUID()) || `tab-${Date.now()}-${Math.random()}`;

let state = normalizeState({});

let activeIntervals = [];
let activeDragCard = null; // free layout: card being moved with the mouse
let dragStartX, dragStartY, initialCardX, initialCardY;
let reorderDragId = null; // grid layout: id of the card being dragged to a new slot
let guiRenderTimer;

// Wallpaper pipeline bookkeeping (see applyWallpaper)
const STATIC_WALLPAPER_URL = 'wallpapers/default.jpg';
let appliedWallpaperSrc;
let wallpaperRequestId = 0;

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  bindGlobalEvents();
  bindSearchEvents();
  bindStorageSync();
  updateGreeting();
  setInterval(updateGreeting, 60000);
});

function typeDefaults(type) {
  return TYPE_DEFAULTS[type] || TYPE_DEFAULTS.shortcuts;
}

// Fills in any fields missing from older saved/imported states so the rest of the code can rely on them.
function normalizeState(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  s.theme = Object.assign({
    menuBg: 'rgba(18, 18, 18, 0.8)',
    wallpaper: null,
    workspaceName: 'My Workspace',
    workspaceIcon: '🎯',
    userName: '',
    layout: 'grid'
  }, s.theme || {});
  if (!LAYOUTS.includes(s.theme.layout)) s.theme.layout = 'grid';
  s.search = Object.assign({ engine: 'default' }, s.search || {});
  if (!getSearchEngine(s.search.engine)) s.search.engine = 'default';
  s.cards = Array.isArray(s.cards) ? s.cards.filter(c => c && typeof c === 'object') : [];
  s.cards.forEach((c, i) => {
    if (!c.id) c.id = `card-${Date.now()}-${i}`;
    if (!TYPE_DEFAULTS[c.type]) c.type = 'shortcuts';
    const d = typeDefaults(c.type);
    if (!c.dockMode) c.dockMode = 'floating';
    if (!c.scroll) c.scroll = 'enable';
    if (!c.iconSize) c.iconSize = 48;
    if (!c.fontSize) c.fontSize = 14;
    if (!ACCENTS.some(a => a.id === c.accent)) {
      // Cards from before the redesign keep their custom glass tint; untouched ones get the type's colour
      c.accent = c.tint && c.tint.toLowerCase() !== '#ffffff' ? 'glass' : d.accent;
    }
    if (!TILE_SIZES.includes(c.size)) c.size = d.size;
    if (c.column !== 'main' && c.column !== 'side') c.column = d.column;
    if (c.type === 'shortcuts' && !Array.isArray(c.shortcuts)) c.shortcuts = [];
  });
  return s;
}

function loadData() {
  chrome.storage.local.get(['workspaceState'], (result) => {
    if (chrome.runtime.lastError || !result) {
      // Storage unreadable: render in-memory defaults (static wallpaper) but never save over the user's data.
      createDefaultCards();
      applyGlobalStyles();
      renderWorkspace();
    } else if (result.workspaceState) {
      state = normalizeState(result.workspaceState);
      applyGlobalStyles();
      renderWorkspace();
    } else {
      createDefaultCards();
      saveData();
      renderWorkspace();
      applyGlobalStyles();
    }

    // Reveal UI that depends on saved state (e.g. the selected search engine)
    document.body.classList.add('loaded');
  });
}

// Keeps every open new tab in step with the latest saved state, so a wallpaper/layout
// change made in one tab replaces the old one everywhere, and a stale tab can't overwrite newer data.
function bindStorageSync() {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.workspaceState) return;
    const next = changes.workspaceState.newValue;
    if (!next) {
      // Storage was cleared (Reset in another tab) - start over from defaults.
      location.reload();
      return;
    }
    if (next.lastWriter === TAB_ID) return; // our own write
    state = normalizeState(next);
    applyGlobalStyles();
    renderWorkspace();
  });
}

// Builds a complete card with every field both layouts need.
function createCard(type, title, extra) {
  const d = typeDefaults(type);
  const offset = (state.cards.length % 6) * 30;
  return Object.assign({
    id: `card-${Date.now()}-${Math.floor(Math.random() * 1e4)}`,
    title: title !== undefined ? title : d.label,
    type,
    accent: d.accent,
    size: d.size,
    column: d.column,
    // free-layout geometry
    dockMode: 'floating',
    left: `${40 + offset}px`,
    top: `${20 + offset}px`,
    width: 320,
    height: 200,
    scroll: 'enable',
    // glass styling
    tint: '#ffffff',
    blur: 16,
    radius: 22,
    depth: 2,
    iconSize: 48,
    fontSize: 14,
    shortcuts: []
  }, extra || {});
}

function createDefaultCards() {
  state.cards = [];
  state.cards.push(createCard('clock', 'Today', { left: '40px', top: '20px' }));
  state.cards.push(createCard('shortcuts', 'Google apps', {
    left: '390px',
    top: '20px',
    width: 360,
    shortcuts: [
      { name: 'Search', url: 'https://google.com' },
      { name: 'Gmail', url: 'https://mail.google.com' },
      { name: 'YouTube', url: 'https://www.youtube.com' },
      { name: 'Drive', url: 'https://drive.google.com' }
    ]
  }));
}

function saveData() {
  state.lastWriter = TAB_ID;
  chrome.storage.local.set({ workspaceState: state });
}

// Shows the user's wallpaper only once it has fully decoded, so the page never flashes
// from an old/default background to the new one. If the saved wallpaper is missing or
// fails to decode, the static bundled wallpaper (wallpapers/default.jpg, with a CSS gradient
// underneath as a last resort - see #wallpaper-layer in styles.css) is used instead.
function applyWallpaper(src) {
  if (src === appliedWallpaperSrc) return;
  appliedWallpaperSrc = src;
  const requestId = ++wallpaperRequestId;
  const layer = document.getElementById('wallpaper-layer');
  if (!layer) return;

  const show = (backgroundImage) => {
    if (requestId !== wallpaperRequestId) return; // a newer wallpaper superseded this one
    layer.style.backgroundImage = backgroundImage; // '' => falls back to the static CSS wallpaper
    layer.classList.add('ready');
  };

  // '' clears the inline image so the static CSS wallpaper shows. Decode it first so it
  // fades in fully painted; if even that fails, the gradient layer beneath it still shows.
  const showStatic = () => decodeImage(STATIC_WALLPAPER_URL).catch(() => {}).then(() => show(''));

  if (!src) { showStatic(); return; }

  decodeImage(src)
    .then(() => show(`url("${String(src).replace(/"/g, '%22')}")`))
    .catch(showStatic);
}

function decodeImage(src) {
  const img = new Image();
  img.src = src;
  return img.decode();
}

function applyGlobalStyles() {
  if (state.theme.menuBg) {
    const tintHex = rgbToHex(state.theme.menuBg);
    // The panel needs to stay see-through so the wallpaper shows; use the tint at a fixed glass opacity
    document.documentElement.style.setProperty('--shell-bg', hexToRgba(tintHex, 0.45));
    const menuBgColorEl = document.getElementById('menu-bg-color');
    if (menuBgColorEl) menuBgColorEl.value = tintHex;
    const metaTheme = document.getElementById('theme-color-meta');
    if (metaTheme) metaTheme.setAttribute('content', tintHex);
  }
  applyWallpaper(state.theme.wallpaper);
  const removeWallpaperBtn = document.getElementById('btn-remove-wallpaper');
  if (removeWallpaperBtn) removeWallpaperBtn.style.display = state.theme.wallpaper ? '' : 'none';
  renderSearchEngine();

  const logoTextEl = document.getElementById('workspace-logo-text');
  if (logoTextEl) logoTextEl.innerText = state.theme.workspaceName || 'My Workspace';

  const logoIconEl = document.getElementById('workspace-logo-icon');
  if (logoIconEl) logoIconEl.innerText = state.theme.workspaceIcon || '🎯';

  setFieldValue('settings-workspace-name', state.theme.workspaceName || '');
  setFieldValue('settings-workspace-icon', state.theme.workspaceIcon || '');
  setFieldValue('settings-user-name', state.theme.userName || '');
  setFieldValue('settings-layout', state.theme.layout);

  document.querySelectorAll('.layout-option').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.layout === state.theme.layout));
  });

  updateGreeting();
}

// Updates an input without clobbering it while the user is typing in it
function setFieldValue(id, value) {
  const el = document.getElementById(id);
  if (el && document.activeElement !== el) el.value = value;
}

function updateGreeting() {
  const h1 = document.getElementById('greeting-text');
  const dateEl = document.getElementById('greeting-date');
  if (!h1 || !dateEl) return;
  const now = new Date();
  const hour = now.getHours();
  const greet = hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : hour < 22 ? 'Good evening' : 'Good night';
  const name = (state.theme.userName || '').trim();
  h1.textContent = name ? `${greet}, ` : greet;
  if (name) {
    const em = document.createElement('em');
    em.textContent = name;
    h1.appendChild(em);
  }
  dateEl.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

function setLayout(layout) {
  if (!LAYOUTS.includes(layout) || state.theme.layout === layout) return;
  state.theme.layout = layout;
  saveData();
  closeSidebar();
  applyGlobalStyles();
  renderWorkspace();
}

function bindGlobalEvents() {
  document.getElementById('btn-trigger-global-settings').addEventListener('click', () => openModal('global-settings-modal'));
  document.getElementById('btn-close-global-settings').addEventListener('click', () => closeModal('global-settings-modal'));
  document.getElementById('btn-rail-add').addEventListener('click', () => openModal('card-modal'));

  document.getElementById('btn-open-create-card').addEventListener('click', () => {
    closeModal('global-settings-modal');
    openModal('card-modal');
  });

  document.querySelectorAll('.layout-option').forEach(btn => {
    btn.addEventListener('click', () => setLayout(btn.dataset.layout));
  });

  document.getElementById('btn-cancel-card').addEventListener('click', () => closeModal('card-modal'));
  document.getElementById('btn-submit-card').addEventListener('click', saveNewCard);

  const newCardTypeEl = document.getElementById('new-card-type');
  if (newCardTypeEl) {
    newCardTypeEl.addEventListener('change', (e) => {
      const rssInput = document.getElementById('new-card-rss-url');
      if (rssInput) rssInput.style.display = e.target.value === 'rss' ? 'block' : 'none';
    });
  }

  document.getElementById('btn-cancel-link').addEventListener('click', () => closeModal('link-modal'));
  document.getElementById('btn-submit-link').addEventListener('click', saveNewLink);
  document.getElementById('btn-close-sidebar').addEventListener('click', closeSidebar);
  document.getElementById('btn-delete-card').addEventListener('click', deleteCurrentCard);
  document.getElementById('btn-sidebar-add-link').addEventListener('click', () => {
    openAddLinkModal(document.getElementById('settings-card-id').value);
  });
  document.getElementById('btn-move-earlier').addEventListener('click', () => moveCurrentCard(-1));
  document.getElementById('btn-move-later').addEventListener('click', () => moveCurrentCard(1));

  const styleInputs = [
    'style-title', 'style-dock-mode', 'style-tint-color', 'style-blur',
    'style-radius', 'style-depth', 'style-scroll', 'style-icon-size', 'style-font-size',
    'style-size', 'style-column',
    'style-weather-key', 'style-city', 'style-sports-league', 'style-sports-status', 'style-event-name', 'style-event-date'
  ];
  styleInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', applyGUIChanges);
  });

  const swatches = document.getElementById('accent-swatches');
  ACCENTS.forEach(a => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = `swatch ${a.id}`;
    sw.dataset.accent = a.id;
    sw.title = a.name;
    sw.setAttribute('role', 'radio');
    sw.setAttribute('aria-label', a.name);
    if (a.hex) sw.style.background = a.hex;
    sw.addEventListener('click', () => {
      document.getElementById('style-accent').value = a.id;
      updateSwatches(a.id);
      applyGUIChanges();
    });
    swatches.appendChild(sw);
  });

  const settingsWsName = document.getElementById('settings-workspace-name');
  settingsWsName.addEventListener('input', (e) => { state.theme.workspaceName = e.target.value; saveData(); applyGlobalStyles(); renderRail(); });

  const settingsWsIcon = document.getElementById('settings-workspace-icon');
  settingsWsIcon.addEventListener('input', (e) => { state.theme.workspaceIcon = e.target.value; saveData(); applyGlobalStyles(); });

  const settingsUserName = document.getElementById('settings-user-name');
  settingsUserName.addEventListener('input', (e) => { state.theme.userName = e.target.value; saveData(); updateGreeting(); });

  document.getElementById('settings-layout').addEventListener('change', (e) => setLayout(e.target.value));

  const menuBgColor = document.getElementById('menu-bg-color');
  menuBgColor.addEventListener('input', (e) => { state.theme.menuBg = hexToRgba(e.target.value, 0.8); saveData(); applyGlobalStyles(); });

  const wallpaperUpload = document.getElementById('wallpaper-upload');
  wallpaperUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 1920 / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        state.theme.wallpaper = canvas.toDataURL('image/jpeg', 0.85);
        saveData(); applyGlobalStyles();
      };
      img.onerror = () => alert("Couldn't read that image. Please try a different file.");
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  document.getElementById('btn-remove-wallpaper').addEventListener('click', () => {
    state.theme.wallpaper = null;
    saveData(); applyGlobalStyles();
  });

  document.getElementById('btn-export-data').addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "workspace_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  });

  document.getElementById('btn-import-data').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedState = JSON.parse(event.target.result);
        if (importedState && Array.isArray(importedState.cards)) {
          state = normalizeState(importedState);
          saveData(); applyGlobalStyles(); renderWorkspace();
          closeModal('global-settings-modal');
        } else {
          alert("Invalid backup file structure.");
        }
      } catch {
        alert("Error parsing backup file.");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('btn-reset-data').addEventListener('click', () => {
    if (confirm("Are you sure? This will delete all custom cards and reset your workspace.")) {
      chrome.storage.local.clear(() => location.reload());
    }
  });

  // Close dialogs with Escape or by clicking the dimmed backdrop
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('mousedown', (e) => { if (e.target === modal) closeModal(modal.id); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openModalEl = Array.from(document.querySelectorAll('.modal')).find(m => m.style.display === 'flex');
    if (openModalEl) closeModal(openModalEl.id);
    else if (document.getElementById('settings-sidebar').classList.contains('active')) closeSidebar();
  });

  // Free layout: move the grabbed card with the mouse
  document.addEventListener('mousemove', (e) => {
    if (!activeDragCard) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    activeDragCard.element.style.left = `${Math.max(0, initialCardX + dx)}px`;
    activeDragCard.element.style.top = `${Math.max(0, initialCardY + dy)}px`;
  });

  document.addEventListener('mouseup', () => {
    if (activeDragCard) {
      activeDragCard.cardData.left = activeDragCard.element.style.left;
      activeDragCard.cardData.top = activeDragCard.element.style.top;
      activeDragCard.element.style.zIndex = '';
      activeDragCard = null;
      document.body.style.userSelect = '';
      saveData();
    }
  });
}

/* =========================================
   WORKSPACE RENDERING
   ========================================= */
function renderWorkspace() {
  const workspace = document.getElementById('workspace');
  if (!workspace) return;
  workspace.replaceChildren();
  activeIntervals.forEach(clearInterval);
  activeIntervals = [];

  const layout = state.theme.layout;
  workspace.className = `workspace layout-${layout}`;

  if (layout === 'grid') {
    const main = document.createElement('div');
    main.className = 'bento';
    main.id = 'bento-main';
    main.dataset.column = 'main';
    const side = document.createElement('div');
    side.className = 'bento-side';
    side.id = 'bento-side';
    side.dataset.column = 'side';

    state.cards.forEach(card => {
      (card.column === 'side' ? side : main).appendChild(buildCard(card, layout));
    });

    if (!main.children.length) main.appendChild(buildEmptyTile());
    if (!side.children.length) workspace.classList.add('no-side');
    [main, side].forEach(bindColumnDrop);
    workspace.appendChild(main);
    workspace.appendChild(side);
  } else {
    state.cards.forEach(card => workspace.appendChild(buildCard(card, layout)));
    if (!state.cards.length) workspace.appendChild(buildEmptyTile());
    // Positions saved for a wider window can end up off-screen; pull them back in view (not saved)
    requestAnimationFrame(() => {
      const maxX = Math.max(0, workspace.clientWidth - 120);
      const maxY = Math.max(0, workspace.clientHeight - 80);
      workspace.querySelectorAll('.card.floating').forEach(el => {
        if (el.offsetLeft > maxX) el.style.left = `${maxX}px`;
        if (el.offsetTop > maxY) el.style.top = `${maxY}px`;
      });
    });
  }

  renderRail();
}

function buildEmptyTile() {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'empty-tile';
  btn.innerHTML = '<span class="plus" aria-hidden="true">+</span><span>Add your first widget</span>';
  btn.addEventListener('click', () => openModal('card-modal'));
  return btn;
}

function buildCard(card, layout) {
  const cardEl = document.createElement('div');
  cardEl.className = `card accent-${card.accent} size-${card.size}`;
  if (layout === 'free') cardEl.classList.add(card.dockMode || 'floating');
  cardEl.id = card.id;

  cardEl.style.setProperty('--card-bg', hexToRgba(card.tint || '#ffffff', 0.08));
  cardEl.style.setProperty('--card-blur', `${card.blur !== undefined ? card.blur : 16}px`);
  cardEl.style.setProperty('--card-radius', `${card.radius !== undefined ? card.radius : 22}px`);
  cardEl.style.setProperty('--card-font-size', `${card.fontSize || 14}px`);
  cardEl.style.setProperty('--icon-width', `${card.iconSize || 48}px`);
  cardEl.style.setProperty('--card-shadow', getShadowForDepth(card.depth !== undefined ? card.depth : 2));

  if (layout === 'free') applyFreeGeometry(cardEl, card);

  // ---- Header: type icon + label on the left, round action buttons on the right ----
  const header = document.createElement('div');
  header.className = 'card-header';
  const heading = document.createElement('div');
  heading.className = 'card-heading';
  const hasTitle = card.title && card.title.trim() !== '';
  if (hasTitle) {
    const icon = document.createElement('span');
    icon.className = 'card-type-icon';
    icon.innerHTML = ICONS[card.type] || ICONS.shortcuts;
    const title = document.createElement('h4');
    title.className = 'card-title';
    title.textContent = card.title;
    heading.appendChild(icon);
    heading.appendChild(title);
  }

  const actions = document.createElement('div');
  actions.className = 'card-actions';
  const label = hasTitle ? card.title : typeDefaults(card.type).label;

  if (layout === 'free') {
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'drag-handle';
    handle.title = 'Drag to move';
    handle.setAttribute('aria-label', `Move ${label}`);
    handle.innerHTML = ICONS.grip;
    handle.addEventListener('mousedown', (e) => {
      if (card.dockMode !== 'floating') return;
      e.preventDefault();
      activeDragCard = { element: cardEl, cardData: card };
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      initialCardX = cardEl.offsetLeft;
      initialCardY = cardEl.offsetTop;
      cardEl.style.zIndex = '1000';
      document.body.style.userSelect = 'none';
    });
    actions.appendChild(handle);
  }

  if (card.type === 'shortcuts') {
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn-card-action add-trigger';
    addBtn.title = 'Add a shortcut';
    addBtn.setAttribute('aria-label', `Add a shortcut to ${label}`);
    addBtn.innerHTML = ICONS.plus;
    addBtn.addEventListener('click', () => openAddLinkModal(card.id));
    actions.appendChild(addBtn);
  }

  const settingsBtn = document.createElement('button');
  settingsBtn.type = 'button';
  settingsBtn.className = 'btn-card-action settings-trigger';
  settingsBtn.title = 'Widget settings';
  settingsBtn.setAttribute('aria-label', `Settings for ${label}`);
  settingsBtn.innerHTML = ICONS.settings;
  settingsBtn.addEventListener('click', () => openSidebar(card.id));
  actions.appendChild(settingsBtn);

  header.appendChild(heading);
  header.appendChild(actions);
  cardEl.appendChild(header);

  if (layout === 'grid') bindCardReorder(cardEl, header, card);

  // ---- Content ----
  const contentArea = document.createElement('div');
  contentArea.className = 'widget-content';
  const renderers = { clock: renderClock, rss: renderRss, sports: renderSports, countdown: renderCountdown, shortcuts: renderShortcuts };
  (renderers[card.type] || renderShortcuts)(contentArea, card);
  cardEl.appendChild(contentArea);
  watchOverflow(contentArea);
  return cardEl;
}

// Fades the bottom edge of a tile while there is more content to scroll to
const overflowResizeObserver = new ResizeObserver(entries => entries.forEach(e => updateOverflowFade(e.target)));
function updateOverflowFade(el) {
  el.classList.toggle('fade-bottom', el.scrollHeight - el.scrollTop - el.clientHeight > 4);
}
function watchOverflow(el) {
  el.addEventListener('scroll', () => updateOverflowFade(el), { passive: true });
  new MutationObserver(() => updateOverflowFade(el)).observe(el, { childList: true, subtree: true });
  overflowResizeObserver.observe(el);
}

// Free layout: saved size/position, user resizing and the old dock modes
function applyFreeGeometry(cardEl, card) {
  cardEl.style.setProperty('--card-width', typeof card.width === 'number' ? `${card.width}px` : (card.width || '320px'));
  if (card.scroll === 'disable') {
    cardEl.style.setProperty('--card-height', 'auto');
    cardEl.style.setProperty('--card-scroll', 'hidden');
  } else {
    cardEl.style.setProperty('--card-height', typeof card.height === 'number' ? `${card.height}px` : (card.height || 'auto'));
    cardEl.style.setProperty('--card-scroll', 'auto');
  }

  if ((card.dockMode || 'floating') === 'floating') {
    cardEl.style.left = card.left || '40px';
    cardEl.style.top = card.top || '20px';
  }

  let resizeTimeout;
  const resizeObserver = new ResizeObserver(() => {
    const newWidth = cardEl.offsetWidth;
    const newHeight = cardEl.offsetHeight;
    let changed = false;
    if (Math.abs(newWidth - (parseInt(card.width) || 0)) > 5 && newWidth > 100) { card.width = newWidth; changed = true; }
    if (card.scroll !== 'disable' && Math.abs(newHeight - (parseInt(card.height) || 0)) > 5 && newHeight > 50) { card.height = newHeight; changed = true; }
    if (changed) {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => { saveData(); }, 500);
    }
  });
  setTimeout(() => { if (cardEl.isConnected) resizeObserver.observe(cardEl); }, 200);
}

/* ---------- Grid layout: drag a tile by its header to reorder or move between columns ---------- */
function bindCardReorder(cardEl, header, card) {
  // Only arm native dragging from the header so text selection and links inside the tile keep working
  header.addEventListener('mousedown', (e) => {
    if (e.button === 0 && !e.target.closest('button')) cardEl.draggable = true;
  });
  cardEl.addEventListener('mouseup', () => { cardEl.draggable = false; });

  cardEl.addEventListener('dragstart', (e) => {
    reorderDragId = card.id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', card.id);
    cardEl.classList.add('is-dragging');
    document.getElementById('workspace').classList.add('is-dragging');
  });

  cardEl.addEventListener('dragend', () => {
    cardEl.draggable = false;
    reorderDragId = null;
    clearDropIndicators();
    cardEl.classList.remove('is-dragging');
    const ws = document.getElementById('workspace');
    if (ws) ws.classList.remove('is-dragging');
  });

  cardEl.addEventListener('dragover', (e) => {
    if (!reorderDragId || reorderDragId === card.id) return;
    e.preventDefault();
    e.stopPropagation();
    const before = isDropBefore(cardEl, e);
    if (!cardEl.classList.contains(before ? 'drop-before' : 'drop-after')) {
      clearDropIndicators();
      cardEl.classList.add(before ? 'drop-before' : 'drop-after');
    }
  });

  cardEl.addEventListener('drop', (e) => {
    if (!reorderDragId || reorderDragId === card.id) return;
    e.preventDefault();
    e.stopPropagation();
    moveCard(reorderDragId, card.id, isDropBefore(cardEl, e), cardEl.parentElement.dataset.column);
  });
}

function isDropBefore(cardEl, e) {
  const rect = cardEl.getBoundingClientRect();
  const vertical = cardEl.parentElement && cardEl.parentElement.dataset.column === 'side';
  return vertical ? e.clientY < rect.top + rect.height / 2 : e.clientX < rect.left + rect.width / 2;
}

// Dropping on empty space in a column moves the tile to the end of that column
function bindColumnDrop(column) {
  column.addEventListener('dragover', (e) => {
    if (!reorderDragId) return;
    e.preventDefault();
    clearDropIndicators();
    column.classList.add('drop-target');
  });
  column.addEventListener('dragleave', (e) => {
    if (!column.contains(e.relatedTarget)) column.classList.remove('drop-target');
  });
  column.addEventListener('drop', (e) => {
    if (!reorderDragId) return;
    e.preventDefault();
    moveCard(reorderDragId, null, false, column.dataset.column);
  });
}

function clearDropIndicators() {
  document.querySelectorAll('.drop-before, .drop-after, .drop-target').forEach(el => {
    el.classList.remove('drop-before', 'drop-after', 'drop-target');
  });
}

function moveCard(id, targetId, before, column) {
  const from = state.cards.findIndex(c => c.id === id);
  if (from < 0) return;
  const [moved] = state.cards.splice(from, 1);
  if (column === 'main' || column === 'side') moved.column = column;
  let to = targetId ? state.cards.findIndex(c => c.id === targetId) : -1;
  if (to < 0) to = state.cards.length;
  else if (!before) to += 1;
  state.cards.splice(to, 0, moved);
  reorderDragId = null;
  saveData();
  renderWorkspace();
}

// Keyboard-friendly alternative to drag and drop (sidebar buttons)
function moveCurrentCard(delta) {
  const card = state.cards.find(c => c.id === document.getElementById('settings-card-id').value);
  if (!card) return;
  const sameColumn = state.cards.filter(c => c.column === card.column);
  const target = sameColumn[sameColumn.indexOf(card) + delta];
  if (!target) return;
  const a = state.cards.indexOf(card);
  const b = state.cards.indexOf(target);
  state.cards[a] = target;
  state.cards[b] = card;
  saveData();
  renderWorkspace();
}

/* ---------- Left rail: list of widgets (click to jump to one) ---------- */
function renderRail() {
  const list = document.getElementById('rail-widget-list');
  if (!list) return;
  list.replaceChildren();
  if (!state.cards.length) {
    const empty = document.createElement('li');
    empty.className = 'rail-empty';
    empty.textContent = 'No widgets yet';
    list.appendChild(empty);
    return;
  }
  state.cards.forEach(card => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rail-item';
    const label = (card.title && card.title.trim()) || typeDefaults(card.type).label;
    btn.title = label;

    const icon = document.createElement('span');
    icon.className = 'rail-item-icon';
    const accent = ACCENTS.find(a => a.id === card.accent);
    if (accent && accent.hex) {
      icon.classList.add('accent');
      icon.style.background = accent.hex;
    }
    icon.innerHTML = ICONS[card.type] || ICONS.shortcuts;

    const text = document.createElement('span');
    text.className = 'rail-item-label';
    text.textContent = label;

    btn.appendChild(icon);
    btn.appendChild(text);
    btn.addEventListener('click', () => {
      const el = document.getElementById(card.id);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('pulse');
      void el.offsetWidth; // restart the animation
      el.classList.add('pulse');
    });
    li.appendChild(btn);
    list.appendChild(li);
  });
}

/* =========================================
   WIDGET RENDERERS
   ========================================= */
function note(text, className) {
  const div = document.createElement('div');
  div.className = className || 'muted-note';
  div.textContent = text;
  return div;
}

function renderClock(contentArea, card) {
  contentArea.classList.add('clock-widget', 'big-stat');
  const timeDiv = document.createElement('div'); timeDiv.className = 'clock-time';
  const dateDiv = document.createElement('div'); dateDiv.className = 'clock-date';
  const weatherDiv = document.createElement('div'); weatherDiv.className = 'weather-box';
  const caption = document.createElement('div'); caption.className = 'clock-caption';
  caption.append(dateDiv, weatherDiv);
  contentArea.append(timeDiv, caption);

  const timeFormat = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' });
  let lastShown = '';
  const updateTime = () => {
    const now = new Date();
    const parts = timeFormat.formatToParts(now);
    const main = parts.filter(p => p.type !== 'dayPeriod').map(p => p.value).join('').trim();
    const period = (parts.find(p => p.type === 'dayPeriod') || {}).value;
    const key = main + (period || '');
    if (key === lastShown) return;
    lastShown = key;
    timeDiv.textContent = main;
    if (period) {
      const small = document.createElement('small');
      small.textContent = period;
      timeDiv.appendChild(small);
    }
    dateDiv.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
  };

  const updateWeather = async () => {
    if (!(card.weatherKey && card.city)) {
      weatherDiv.replaceChildren(note('Add API Key & City in Settings'));
      return;
    }
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(card.city)}&appid=${encodeURIComponent(card.weatherKey)}&units=metric`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.main && data.weather) {
        const temp = document.createElement('span'); temp.className = 'temp';
        temp.textContent = `${Math.round(data.main.temp)}°C`;
        const feels = document.createElement('span'); feels.className = 'feels-like';
        feels.textContent = `Feels like ${Math.round(data.main.feels_like)}°C, ${data.weather[0].description}`;
        weatherDiv.replaceChildren(temp, feels);
      } else {
        weatherDiv.replaceChildren(note('City not found'));
      }
    } catch {
      weatherDiv.replaceChildren(note('Weather unavailable'));
    }
  };

  updateTime();
  updateWeather();
  activeIntervals.push(setInterval(updateTime, 1000));
  activeIntervals.push(setInterval(updateWeather, 600000));
}

function renderCountdown(contentArea, card) {
  contentArea.classList.add('countdown-widget', 'big-stat');

  const update = () => {
    if (!card.eventDate || !card.eventName) {
      contentArea.replaceChildren(note('Set Event Name & Date in Settings'));
      return;
    }
    const label = document.createElement('div'); label.className = 'count-label'; label.textContent = card.eventName;
    const value = document.createElement('div'); value.className = 'big-value';
    const caption = document.createElement('div'); caption.className = 'big-caption';

    const distance = new Date(card.eventDate).getTime() - Date.now();
    if (isNaN(distance)) {
      contentArea.replaceChildren(note('Check the event date in Settings'));
      return;
    }
    if (distance < 0) {
      value.textContent = '🎉';
      caption.textContent = 'Event reached!';
    } else {
      const days = Math.floor(distance / 86400000);
      const hours = Math.floor((distance % 86400000) / 3600000);
      const minutes = Math.floor((distance % 3600000) / 60000);
      const seconds = Math.floor((distance % 60000) / 1000);
      const unit = document.createElement('small');
      if (days > 0) {
        value.textContent = String(days);
        unit.textContent = days === 1 ? 'day' : 'days';
        caption.textContent = `${hours}h ${minutes}m ${seconds}s to go`;
      } else {
        value.textContent = String(hours);
        unit.textContent = 'h';
        caption.textContent = `${minutes}m ${seconds}s to go`;
      }
      value.appendChild(unit);
    }
    contentArea.replaceChildren(label, value, caption);
  };
  update();
  activeIntervals.push(setInterval(update, 1000));
}

function renderRss(contentArea, card) {
  contentArea.classList.add('rss-widget');
  if (!card.rssUrl) {
    contentArea.appendChild(note('Add a feed URL when creating the widget'));
    return;
  }
  contentArea.appendChild(note('Loading feed...'));
  fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(card.rssUrl)}`)
    .then(res => res.json())
    .then(data => {
      if (data.status !== 'ok') { contentArea.replaceChildren(note('Failed to load feed.', 'error-note')); return; }
      contentArea.replaceChildren();
      data.items.slice(0, 8).forEach(item => {
        const a = document.createElement('a'); a.className = 'rss-item'; a.target = '_blank'; a.rel = 'noopener noreferrer';
        const link = safeUrl(item.link);
        if (link) a.href = link;
        const titleEl = document.createElement('div'); titleEl.className = 'rss-title';
        titleEl.textContent = htmlToText(item.title); // feed titles may contain entities/markup: render as plain text
        const dateEl = document.createElement('div'); dateEl.className = 'rss-date';
        dateEl.textContent = new Date(item.pubDate).toLocaleDateString();
        a.append(titleEl, dateEl);
        contentArea.appendChild(a);
      });
    })
    .catch(() => { contentArea.replaceChildren(note('Network error.', 'error-note')); });
}

function renderSports(contentArea, card) {
  contentArea.classList.add('sports-widget');
  const leagueMap = {
    'fifa': 'soccer/fifa.world',
    'nba': 'basketball/nba',
    'nfl': 'football/nfl',
    'nhl': 'hockey/nhl',
    'epl': 'soccer/eng.1',
    'cricket/8039': 'cricket/8039',
    'cricket/10438': 'cricket/10438',
    'racing/f1': 'racing/f1'
  };

  const teamRow = (team, score) => {
    const logo = safeUrl(team.logo || (team.logos && team.logos[0] && team.logos[0].href));
    return `<div class="score-row">
        <span class="score-team">${logo ? `<img src="${escapeHtml(logo)}" alt="">` : ''}<span>${escapeHtml(team.abbreviation || team.name || 'TBD')}</span></span>
        <span class="score-value">${escapeHtml(score !== undefined ? score : '-')}</span>
      </div>`;
  };

  const update = async () => {
    const selection = card.sportsLeague || 'fifa';
    const endpoint = leagueMap[selection] || selection;
    const statusFilter = card.sportsStatus || 'all';
    try {
      const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${endpoint}/scoreboard`);
      const data = await res.json();
      let events = data.events || [];
      if (statusFilter !== 'all') events = events.filter(e => e.status?.type?.state === statusFilter);

      if (!events.length) {
        contentArea.replaceChildren(note('No games match this filter right now.'));
        return;
      }

      let html = '';
      events.slice(0, 6).forEach(event => {
        const comp = event.competitions?.[0] || {};
        const status = event.status?.type?.shortDetail || 'Upcoming';
        if (endpoint.includes('racing')) {
          html += `<div class="score-card"><div class="score-title">${escapeHtml(event.name || 'Racing event')}</div>`;
          const drivers = (comp.competitors || []).slice(0, 5);
          if (!drivers.length) html += '<div class="muted-note">No timing data yet.</div>';
          drivers.forEach((driver, idx) => {
            const athlete = driver.athlete || {};
            const img = safeUrl(athlete.headshot?.href || athlete.flag?.href);
            html += `<div class="score-row">
                <span class="score-team"><span class="score-pos">${escapeHtml(driver.status?.position || idx + 1)}</span>${img ? `<img src="${escapeHtml(img)}" alt="">` : ''}<span>${escapeHtml(athlete.shortName || athlete.displayName || 'Driver')}</span></span>
                <span class="score-value">${escapeHtml(driver.score || driver.time || '')}</span>
              </div>`;
          });
          html += `<div class="score-status">${escapeHtml(status)}</div></div>`;
        } else {
          const competitors = comp.competitors || [];
          const home = competitors.find(c => c.homeAway === 'home') || competitors[0] || {};
          const away = competitors.find(c => c.homeAway === 'away') || competitors[1] || {};
          html += `<div class="score-card">${teamRow(away.team || {}, away.score)}${teamRow(home.team || {}, home.score)}<div class="score-status">${escapeHtml(status)}</div></div>`;
        }
      });
      contentArea.innerHTML = html;
    } catch {
      contentArea.replaceChildren(note('Scores unavailable right now.', 'error-note'));
    }
  };
  update();
  activeIntervals.push(setInterval(update, 60000));
}

function renderShortcuts(contentArea, card) {
  contentArea.classList.add('app-grid');
  (card.shortcuts || []).forEach((sc, scIdx) => {
    const fallbackLetter = sc.name ? sc.name.charAt(0) : 'W';
    const appLink = document.createElement('a');
    appLink.className = 'app-icon';
    appLink.target = '_blank';
    appLink.rel = 'noopener noreferrer';
    const href = safeUrl(sc.url);
    if (href) appLink.href = href;

    const wrapper = document.createElement('div'); wrapper.className = 'icon-wrapper';
    const img = document.createElement('img'); img.alt = ''; img.src = getHighResIcon(sc.url);
    const fallback = document.createElement('div'); fallback.className = 'icon-letter-fallback';
    fallback.style.display = 'none'; fallback.style.color = getRandomColor(fallbackLetter); fallback.textContent = fallbackLetter;
    img.addEventListener('error', () => { img.style.display = 'none'; fallback.style.display = 'flex'; });
    wrapper.append(img, fallback);

    const label = document.createElement('span'); label.className = 'app-label'; label.textContent = sc.name;

    const deleteBadge = document.createElement('button');
    deleteBadge.type = 'button';
    deleteBadge.className = 'btn-delete-shortcut';
    deleteBadge.innerHTML = '&times;';
    deleteBadge.setAttribute('aria-label', `Remove ${sc.name || 'shortcut'}`);
    deleteBadge.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); card.shortcuts.splice(scIdx, 1); saveData(); renderWorkspace(); });

    appLink.append(deleteBadge, wrapper, label);
    contentArea.appendChild(appLink);
  });

  if (!(card.shortcuts || []).length) contentArea.appendChild(note('Use + above to add a shortcut'));
}

function getHighResIcon(targetUrl) {
  try {
    const url = new URL(chrome.runtime.getURL("/_favicon/"));
    url.searchParams.set("pageUrl", targetUrl); url.searchParams.set("size", "128");
    return url.toString();
  } catch {
    return '';
  }
}

/* =========================================
   SEARCH BAR: ENGINE / AI ASSISTANT PICKER
   ========================================= */
function getSearchEngine(id) {
  return SEARCH_ENGINES.find(e => e.id === id);
}

function getActiveSearchEngine() {
  return getSearchEngine(state.search && state.search.engine) || SEARCH_ENGINES[0];
}

function createEngineIcon(engine) {
  const holder = document.createElement('span');
  holder.className = 'engine-icon';
  if (!engine.home) {
    // Browser default: neutral magnifier since we don't know (and don't need to know) the user's engine
    holder.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
    return holder;
  }
  const img = document.createElement('img');
  img.alt = '';
  // Bundled logo so every user sees the right icon; Chrome's favicon cache only has sites they've visited
  img.src = engine.icon || getHighResIcon(engine.home);
  const letter = document.createElement('span');
  letter.className = 'engine-icon-letter';
  letter.style.color = getRandomColor(engine.name);
  letter.innerText = engine.name.charAt(0);
  letter.style.display = 'none';
  img.addEventListener('error', () => { img.style.display = 'none'; letter.style.display = 'flex'; });
  holder.appendChild(img);
  holder.appendChild(letter);
  return holder;
}

function renderSearchEngine() {
  const engine = getActiveSearchEngine();
  const iconSlot = document.getElementById('search-engine-icon');
  const input = document.getElementById('search-input');
  const btn = document.getElementById('search-engine-btn');
  if (!iconSlot || !input || !btn) return;

  iconSlot.replaceChildren(createEngineIcon(engine));
  input.placeholder = engine.placeholder || (engine.group === 'ai' ? `Ask ${engine.name}...` : `Search ${engine.name}...`);
  btn.title = `Searching with ${engine.name} - click to change`;
  btn.setAttribute('aria-label', `Search provider: ${engine.name}. Click to change.`);

  const menu = document.getElementById('search-engine-menu');
  if (!menu) return;
  menu.replaceChildren();
  Object.keys(SEARCH_GROUP_LABELS).forEach(group => {
    const heading = document.createElement('li');
    heading.className = 'engine-group-label';
    heading.setAttribute('role', 'presentation');
    heading.innerText = SEARCH_GROUP_LABELS[group];
    menu.appendChild(heading);

    SEARCH_ENGINES.filter(e => e.group === group).forEach(e => {
      const item = document.createElement('li');
      item.className = 'engine-option';
      item.setAttribute('role', 'option');
      item.tabIndex = -1;
      item.dataset.engine = e.id;
      item.setAttribute('aria-selected', String(e.id === engine.id));
      const name = document.createElement('span');
      name.innerText = e.name;
      item.appendChild(createEngineIcon(e));
      item.appendChild(name);
      menu.appendChild(item);
    });
  });
}

function setSearchMenuOpen(open) {
  const menu = document.getElementById('search-engine-menu');
  const btn = document.getElementById('search-engine-btn');
  menu.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
  if (open) {
    const selected = menu.querySelector('.engine-option[aria-selected="true"]') || menu.querySelector('.engine-option');
    if (selected) selected.focus();
  }
}

function selectSearchEngine(id) {
  if (!getSearchEngine(id)) return;
  state.search.engine = id;
  saveData();
  renderSearchEngine();
  setSearchMenuOpen(false);
  document.getElementById('search-input').focus();
}

function runSearch(query) {
  const engine = getActiveSearchEngine();
  if (engine.url) {
    window.location.assign(engine.url.replace('%s', encodeURIComponent(query)));
  } else if (chrome.search && chrome.search.query) {
    chrome.search.query({ text: query, disposition: 'CURRENT_TAB' });
  } else {
    window.location.assign(getSearchEngine('google').url.replace('%s', encodeURIComponent(query)));
  }
}

function bindSearchEvents() {
  const form = document.getElementById('search-form');
  const input = document.getElementById('search-input');
  const btn = document.getElementById('search-engine-btn');
  const menu = document.getElementById('search-engine-menu');
  const picker = document.getElementById('search-engine-picker');
  if (!form || !input || !btn || !menu || !picker) return;

  renderSearchEngine();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (query) runSearch(query);
  });

  btn.addEventListener('click', () => setSearchMenuOpen(menu.hidden));

  menu.addEventListener('click', (e) => {
    const option = e.target.closest('.engine-option');
    if (option) selectSearchEngine(option.dataset.engine);
  });

  menu.addEventListener('keydown', (e) => {
    const options = Array.from(menu.querySelectorAll('.engine-option'));
    const idx = options.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      options[(idx + step + options.length) % options.length].focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      options[e.key === 'Home' ? 0 : options.length - 1].focus();
    } else if ((e.key === 'Enter' || e.key === ' ') && idx >= 0) {
      e.preventDefault();
      selectSearchEngine(options[idx].dataset.engine);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      setSearchMenuOpen(false);
      if (e.key === 'Escape') btn.focus();
    }
  });

  document.addEventListener('mousedown', (e) => {
    if (!menu.hidden && !picker.contains(e.target)) setSearchMenuOpen(false);
  });
}

/* =========================================
   MODALS & WIDGET SETTINGS SIDEBAR
   ========================================= */
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.style.display = 'flex';
  const first = modal.querySelector('input:not([type="hidden"]):not([type="file"]), select, button');
  if (first) first.focus();
}
function closeModal(modalId) { document.getElementById(modalId).style.display = 'none'; }

function saveNewCard() {
  const title = document.getElementById('new-card-title').value;
  const type = document.getElementById('new-card-type').value;
  const rssUrl = document.getElementById('new-card-rss-url').value.trim();

  const card = createCard(type, title, type === 'rss' ? { rssUrl } : undefined);
  state.cards.push(card);
  saveData(); renderWorkspace();
  document.getElementById('new-card-title').value = '';
  document.getElementById('new-card-rss-url').value = '';
  closeModal('card-modal');
  const el = document.getElementById(card.id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function openAddLinkModal(cardId) { document.getElementById('target-card-id').value = cardId; openModal('link-modal'); }

function saveNewLink() {
  const card = state.cards.find(c => c.id === document.getElementById('target-card-id').value);
  const name = document.getElementById('new-link-name').value.trim();
  let url = document.getElementById('new-link-url').value.trim();
  if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url)) url = `https://${url}`; // "gmail.com" -> "https://gmail.com"
  if (card && url) {
    if (!Array.isArray(card.shortcuts)) card.shortcuts = [];
    card.shortcuts.push({ name: name || hostnameOf(url), url });
    saveData(); renderWorkspace();
  }
  document.getElementById('new-link-name').value = ''; document.getElementById('new-link-url').value = '';
  closeModal('link-modal');
}

function hostnameOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

function updateSwatches(accentId) {
  document.querySelectorAll('#accent-swatches .swatch').forEach(sw => {
    sw.setAttribute('aria-checked', String(sw.dataset.accent === accentId));
  });
}

function openSidebar(cardId) {
  const card = state.cards.find(c => c.id === cardId);
  if (!card) return;
  const isGrid = state.theme.layout === 'grid';

  document.getElementById('settings-card-id').value = cardId;
  document.getElementById('style-title').value = card.title || '';
  document.getElementById('style-accent').value = card.accent;
  updateSwatches(card.accent);
  document.getElementById('style-size').value = card.size;
  document.getElementById('style-column').value = card.column;
  document.getElementById('style-dock-mode').value = card.dockMode || 'floating';
  document.getElementById('style-tint-color').value = card.tint || '#ffffff';
  document.getElementById('style-blur').value = card.blur !== undefined ? card.blur : 16;
  document.getElementById('style-radius').value = card.radius !== undefined ? card.radius : 22;
  document.getElementById('style-depth').value = card.depth !== undefined ? card.depth : 2;
  document.getElementById('style-scroll').value = card.scroll || 'enable';
  document.getElementById('style-icon-size').value = card.iconSize || 48;
  document.getElementById('style-font-size').value = card.fontSize || 14;

  document.getElementById('style-weather-key').value = card.weatherKey || '';
  document.getElementById('style-city').value = card.city || '';
  document.getElementById('style-sports-league').value = card.sportsLeague || 'fifa';
  document.getElementById('style-sports-status').value = card.sportsStatus || 'all';
  document.getElementById('style-event-name').value = card.eventName || '';
  document.getElementById('style-event-date').value = card.eventDate || '';

  document.getElementById('settings-grid-layout').style.display = isGrid ? '' : 'none';
  document.getElementById('settings-free-layout').style.display = isGrid ? 'none' : '';
  document.getElementById('btn-sidebar-add-link').style.display = card.type === 'shortcuts' ? 'block' : 'none';
  document.getElementById('settings-weather').style.display = card.type === 'clock' ? '' : 'none';
  document.getElementById('settings-sports').style.display = card.type === 'sports' ? '' : 'none';
  document.getElementById('settings-countdown').style.display = card.type === 'countdown' ? '' : 'none';

  document.getElementById('settings-sidebar').classList.add('active');
}

function closeSidebar() { document.getElementById('settings-sidebar').classList.remove('active'); }

function applyGUIChanges() {
  const card = state.cards.find(c => c.id === document.getElementById('settings-card-id').value);
  if (!card) return;

  const oldScroll = card.scroll;
  const val = (id) => document.getElementById(id).value;

  card.title = val('style-title');
  card.accent = ACCENTS.some(a => a.id === val('style-accent')) ? val('style-accent') : card.accent;
  if (TILE_SIZES.includes(val('style-size'))) card.size = val('style-size');
  if (val('style-column') === 'main' || val('style-column') === 'side') card.column = val('style-column');
  card.dockMode = val('style-dock-mode');
  card.tint = val('style-tint-color');
  card.blur = parseInt(val('style-blur'));
  card.radius = parseInt(val('style-radius'));
  card.depth = parseInt(val('style-depth'));
  card.scroll = val('style-scroll');
  card.iconSize = parseInt(val('style-icon-size'));
  card.fontSize = parseInt(val('style-font-size'));

  card.weatherKey = val('style-weather-key');
  card.city = val('style-city');
  card.sportsLeague = val('style-sports-league');
  card.sportsStatus = val('style-sports-status');
  card.eventName = val('style-event-name');
  card.eventDate = val('style-event-date');

  if (card.scroll === 'disable' && oldScroll !== 'disable') card.height = 'auto';

  saveData();
  // Typing in a field fires on every keystroke; re-render once the user pauses instead of refetching feeds each key
  clearTimeout(guiRenderTimer);
  guiRenderTimer = setTimeout(renderWorkspace, 200);
}

function deleteCurrentCard() {
  state.cards = state.cards.filter(c => c.id !== document.getElementById('settings-card-id').value);
  saveData(); renderWorkspace(); closeSidebar();
}

/* =========================================
   HELPERS
   ========================================= */
function getShadowForDepth(level) {
  const shadows = {
    1: '0 2px 8px rgba(0,0,0,0.12)',
    2: '0 8px 24px rgba(0,0,0,0.18)',
    3: '0 14px 34px rgba(0,0,0,0.24)',
    4: '0 20px 44px rgba(0,0,0,0.30)',
    5: '0 28px 60px rgba(0,0,0,0.38)'
  };
  return shadows[level] || shadows[2];
}
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function rgbToHex(rgba) {
  if (!rgba || !rgba.startsWith('rgba')) return '#121212';
  const parts = rgba.match(/\d+/g);
  if (!parts || parts.length < 3) return '#121212';
  return `#${parseInt(parts[0]).toString(16).padStart(2,'0')}${parseInt(parts[1]).toString(16).padStart(2,'0')}${parseInt(parts[2]).toString(16).padStart(2,'0')}`;
}
// Escapes text before it is placed inside an HTML template, so data from feeds/APIs
// (or an imported backup) is always shown as text and never interpreted as markup.
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

// Only allows http(s) links/images from remote data; anything else (javascript:, data:, etc.) becomes ''.
function safeUrl(value) {
  try {
    const url = new URL(String(value));
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

// Converts an HTML snippet to plain text using an inert document (no scripts run, no images load).
function htmlToText(value) {
  return new DOMParser().parseFromString(String(value ?? ''), 'text/html').body.textContent || '';
}

function getRandomColor(str) {
  let hash = 0; for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const colors = ['#34c759', '#007aff', '#af52de', '#ff9500', '#ff3b30', '#5ac8fa'];
  return colors[Math.abs(hash) % colors.length];
}
