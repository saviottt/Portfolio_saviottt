/**
 * dock.js – Linux Ubuntu Left Vertical Dock
 * ===========================================
 * Tooltips, running indicators, launch pulse animation.
 */

window.Dock = {
  dockEl: null,
  items:  [],

  init() {
    this.dockEl = document.getElementById('dock');
    if (!this.dockEl) return;

    this._render();
    this._bindLaunch();
  },

  // ─── Render dock icons ────────────────────────────────────────────────────
  _render() {
    if (!this.dockEl) return;
    const C = window.CONFIG;

    this.dockEl.innerHTML = C.dockApps.map((app) => {
      const isTrash     = app.id === 'trash';
      const isLauncher  = app.id === 'launchpad';

      return `
        ${isTrash ? '<div class="dock-spacer"></div><div class="dock-separator"></div>' : ''}
        <div class="dock-item" data-app="${app.id}" data-name="${app.name}">
          <div class="dock-icon" id="dock-icon-${app.id}">
            ${isLauncher ? this._getLauncherIcon() : this._getIcon(app)}
          </div>
          <div class="dock-indicator"></div>
          <div class="dock-tooltip">${app.name}</div>
        </div>
      `;
    }).join('');
  },

  // ─── GNOME 9-dot Show Applications Icon ───────────────────────────────────
  _getLauncherIcon() {
    return `
      <svg viewBox="0 0 24 24" width="24" height="24" fill="rgba(255,255,255,0.9)" style="width:24px;height:24px;">
        <circle cx="5" cy="5" r="2"/>
        <circle cx="12" cy="5" r="2"/>
        <circle cx="19" cy="5" r="2"/>
        <circle cx="5" cy="12" r="2"/>
        <circle cx="12" cy="12" r="2"/>
        <circle cx="19" cy="12" r="2"/>
        <circle cx="5" cy="19" r="2"/>
        <circle cx="12" cy="19" r="2"/>
        <circle cx="19" cy="19" r="2"/>
      </svg>
    `;
  },

  // ─── Icon HTML (SVG-based for key apps, emoji fallback) ───────────────────
  _getIcon(app) {
    return `<img src="assets/icons/${app.id}.svg" alt="${app.name}" draggable="false" style="width:100%;height:100%;object-fit:contain;border-radius:22%;" onerror="this.onerror=null;this.parentElement.innerHTML='<span style=\\'font-size:36px;line-height:1;\\'>${app.emoji}</span>';" />`;
  },

  // ─── Launch on Click ─────────────────────────────────────────────────────
  _bindLaunch() {
    document.addEventListener('click', (e) => {
      const item = e.target.closest('.dock-item');
      if (!item || !this.dockEl.contains(item)) return;

      const appId = item.dataset.app;

      // Bounce animation
      item.classList.remove('bouncing');
      void item.offsetWidth;
      item.classList.add('bouncing');
      item.addEventListener('animationend', () => item.classList.remove('bouncing'), { once: true });

      // Special: launchpad
      if (appId === 'launchpad') {
        window.Launchpad?.toggle();
        return;
      }

      // Special: trash
      if (appId === 'trash') {
        window.WM?.open('trash');
        return;
      }

      // Open (or restore minimized) app window
      window.WM?.open(appId);
    });
  },
};

/**
 * notifications.js – Toast Notification System
 */
window.Notifications = {
  container: null,

  init() {
    this.container = document.getElementById('notification-center');
  },

  push(title, body, icon = '🔔') {
    if (!this.container) return;

    const toast = document.createElement('div');
    toast.className = 'notification-toast';
    toast.innerHTML = `
      <div class="notif-icon">${icon}</div>
      <div>
        <div class="notif-title">${title}</div>
        <div class="notif-body">${body}</div>
      </div>
    `;
    this.container.appendChild(toast);

    // Click to dismiss
    toast.addEventListener('click', () => this._dismiss(toast));

    // Auto-dismiss after 4s
    setTimeout(() => this._dismiss(toast), 4000);
  },

  _dismiss(toast) {
    toast.classList.add('hiding');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  },
};
