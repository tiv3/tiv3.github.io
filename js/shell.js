/* ==========================================================================
   TIV3 — 3-ARCHITECTURE MULTI-PAGE SHELL ENGINE
   - Design 1 (manga): Shōnen Magazine Masthead + Full-Width Chapter Strip
   - Design 2 (arena): Centered Floating Broadcast Pill Navigation Bar
   - Design 3 (cyber): Persistent Vertical Command Sidebar + Top Breadcrumb Bar
   ========================================================================== */

import { TIV3Store, escapeHtml, renderMarkdown } from './store.js';
import { t, getLang, setLang, applyLangAttributes } from './i18n.js';

const VALID_DESIGNS = ['manga', 'arena', 'cyber'];

export function getActiveDesign(defaultFromData = 'manga') {
  const params = new URLSearchParams(window.location.search);
  const qDesign = params.get('design');
  if (qDesign && VALID_DESIGNS.includes(qDesign)) {
    localStorage.setItem('tiv3_design', qDesign);
    return qDesign;
  }
  const saved = localStorage.getItem('tiv3_design');
  if (saved && VALID_DESIGNS.includes(saved)) return saved;
  return VALID_DESIGNS.includes(defaultFromData) ? defaultFromData : 'manga';
}

export function setActiveDesign(design) {
  if (!VALID_DESIGNS.includes(design)) return;
  localStorage.setItem('tiv3_design', design);
  document.documentElement.setAttribute('data-design', design);
  try {
    const u = new URL(window.location.href);
    if (u.searchParams.has('design')) {
      u.searchParams.set('design', design);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
  } catch {}
}

export function getActiveTheme() {
  return localStorage.getItem('tiv3_theme') || 'night';
}

export function setActiveTheme(theme) {
  const next = theme === 'day' ? 'day' : 'night';
  localStorage.setItem('tiv3_theme', next);
  document.documentElement.setAttribute('data-theme', next);
  return next;
}

export function getLogoSvg(design) {
  if (design === 'manga') {
    return `<svg viewBox="0 0 220 60" fill="none" style="height:40px;width:auto;" aria-label="TIV3 Manga Logo">
      <rect x="4" y="6" width="46" height="46" fill="#D61C22" stroke="currentColor" stroke-width="2.5"/>
      <rect x="8.5" y="10.5" width="37" height="37" fill="none" stroke="#F5F0E4" stroke-width="1.2" stroke-dasharray="3 2"/>
      <text x="27" y="34" text-anchor="middle" fill="#F5F0E4" font-family="'JetBrains Mono', monospace" font-weight="800" font-size="18">一歩</text>
      <text x="27" y="45" text-anchor="middle" fill="#F5F0E4" font-family="'JetBrains Mono', monospace" font-weight="700" font-size="7" letter-spacing="1.5">T3</text>
      <g transform="translate(62, 8)">
        <text x="0" y="31" fill="currentColor" font-family="'Oswald', sans-serif" font-weight="800" font-style="italic" font-size="36" letter-spacing="3">TIV<tspan fill="#D61C22">3</tspan></text>
        <path d="M0 38 H138 L130 43 H0 Z" fill="#D61C22"/>
        <text x="0" y="51" fill="currentColor" fill-opacity="0.7" font-family="'JetBrains Mono', monospace" font-weight="700" font-size="8.5" letter-spacing="2">FIGHTING SPIRIT · SEC</text>
      </g>
    </svg>`;
  }
  if (design === 'cyber') {
    return `<svg viewBox="0 0 210 56" fill="none" style="height:36px;width:auto;" aria-label="TIV3 Cyber Logo">
      <g transform="translate(4, 8)">
        <path d="M10 2 H2 V38 H10" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/>
        <path d="M36 2 H44 V38 H36" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/>
        <path d="M14 13 H32 V17.5 H25.2 V31 H20.8 V17.5 H14 Z" fill="currentColor"/>
        <line x1="29" y1="31" x2="36" y2="11" stroke="#DC2626" stroke-width="2.6"/>
      </g>
      <g transform="translate(58, 9)">
        <text x="0" y="25" fill="currentColor" font-family="'JetBrains Mono', monospace" font-weight="800" font-size="25" letter-spacing="4">TIV<tspan fill="#DC2626">3</tspan></text>
        <text x="0" y="39" fill="currentColor" fill-opacity="0.58" font-family="'JetBrains Mono', monospace" font-weight="600" font-size="8.5" letter-spacing="2">CYBER · DFIR · HUNT</text>
      </g>
    </svg>`;
  }
  return `<svg viewBox="0 0 230 62" fill="none" style="height:40px;width:auto;" aria-label="TIV3 Arena Logo">
    <defs>
      <linearGradient id="arenaArcNav" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#2563EB"/>
        <stop offset="50%" stop-color="#E11D2E"/>
        <stop offset="100%" stop-color="#F5B700"/>
      </linearGradient>
    </defs>
    <g transform="translate(4, 3)">
      <polygon points="28,2 52,15 52,41 28,54 4,41 4,15" fill="#0B1325" stroke="#2563EB" stroke-width="2.5"/>
      <polygon points="28,7 47,18 47,38 28,49 9,38 9,18" fill="none" stroke="#F5B700" stroke-width="1" stroke-opacity="0.65"/>
      <path d="M12 31 C17 18, 24 18, 28 28 C32 38, 39 38, 44 25" stroke="url(#arenaArcNav)" stroke-width="3" stroke-linecap="round"/>
      <path d="M17 17 H39 V22 H31 V40 H25 V22 H17 Z" fill="#F8FAFC"/>
    </g>
    <g transform="translate(68, 10)">
      <text x="0" y="29" fill="currentColor" font-family="'Barlow Condensed', sans-serif" font-weight="800" font-size="36" letter-spacing="4">TIV<tspan fill="#E11D2E">3</tspan></text>
      <rect x="0" y="35" width="142" height="2.2" fill="url(#arenaArcNav)"/>
      <text x="0" y="48" fill="currentColor" fill-opacity="0.68" font-family="'JetBrains Mono', monospace" font-weight="700" font-size="8.5" letter-spacing="2">KORAKUEN // SEC OPS</text>
    </g>
  </svg>`;
}

export function mountShell({ pageId, siteData, isDraft, onStateChange }) {
  applyLangAttributes();
  const design = getActiveDesign(siteData?.site?.defaultDesign || 'manga');
  const theme = getActiveTheme();
  document.documentElement.setAttribute('data-design', design);
  document.documentElement.setAttribute('data-theme', theme);

  const wCount = (siteData.writeups || []).length;
  const pCount = (siteData.projects || []).length;
  const hCount = (siteData.hallOfFame || []).length;

  const navItems = [
    { id: 'home', href: './index.html', label: t('navHome'), ch: '01', count: '' },
    { id: 'writeups', href: './writeups.html', label: t('navWriteups'), ch: '02', count: String(wCount) },
    { id: 'projects', href: './projects.html', label: t('navProjects'), ch: '03', count: String(pCount) },
    { id: 'about', href: './about.html', label: t('navAbout'), ch: '04', count: 'CV' },
    { id: 'stats', href: './stats.html', label: t('navStats'), ch: '05', count: String(hCount) },
    { id: 'contact', href: './contact.html', label: t('navContact'), ch: '06', count: '' }
  ];

  // Unwrap previous cyber workspace if switching away
  const pageRoot = document.getElementById('pageRoot');
  const shellHeader = document.getElementById('shellHeader');
  const shellFooter = document.getElementById('shellFooter');
  if (pageRoot.parentElement && pageRoot.parentElement.classList.contains('cyber-main-col')) {
    document.body.insertBefore(pageRoot, shellFooter);
  }

  const topBarsHtml = `
    <div id="draftBanner" class="draft-banner ${isDraft ? 'visible' : ''}">
      <span>${escapeHtml(t('draftBanner'))}</span>
      <a href="./admin.html" class="ctrl-btn accent">${escapeHtml(t('publishInAdmin'))}</a>
      <button id="clearDraftBtn" class="ctrl-btn">${escapeHtml(t('discardDraft'))}</button>
    </div>

    <div class="design-bar no-print">
      <div class="design-bar-inner">
        <span>${escapeHtml(t('designPreview'))}</span>
        <div class="design-pills">
          <button class="design-pill ${design === 'manga' ? 'active' : ''}" data-set-design="manga">${escapeHtml(t('dManga'))}</button>
          <button class="design-pill ${design === 'arena' ? 'active' : ''}" data-set-design="arena">${escapeHtml(t('dArena'))}</button>
          <button class="design-pill ${design === 'cyber' ? 'active' : ''}" data-set-design="cyber">${escapeHtml(t('dCyber'))}</button>
        </div>
      </div>
    </div>
  `;

  const themeBtnLabel = theme === 'night' ? t('themeDay') : t('themeNight');

  if (design === 'manga') {
    // ARCHITECTURE 1: SHŌNEN MAGAZINE MASTHEAD + FULL-WIDTH CHAPTER RIBBON
    shellHeader.innerHTML = `
      ${topBarsHtml}
      <header class="manga-masthead no-print">
        <div class="manga-masthead-top">
          <a href="./index.html" style="color:var(--ink);">${getLogoSvg('manga')}</a>
          <span class="manga-issue-tag">VOL. 01 // KAMOGAWA CYBER GYM</span>
          <div style="display:flex;gap:7px;align-items:center;">
            <button id="cmdOpenBtn" class="ctrl-btn">${escapeHtml(t('btnSearch'))}</button>
            <button id="langToggleBtn" class="ctrl-btn">${escapeHtml(t('langSwitch'))}</button>
            <button id="themeToggleBtn" class="ctrl-btn">${escapeHtml(themeBtnLabel)}</button>
            <a href="./admin.html" class="ctrl-btn accent">${escapeHtml(t('btnAdmin'))}</a>
          </div>
        </div>
        <nav class="manga-chapter-bar">
          <div class="manga-chapter-nav">
            ${navItems
              .map(
                (it) =>
                  `<a href="${it.href}" class="manga-ch-link ${pageId === it.id ? 'active' : ''}">CH.${it.ch} · ${escapeHtml(it.label)}</a>`
              )
              .join('')}
          </div>
        </nav>
      </header>
    `;
  } else if (design === 'arena') {
    // ARCHITECTURE 2: FLOATING CENTERED SPORTS BROADCAST PILL HEADER
    shellHeader.innerHTML = `
      ${topBarsHtml}
      <header class="arena-header no-print">
        <div class="arena-header-inner">
          <a href="./index.html" style="color:var(--ink);">${getLogoSvg('arena')}</a>

          <nav class="arena-pill-nav" id="arenaNav">
            ${navItems
              .map(
                (it) =>
                  `<a href="${it.href}" class="arena-pill-link ${pageId === it.id ? 'active' : ''}">${escapeHtml(it.label)}</a>`
              )
              .join('')}
          </nav>

          <div style="display:flex;gap:7px;align-items:center;">
            <button id="cmdOpenBtn" class="ctrl-btn">${escapeHtml(t('btnSearch'))}</button>
            <button id="langToggleBtn" class="ctrl-btn">${escapeHtml(t('langSwitch'))}</button>
            <button id="themeToggleBtn" class="ctrl-btn">${escapeHtml(themeBtnLabel)}</button>
            <a href="./admin.html" class="ctrl-btn accent">${escapeHtml(t('btnAdmin'))}</a>
            <button id="arenaMobBtn" class="ctrl-btn" style="display:none;">☰</button>
          </div>
        </div>
      </header>
    `;
  } else {
    // ARCHITECTURE 3: PERSISTENT LEFT VERTICAL COMMAND SIDEBAR + BREADCRUMB BAR
    const cvUrl = siteData?.site?.cvUrl || './cv.html';
    shellHeader.innerHTML = `
      ${topBarsHtml}
      <div class="cyber-workspace" id="cyberWorkspace">
        <aside class="cyber-sidebar no-print" id="cyberSidebar">
          <a href="./index.html" style="color:var(--ink);">${getLogoSvg('cyber')}</a>

          <div class="cyber-status-card">
            <span class="cyber-online-dot"></span>
            <span>TIV3 // READY FOR ENGAGEMENTS</span>
          </div>

          <nav class="cyber-side-nav">
            ${navItems
              .map(
                (it) => `
              <a href="${it.href}" class="cyber-side-link ${pageId === it.id ? 'active' : ''}">
                <span>${escapeHtml(it.label)}</span>
                ${it.count ? `<span class="cyber-side-count">${escapeHtml(it.count)}</span>` : ''}
              </a>`
              )
              .join('')}
          </nav>

          <div class="cyber-side-bottom">
            <a href="${escapeHtml(cvUrl)}" class="btn btn-primary btn-sm" style="width:100%;">${escapeHtml(t('heroDownloadCv'))} (PDF)</a>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <button id="langToggleBtn" class="ctrl-btn">${escapeHtml(t('langSwitch'))}</button>
              <button id="themeToggleBtn" class="ctrl-btn">${escapeHtml(themeBtnLabel)}</button>
            </div>
            <a href="./admin.html" class="ctrl-btn" style="width:100%;">${escapeHtml(t('btnAdmin'))} CMS ↗</a>
          </div>
        </aside>

        <div class="cyber-main-col" id="cyberMainCol">
          <div class="cyber-topbar no-print">
            <div style="display:flex;align-items:center;gap:10px;">
              <button id="cyberMobBtn" class="ctrl-btn cyber-mob-btn">☰</button>
              <span dir="ltr">~/tiv3/<strong style="color:var(--ink);">${escapeHtml(pageId)}</strong></span>
            </div>
            <button id="cmdOpenBtn" class="ctrl-btn">⌘ ${escapeHtml(t('btnSearch'))} · Jump anywhere...</button>
          </div>
        </div>
      </div>
    `;

    // Move #pageRoot cleanly inside the right workspace column!
    document.getElementById('cyberMainCol').appendChild(pageRoot);
  }

  // Footer + Modals
  const fText = siteData?.site?.footerText || 'TIV3 // MUHAMED ASHRAF — BUILT WITH FIGHTING SPIRIT';
  shellFooter.innerHTML = `
    <footer class="site-footer no-print">
      <div class="wrap footer-inner">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="./assets/favicon.svg" alt="TIV3" style="width:22px;height:22px;" />
          <span>${escapeHtml(fText)}</span>
        </div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;">
          <a href="./cv.html" style="color:var(--accent);font-weight:700;">CV / PDF</a>
          <a href="./admin.html" style="color:var(--gold);font-weight:700;">${escapeHtml(t('btnAdmin'))}</a>
          <a href="#top">↑</a>
        </div>
      </div>
    </footer>

    <!-- Writeup Reader Modal -->
    <div id="writeupModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="reader-sheet">
        <div id="readerProgress" class="reader-progress"></div>
        <div class="reader-head">
          <div>
            <div id="modalMeta" style="font-family:var(--font-mono);font-size:0.72rem;color:var(--gold);margin-bottom:6px;"></div>
            <h3 id="modalTitle" style="font-family:var(--font-display);font-size:1.55rem;line-height:1.2;"></h3>
          </div>
          <div style="display:flex;gap:8px;flex-shrink:0;">
            <button id="shareWriteupBtn" class="ctrl-btn">${escapeHtml(t('copyLink'))}</button>
            <button id="closeModalBtn" class="ctrl-btn accent">${escapeHtml(t('closeEsc'))}</button>
          </div>
        </div>
        <div class="reader-layout">
          <aside class="reader-toc">
            <div style="color:var(--ink-faint);text-transform:uppercase;letter-spacing:0.12em;margin-bottom:10px;">${escapeHtml(t('contents'))}</div>
            <div id="readerTocLinks"></div>
          </aside>
          <div id="readerBody" class="reader-body">
            <div id="modalContent" class="md-content"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Command Palette -->
    <div id="cmdModal" class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="cmd-panel">
        <input id="cmdInput" class="cmd-input" type="text" placeholder="${escapeHtml(t('cmdPlaceholder'))}" autocomplete="off" />
        <div id="cmdResults" class="cmd-results"></div>
      </div>
    </div>
  `;

  // Bind Shell Controls
  document.querySelectorAll('[data-set-design]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setActiveDesign(btn.dataset.setDesign);
      if (onStateChange) onStateChange();
    });
  });

  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    const next = getActiveTheme() === 'night' ? 'day' : 'night';
    setActiveTheme(next);
    if (onStateChange) onStateChange();
  });

  document.getElementById('langToggleBtn')?.addEventListener('click', () => {
    const next = getLang() === 'en' ? 'ar' : 'en';
    setLang(next);
    if (onStateChange) onStateChange();
  });

  document.getElementById('cyberMobBtn')?.addEventListener('click', () => {
    document.getElementById('cyberSidebar')?.classList.toggle('open');
  });

  const arenaMobBtn = document.getElementById('arenaMobBtn');
  if (arenaMobBtn) {
    if (window.innerWidth <= 960) arenaMobBtn.style.display = 'inline-flex';
    arenaMobBtn.addEventListener('click', () => document.getElementById('arenaNav')?.classList.toggle('open'));
  }

  document.getElementById('clearDraftBtn')?.addEventListener('click', () => {
    TIV3Store.clearLocalDraft();
    location.reload();
  });

  bindReaderAndCmd(siteData);
}

export function openWriteupModal(siteData, id) {
  const w = (siteData.writeups || []).find((x) => x.id === id);
  if (!w) return;

  document.getElementById('modalMeta').textContent =
    `${w.category || 'Writeup'}  ·  ${w.platform || 'Lab'}  ·  ${w.difficulty || 'Medium'}  ·  ${w.date || ''}`;
  document.getElementById('modalTitle').textContent = w.title;

  const contentEl = document.getElementById('modalContent');
  contentEl.innerHTML = renderMarkdown(w.content || w.excerpt || '');

  const tocEl = document.getElementById('readerTocLinks');
  const headings = contentEl.querySelectorAll('h2, h3');
  if (headings.length) {
    tocEl.innerHTML = Array.from(headings)
      .map((h, i) => {
        const hid = `wsec-${i}`;
        h.id = hid;
        return `<a href="#${hid}" data-hid="${hid}">${escapeHtml(h.textContent)}</a>`;
      })
      .join('');
    tocEl.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        contentEl.querySelector(`#${a.dataset.hid}`)?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  } else {
    tocEl.innerHTML = `<span style="color:var(--ink-faint);">—</span>`;
  }

  contentEl.querySelectorAll('pre').forEach((pre) => {
    const btn = document.createElement('button');
    btn.className = 'copy-code-btn';
    btn.textContent = 'COPY';
    btn.addEventListener('click', () => {
      const code = pre.querySelector('code')?.textContent || pre.textContent;
      navigator.clipboard?.writeText(code).then(() => {
        btn.textContent = 'COPIED';
        setTimeout(() => (btn.textContent = 'COPY'), 1500);
      });
    });
    pre.appendChild(btn);
  });

  const body = document.getElementById('readerBody');
  body.scrollTop = 0;
  document.getElementById('readerProgress').style.width = '0%';
  document.getElementById('writeupModal').classList.add('open');
  document.body.style.overflow = 'hidden';

  if (history.replaceState) {
    history.replaceState(null, '', `#writeup=${encodeURIComponent(w.id)}`);
  }
}

function closeWriteupModal() {
  document.getElementById('writeupModal')?.classList.remove('open');
  document.body.style.overflow = '';
  if (location.hash.startsWith('#writeup=')) {
    history.replaceState(null, '', location.pathname + location.search);
  }
}

function bindReaderAndCmd(siteData) {
  document.getElementById('closeModalBtn')?.addEventListener('click', closeWriteupModal);
  document.getElementById('writeupModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'writeupModal') closeWriteupModal();
  });

  document.getElementById('shareWriteupBtn')?.addEventListener('click', (e) => {
    navigator.clipboard?.writeText(location.href).then(() => {
      e.target.textContent = t('copied');
      setTimeout(() => (e.target.textContent = t('copyLink')), 1500);
    });
  });

  document.getElementById('readerBody')?.addEventListener('scroll', (e) => {
    const el = e.target;
    const pct = el.scrollHeight > el.clientHeight ? (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100 : 0;
    document.getElementById('readerProgress').style.width = `${pct}%`;
  });

  const openCmd = () => {
    const modal = document.getElementById('cmdModal');
    const input = document.getElementById('cmdInput');
    modal.classList.add('open');
    input.value = '';
    renderCmd('');
    setTimeout(() => input.focus(), 40);
  };
  const closeCmd = () => document.getElementById('cmdModal')?.classList.remove('open');

  const renderCmd = (q) => {
    const ql = q.trim().toLowerCase();
    const items = [
      { label: t('navHome'), kind: 'Page', action: () => (location.href = './index.html') },
      { label: t('navWriteups'), kind: 'Page', action: () => (location.href = './writeups.html') },
      { label: t('navProjects'), kind: 'Page', action: () => (location.href = './projects.html') },
      { label: t('navAbout'), kind: 'Page', action: () => (location.href = './about.html') },
      { label: t('navStats'), kind: 'Page', action: () => (location.href = './stats.html') },
      { label: t('navContact'), kind: 'Page', action: () => (location.href = './contact.html') },
      { label: t('heroDownloadCv'), kind: 'PDF', action: () => (location.href = './cv.html') },
      { label: t('btnAdmin'), kind: 'CMS', action: () => (location.href = './admin.html') },
      ...(siteData.writeups || []).map((w) => ({
        label: w.title,
        kind: `Writeup · ${w.category}`,
        action: () => {
          closeCmd();
          openWriteupModal(siteData, w.id);
        }
      }))
    ].filter((it) => !ql || `${it.label} ${it.kind}`.toLowerCase().includes(ql));

    const box = document.getElementById('cmdResults');
    box.innerHTML = items.length
      ? items
          .slice(0, 12)
          .map((it, i) => `<div class="cmd-item" data-i="${i}"><span>${escapeHtml(it.label)}</span><span>${escapeHtml(it.kind)}</span></div>`)
          .join('')
      : `<div class="empty-state" style="border:none;">No matches</div>`;

    box.querySelectorAll('.cmd-item').forEach((el) => {
      el.addEventListener('click', () => items[Number(el.dataset.i)].action());
    });
  };

  document.getElementById('cmdOpenBtn')?.addEventListener('click', openCmd);
  document.getElementById('cmdModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'cmdModal') closeCmd();
  });
  document.getElementById('cmdInput')?.addEventListener('input', (e) => renderCmd(e.target.value));

  if (!window.__tiv3KeysBound) {
    window.__tiv3KeysBound = true;
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('cmdOpenBtn')?.click();
      } else if (e.key === 'Escape') {
        closeWriteupModal();
        document.getElementById('cmdModal')?.classList.remove('open');
      }
    });
  }
}
