/**
 * menubar.js – Top Menu Bar Logic
 * =================================
 * Live clock, active-app name updates, menu dropdowns,
 * and right-click integration.
 */

window.Menubar = {
  clockInterval: null,

  init() {
    this._startClock();
    this._bindMenus();
    this._bindIndicators();
  },

  // ─── Live Clock ───────────────────────────────────────────────────────────
  _startClock() {
    const update = () => {
      const now = new Date();
      const dateEl  = document.getElementById('menubar-date');
      const clockEl = document.getElementById('menubar-clock');

      if (dateEl) {
        dateEl.textContent = now.toLocaleDateString('en-US', {
          weekday: 'short', month: 'short', day: 'numeric'
        });
      }
      if (clockEl) {
        const isMobile = window.innerWidth <= 768;
        clockEl.textContent = isMobile
          ? now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
          : now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
      }
    };
    update();
    this.clockInterval = setInterval(update, 1000);
  },

  // ─── Dropdown Menus ───────────────────────────────────────────────────────
  _bindMenus() {
    let backdrop = document.getElementById('menubar-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'menubar-backdrop';
      backdrop.className = 'menubar-backdrop';
      document.body.appendChild(backdrop);
    }

    const closeAll = () => {
      document.querySelectorAll('.menubar-item').forEach(x => x.classList.remove('active'));
      const mobileBtn = document.getElementById('menubar-mobile-btn');
      if (mobileBtn) mobileBtn.classList.remove('active');
      backdrop.classList.remove('active');
    };

    backdrop.addEventListener('click', closeAll);
    backdrop.addEventListener('touchstart', (e) => {
      e.preventDefault();
      closeAll();
    }, { passive: false });

    // Toggle desktop dropdown on click
    document.querySelectorAll('.menubar-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasActive = item.classList.contains('active');
        document.querySelectorAll('.menubar-item').forEach(x => x.classList.remove('active'));
        const mobileBtn = document.getElementById('menubar-mobile-btn');
        if (mobileBtn) mobileBtn.classList.remove('active');
        if (!wasActive) {
          item.classList.add('active');
          backdrop.classList.add('active');
        } else {
          backdrop.classList.remove('active');
        }
      });
    });

    // Mobile trigger button toggle and accordion
    const mobileBtn = document.getElementById('menubar-mobile-btn');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', (e) => {
        if (e.target.closest('.mobile-menu-dropdown')) return;
        e.stopPropagation();
        const wasActive = mobileBtn.classList.contains('active');
        closeAll();
        if (!wasActive) {
          mobileBtn.classList.add('active');
          backdrop.classList.add('active');
        }
      });

      mobileBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const wasActive = mobileBtn.classList.contains('active');
          closeAll();
          if (!wasActive) {
            mobileBtn.classList.add('active');
            backdrop.classList.add('active');
          }
        } else if (e.key === 'Escape') {
          closeAll();
        }
      });

      mobileBtn.querySelectorAll('.mobile-menu-header').forEach(header => {
        header.addEventListener('click', (e) => {
          e.stopPropagation();
          const group = header.closest('.mobile-menu-group');
          if (!group) return;
          const wasOpen = group.classList.contains('open');
          mobileBtn.querySelectorAll('.mobile-menu-group').forEach(g => {
            if (g !== group) g.classList.remove('open');
          });
          group.classList.toggle('open', !wasOpen);
        });
      });
    }

    // Close on outside click (click + touch fallback)
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.menubar-item') && !e.target.closest('#menubar-mobile-btn')) closeAll();
    });
    document.addEventListener('touchstart', (e) => {
      if (!e.target.closest('.menubar-item') && !e.target.closest('#menubar-mobile-btn')) closeAll();
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll();
    });

    // Dropdown item actions (both desktop and mobile)
    document.querySelectorAll('.menu-dropdown-item[data-action]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAll();
        this._handleMenuAction(item.dataset.action);
      });
    });
  },

  // ─── Menu action handler ──────────────────────────────────────────────────
  _handleMenuAction(action) {
    switch (action) {
      case 'about-mac':
        this._showAboutMac();
        break;
      case 'control-center':
        window.ControlCenter?.toggle();
        break;
      case 'launchpad':
        window.Launchpad?.toggle();
        break;
      case 'sleep':
      case 'lock':
        this._showLockScreen();
        break;
      case 'restart':
        this._simulateRestart();
        break;
      case 'dark-mode':
        this.toggleTheme();
        break;
      case 'quit':
        window.WM?.windows.forEach((_, id) => window.WM.close(id));
        break;
      case 'new-window':
        window.WM?.open('finder');
        break;
      case 'new-folder':
        window.Notifications?.push('Files', 'New Folder created on Desktop', '📁');
        break;
      case 'spotlight':
        window.Spotlight?.show();
        break;
      case 'wallpaper':
        window.Desktop?.cycleWallpaper();
        break;
      case 'win-minimize':
        if (window.WM?.activeId) window.WM.minimize(window.WM.activeId);
        break;
      case 'win-zoom':
        if (window.WM?.activeId) window.WM.maximize(window.WM.activeId);
        break;
      case 'edit-undo':
      case 'edit-redo':
      case 'edit-selectall':
        window.Notifications?.push('Edit', 'Action processed in active application', '✏️');
        break;
      case 'help-contact':
        window.WM?.open('contact');
        break;
    }
  },

  // ─── Lock / Sleep Screen ──────────────────────────────────────────────────
  _showLockScreen() {
    const existing = document.getElementById('lock-screen');
    if (existing) return;

    const lock = document.createElement('div');
    lock.id = 'lock-screen';
    lock.style.cssText = `
      position:fixed;inset:0;z-index:999999;
      background:rgba(0,0,0,0.85);backdrop-filter:blur(40px);-webkit-backdrop-filter:blur(40px);
      display:flex;flex-direction:column;align-items:center;justify-content:center;
      color:#fff;cursor:pointer;animation:fadeIn 0.3s ease forwards;
    `;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
    const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    lock.innerHTML = `
      <div style="font-size:72px;font-weight:200;letter-spacing:-0.02em;margin-bottom:8px;">${timeStr}</div>
      <div style="font-size:18px;color:rgba(255,255,255,0.7);margin-bottom:48px;">${dateStr}</div>
      <div style="width:84px;height:84px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,0.3);box-shadow:0 8px 24px rgba(0,0,0,0.5);margin-bottom:14px;background:#1e293b;">
        <img src="${window.CONFIG?.personal?.avatar || 'assets/images/avatar.svg'}" style="width:100%;height:100%;object-fit:cover;" onerror="this.outerHTML='<span style=\\'font-size:48px;display:flex;align-items:center;justify-content:center;height:100%;\\'>👨‍💻</span>';" />
      </div>
      <div style="font-size:16px;font-weight:600;margin-bottom:6px;">${window.CONFIG?.personal?.name || 'Don Savio Thomas'}</div>
      <div style="font-size:12px;color:rgba(255,255,255,0.5);margin-top:20px;padding:8px 18px;background:rgba(255,255,255,0.1);border-radius:20px;border:1px solid rgba(255,255,255,0.15);">
        Click anywhere or press Enter to unlock
      </div>
    `;

    document.body.appendChild(lock);

    const unlock = () => {
      lock.style.transition = 'opacity 0.3s ease';
      lock.style.opacity = '0';
      setTimeout(() => lock.remove(), 300);
      document.removeEventListener('keydown', onKey);
    };

    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') unlock();
    };

    lock.addEventListener('click', unlock);
    document.addEventListener('keydown', onKey);
  },

  // ─── Simulate Restart ─────────────────────────────────────────────────────
  _simulateRestart() {
    const screen = document.createElement('div');
    screen.style.cssText = `
      position:fixed;inset:0;z-index:999999;
      background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;
      color:#fff;transition:opacity 0.5s ease;
    `;
    screen.innerHTML = `
      <div style="font-size:68px;margin-bottom:28px;">🐧</div>
      <div style="width:160px;height:4px;background:rgba(255,255,255,0.2);border-radius:2px;overflow:hidden;">
        <div style="width:0%;height:100%;background:#e95420;border-radius:2px;animation:progressFill 1.8s ease-in-out forwards;"></div>
      </div>
    `;
    document.body.appendChild(screen);
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  },

  // ─── About System ─────────────────────────────────────────────────────────
  _showAboutMac() {
    const existing = document.getElementById('about-mac-modal');
    if (existing) { existing.remove(); return; }

    const modal = document.createElement('div');
    modal.id = 'about-mac-modal';
    modal.style.cssText = `
      position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      z-index:99999;width:390px;
      background:rgba(36,36,38,0.97);backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);
      border:1px solid rgba(255,255,255,0.14);border-radius:14px;
      box-shadow:0 24px 72px rgba(0,0,0,0.65);overflow:hidden;
    `;
    modal.innerHTML = `
      <div style="padding:28px;text-align:center;">
        <div style="font-size:64px;margin-bottom:10px;">🐧</div>
        <div style="font-size:20px;font-weight:700;color:#fff;margin-bottom:4px;">Savio OS</div>
        <div style="font-size:13px;color:#e95420;font-weight:600;margin-bottom:4px;">Ubuntu 24.04 LTS · GNOME 46</div>
        <div style="font-size:12px;color:rgba(255,255,255,0.48);margin-bottom:18px;">Linux-inspired Portfolio Desktop</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left;font-size:12px;margin-bottom:20px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:12px;">
          <span style="color:rgba(255,255,255,0.45);">User</span><span style="color:#fff;">Don Savio Thomas</span>
          <span style="color:rgba(255,255,255,0.45);">Kernel</span><span style="color:#fff;">Linux 6.8.0-generic</span>
          <span style="color:rgba(255,255,255,0.45);">Desktop</span><span style="color:#fff;">GNOME / Yaru Dark</span>
          <span style="color:rgba(255,255,255,0.45);">Shell</span><span style="color:#fff;">bash 5.2</span>
          <span style="color:rgba(255,255,255,0.45);">Memory</span><span style="color:#fff;">${navigator.deviceMemory || '16'} GB</span>
        </div>
        <button onclick="this.closest('#about-mac-modal').remove()"
          style="padding:8px 26px;background:#e95420;border:none;border-radius:8px;color:#fff;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer;">
          Close
        </button>
      </div>
    `;
    document.body.appendChild(modal);
    // Close on outside click
    setTimeout(() => {
      document.addEventListener('click', (e) => {
        if (!modal.contains(e.target)) modal.remove();
      }, { once: true });
    }, 100);
  },

  // ─── Indicator clicks ─────────────────────────────────────────────────────
  _bindIndicators() {
    // Control Center (desktop button or mobile right bubble)
    document.getElementById('cc-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      window.ControlCenter?.toggle();
    });

    document.querySelector('.menubar-bubble.menubar-right')?.addEventListener('click', (e) => {
      e.stopPropagation();
      window.ControlCenter?.toggle();
    });

    // Spotlight via menu bar icon
    document.getElementById('spotlight-btn')?.addEventListener('click', () => {
      window.Spotlight?.show();
    });

    // Theme toggle
    document.getElementById('theme-btn')?.addEventListener('click', () => {
      this.toggleTheme();
    });

    // Notification center
    document.getElementById('notif-btn')?.addEventListener('click', () => {
      window.Notifications?.show();
    });
  },

  // ─── Dark / Light mode toggle ─────────────────────────────────────────────
  toggleTheme() {
    const html = document.documentElement;
    const isDark = html.dataset.theme !== 'light';
    html.dataset.theme = isDark ? 'light' : 'dark';
    this.updateThemeIcon();
  },

  updateThemeIcon() {
    const btn = document.getElementById('theme-btn');
    if (btn) {
      const isDark = document.documentElement.dataset.theme !== 'light';
      btn.textContent = isDark ? '☀️' : '🌙';
    }
  },
};
