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

// Identifies writes made by this tab so storage change events from other tabs can be told apart.
const TAB_ID = (crypto.randomUUID && crypto.randomUUID()) || `tab-${Date.now()}-${Math.random()}`;

let state = normalizeState({});

let activeIntervals = [];
let activeDragCard = null;
let dragStartX, dragStartY, initialCardX, initialCardY;

// Wallpaper pipeline bookkeeping (see applyWallpaper)
const STATIC_WALLPAPER_URL = 'wallpapers/default.jpg';
let appliedWallpaperSrc;
let wallpaperRequestId = 0;

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  bindGlobalEvents();
  bindSearchEvents();
  bindStorageSync();
});

// Fills in any fields missing from older saved/imported states so the rest of the code can rely on them.
function normalizeState(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  s.theme = Object.assign({
    menuBg: 'rgba(18, 18, 18, 0.8)',
    wallpaper: null,
    workspaceName: 'My Workspace',
    workspaceIcon: '🎯'
  }, s.theme || {});
  s.search = Object.assign({ engine: 'default' }, s.search || {});
  if (!getSearchEngine(s.search.engine)) s.search.engine = 'default';
  s.cards = Array.isArray(s.cards) ? s.cards : [];
  s.cards.forEach(c => {
    if(!c.type) c.type = 'shortcuts';
    if(!c.scroll) c.scroll = 'enable';
    if(!c.iconSize) c.iconSize = 48;
    if(!c.fontSize) c.fontSize = 14;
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

function createDefaultCards() {
  state.cards = [
    {
      id: 'card-' + Date.now(),
      title: 'Google Applications',
      type: 'shortcuts',
      dockMode: 'floating',
      tint: '#ffffff',
      blur: 16,
      radius: 16,
      depth: 2,
      scroll: 'enable',
      iconSize: 48,
      fontSize: 14,
      width: 300,
      height: 180,
      left: '50px',
      top: '50px',
      shortcuts: [
        { name: 'Search', url: 'https://google.com' },
        { name: 'Gmail', url: 'https://mail.google.com' }
      ]
    }
  ];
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
    document.documentElement.style.setProperty('--menu-bg', state.theme.menuBg);
    const menuBgColorEl = document.getElementById('menu-bg-color');
    if (menuBgColorEl) menuBgColorEl.value = rgbToHex(state.theme.menuBg);
    const metaTheme = document.getElementById('theme-color-meta');
    if (metaTheme) metaTheme.setAttribute('content', rgbToHex(state.theme.menuBg));
  }
  applyWallpaper(state.theme.wallpaper);
  const removeWallpaperBtn = document.getElementById('btn-remove-wallpaper');
  if (removeWallpaperBtn) removeWallpaperBtn.style.display = state.theme.wallpaper ? 'block' : 'none';
  renderSearchEngine();

  const logoTextEl = document.getElementById('workspace-logo-text');
  if (logoTextEl) logoTextEl.innerText = state.theme.workspaceName || 'My Workspace';
  
  const logoIconEl = document.getElementById('workspace-logo-icon');
  if (logoIconEl) logoIconEl.innerText = state.theme.workspaceIcon || '🎯';
  
  const wsNameEl = document.getElementById('settings-workspace-name');
  if (wsNameEl) wsNameEl.value = state.theme.workspaceName || '';
  
  const wsIconEl = document.getElementById('settings-workspace-icon');
  if (wsIconEl) wsIconEl.value = state.theme.workspaceIcon || '';
}

function bindGlobalEvents() {
  document.getElementById('btn-trigger-global-settings').addEventListener('click', () => openModal('global-settings-modal'));
  document.getElementById('btn-close-global-settings').addEventListener('click', () => closeModal('global-settings-modal'));

  document.getElementById('btn-open-create-card').addEventListener('click', () => {
    closeModal('global-settings-modal');
    openModal('card-modal');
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

  const styleInputs = [
    'style-title', 'style-dock-mode', 'style-tint-color', 'style-blur', 
    'style-radius', 'style-depth', 'style-scroll', 'style-icon-size', 'style-font-size',
    'style-weather-key', 'style-city', 'style-sports-league', 'style-sports-status', 'style-event-name', 'style-event-date'
  ];
  styleInputs.forEach(id => {
    const el = document.getElementById(id);
    if(el) el.addEventListener('input', applyGUIChanges);
  });

  const settingsWsName = document.getElementById('settings-workspace-name');
  if (settingsWsName) {
    settingsWsName.addEventListener('input', (e) => { state.theme.workspaceName = e.target.value; saveData(); applyGlobalStyles(); });
  }
  
  const settingsWsIcon = document.getElementById('settings-workspace-icon');
  if (settingsWsIcon) {
    settingsWsIcon.addEventListener('input', (e) => { state.theme.workspaceIcon = e.target.value; saveData(); applyGlobalStyles(); });
  }
  
  const menuBgColor = document.getElementById('menu-bg-color');
  if (menuBgColor) {
    menuBgColor.addEventListener('input', (e) => { state.theme.menuBg = hexToRgba(e.target.value, 0.8); saveData(); applyGlobalStyles(); });
  }
  
  const wallpaperUpload = document.getElementById('wallpaper-upload');
  if (wallpaperUpload) {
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
  }

  const removeWallpaper = document.getElementById('btn-remove-wallpaper');
  if (removeWallpaper) {
    removeWallpaper.addEventListener('click', () => {
      state.theme.wallpaper = null;
      saveData(); applyGlobalStyles();
    });
  }

  document.getElementById('btn-export-data').addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "workspace_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  });

  const importDataEl = document.getElementById('btn-import-data');
  if (importDataEl) {
    importDataEl.addEventListener('change', (e) => {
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
        } catch (err) {
          alert("Error parsing backup file.");
        }
      };
      reader.readAsText(file);
      e.target.value = ''; 
    });
  }

  document.getElementById('btn-reset-data').addEventListener('click', () => {
    if (confirm("Are you sure? This will delete all custom cards and reset your workspace.")) {
      chrome.storage.local.clear(() => location.reload());
    }
  });

  document.addEventListener('mousemove', (e) => {
    if (!activeDragCard) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    activeDragCard.element.style.left = `${initialCardX + dx}px`;
    activeDragCard.element.style.top = `${initialCardY + dy}px`;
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

function renderWorkspace() {
  const workspace = document.getElementById('workspace');
  if (!workspace) return;
  workspace.innerHTML = '';
  activeIntervals.forEach(clearInterval);
  activeIntervals = [];

  state.cards.forEach((card) => {
    const cardEl = document.createElement('div');
    cardEl.className = `card ${card.dockMode}`;
    cardEl.id = card.id;

    cardEl.style.setProperty('--card-bg', hexToRgba(card.tint || '#ffffff', 0.08));
    cardEl.style.setProperty('--card-blur', `${card.blur || 16}px`);
    cardEl.style.setProperty('--card-radius', `${card.radius || 16}px`);
    cardEl.style.setProperty('--card-width', typeof card.width === 'number' ? `${card.width}px` : card.width);
    cardEl.style.setProperty('--card-font-size', `${card.fontSize || 14}px`);
    
    if (card.scroll === 'disable') {
      cardEl.style.setProperty('--card-height', 'auto');
      cardEl.style.setProperty('--card-scroll', 'hidden');
    } else {
      cardEl.style.setProperty('--card-height', typeof card.height === 'number' ? `${card.height}px` : card.height || 'auto');
      cardEl.style.setProperty('--card-scroll', 'auto');
    }
    
    cardEl.style.setProperty('--icon-width', `${card.iconSize || 48}px`);

    if (card.dockMode === 'floating') {
      cardEl.style.left = card.left || '50px';
      cardEl.style.top = card.top || '50px';
    }

    const depth = card.depth !== undefined ? card.depth : 2;
    cardEl.style.setProperty('--card-shadow', getShadowForDepth(depth));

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
    setTimeout(() => { try { resizeObserver.observe(cardEl); } catch (e) {} }, 200);

    const header = document.createElement('div');
    const isTitleEmpty = !card.title || card.title.trim() === '';
    header.className = `card-header ${isTitleEmpty ? 'empty-title' : ''}`;
    header.innerHTML = `
      <div style="display: flex; align-items: center;">
        <div class="drag-handle" title="Drag to freely position">⠿</div>
        <h4 class="card-title">${isTitleEmpty ? '' : escapeHtml(card.title)}</h4>
      </div>
      <div class="card-actions">
        <button class="btn-card-action settings-trigger" title="Settings">⚙️</button>
      </div>
    `;

    const dragHandle = header.querySelector('.drag-handle');
    dragHandle.addEventListener('mousedown', (e) => {
      if (card.dockMode !== 'floating') return;
      activeDragCard = { element: cardEl, cardData: card };
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      initialCardX = cardEl.offsetLeft;
      initialCardY = cardEl.offsetTop;
      cardEl.style.zIndex = '1000';
      document.body.style.userSelect = 'none';
    });

    header.querySelector('.settings-trigger').addEventListener('click', () => openSidebar(card.id));
    cardEl.appendChild(header);

    const contentArea = document.createElement('div');
    contentArea.className = 'widget-content';

    if (card.type === 'clock') {
      contentArea.className += ' clock-widget';
      const timeDiv = document.createElement('div'); timeDiv.className = 'clock-time';
      const dateDiv = document.createElement('div'); dateDiv.className = 'clock-date';
      const weatherDiv = document.createElement('div'); weatherDiv.className = 'weather-box';
      weatherDiv.style.marginTop = '10px';
      weatherDiv.style.textAlign = 'center';
      
      contentArea.appendChild(timeDiv); 
      contentArea.appendChild(dateDiv);
      contentArea.appendChild(weatherDiv);

      const updateTime = () => {
        const now = new Date();
        timeDiv.innerText = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        dateDiv.innerText = now.toLocaleDateString([], {weekday: 'long', month: 'short', day: 'numeric'});
      };

      const updateWeather = async () => {
        if (card.weatherKey && card.city) {
          try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(card.city)}&appid=${encodeURIComponent(card.weatherKey)}&units=metric`;
            const response = await fetch(url);
            const data = await response.json();
            if (data.main && data.weather) {
              weatherDiv.innerHTML = `
                <div class="temp" style="font-size: 1.5rem; font-weight: bold;">${Math.round(data.main.temp)}°C</div>
                <div class="feels-like" style="font-size: 0.85rem; opacity: 0.8;">Feels like ${Math.round(data.main.feels_like)}°C, ${escapeHtml(data.weather[0].description)}</div>
              `;
            } else {
              weatherDiv.innerHTML = `<div style="font-size: 0.8rem; opacity: 0.5;">City not found</div>`;
            }
          } catch (e) {
            weatherDiv.innerHTML = `<div style="font-size: 0.8rem; opacity: 0.5;">Weather Error</div>`;
          }
        } else {
            weatherDiv.innerHTML = `<div style="font-size: 0.8rem; opacity: 0.5;">Add API Key & City in Settings</div>`;
        }
      };

      updateTime();
      updateWeather();
      activeIntervals.push(setInterval(updateTime, 1000));
      activeIntervals.push(setInterval(updateWeather, 600000)); 
      
    } else if (card.type === 'rss') {
      contentArea.className += ' rss-widget';
      if(card.rssUrl) {
        contentArea.innerHTML = '<div style="font-size:0.8rem; opacity:0.6;">Loading feed...</div>';
        fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(card.rssUrl)}`)
          .then(res => res.json())
          .then(data => {
            if(data.status === 'ok') {
              contentArea.innerHTML = '';
              data.items.slice(0, 5).forEach(item => {
                const a = document.createElement('a'); a.className = 'rss-item'; a.target = '_blank'; a.rel = 'noopener noreferrer';
                const link = safeUrl(item.link);
                if (link) a.href = link;
                const titleEl = document.createElement('div'); titleEl.className = 'rss-title';
                titleEl.textContent = htmlToText(item.title); // feed titles may contain entities/markup: render as plain text
                const dateEl = document.createElement('div'); dateEl.className = 'rss-date';
                dateEl.textContent = new Date(item.pubDate).toLocaleDateString();
                a.appendChild(titleEl); a.appendChild(dateEl);
                contentArea.appendChild(a);
              });
            } else { contentArea.innerHTML = '<div style="font-size:0.8rem; color: #ff3b30;">Failed to load feed.</div>'; }
          }).catch(() => { contentArea.innerHTML = '<div style="font-size:0.8rem; color: #ff3b30;">Network Error.</div>'; });
      }

    } else if (card.type === 'sports') {
      contentArea.className += ' sports-widget';
      const wrapperDiv = document.createElement('div');
      wrapperDiv.style.overflowY = 'auto';
      wrapperDiv.style.height = '100%';
      wrapperDiv.style.paddingRight = '5px';
      contentArea.appendChild(wrapperDiv);

      const updateSports = async () => {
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
        
        const selection = card.sportsLeague || 'fifa';
        const endpoint = leagueMap[selection] || selection;
        const statusFilter = card.sportsStatus || 'all';
        
        try {
          const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${endpoint}/scoreboard`);
          const data = await res.json();
          
          let html = '';
          let validEvents = data.events || [];
          
          if (statusFilter !== 'all') {
            validEvents = validEvents.filter(e => e.status?.type?.state === statusFilter);
          }
          
          if (validEvents.length === 0) {
            html += `<div style="font-size:0.8rem; opacity:0.6; text-align:center; padding-top: 10px;">No games match this filter right now.</div>`;
          } else {
            if (endpoint.includes('racing')) {
              validEvents.slice(0, 5).forEach(event => {
                const comp = event.competitions?.[0] || {};
                const topDrivers = (comp.competitors || []).slice(0, 5); 
                const status = event.status?.type?.shortDetail || 'Upcoming';
                
                html += `<div style="background:rgba(0,0,0,0.2); border-radius:8px; padding:10px; margin-bottom:10px; font-size:0.85rem; border:1px solid rgba(255,255,255,0.05);">
                           <div style="font-weight:bold; margin-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:5px;">${escapeHtml(event.name || 'Racing Event')}</div>`;
                
                if (topDrivers.length === 0) {
                   html += `<div style="font-size:0.75rem; opacity:0.6; padding: 4px 0;">No live timing/grid data available yet.</div>`;
                } else {
                  topDrivers.forEach((driver, idx) => {
                    const athlete = driver.athlete || {};
                    const pos = driver.status?.position || (idx + 1);
                    const athleteImg = safeUrl(athlete.headshot?.href || athlete.flag?.href);
                    
                    html += `
                      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                        <span style="display:flex; align-items:center; gap:8px;">
                           <span style="opacity:0.7; width:15px; text-align:right; font-size: 0.75rem;">${escapeHtml(pos)}.</span>
                           <img src="${escapeHtml(athleteImg)}" style="width:16px; height:16px; object-fit:contain; border-radius:50%; display:${athleteImg ? 'block' : 'none'};">
                           <span style="font-weight:600;">${escapeHtml(athlete.shortName || athlete.displayName || 'Driver')}</span>
                        </span>
                        <span>${escapeHtml(driver.score || driver.time || '')}</span>
                      </div>
                    `;
                  });
                }
                html += `<div style="font-size:0.7rem; color:#aaa; text-align:right; margin-top:6px;">${escapeHtml(status)}</div></div>`;
              });
            } else {
              validEvents.slice(0, 5).forEach(event => {
                const comp = event.competitions?.[0] || {};
                const home = (comp.competitors || []).find(c => c.homeAway === 'home') || (comp.competitors || [])[0] || {};
                const away = (comp.competitors || []).find(c => c.homeAway === 'away') || (comp.competitors || [])[1] || {};
                
                const homeTeam = home.team || {};
                const awayTeam = away.team || {};
                
                const homeLogo = safeUrl(homeTeam.logo || homeTeam.logos?.[0]?.href);
                const awayLogo = safeUrl(awayTeam.logo || awayTeam.logos?.[0]?.href);
                
                const status = event.status?.type?.shortDetail || 'Upcoming';

                html += `
                  <div style="background:rgba(0,0,0,0.2); border-radius:8px; padding:10px; margin-bottom:10px; font-size:0.85rem; border:1px solid rgba(255,255,255,0.05);">
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                      <span style="display:flex; align-items:center; gap:8px;">
                         <img src="${escapeHtml(awayLogo)}" style="width:16px; height:16px; object-fit:contain; display:${awayLogo ? 'block' : 'none'};">
                         ${escapeHtml(awayTeam.abbreviation || awayTeam.name || 'TBD')}
                      </span>
                      <span style="font-weight:bold;">${escapeHtml(away.score !== undefined ? away.score : '-')}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                      <span style="display:flex; align-items:center; gap:8px;">
                         <img src="${escapeHtml(homeLogo)}" style="width:16px; height:16px; object-fit:contain; display:${homeLogo ? 'block' : 'none'};">
                         ${escapeHtml(homeTeam.abbreviation || homeTeam.name || 'TBD')}
                      </span>
                      <span style="font-weight:bold;">${escapeHtml(home.score !== undefined ? home.score : '-')}</span>
                    </div>
                    <div style="font-size:0.7rem; color:#aaa; text-align:right;">${escapeHtml(status)}</div>
                  </div>
                `;
              });
            }
          }
          wrapperDiv.innerHTML = html;
        } catch(e) {
          wrapperDiv.innerHTML = `<div style="font-size:0.8rem; opacity:0.6; color:#ff3b30;">Data Error: Format mismatch</div>`;
        }
      };
      updateSports();
      activeIntervals.push(setInterval(updateSports, 60000));

    } else if (card.type === 'countdown') {
      contentArea.className += ' countdown-widget';
      const wrapperDiv = document.createElement('div');
      wrapperDiv.style.display = 'flex';
      wrapperDiv.style.flexDirection = 'column';
      wrapperDiv.style.justifyContent = 'center';
      wrapperDiv.style.height = '100%';
      contentArea.appendChild(wrapperDiv);

      const updateCountdown = () => {
        if (!card.eventDate || !card.eventName) {
          wrapperDiv.innerHTML = '<div style="font-size:0.8rem; opacity:0.6; text-align:center;">Set Event Name & Date in Settings</div>';
          return;
        }
        
        const target = new Date(card.eventDate).getTime();
        const now = new Date().getTime();
        const distance = target - now;

        if (distance < 0) {
          wrapperDiv.innerHTML = `
            <div style="text-align:center; font-weight:bold; font-size:1.1rem; margin-bottom:10px;">${escapeHtml(card.eventName)}</div>
            <div style="text-align:center; color:#ff3b30; font-size:1.5rem; font-weight:bold;">Event Reached!</div>
          `;
          return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        wrapperDiv.innerHTML = `
          <div style="text-align:center; font-weight:bold; font-size:1.1rem; margin-bottom:15px;">${escapeHtml(card.eventName)}</div>
          <div style="display:flex; justify-content:space-around; text-align:center;">
            <div><div style="font-size:1.8rem; font-weight:bold;">${days}</div><div style="font-size:0.7rem; opacity:0.7; text-transform:uppercase;">Days</div></div>
            <div><div style="font-size:1.8rem; font-weight:bold;">${hours}</div><div style="font-size:0.7rem; opacity:0.7; text-transform:uppercase;">Hrs</div></div>
            <div><div style="font-size:1.8rem; font-weight:bold;">${minutes}</div><div style="font-size:0.7rem; opacity:0.7; text-transform:uppercase;">Min</div></div>
            <div><div style="font-size:1.8rem; font-weight:bold;">${seconds}</div><div style="font-size:0.7rem; opacity:0.7; text-transform:uppercase;">Sec</div></div>
          </div>
        `;
      };
      updateCountdown();
      activeIntervals.push(setInterval(updateCountdown, 1000));
    
    } else {
      contentArea.className += ' app-grid';
      (card.shortcuts || []).forEach((sc, scIdx) => {
        const fallbackLetter = sc.name ? sc.name.charAt(0) : 'W';
        const appLink = document.createElement('a'); appLink.href = sc.url; appLink.className = 'app-icon'; appLink.target = '_blank';
        
        const wrapper = document.createElement('div'); wrapper.className = 'icon-wrapper';
        const img = document.createElement('img'); img.src = getHighResIcon(sc.url);
        const fallback = document.createElement('div'); fallback.className = 'icon-letter-fallback';
        fallback.style.display = 'none'; fallback.style.color = getRandomColor(fallbackLetter); fallback.innerText = fallbackLetter;

        img.addEventListener('error', () => { img.style.display = 'none'; fallback.style.display = 'flex'; });

        wrapper.appendChild(img); wrapper.appendChild(fallback);
        const label = document.createElement('span'); label.className = 'app-label'; label.innerText = sc.name;

        const deleteBadge = document.createElement('button'); deleteBadge.className = 'btn-delete-shortcut'; deleteBadge.innerHTML = '&times;';
        deleteBadge.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); card.shortcuts.splice(scIdx, 1); saveData(); renderWorkspace(); });
        
        appLink.appendChild(deleteBadge); appLink.appendChild(wrapper); appLink.appendChild(label); contentArea.appendChild(appLink);
      });
    }
    cardEl.appendChild(contentArea);
    workspace.appendChild(cardEl);
  });
}

function getHighResIcon(targetUrl) {
  try {
    const url = new URL(chrome.runtime.getURL("/_favicon/"));
    url.searchParams.set("pageUrl", targetUrl); url.searchParams.set("size", "128"); 
    return url.toString();
  } catch (e) {
    return `https://icons.duckduckgo.com/ip3/${new URL(targetUrl).hostname}.ico`;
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

function openModal(modalId) { document.getElementById(modalId).style.display = 'flex'; }
function closeModal(modalId) { document.getElementById(modalId).style.display = 'none'; }

function saveNewCard() {
  const title = document.getElementById('new-card-title').value;
  const type = document.getElementById('new-card-type').value;
  const rssUrl = document.getElementById('new-card-rss-url').value;

  state.cards.push({
    id: 'card-' + Date.now(), title, type, dockMode: 'floating', tint: '#ffffff', blur: 16, 
    radius: 16, depth: 2, scroll: 'enable', iconSize: 48, fontSize: 14, width: 300, height: 180, 
    left: '100px', top: '150px', shortcuts: [], rssUrl
  });

  saveData(); renderWorkspace();
  document.getElementById('new-card-title').value = ''; closeModal('card-modal');
}

function openAddLinkModal(cardId) { document.getElementById('target-card-id').value = cardId; openModal('link-modal'); }

function saveNewLink() {
  const card = state.cards.find(c => c.id === document.getElementById('target-card-id').value);
  if (card && card.shortcuts) {
    card.shortcuts.push({ name: document.getElementById('new-link-name').value, url: document.getElementById('new-link-url').value });
    saveData(); renderWorkspace();
  }
  document.getElementById('new-link-name').value = ''; document.getElementById('new-link-url').value = '';
  closeModal('link-modal');
}

function openSidebar(cardId) {
  const card = state.cards.find(c => c.id === cardId);
  if (!card) return;

  document.getElementById('settings-card-id').value = cardId;
  document.getElementById('style-title').value = card.title || '';
  document.getElementById('style-dock-mode').value = card.dockMode || 'floating';
  document.getElementById('style-tint-color').value = card.tint || '#ffffff';
  document.getElementById('style-blur').value = card.blur !== undefined ? card.blur : 16;
  document.getElementById('style-radius').value = card.radius !== undefined ? card.radius : 16;
  document.getElementById('style-depth').value = card.depth !== undefined ? card.depth : 2;
  document.getElementById('style-scroll').value = card.scroll || 'enable';
  document.getElementById('style-icon-size').value = card.iconSize || 48;
  document.getElementById('style-font-size').value = card.fontSize || 14;

  document.getElementById('style-weather-key').value = card.weatherKey || '';
  document.getElementById('style-city').value = card.city || '';
  
  const sportsLeagueEl = document.getElementById('style-sports-league');
  if(sportsLeagueEl) sportsLeagueEl.value = card.sportsLeague || 'fifa';
  
  const sportsStatusEl = document.getElementById('style-sports-status');
  if(sportsStatusEl) sportsStatusEl.value = card.sportsStatus || 'all';

  document.getElementById('style-event-name').value = card.eventName || '';
  document.getElementById('style-event-date').value = card.eventDate || '';

  document.getElementById('btn-sidebar-add-link').style.display = card.type === 'shortcuts' ? 'block' : 'none';
  document.getElementById('settings-weather').style.display = card.type === 'clock' ? 'block' : 'none';
  document.getElementById('settings-sports').style.display = card.type === 'sports' ? 'block' : 'none';
  document.getElementById('settings-countdown').style.display = card.type === 'countdown' ? 'block' : 'none';

  document.getElementById('settings-sidebar').classList.add('active');
}

function closeSidebar() { document.getElementById('settings-sidebar').classList.remove('active'); }

function applyGUIChanges() {
  const card = state.cards.find(c => c.id === document.getElementById('settings-card-id').value);
  if (!card) return;

  const oldScroll = card.scroll;

  card.title = document.getElementById('style-title').value;
  card.dockMode = document.getElementById('style-dock-mode').value;
  card.tint = document.getElementById('style-tint-color').value;
  card.blur = parseInt(document.getElementById('style-blur').value);
  card.radius = parseInt(document.getElementById('style-radius').value);
  card.depth = parseInt(document.getElementById('style-depth').value);
  card.scroll = document.getElementById('style-scroll').value;
  card.iconSize = parseInt(document.getElementById('style-icon-size').value);
  card.fontSize = parseInt(document.getElementById('style-font-size').value);
  
  card.weatherKey = document.getElementById('style-weather-key').value;
  card.city = document.getElementById('style-city').value;
  
  const sportsEl = document.getElementById('style-sports-league');
  if(sportsEl) card.sportsLeague = sportsEl.value;

  const statusEl = document.getElementById('style-sports-status');
  if(statusEl) card.sportsStatus = statusEl.value;

  const eventNameEl = document.getElementById('style-event-name');
  if(eventNameEl) card.eventName = eventNameEl.value;
  
  const eventDateEl = document.getElementById('style-event-date');
  if(eventDateEl) card.eventDate = eventDateEl.value;

  if (card.scroll === 'disable' && oldScroll !== 'disable') card.height = 'auto';

  saveData(); renderWorkspace();
}

function deleteCurrentCard() {
  state.cards = state.cards.filter(c => c.id !== document.getElementById('settings-card-id').value);
  saveData(); renderWorkspace(); closeSidebar();
}

function getShadowForDepth(level) {
  const shadows = { 1: '0 1px 3px rgba(0,0,0,0.12)', 2: '0 3px 6px rgba(0,0,0,0.16)', 3: '0 10px 20px rgba(0,0,0,0.19)', 4: '0 14px 28px rgba(0,0,0,0.25)', 5: '0 19px 38px rgba(0,0,0,0.30)' };
  return shadows[level] || shadows[2];
}
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function rgbToHex(rgba) {
  if (!rgba || !rgba.startsWith('rgba')) return '#ffffff';
  const parts = rgba.match(/\d+/g);
  if (!parts || parts.length < 3) return '#ffffff';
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