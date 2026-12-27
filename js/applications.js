/**
 * applications.js – App Content Renderers
 * =========================================
 * Each function renders the HTML content of an application window.
 * Called by main.js in response to the 'app:render' custom event.
 */

// ─── App window size configs ─────────────────────────────────────────────────
window.APP_CONFIGS = {
  finder:   { title: 'Files',    width: 820, height: 560 },
  projects: { title: 'Projects', width: 760, height: 640 },
  terminal: { title: 'Terminal', width: 700, height: 460 },
  vscode:   { title: 'Visual Studio Code', width: 900, height: 600 },
  safari:   { title: 'Browser',  width: 820, height: 580 },
  resume:   { title: 'Resume.pdf', width: 780, height: 720 },
  contact:  { title: 'Contact',  width: 540, height: 480 },
  github:   { title: 'GitHub',   width: 500, height: 400 },
};

// ─── Dispatch table: appId → render function ─────────────────────────────────
const RENDERERS = {
  finder:   renderFinder,
  projects: renderProjects,
  terminal: renderTerminal,
  vscode:   renderVSCode,
  safari:   renderSafari,
  resume:   renderResume,
  contact:  renderContact,
  github:   renderGitHub,
  launchpad: () => { window.Launchpad?.toggle(); },
  trash:    renderTrash,
};

// Listen for app:render events from WindowManager
window.addEventListener('app:render', ({ detail: { id, appId, el } }) => {
  const contentEl = document.getElementById(`${id}-content`);
  if (!contentEl) return;

  const renderer = RENDERERS[appId];
  if (renderer) renderer(contentEl, id);
});

/* ════════════════════════════════════════════════════════════════════════════
   FILES (Nautilus / Yaru Icons)
   ════════════════════════════════════════════════════════════════════════════ */
const YARU_ICONS = {
  folderSmall: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex-shrink:0;"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  homeSmall: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex-shrink:0;"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  pcSmall: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex-shrink:0;"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  githubSmall: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="display:block;flex-shrink:0;"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.8c.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10.01 10.01 0 0 0 22 12c0-5.52-4.48-10-10-10z"/></svg>`,
  folderLarge: `<svg width="48" height="48" viewBox="0 0 64 64" fill="none" style="display:block;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.45));"><path d="M6 15C6 12.2386 8.23858 10 11 10H23L28 16H53C55.7614 16 58 18.2386 58 21V49C58 51.7614 55.7614 54 53 54H11C8.23858 54 6 51.7614 6 49V15Z" fill="#c94015"/><rect x="10" y="19" width="44" height="10" rx="2" fill="#e8e6e1"/><rect x="6" y="21" width="52" height="33" rx="5" fill="#e95420"/><rect x="6" y="21" width="52" height="2" rx="1" fill="#ffffff" opacity="0.22"/></svg>`,
};

function renderFinder(el, winId) {
  const C = window.CONFIG;
  const folders = [
    { name: 'Projects', icon: '📁', color: '#0a84ff', items: C.projects.map(p => ({ name: p.name, subtitle: p.subtitle, icon: p.icon || '🚀', type: 'project', url: p.github || (p.demo !== '#' ? p.demo : 'https://github.com/saviottt'), data: p })) },
    { name: 'Skills',   icon: '📁', color: '#30d158', items: Object.entries(C.skills).map(([k,v]) => ({ name: k, icon: '📋', type: 'skill', data: v })) },
    { name: 'Education',icon: '📁', color: '#ffd60a', items: C.education.map(e => ({ name: e.degree, icon: '🎓', type: 'edu', data: e })) },
    { name: 'Personal', icon: '📁', color: '#ff9f0a', items: [{ name: 'Resume.pdf', icon: '📄', type: 'resume' }, { name: 'Portfolio', icon: '🌐', type: 'safari' }, { name: 'GitHub', icon: '🐙', type: 'github' }] },
  ];

  let currentFolder = null;
  let viewMode = 'grid';

  const render = () => {
    el.innerHTML = `
      <div class="finder-layout">
        <div class="finder-sidebar">
          <div class="finder-sidebar-section">
            <div class="finder-sidebar-label">Favorites</div>
            <div class="finder-sidebar-item ${currentFolder===null?'active':''}" data-home="true">
              <span class="fi-icon">${YARU_ICONS.homeSmall}</span> Home
            </div>
            ${folders.map((f,i) => `
              <div class="finder-sidebar-item ${currentFolder?.name===f.name?'active':''}" data-fi="${i}">
                <span class="fi-icon">${YARU_ICONS.folderSmall}</span> ${f.name}
              </div>
            `).join('')}
          </div>
          <div class="finder-sidebar-section">
            <div class="finder-sidebar-label">Locations</div>
            <div class="finder-sidebar-item" data-loc="mac"><span class="fi-icon">${YARU_ICONS.pcSmall}</span> Savio's PC</div>
            <div class="finder-sidebar-item" data-loc="github"><span class="fi-icon">${YARU_ICONS.githubSmall}</span> GitHub</div>
          </div>
        </div>
        <div class="finder-content">
          <div class="finder-toolbar">
            <button class="toolbar-btn finder-back-btn" id="${winId}-back" title="Back to Home" style="font-size:14px;padding:3px 8px;cursor:pointer;">←</button>
            <div class="view-toggle">
              <div class="view-btn ${viewMode==='grid'?'active':''}" data-view="grid" title="Grid View">⊞</div>
              <div class="view-btn ${viewMode==='list'?'active':''}" data-view="list" title="List View">☰</div>
            </div>
            <input class="finder-search" placeholder="Search" id="${winId}-search" />
            <span style="color:var(--text-secondary);font-size:12px;cursor:pointer;" id="${winId}-path" title="Click to go Home">${currentFolder ? '/ ' + currentFolder.name : '/ Home'}</span>
          </div>
          <div id="${winId}-main" style="flex:1;overflow:auto;">
            ${renderFinderHome(folders, viewMode)}
          </div>
        </div>
      </div>
    `;

    // Sidebar clicks
    el.querySelectorAll('[data-fi]').forEach(item => {
      item.addEventListener('click', () => {
        currentFolder = folders[+item.dataset.fi];
        el.querySelectorAll('.finder-sidebar-item').forEach(x => x.classList.remove('active'));
        item.classList.add('active');
        updateFinderContent();
      });
    });

    el.querySelector('[data-home]')?.addEventListener('click', () => {
      currentFolder = null;
      el.querySelectorAll('.finder-sidebar-item').forEach(x => x.classList.remove('active'));
      el.querySelector('[data-home]')?.classList.add('active');
      updateFinderContent();
    });

    el.querySelector('[data-loc="mac"]')?.addEventListener('click', () => {
      currentFolder = null;
      updateFinderContent();
    });

    el.querySelector('[data-loc="github"]')?.addEventListener('click', () => {
      window.open(C.social.github, '_blank');
    });

    // Back button
    el.querySelector(`#${winId}-back`)?.addEventListener('click', () => {
      currentFolder = null;
      el.querySelectorAll('.finder-sidebar-item').forEach(x => x.classList.remove('active'));
      el.querySelector('[data-home]')?.classList.add('active');
      updateFinderContent();
    });

    // Breadcrumb path click
    el.querySelector(`#${winId}-path`)?.addEventListener('click', () => {
      currentFolder = null;
      updateFinderContent();
    });

    // View toggle
    el.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        viewMode = btn.dataset.view;
        el.querySelectorAll('.view-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewMode));
        updateFinderContent();
      });
    });

    // Search
    const searchInput = el.querySelector(`#${winId}-search`);
    searchInput?.addEventListener('input', () => { updateFinderContent(searchInput.value); });
    
    bindItemEvents();
  };

  const bindItemEvents = () => {
    const main = el.querySelector(`#${winId}-main`);
    if (!main) return;

    // Folder opening (double-click on desktop, single-tap on mobile)
    main.querySelectorAll('[data-folder-name]').forEach(fEl => {
      const openFolder = () => {
        const fName = fEl.dataset.folderName;
        const target = folders.find(f => f.name.toLowerCase() === fName.toLowerCase());
        if (target) {
          currentFolder = target;
          el.querySelectorAll('.finder-sidebar-item').forEach(x => {
            x.classList.toggle('active', x.textContent.trim().toLowerCase().includes(target.name.toLowerCase()));
          });
          updateFinderContent();
        }
      };

      fEl.addEventListener('dblclick', openFolder);
      if (('ontouchstart' in window) || window.innerWidth <= 768) {
        fEl.addEventListener('click', openFolder);
      }
    });

    // File and project links
    main.querySelectorAll('[data-file-type]').forEach(fEl => {
      const type = fEl.dataset.fileType;
      const url  = fEl.dataset.url;

      const openItem = (e) => {
        if (type === 'project' && url) {
          window.open(url, '_blank');
          if (e) e.preventDefault();
        } else if (type === 'project') {
          window.WM?.open('projects');
          if (e) e.preventDefault();
        } else if (type === 'skill' || type === 'edu') {
          window.WM?.open('terminal');
          if (e) e.preventDefault();
        } else if (type === 'resume') {
          window.WM?.open('resume');
          if (e) e.preventDefault();
        } else if (type === 'safari') {
          window.WM?.open('safari');
          if (e) e.preventDefault();
        } else if (type === 'github') {
          window.open(C.social.github, '_blank');
          if (e) e.preventDefault();
        }
      };

      // Direct single click/tap on project link opens the project
      fEl.addEventListener('click', (e) => {
        if (type === 'project' && url) {
          openItem(e);
        } else if (('ontouchstart' in window) || window.innerWidth <= 768) {
          openItem(e);
        }
      });

      fEl.addEventListener('dblclick', (e) => {
        openItem(e);
      });
    });
  };

  const updateFinderContent = (query = '') => {
    const main = el.querySelector(`#${winId}-main`);
    const path = el.querySelector(`#${winId}-path`);
    if (!main) return;

    if (!currentFolder) {
      main.innerHTML = renderFinderHome(folders, viewMode, query);
      if (path) path.textContent = '/ Home';
    } else {
      const items = query
        ? currentFolder.items.filter(i => i.name.toLowerCase().includes(query.toLowerCase()))
        : currentFolder.items;
      if (path) path.textContent = `/ ${currentFolder.name}`;
      main.innerHTML = viewMode === 'grid' ? renderFinderGrid(items) : renderFinderList(items);
    }

    bindItemEvents();
  };

  render();
}

function renderFinderHome(folders, viewMode, query = '') {
  const filtered = query ? folders.filter(f => f.name.toLowerCase().includes(query.toLowerCase())) : folders;
  if (viewMode === 'list') {
    return `
      <div class="finder-list">
        <div class="finder-list-header">
          <div>Name</div><div>Items</div><div>Kind</div>
        </div>
        ${filtered.map(f => `
          <div class="finder-list-row" data-folder-name="${f.name}">
            <div class="finder-list-name"><span class="file-icon">${YARU_ICONS.folderSmall}</span>${f.name}</div>
            <div class="finder-list-size">${f.items.length} items</div>
            <div class="finder-list-date">Folder</div>
          </div>
        `).join('')}
      </div>`;
  }
  return `<div class="finder-grid">${filtered.map(f => `
    <div class="finder-file" data-folder-name="${f.name}" title="Double-click to open folder">
      <div class="finder-file-icon">${YARU_ICONS.folderLarge}</div>
      <div class="finder-file-name">${f.name}</div>
    </div>`).join('')}
  </div>`;
}

function renderFinderGrid(items) {
  return `<div class="finder-grid">${items.map(item => {
    const isLink = Boolean(item.url);
    const tag = isLink ? 'a' : 'div';
    const hrefAttr = isLink ? `href="${item.url}" target="_blank" rel="noopener"` : '';
    const badge = isLink ? '<span class="finder-alias-badge">↗</span>' : '';
    const titleText = isLink
      ? `Click to open ${item.name} (${item.url})`
      : 'Double-click to open';

    return `
      <${tag} class="finder-file ${isLink ? 'finder-link-file' : ''}"
        ${hrefAttr}
        data-file-type="${item.type || 'generic'}"
        data-url="${item.url || ''}"
        data-name="${item.name}"
        title="${titleText}">
        <div class="finder-file-icon">
          ${item.icon}
          ${badge}
        </div>
        <div class="finder-file-name">${item.name}</div>
        ${item.subtitle ? `<div class="finder-file-sub">${item.subtitle}</div>` : ''}
      </${tag}>
    `;
  }).join('')}
  </div>`;
}

function renderFinderList(items) {
  return `
    <div class="finder-list">
      <div class="finder-list-header">
        <div>Name</div><div>Kind</div><div>Link / Details</div>
      </div>
      ${items.map(item => {
        const isLink = Boolean(item.url);
        const tag = isLink ? 'a' : 'div';
        const hrefAttr = isLink ? `href="${item.url}" target="_blank" rel="noopener"` : '';
        const titleText = isLink ? `Click to open ${item.name} (${item.url})` : 'Double-click to open';
        const kindLabel = isLink ? 'Web Link ↗' : (item.type ? item.type.toUpperCase() : 'Document');
        const detailLabel = item.url ? item.url.replace(/^https?:\/\//, '') : (item.subtitle || '—');

        return `
          <${tag} class="finder-list-row ${isLink ? 'finder-link-row' : ''}"
            ${hrefAttr}
            data-file-type="${item.type || 'generic'}"
            data-url="${item.url || ''}"
            data-name="${item.name}"
            title="${titleText}">
            <div class="finder-list-name">
              <span class="file-icon">${item.icon}</span>
              <span>${item.name}</span>
              ${isLink ? '<span class="finder-link-tag">↗</span>' : ''}
            </div>
            <div class="finder-list-date">${kindLabel}</div>
            <div class="finder-list-size" style="color:var(--accent-blue);text-overflow:ellipsis;overflow:hidden;white-space:nowrap;">${detailLabel}</div>
          </${tag}>
        `;
      }).join('')}
    </div>`;
}

/* ════════════════════════════════════════════════════════════════════════════
   PROJECTS
   ════════════════════════════════════════════════════════════════════════════ */
function renderProjects(el) {
  const C = window.CONFIG;
  el.classList.add('scrollable');
  el.innerHTML = `
    <div class="projects-app selectable">
      <div>
        <div class="projects-header">🚀 Projects</div>
        <div class="projects-sub">A showcase of my work in AI, DevOps, and Software Engineering</div>
      </div>
      ${C.projects.map(p => `
        <div class="project-card">
          <div class="project-card-top">
            <a class="project-emoji" href="${p.github}" target="_blank" rel="noopener" title="Open ${p.name} repository" style="background:${p.color}22;border:1px solid ${p.color}44;text-decoration:none;">
              ${p.icon}
            </a>
            <div>
              <a class="project-title-link" href="${p.github}" target="_blank" rel="noopener" title="Open ${p.name} repository">
                <span class="project-title">${p.name}</span> <span class="ext-icon" style="font-size:12px;opacity:0.7;">↗</span>
              </a>
              <div class="project-subtitle">${p.subtitle}</div>
              <span class="project-status ${p.status === 'Completed' ? 'status-completed' : 'status-progress'}">
                ${p.status === 'Completed' ? '✓' : '⏳'} ${p.status}
              </span>
            </div>
          </div>
          <div class="project-desc">${p.description}</div>
          <div class="project-tech">
            ${p.tech.map(t => `<span class="tech-badge">${t}</span>`).join('')}
          </div>
          <div class="project-links">
            <a class="proj-link github" href="${p.github}" target="_blank">
              🐙 View on GitHub
            </a>
            ${p.demo !== '#' ? `<a class="proj-link demo" href="${p.demo}" target="_blank">🌐 Live Demo</a>` : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

/* ════════════════════════════════════════════════════════════════════════════
   TERMINAL  (delegated to terminal.js)
   ════════════════════════════════════════════════════════════════════════════ */
function renderTerminal(el, winId) {
  if (window.TerminalApp) {
    window.TerminalApp.render(el, winId);
  }
}

/* ════════════════════════════════════════════════════════════════════════════
   VS CODE
   ════════════════════════════════════════════════════════════════════════════ */
function renderVSCode(el) {
  const files = {
    'skills.py': generatePythonSkills(),
    'portfolio.js': generateJSPortfolio(),
    'Dockerfile': generateDockerfile(),
    'setup.sh': generateShellScript(),
    'README.md': generateReadme(),
  };

  const fileIcons = {
    'skills.py':     '🐍',
    'portfolio.js':  '🟡',
    'Dockerfile':    '🐳',
    'setup.sh':      '📜',
    'README.md':     '📝',
  };

  let activeFile = 'skills.py';

  const renderContent = () => {
    el.innerHTML = `
      <div class="vscode-app">
        <div class="vscode-activity">
          <div class="vscode-act-btn active" title="Explorer">📁</div>
          <div class="vscode-act-btn" title="Search">🔍</div>
          <div class="vscode-act-btn" title="Source Control">⎇</div>
          <div class="vscode-act-btn" title="Extensions">🧩</div>
        </div>
        <div class="vscode-explorer">
          <div class="vscode-explorer-title">Explorer</div>
          <div style="padding:0 0 4px 8px;font-size:11px;color:rgba(255,255,255,0.4);letter-spacing:0.04em;">📂 SAVIO-OS</div>
          ${Object.keys(files).map(f => `
            <div class="vscode-file ${f===activeFile?'active':''}" data-vf="${f}">
              <span class="vscode-file-icon">${fileIcons[f]||'📄'}</span>${f}
            </div>
          `).join('')}
        </div>
        <div class="vscode-editor-area">
          <div class="vscode-tabs" id="vscode-tabs">
            ${Object.keys(files).map(f => `
              <div class="vscode-tab ${f===activeFile?'active':''}" data-vt="${f}">
                ${fileIcons[f]||'📄'} ${f}
              </div>
            `).join('')}
          </div>
          <div class="vscode-code selectable" id="vscode-code-area">
            ${files[activeFile]}
          </div>
          <div class="vscode-statusbar">
            <span>⎇ main · ${activeFile}</span>
            <div class="vscode-statusbar-right">
              <span>Ln 1, Col 1</span>
              <span>UTF-8</span>
              <span>${activeFile.endsWith('.py') ? 'Python' : activeFile.endsWith('.js') ? 'JavaScript' : activeFile.endsWith('.sh') ? 'Shell' : 'Text'}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // File explorer clicks
    el.querySelectorAll('[data-vf]').forEach(item => {
      item.addEventListener('click', () => {
        activeFile = item.dataset.vf;
        el.querySelectorAll('.vscode-file').forEach(x => x.classList.toggle('active', x.dataset.vf === activeFile));
        el.querySelectorAll('.vscode-tab').forEach(x => x.classList.toggle('active', x.dataset.vt === activeFile));
        const codeArea = el.querySelector('#vscode-code-area');
        if (codeArea) codeArea.innerHTML = files[activeFile];
        const sb = el.querySelector('.vscode-statusbar');
        if (sb) sb.querySelector('span').textContent = `⎇ main · ${activeFile}`;
      });
    });

    // Tab clicks
    el.querySelectorAll('[data-vt]').forEach(tab => {
      tab.addEventListener('click', () => {
        activeFile = tab.dataset.vt;
        el.querySelectorAll('.vscode-tab').forEach(x => x.classList.toggle('active', x.dataset.vt === activeFile));
        el.querySelectorAll('.vscode-file').forEach(x => x.classList.toggle('active', x.dataset.vf === activeFile));
        const codeArea = el.querySelector('#vscode-code-area');
        if (codeArea) codeArea.innerHTML = files[activeFile];
      });
    });
  };

  renderContent();
}

function codeLine(num, html) {
  return `<div class="code-line"><span class="line-num">${num}</span><span class="code-text">${html}</span></div>`;
}

function generatePythonSkills() {
  const lines = [
    `<span class="cmt"># skills.py – Don Savio Thomas's Technical Profile</span>`,
    `<span class="cmt"># ═══════════════════════════════════════════════════</span>`,
    ``,
    `<span class="kw">from</span> <span class="cls">dataclasses</span> <span class="kw">import</span> dataclass`,
    `<span class="kw">from</span> <span class="cls">typing</span> <span class="kw">import</span> List, Dict`,
    ``,
    `<span class="dec">@dataclass</span>`,
    `<span class="kw">class</span> <span class="cls">Developer</span>:`,
    `    name: <span class="cls">str</span>`,
    `    role: <span class="cls">str</span>`,
    `    skills: Dict[<span class="cls">str</span>, List[<span class="cls">str</span>]]`,
    ``,
    `savio = <span class="cls">Developer</span>(`,
    `    name  = <span class="str">"Don Savio Thomas"</span>,`,
    `    role  = <span class="str">"Aspiring Software & DevOps Engineer"</span>,`,
    `    skills = {`,
    `        <span class="str">"Languages"</span>  : [<span class="str">"Python"</span>, <span class="str">"JavaScript"</span>, <span class="str">"Bash"</span>, <span class="str">"Go"</span>],`,
    `        <span class="str">"DevOps"</span>     : [<span class="str">"Docker"</span>, <span class="str">"Kubernetes"</span>, <span class="str">"Terraform"</span>],`,
    `        <span class="str">"Cloud"</span>      : [<span class="str">"AWS"</span>, <span class="str">"GCP"</span>, <span class="str">"Azure"</span>],`,
    `        <span class="str">"Frameworks"</span> : [<span class="str">"FastAPI"</span>, <span class="str">"Flask"</span>, <span class="str">"React"</span>],`,
    `    }`,
    `)`,
    ``,
    `<span class="kw">def</span> <span class="fn">get_expertise</span>(dev: <span class="cls">Developer</span>) -> <span class="cls">str</span>:`,
    `    <span class="str">"""Return a summary of developer expertise."""</span>`,
    `    total = <span class="cls">sum</span>(<span class="cls">len</span>(v) <span class="kw">for</span> v <span class="kw">in</span> dev.skills.values())`,
    `    <span class="kw">return</span> <span class="str">f"</span>{dev.name}<span class="str"> has </span>{total}<span class="str"> skills across </span>{<span class="cls">len</span>(dev.skills)}<span class="str"> domains"</span>`,
    ``,
    `<span class="kw">if</span> __name__ == <span class="str">"__main__"</span>:`,
    `    <span class="fn">print</span>(get_expertise(savio))`,
    `    <span class="cmt"># → Don Savio Thomas has 14 skills across 4 domains</span>`,
  ];
  return lines.map((l, i) => codeLine(i + 1, l)).join('');
}

function generateJSPortfolio() {
  const lines = [
    `<span class="cmt">// portfolio.js – Portfolio Configuration</span>`,
    `<span class="cmt">// ════════════════════════════════════════</span>`,
    ``,
    `<span class="kw">const</span> <span class="var">portfolio</span> = {`,
    `  <span class="var">developer</span>: <span class="str">"Don Savio Thomas"</span>,`,
    `  <span class="var">stack</span>: [<span class="str">"Python"</span>, <span class="str">"JavaScript"</span>, <span class="str">"Docker"</span>, <span class="str">"Linux"</span>],`,
    `  <span class="var">currentFocus</span>: <span class="str">"Cloud-Native Development"</span>,`,
    ``,
    `  <span class="var">projects</span>: [`,
    `    { <span class="var">name</span>: <span class="str">"NaviQ"</span>,      <span class="var">type</span>: <span class="str">"IoT/ML"</span> },`,
    `    { <span class="var">name</span>: <span class="str">"PulseShift"</span>, <span class="var">type</span>: <span class="str">"AI/NLP"</span> },`,
    `    { <span class="var">name</span>: <span class="str">"MedVision"</span>, <span class="var">type</span>: <span class="str">"Deep Learning"</span> },`,
    `    { <span class="var">name</span>: <span class="str">"Jarvis AI"</span>,  <span class="var">type</span>: <span class="str">"Voice AI"</span> },`,
    `  ],`,
    ``,
    `  <span class="fn">getStatus</span>: <span class="kw">function</span>() {`,
    `    <span class="kw">return</span> <span class="str">\`🚀 \${this.developer} · Open to opportunities\`</span>;`,
    `  }`,
    `};`,
    ``,
    `<span class="fn">console</span>.<span class="fn">log</span>(<span class="var">portfolio</span>.<span class="fn">getStatus</span>());`,
    `<span class="cmt">// → 🚀 Don Savio Thomas · Open to opportunities</span>`,
  ];
  return lines.map((l, i) => codeLine(i + 1, l)).join('');
}

function generateDockerfile() {
  const lines = [
    `<span class="cmt"># Dockerfile – Portfolio Dev Environment</span>`,
    `<span class="kw">FROM</span> <span class="str">python:3.12-slim</span>`,
    ``,
    `<span class="kw">LABEL</span> maintainer=<span class="str">"Don Savio Thomas"</span>`,
    `<span class="kw">LABEL</span> description=<span class="str">"Portfolio web server"</span>`,
    ``,
    `<span class="kw">WORKDIR</span> <span class="str">/app</span>`,
    ``,
    `<span class="cmt"># Install dependencies</span>`,
    `<span class="kw">COPY</span> requirements.txt .`,
    `<span class="kw">RUN</span> pip install --no-cache-dir -r requirements.txt`,
    ``,
    `<span class="cmt"># Copy application code</span>`,
    `<span class="kw">COPY</span> . .`,
    ``,
    `<span class="cmt"># Expose port and start server</span>`,
    `<span class="kw">EXPOSE</span> <span class="num">8000</span>`,
    ``,
    `<span class="kw">CMD</span> [<span class="str">"uvicorn"</span>, <span class="str">"main:app"</span>, <span class="str">"--host"</span>, <span class="str">"0.0.0.0"</span>, <span class="str">"--port"</span>, <span class="str">"8000"</span>]`,
  ];
  return lines.map((l, i) => codeLine(i + 1, l)).join('');
}

function generateShellScript() {
  const lines = [
    `<span class="cmt">#!/usr/bin/env bash</span>`,
    `<span class="cmt"># setup.sh – Development environment bootstrap</span>`,
    `<span class="kw">set</span> -euo pipefail`,
    ``,
    `<span class="fn">log</span>() { <span class="fn">echo</span> <span class="str">"[$(date +%H:%M:%S)] $*"</span>; }`,
    ``,
    `<span class="fn">log</span> <span class="str">"Setting up dev environment for Savio OS..."</span>`,
    ``,
    `<span class="cmt"># Update package lists</span>`,
    `<span class="fn">sudo</span> apt-get update -qq`,
    ``,
    `<span class="cmt"># Install core tools</span>`,
    `<span class="kw">for</span> pkg <span class="kw">in</span> git curl docker.io python3-pip nodejs; <span class="kw">do</span>`,
    `  <span class="fn">log</span> <span class="str">"Installing </span>$pkg<span class="str">..."</span>`,
    `  <span class="fn">sudo</span> apt-get install -y <span class="str">"$pkg"</span>`,
    `<span class="kw">done</span>`,
    ``,
    `<span class="cmt"># Clone portfolio</span>`,
    `<span class="fn">git</span> clone https://github.com/saviottt/portfolio`,
    ``,
    `<span class="fn">log</span> <span class="str">"✅ Setup complete!"</span>`,
  ];
  return lines.map((l, i) => codeLine(i + 1, l)).join('');
}

function generateReadme() {
  const lines = [
    `<span class="cmt"># 👋 Hi, I'm Don Savio Thomas</span>`,
    ``,
    `<span class="str">**B.Tech IT student at VJCET**</span>`,
    `Aspiring Software & DevOps Engineer`,
    ``,
    `<span class="cmt">## 🚀 Projects</span>`,
    ``,
    `| Project | Tech Stack | Status |`,
    `|---------|-----------|--------|`,
    `| NaviQ   | Python, BLE, ML | 🚧 |`,
    `| PulseShift | NLP, FastAPI | ✅ |`,
    `| MedVision AI | TensorFlow | ✅ |`,
    `| Jarvis AI | Whisper, LLM | 🚧 |`,
    ``,
    `<span class="cmt">## 💡 Skills</span>`,
    ``,
    `<span class="str">\`Python\` \`Docker\` \`Kubernetes\` \`AWS\` \`Linux\` \`Git\`</span>`,
    ``,
    `<span class="cmt">## 📫 Contact</span>`,
    ``,
    `GitHub: <span class="str">@saviottt</span>`,
    `LinkedIn: <span class="str">linkedin.com/in/don-savio-thomas-904174337</span>`,
    `Instagram: <span class="str">@donsavio_1</span>`,
    `Email: <span class="str">donsavio1one@gmail.com</span>`,
  ];
  return lines.map((l, i) => codeLine(i + 1, l)).join('');
}

/* ════════════════════════════════════════════════════════════════════════════
   SAFARI
   ════════════════════════════════════════════════════════════════════════════ */
function renderSafari(el, winId) {
  const C = window.CONFIG;
  const favs = [
    { name: 'GitHub',    icon: '🐙', url: C.social.github, target: 'ext' },
    { name: 'LinkedIn',  icon: '💼', url: C.social.linkedin, target: 'ext' },
    { name: 'Projects',  icon: '🚀', action: 'projects' },
    { name: 'Resume',    icon: '📄', action: 'resume' },
    { name: 'Contact',   icon: '✉️', action: 'contact' },
    { name: 'Instagram', icon: '📸', url: C.social.instagram, target: 'ext' },
  ];

  const history = ['savio.dev/portfolio'];
  let histIdx = 0;

  const render = () => {
    const currentUrl = history[histIdx];
    el.innerHTML = `
      <div class="safari-app">
        <div class="safari-toolbar">
          <div class="safari-nav-btn ${histIdx === 0 ? 'disabled' : ''}" id="${winId}-safari-back" title="Back" style="${histIdx === 0 ? 'opacity:0.3;cursor:default;' : 'cursor:pointer;'}">←</div>
          <div class="safari-nav-btn ${histIdx >= history.length - 1 ? 'disabled' : ''}" id="${winId}-safari-fwd" title="Forward" style="${histIdx >= history.length - 1 ? 'opacity:0.3;cursor:default;' : 'cursor:pointer;'}">→</div>
          <div class="safari-nav-btn" id="${winId}-safari-reload" title="Reload" style="cursor:pointer;">↻</div>
          <div class="safari-address-bar">
            <span class="safari-lock">🔒</span>
            <input
              type="text"
              id="${winId}-safari-input"
              value="${currentUrl}"
              style="flex:1;background:none;border:none;outline:none;font-size:12px;color:var(--text-secondary);font-family:inherit;"
            />
          </div>
          <div class="safari-nav-btn" id="${winId}-safari-share" title="Share Page" style="cursor:pointer;">⬆</div>
        </div>
        <div class="safari-content" id="${winId}-safari-body">
          <div style="font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-tertiary);margin-bottom:12px;">FAVORITES</div>
          <div class="safari-favorites">
            ${favs.map(f => `
              <div class="safari-fav" data-fav-name="${f.name}" data-action="${f.action || ''}" data-url="${f.url || ''}" title="Open ${f.name}">
                <div class="safari-fav-icon">${f.icon}</div>
                <div class="safari-fav-name">${f.name}</div>
              </div>
            `).join('')}
          </div>

          <div style="font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-tertiary);margin-bottom:12px;">PORTFOLIO LINKS</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${[
              { label: '📂 GitHub Repositories', url: C.social.github, sub: 'View all open-source projects' },
              { label: '💼 LinkedIn Profile',    url: C.social.linkedin, sub: 'Connect professionally' },
              { label: '📸 Instagram',           url: C.social.instagram, sub: 'Updates and life' },
              { label: '📧 Email Me',            url: `mailto:${C.personal.email}`, sub: C.personal.email },
            ].map(l => `
              <a href="${l.url}" target="_blank" style="display:flex;align-items:center;gap:14px;padding:12px 16px;background:var(--bg-glass);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);text-decoration:none;cursor:pointer;transition:background var(--transition-fast);"
                onmouseover="this.style.background='var(--bg-glass-hover)'"
                onmouseout="this.style.background='var(--bg-glass)'">
                <span style="font-size:22px;">${l.label.split(' ')[0]}</span>
                <div>
                  <div style="font-size:13px;font-weight:500;color:var(--text-primary);">${l.label.slice(l.label.indexOf(' ')+1)}</div>
                  <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">${l.sub}</div>
                </div>
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Back button
    el.querySelector(`#${winId}-safari-back`)?.addEventListener('click', () => {
      if (histIdx > 0) {
        histIdx--;
        render();
      }
    });

    // Forward button
    el.querySelector(`#${winId}-safari-fwd`)?.addEventListener('click', () => {
      if (histIdx < history.length - 1) {
        histIdx++;
        render();
      }
    });

    // Reload button
    el.querySelector(`#${winId}-safari-reload`)?.addEventListener('click', () => {
      const body = el.querySelector(`#${winId}-safari-body`);
      if (body) {
        body.style.opacity = '0.3';
        setTimeout(() => { body.style.opacity = '1'; }, 250);
        window.Notifications?.push('Browser', 'Page reloaded', '↻');
      }
    });

    // Share button
    el.querySelector(`#${winId}-safari-share`)?.addEventListener('click', () => {
      const url = window.location.href;
      navigator.clipboard?.writeText(url);
      window.Notifications?.push('Browser', 'Link copied to clipboard!', '🔗');
    });

    // Address input enter
    const addrInput = el.querySelector(`#${winId}-safari-input`);
    addrInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = addrInput.value.trim();
        if (val) {
          history.push(val);
          histIdx = history.length - 1;
          if (val.startsWith('http://') || val.startsWith('https://')) {
            window.open(val, '_blank');
          } else {
            window.Notifications?.push('Browser', `Navigated to ${val}`, '🌐');
          }
        }
      }
    });

    // Favorites click
    el.querySelectorAll('.safari-fav').forEach(fav => {
      fav.addEventListener('click', () => {
        const action = fav.dataset.action;
        const url = fav.dataset.url;
        if (action) {
          window.WM?.open(action);
        } else if (url && url !== '#') {
          window.open(url, '_blank');
        }
      });
    });
  };

  render();
}

/* ════════════════════════════════════════════════════════════════════════════
   RESUME
   ════════════════════════════════════════════════════════════════════════════ */
function renderResume(el) {
  const C = window.CONFIG;
  const resumeFile = (C.resume && C.resume.file) || 'Resume.pdf';
  const fileName   = (C.resume && C.resume.name) || 'Resume.pdf';

  el.innerHTML = `
    <div class="resume-app">
      <div class="resume-toolbar">
        <div class="resume-toolbar-left">
          <span class="resume-toolbar-badge">📄</span>
          <span class="resume-toolbar-title">${fileName}</span>
          <span class="resume-page-counter">PDF Document</span>
        </div>

        <div class="resume-toolbar-right">
          <a class="resume-btn" href="${resumeFile}" target="_blank" rel="noopener" title="Open PDF in new tab">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            <span>Open PDF</span>
          </a>
          <a class="resume-btn resume-btn-primary" href="${resumeFile}" download="${fileName}" title="Download PDF to computer">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            <span>Download</span>
          </a>
        </div>
      </div>

      <div class="resume-body">
        <div class="resume-pdf-pane active" id="resumePdfPane">
          <iframe class="resume-pdf-iframe" src="${resumeFile}#toolbar=1&navpanes=0" title="Resume PDF"></iframe>
        </div>
      </div>
    </div>
  `;
}

/* ════════════════════════════════════════════════════════════════════════════
   CONTACT
   ════════════════════════════════════════════════════════════════════════════ */
function renderContact(el) {
  const C = window.CONFIG;
  const links = [
    { icon: '📧', platform: 'Email',    handle: C.personal.email,   url: C.social.email },
    { icon: '🐙', platform: 'GitHub',   handle: '@saviottt',         url: C.social.github },
    { icon: '💼', platform: 'LinkedIn', handle: 'Don Savio Thomas',  url: C.social.linkedin },
    { icon: '📸', platform: 'Instagram',handle: '@donsavio_1',       url: C.social.instagram },
  ];

  el.innerHTML = `
    <div class="contact-app">
      <div class="contact-header">
        <div class="contact-title">👋 Get In Touch</div>
        <div class="contact-sub">I'm always open to exciting projects and opportunities.</div>
      </div>
      <div class="contact-links">
        ${links.map(l => `
          <a class="contact-card" href="${l.url}" target="_blank">
            <div class="contact-card-icon">${l.icon}</div>
            <div class="contact-card-info">
              <div class="contact-card-platform">${l.platform}</div>
              <div class="contact-card-handle">${l.handle}</div>
            </div>
          </a>
        `).join('')}
      </div>
      <div style="text-align:center;color:var(--text-secondary);font-size:12px;max-width:300px;line-height:1.6;">
        📍 Based in Kerala, India · Available for remote & hybrid roles
      </div>
    </div>
  `;
}

/* ════════════════════════════════════════════════════════════════════════════
   GITHUB
   ════════════════════════════════════════════════════════════════════════════ */
function renderGitHub(el) {
  const C = window.CONFIG;
  el.innerHTML = `
    <div class="github-app">
      <div class="github-logo">🐙</div>
      <div class="github-title">GitHub Profile</div>
      <div class="github-sub">Explore my repositories, contributions and open source work.</div>
      <a class="github-btn" href="${C.social.github}" target="_blank">
        Open GitHub ↗
      </a>
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:8px;">
        ${C.projects.map(p => `
          <a href="${p.github}" target="_blank" style="padding:5px 14px;background:var(--bg-glass);border:1px solid var(--border-normal);border-radius:var(--radius-full);font-size:12px;color:var(--text-secondary);text-decoration:none;cursor:pointer;transition:all var(--transition-fast);"
            onmouseover="this.style.color='var(--text-primary)'"
            onmouseout="this.style.color='var(--text-secondary)'">
            ${p.icon} ${p.name}
          </a>
        `).join('')}
      </div>
    </div>
  `;
}

/* ════════════════════════════════════════════════════════════════════════════
   TRASH
   ════════════════════════════════════════════════════════════════════════════ */
function renderTrash(el) {
  el.innerHTML = `
    <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:32px;text-align:center;">
      <div style="font-size:72px;">🗑️</div>
      <div style="font-size:18px;font-weight:600;color:var(--text-primary);">Trash is Empty</div>
      <div style="font-size:13px;color:var(--text-secondary);max-width:260px;line-height:1.6;">
        Items you delete will be moved to Trash. Trash is currently empty.
      </div>
    </div>
  `;
}
