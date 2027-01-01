/* ==========================================================================
   TIV3 — MULTI-PAGE CONTENT RENDERER (ALL 7 PAGES + 3 DISTINCT HERO VISUALS)
   ========================================================================== */

import { TIV3Store, escapeHtml } from './store.js';
import { t, getLang } from './i18n.js';
import { mountShell, getActiveDesign, openWriteupModal } from './shell.js';

let siteData = null;
let isDraft = false;
let activeCategory = 'All';
let searchQuery = '';
let activeProjCat = 'All';

async function boot() {
  const pageId = document.body.dataset.page || 'home';
  const loaded = await TIV3Store.loadSiteData();
  siteData = loaded.data;
  isDraft = loaded.isDraft;

  const renderPage = () => {
    mountShell({
      pageId,
      siteData,
      isDraft,
      onStateChange: renderPage
    });

    if (pageId === 'home') renderHome();
    else if (pageId === 'writeups') renderWriteupsPage();
    else if (pageId === 'projects') renderProjectsPage();
    else if (pageId === 'about') renderAboutPage();
    else if (pageId === 'stats') renderStatsPage();
    else if (pageId === 'contact') renderContactPage();
    else if (pageId === 'cv') renderCvPage();
  };

  renderPage();

  if (location.hash.startsWith('#writeup=')) {
    openWriteupModal(siteData, decodeURIComponent(location.hash.slice('#writeup='.length)));
  }
}

/* ==========================================================================
   3 COMPLETELY DISTINCT HERO VISUAL CENTERPIECES (ZERO AI IMAGES)
   ========================================================================== */
function buildHeroVisual(design) {
  const wCount = String((siteData.writeups || []).length).padStart(2, '0');
  const hCount = String((siteData.hallOfFame || []).length).padStart(2, '0');
  const pCount = String((siteData.projects || []).length).padStart(2, '0');
  const cCount = String((siteData.certificates || []).length).padStart(2, '0');

  if (design === 'manga') {
    return `
      <div class="manga-panel-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <span class="manga-stamp">ROUND 01 // K.O.</span>
          <span style="font-family:var(--font-mono);font-size:0.75rem;font-weight:800;color:var(--accent);">はじめの一歩</span>
        </div>
        <svg viewBox="0 0 400 215" fill="none" style="width:100%;margin-bottom:14px;">
          <!-- Manga Radial Speedlines -->
          <g stroke="currentColor" stroke-opacity="0.16" stroke-width="1.2">
            <line x1="200" y1="108" x2="10" y2="10"/><line x1="200" y1="108" x2="90" y2="0"/>
            <line x1="200" y1="108" x2="200" y2="0"/><line x1="200" y1="108" x2="310" y2="0"/>
            <line x1="200" y1="108" x2="390" y2="10"/><line x1="200" y1="108" x2="400" y2="108"/>
            <line x1="200" y1="108" x2="390" y2="205"/><line x1="200" y1="108" x2="290" y2="215"/>
            <line x1="200" y1="108" x2="110" y2="215"/><line x1="200" y1="108" x2="10" y2="205"/>
            <line x1="200" y1="108" x2="0" y2="108"/>
          </g>
          <!-- Bold Diagonal Manga Panel Cut -->
          <polygon points="30,36 370,18 355,176 45,194" fill="var(--bg)" stroke="currentColor" stroke-width="3"/>
          <!-- Red Hanko Seal -->
          <rect x="64" y="58" width="64" height="64" fill="#D61C22" stroke="currentColor" stroke-width="2.5"/>
          <text x="96" y="99" text-anchor="middle" fill="#FFFDF8" font-family="'JetBrains Mono',monospace" font-weight="800" font-size="26">一歩</text>
          <!-- Fight Poster Typography -->
          <text x="148" y="88" fill="currentColor" font-family="'Oswald',sans-serif" font-weight="800" font-style="italic" font-size="40" letter-spacing="3">TIV<tspan fill="#D61C22">3</tspan></text>
          <text x="148" y="114" fill="currentColor" fill-opacity="0.78" font-family="'JetBrains Mono',monospace" font-weight="700" font-size="11" letter-spacing="2">KAMOGAWA CYBER GYM</text>
          <line x1="64" y1="142" x2="334" y2="142" stroke="#D61C22" stroke-width="3"/>
          <text x="200" y="166" text-anchor="middle" fill="currentColor" font-family="'JetBrains Mono',monospace" font-weight="800" font-size="11" letter-spacing="2">DFIR · BUG BOUNTY · RED TEAM</text>
        </svg>
        <div class="grid-4" style="gap:8px;text-align:center;">
          <div style="border:2px solid var(--border-strong);padding:8px 4px;"><strong style="font-family:var(--font-display);font-size:1.5rem;display:block;line-height:1;">${wCount}</strong><span style="font-family:var(--font-mono);font-size:0.62rem;">${t('statWriteups')}</span></div>
          <div style="border:2px solid var(--border-strong);padding:8px 4px;"><strong style="font-family:var(--font-display);font-size:1.5rem;display:block;line-height:1;color:var(--accent);">${hCount}</strong><span style="font-family:var(--font-mono);font-size:0.62rem;">${t('statHof')}</span></div>
          <div style="border:2px solid var(--border-strong);padding:8px 4px;"><strong style="font-family:var(--font-display);font-size:1.5rem;display:block;line-height:1;">${pCount}</strong><span style="font-family:var(--font-mono);font-size:0.62rem;">${t('statProjects')}</span></div>
          <div style="border:2px solid var(--border-strong);padding:8px 4px;"><strong style="font-family:var(--font-display);font-size:1.5rem;display:block;line-height:1;color:var(--gold);">${cCount}</strong><span style="font-family:var(--font-mono);font-size:0.62rem;">${t('statBelts')}</span></div>
        </div>
      </div>
    `;
  }

  if (design === 'cyber') {
    const s = siteData.site || {};
    return `
      <div class="cyber-terminal">
        <div class="cyber-term-bar">
          <div class="term-dots"><span></span><span></span><span></span></div>
          <span>tiv3@kamogawa-lab:~</span>
          <span class="t-ok">● ONLINE</span>
        </div>
        <div class="cyber-term-body">
          <div><span class="t-prompt">$</span> <span class="t-cmd">whoami</span></div>
          <div class="t-out">${escapeHtml(s.fighterName || 'Muhamed Ashraf')} (<span class="t-gold">TIV3</span>)</div>
          <div style="margin-top:8px;"><span class="t-prompt">$</span> <span class="t-cmd">cat fighter_profile.yml</span></div>
          <div class="t-out">roles: [Cybersecurity, BugHunter, DFIR]</div>
          <div class="t-out">stance: Peek-a-Boo // Dempsey_Roll_Recon</div>
          <div class="t-out">base: Egypt (UTC+2)</div>
          <div style="margin-top:8px;"><span class="t-prompt">$</span> <span class="t-cmd">tiv3 --telemetry</span></div>
          <div class="t-out">writeups: <span class="t-ok">${wCount}</span>  |  hof_bugs: <span class="t-gold">${hCount}</span></div>
          <div class="t-out">projects: <span class="t-ok">${pCount}</span>  |  belts: <span class="t-gold">${cCount}</span></div>
          <div style="margin-top:8px;"><span class="t-prompt">$</span> <span class="t-cmd">_</span></div>
        </div>
      </div>
    `;
  }

  // Design 2: Arena (Korakuen Hall Ring + Dempsey Roll)
  return `
    <div class="arena-ring-card">
      <div class="arena-ring-top">
        <span>FIGHTER NO. 01 // TIV3</span>
        <span>風神 · FEATHERWEIGHT</span>
      </div>
      <div style="padding:22px 20px 14px;">
        <svg viewBox="0 0 420 210" fill="none" style="width:100%;">
          <defs>
            <linearGradient id="dempGradHero" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#2563EB"/>
              <stop offset="50%" stop-color="#E11D2E"/>
              <stop offset="100%" stop-color="#F5B700"/>
            </linearGradient>
          </defs>
          <polygon points="35,178 385,178 345,112 75,112" fill="rgba(37,99,235,0.08)" stroke="currentColor" stroke-opacity="0.24" stroke-width="1.5"/>
          <rect x="70" y="38" width="8" height="76" fill="#E11D2E"/>
          <rect x="342" y="38" width="8" height="76" fill="#2563EB"/>
          <line x1="74" y1="52" x2="346" y2="52" stroke="#E11D2E" stroke-width="2.5"/>
          <line x1="74" y1="74" x2="346" y2="74" stroke="currentColor" stroke-opacity="0.4" stroke-width="2.5"/>
          <line x1="74" y1="96" x2="346" y2="96" stroke="#2563EB" stroke-width="2.5"/>
          <path d="M90 134 C135 60, 185 60, 210 118 C235 176, 285 176, 330 102 C285 60, 235 60, 210 118 C185 176, 135 176, 90 134 Z" stroke="rgba(37,99,235,0.22)" stroke-width="2"/>
          <path class="dempsey-flow-path" d="M90 134 C135 60, 185 60, 210 118 C235 176, 285 176, 330 102 C285 60, 235 60, 210 118 C185 176, 135 176, 90 134 Z" stroke="url(#dempGradHero)" stroke-width="3.5" stroke-linecap="round"/>
          <polygon points="210,74 244,93 244,131 210,150 176,131 176,93" fill="#0B1325" stroke="#F5B700" stroke-width="2"/>
          <text x="210" y="121" text-anchor="middle" fill="#F8FAFC" font-family="'Barlow Condensed',sans-serif" font-weight="800" font-size="28" letter-spacing="2">TIV<tspan fill="#E11D2E">3</tspan></text>
          <text x="210" y="198" text-anchor="middle" fill="currentColor" fill-opacity="0.6" font-family="'JetBrains Mono',monospace" font-size="10" letter-spacing="2.5">DEMPSEY ROLL RECON // KORAKUEN HALL</text>
        </svg>
      </div>
      <div class="grid-4" style="gap:0;border-top:1px solid var(--border);text-align:center;">
        <div style="padding:12px 6px;border-inline-end:1px solid var(--border);"><strong style="font-family:var(--font-display);font-size:1.7rem;display:block;line-height:1;">${wCount}</strong><span style="font-family:var(--font-mono);font-size:0.64rem;color:var(--ink-dim);">${t('statWriteups')}</span></div>
        <div style="padding:12px 6px;border-inline-end:1px solid var(--border);"><strong style="font-family:var(--font-display);font-size:1.7rem;display:block;line-height:1;color:var(--accent);">${hCount}</strong><span style="font-family:var(--font-mono);font-size:0.64rem;color:var(--ink-dim);">${t('statHof')}</span></div>
        <div style="padding:12px 6px;border-inline-end:1px solid var(--border);"><strong style="font-family:var(--font-display);font-size:1.7rem;display:block;line-height:1;">${pCount}</strong><span style="font-family:var(--font-mono);font-size:0.64rem;color:var(--ink-dim);">${t('statProjects')}</span></div>
        <div style="padding:12px 6px;"><strong style="font-family:var(--font-display);font-size:1.7rem;display:block;line-height:1;color:var(--gold);">${cCount}</strong><span style="font-family:var(--font-mono);font-size:0.64rem;color:var(--ink-dim);">${t('statBelts')}</span></div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   PAGE 1: HOME (index.html)
   ========================================================================== */
function renderHome() {
  const lang = getLang();
  const design = getActiveDesign(siteData?.site?.defaultDesign);
  const s = siteData.site || {};
  const roles = lang === 'ar' && s.rolesAr ? s.rolesAr : (s.roles || []);
  const bio = lang === 'ar' && s.bioAr ? s.bioAr : (s.bio || '');
  const latestWriteups = (siteData.writeups || []).slice(0, 3);
  const featuredProjects = (siteData.projects || []).slice(0, 3);
  const services = (siteData.services || []).slice(0, 4);

  document.getElementById('pageRoot').innerHTML = `
    <section class="home-hero">
      <div class="wrap">
        <div class="hero-top-meta">
          <span><span class="status-dot"></span>${escapeHtml(s.roundBadge || 'KORAKUEN HALL // MAIN EVENT')}</span>
          <span>${escapeHtml(s.jpTag || 'はじめの一歩 · TIV3')}</span>
        </div>

        <div class="hero-split">
          <div>
            <h1 class="hero-title">
              ${escapeHtml(s.fighterName || 'Muhamed Ashraf')}
              <span class="hero-title-accent">${escapeHtml(s.brandName || 'TIV3')} // ${lang === 'ar' ? 'الأمن السيبراني والتحقيق الرقمي' : 'SECURITY OPS & FORENSICS'}</span>
            </h1>
            <div class="roles-row">
              ${roles.map((r) => `<span class="role-badge">${escapeHtml(r)}</span>`).join('')}
            </div>
            <p class="hero-bio">${escapeHtml(bio)}</p>
            <div class="hero-actions">
              <a href="./writeups.html" class="btn btn-primary">${escapeHtml(t('heroReadLogs'))}</a>
              <a href="${escapeHtml(s.cvUrl || './cv.html')}" class="btn btn-secondary">${escapeHtml(t('heroDownloadCv'))}</a>
              <a href="./projects.html" class="btn btn-outline">${escapeHtml(t('heroExploreProjects'))}</a>
            </div>
          </div>

          <div class="hero-visual-stage">
            ${buildHeroVisual(design)}
          </div>
        </div>
      </div>
    </section>

    <!-- Latest Writeups Preview -->
    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="kicker">${escapeHtml(t('writeupsKicker'))}</span>
            <h2 class="section-title">${escapeHtml(t('secLatestWriteups'))}</h2>
          </div>
          <a href="./writeups.html" class="btn btn-outline btn-sm">${escapeHtml(t('secViewAll'))}</a>
        </div>
        <div class="ledger-list" id="homeWriteupsList">
          ${latestWriteups.map((w, i) => writeupRowHtml(w, latestWriteups.length - i)).join('')}
        </div>
      </div>
    </section>

    <!-- Services Preview -->
    <section class="section section-alt">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="kicker">${escapeHtml(t('aboutKicker'))}</span>
            <h2 class="section-title">${escapeHtml(t('secServices'))}</h2>
          </div>
          <a href="./about.html" class="btn btn-outline btn-sm">${escapeHtml(t('secViewAll'))}</a>
        </div>
        <div class="grid-2">
          ${services
            .map(
              (sv) => `
            <article class="card card-hover">
              <span class="pill-badge">${escapeHtml(sv.tag)}</span>
              <h3 style="font-family:var(--font-display);font-size:1.45rem;margin:8px 0;">${escapeHtml(lang === 'ar' && sv.titleAr ? sv.titleAr : sv.title)}</h3>
              <p style="color:var(--ink-dim);font-size:0.92rem;">${escapeHtml(lang === 'ar' && sv.descAr ? sv.descAr : sv.desc)}</p>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- Featured Projects Preview -->
    <section class="section" style="border-bottom:none;">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="kicker">${escapeHtml(t('projectsKicker'))}</span>
            <h2 class="section-title">${escapeHtml(t('secFeaturedProjects'))}</h2>
          </div>
          <a href="./projects.html" class="btn btn-outline btn-sm">${escapeHtml(t('secViewAll'))}</a>
        </div>
        <div class="grid-3">
          ${featuredProjects.map((p, i) => projectCardHtml(p, i + 1)).join('')}
        </div>
      </div>
    </section>
  `;

  bindWriteupRows();
}

/* ==========================================================================
   PAGE 2: WRITEUPS (writeups.html)
   ========================================================================== */
function renderWriteupsPage() {
  const writeups = siteData.writeups || [];
  const cats = ['All', ...new Set(writeups.map((w) => w.category).filter(Boolean))];

  document.getElementById('pageRoot').innerHTML = `
    <section class="page-hero">
      <div class="wrap">
        <div class="section-head" style="margin-bottom:0;">
          <div>
            <span class="kicker">${escapeHtml(t('writeupsKicker'))}</span>
            <h1 class="section-title">${escapeHtml(t('writeupsTitle'))}</h1>
            <p class="section-sub">${escapeHtml(t('writeupsSub'))}</p>
          </div>
          <a href="./admin.html#writeups" class="btn btn-primary btn-sm">${escapeHtml(t('uploadWriteup'))}</a>
        </div>
      </div>
    </section>

    <section class="section" style="border-bottom:none;">
      <div class="wrap">
        <div class="toolbar">
          <div class="filter-tabs" id="writeupFilters">
            ${cats
              .map(
                (c) =>
                  `<button class="filter-tab ${c === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c === 'All' ? t('allFilter') : c)}</button>`
              )
              .join('')}
          </div>
          <input id="writeupSearch" class="search-input" type="search" value="${escapeHtml(searchQuery)}" placeholder="${escapeHtml(t('searchPlaceholder'))}" />
        </div>
        <div class="ledger-list" id="writeupsContainer"></div>
      </div>
    </section>
  `;

  const drawList = () => {
    const q = searchQuery.trim().toLowerCase();
    const list = writeups.filter((w) => {
      const mCat = activeCategory === 'All' || w.category === activeCategory;
      const hay = `${w.title} ${w.category} ${w.platform} ${w.excerpt} ${(w.tags || []).join(' ')}`.toLowerCase();
      return mCat && (!q || hay.includes(q));
    });
    const box = document.getElementById('writeupsContainer');
    box.innerHTML = list.length
      ? list.map((w, i) => writeupRowHtml(w, list.length - i)).join('')
      : `<div class="empty-state">No matching writeups found.</div>`;
    bindWriteupRows();
  };

  drawList();

  document.querySelectorAll('#writeupFilters .filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      document.querySelectorAll('#writeupFilters .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
      drawList();
    });
  });

  document.getElementById('writeupSearch').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    drawList();
  });
}

/* ==========================================================================
   PAGE 3: PROJECTS (projects.html)
   ========================================================================== */
function renderProjectsPage() {
  const projects = siteData.projects || [];
  const cats = ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))];

  document.getElementById('pageRoot').innerHTML = `
    <section class="page-hero">
      <div class="wrap">
        <div class="section-head" style="margin-bottom:0;">
          <div>
            <span class="kicker">${escapeHtml(t('projectsKicker'))}</span>
            <h1 class="section-title">${escapeHtml(t('projectsTitle'))}</h1>
            <p class="section-sub">${escapeHtml(t('projectsSub'))}</p>
          </div>
          <a href="./admin.html#projects" class="btn btn-primary btn-sm">${escapeHtml(t('addProject'))}</a>
        </div>
      </div>
    </section>

    <section class="section" style="border-bottom:none;">
      <div class="wrap">
        <div class="toolbar">
          <div class="filter-tabs" id="projFilters">
            ${cats
              .map(
                (c) =>
                  `<button class="filter-tab ${c === activeProjCat ? 'active' : ''}" data-pcat="${escapeHtml(c)}">${escapeHtml(c === 'All' ? t('allFilter') : c)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="grid-2" id="projectsContainer"></div>
      </div>
    </section>
  `;

  const draw = () => {
    const list = projects.filter((p) => activeProjCat === 'All' || p.category === activeProjCat);
    document.getElementById('projectsContainer').innerHTML = list.length
      ? list.map((p, i) => projectCardHtml(p, i + 1)).join('')
      : `<div class="empty-state" style="grid-column:1/-1;">No projects in this category.</div>`;
  };
  draw();

  document.querySelectorAll('#projFilters .filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeProjCat = btn.dataset.pcat;
      document.querySelectorAll('#projFilters .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
      draw();
    });
  });
}

/* ==========================================================================
   PAGE 4: ABOUT, SKILLS, SERVICES, TIMELINE & CV DOWNLOAD (about.html)
   ========================================================================== */
function renderAboutPage() {
  const lang = getLang();
  const s = siteData.site || {};
  const fp = siteData.fighterProfile || {};
  const quote = lang === 'ar' && s.quoteAr ? s.quoteAr : (s.quote || '');
  const specs = [
    [lang === 'ar' ? 'الاسم' : 'Fighter', s.fighterName || 'Muhamed Ashraf'],
    [lang === 'ar' ? 'الهوية' : 'Brand / Handle', s.brandName || 'TIV3'],
    [lang === 'ar' ? 'التخصص' : 'Division', fp.weightClass || 'Offensive & DFIR'],
    [lang === 'ar' ? 'الأسلوب' : 'Boxing Stance', fp.stance || 'Peek-a-Boo'],
    [lang === 'ar' ? 'المعمل' : 'Home Lab', fp.gym || 'TIV3 Security Labs'],
    [lang === 'ar' ? 'الضربة القاضية' : 'Signature Move', fp.signatureMove || 'Dempsey Roll Recon'],
    [lang === 'ar' ? 'الموقع' : 'Base', fp.location || 'Egypt'],
    [lang === 'ar' ? 'التوفر' : 'Availability', fp.availability || 'Open']
  ];

  document.getElementById('pageRoot').innerHTML = `
    <section class="page-hero">
      <div class="wrap">
        <div class="section-head" style="margin-bottom:0;">
          <div>
            <span class="kicker">${escapeHtml(t('aboutKicker'))}</span>
            <h1 class="section-title">${escapeHtml(t('aboutTitle'))}</h1>
            <p class="section-sub">${escapeHtml(t('aboutSub'))}</p>
          </div>
          <a href="${escapeHtml(s.cvUrl || './cv.html')}" class="btn btn-primary">${escapeHtml(t('heroDownloadCv'))} (PDF)</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap grid-2">
        <div class="card">
          <span class="kicker">${escapeHtml(t('tapeTitle'))}</span>
          <blockquote style="border-inline-start:3px solid var(--accent);padding:10px 14px;background:var(--accent-soft);margin-bottom:20px;font-style:italic;font-size:0.95rem;">
            ${escapeHtml(quote)}
          </blockquote>
          <div class="tape-list">
            ${specs
              .map(([k, v]) => `<div class="tape-item"><div class="tape-k">${escapeHtml(k)}</div><div class="tape-v">${escapeHtml(v)}</div></div>`)
              .join('')}
          </div>
        </div>

        <div class="card">
          <span class="kicker">${escapeHtml(t('skillsTitle'))}</span>
          ${(fp.skills || [])
            .map(
              (sk) => `
            <div class="skill-meter-row">
              <div class="skill-meter-top">
                <span>${escapeHtml(sk.name)}</span>
                <span style="font-family:var(--font-mono);color:var(--accent);">${Number(sk.level) || 0}%</span>
              </div>
              <div class="skill-bar"><div class="skill-fill" style="width:${Math.min(100, Number(sk.level) || 0)}%;"></div></div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- Services -->
    <section class="section section-alt">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="kicker">SERVICES</span>
            <h2 class="section-title">${escapeHtml(t('secServices'))}</h2>
          </div>
        </div>
        <div class="grid-2">
          ${(siteData.services || [])
            .map(
              (sv) => `
            <article class="card card-hover">
              <span class="pill-badge">${escapeHtml(sv.tag)}</span>
              <h3 style="font-family:var(--font-display);font-size:1.4rem;margin:8px 0;">${escapeHtml(lang === 'ar' && sv.titleAr ? sv.titleAr : sv.title)}</h3>
              <p style="color:var(--ink-dim);font-size:0.92rem;">${escapeHtml(lang === 'ar' && sv.descAr ? sv.descAr : sv.desc)}</p>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- Timeline & Toolbox -->
    <section class="section" style="border-bottom:none;">
      <div class="wrap grid-2">
        <div>
          <span class="kicker">${escapeHtml(t('timelineTitle'))}</span>
          <div class="timeline" style="margin-top:16px;">
            ${(siteData.experience || [])
              .map(
                (ex) => `
              <div class="timeline-item">
                <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent);font-weight:700;">${escapeHtml(ex.period)}</div>
                <h3 style="font-family:var(--font-display);font-size:1.3rem;margin:2px 0;">${escapeHtml(ex.role)}</h3>
                <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--accent-2);margin-bottom:5px;">${escapeHtml(ex.org)}</div>
                <p style="font-size:0.88rem;color:var(--ink-dim);">${escapeHtml(ex.summary)}</p>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <span class="kicker">${escapeHtml(t('toolboxTitle'))}</span>
          <div style="display:flex;flex-direction:column;gap:16px;margin-top:16px;">
            ${(siteData.toolbox || [])
              .map(
                (tb) => `
              <div class="card" style="padding:18px;">
                <h3 style="font-family:var(--font-display);font-size:1.18rem;margin-bottom:10px;">${escapeHtml(tb.category)}</h3>
                <div class="tag-row">
                  ${(tb.items || []).map((it) => `<span class="tag-chip">${escapeHtml(it)}</span>`).join('')}
                </div>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

/* ==========================================================================
   PAGE 5: STATS, BADGES, HALL OF FAME & CHAMPIONSHIP BELTS (stats.html)
   ========================================================================== */
function renderStatsPage() {
  const ps = siteData.platformStats || {};
  const thm = ps.tryhackme || {};
  const htb = ps.hackthebox || {};
  const bb = ps.bugbounty || {};
  const gh = ps.github || {};

  document.getElementById('pageRoot').innerHTML = `
    <section class="page-hero">
      <div class="wrap">
        <span class="kicker">${escapeHtml(t('statsKicker'))}</span>
        <h1 class="section-title">${escapeHtml(t('statsTitle'))}</h1>
        <p class="section-sub">${escapeHtml(t('statsSub'))}</p>
      </div>
    </section>

    <!-- Live Platform Telemetry Cards -->
    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="kicker">LIVE TELEMETRY</span>
            <h2 class="section-title">${escapeHtml(t('platformsTitle'))}</h2>
          </div>
        </div>
        <div class="grid-4">
          <a href="${escapeHtml(thm.profileUrl || 'https://tryhackme.com/')}" target="_blank" rel="noopener noreferrer" class="card card-hover">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent);font-weight:700;">TRYHACKME</div>
            <div style="font-family:var(--font-display);font-size:2rem;font-weight:800;margin:8px 0 2px;">${escapeHtml(thm.rank || 'Top 5%')}</div>
            <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-dim);">${escapeHtml(thm.roomsCompleted || '45+')} Rooms · @${escapeHtml(thm.username || 'TIV3')}</div>
          </a>

          <a href="${escapeHtml(htb.profileUrl || 'https://app.hackthebox.com/')}" target="_blank" rel="noopener noreferrer" class="card card-hover">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:#10b981;font-weight:700;">HACK THE BOX</div>
            <div style="font-family:var(--font-display);font-size:2rem;font-weight:800;margin:8px 0 2px;">${escapeHtml(htb.rank || 'Hacker')}</div>
            <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-dim);">${escapeHtml(htb.machinesOwned || '15+')} Machines · @${escapeHtml(htb.username || 'TIV3')}</div>
          </a>

          <a href="${escapeHtml(bb.profileUrl || 'https://hackerone.com/')}" target="_blank" rel="noopener noreferrer" class="card card-hover">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--gold);font-weight:700;">BUG BOUNTY</div>
            <div style="font-family:var(--font-display);font-size:2rem;font-weight:800;margin:8px 0 2px;">${escapeHtml(bb.validReports || '12+')} Valid</div>
            <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-dim);">${escapeHtml(bb.highestSeverity || 'High / Critical')}</div>
          </a>

          <a href="${escapeHtml(gh.profileUrl || 'https://github.com/yut3ev')}" target="_blank" rel="noopener noreferrer" class="card card-hover">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-2);font-weight:700;">GITHUB</div>
            <div style="font-family:var(--font-display);font-size:2rem;font-weight:800;margin:8px 0 2px;">${escapeHtml(gh.publicRepos || '15+')} Repos</div>
            <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-dim);">@${escapeHtml(gh.username || 'yut3ev')} · org/${escapeHtml(gh.org || 'tiv3')}</div>
          </a>
        </div>

        ${
          thm.userId
            ? `<div style="margin-top:22px;"><iframe src="https://tryhackme.com/api/v2/badges/public-profile?userPublicId=${encodeURIComponent(thm.userId)}" style="border:none;width:100%;max-width:340px;height:94px;" title="TryHackMe Live Badge"></iframe></div>`
            : ''
        }
      </div>
    </section>

    <!-- Earned Badges Grid -->
    <section class="section section-alt">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="kicker">BADGES</span>
            <h2 class="section-title">${escapeHtml(t('badgesTitle'))}</h2>
          </div>
        </div>
        <div class="grid-3">
          ${(siteData.badges || [])
            .map((b) => {
              const tierCls = (b.tier || '').toLowerCase() === 'gold' ? 'tier-gold' : (b.tier || '').toLowerCase() === 'cobalt' ? 'tier-cobalt' : '';
              return `
              <article class="card card-hover badge-card">
                <div class="badge-hex ${tierCls}">${escapeHtml(b.code)}</div>
                <div>
                  <div style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-faint);">${escapeHtml(b.issuer)}</div>
                  <h3 style="font-family:var(--font-display);font-size:1.25rem;margin:2px 0 4px;">${escapeHtml(b.title)}</h3>
                  <p style="font-size:0.84rem;color:var(--ink-dim);">${escapeHtml(b.desc)}</p>
                </div>
              </article>`;
            })
            .join('')}
        </div>
      </div>
    </section>

    <!-- Hall of Fame Disclosures -->
    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="kicker">KNOCKOUT RECORD</span>
            <h2 class="section-title">${escapeHtml(t('hofTitle'))}</h2>
          </div>
          <a href="./admin.html#hof" class="btn btn-outline btn-sm">+ Manage in Admin</a>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('thSeverity'))}</th>
                <th>${escapeHtml(t('thProgram'))}</th>
                <th>${escapeHtml(t('thVuln'))}</th>
                <th>${escapeHtml(t('thPlatform'))}</th>
                <th>${escapeHtml(t('thDate'))}</th>
                <th>${escapeHtml(t('thStatus'))}</th>
              </tr>
            </thead>
            <tbody>
              ${(siteData.hallOfFame || [])
                .map((h) => {
                  const sv = (h.severity || 'Medium').toLowerCase();
                  const cls = sv.includes('crit') ? 'sev-critical' : sv.includes('high') ? 'sev-high' : sv.includes('low') ? 'sev-low' : 'sev-medium';
                  return `<tr>
                    <td><span class="sev ${cls}">${escapeHtml(h.severity)}</span></td>
                    <td style="font-weight:700;">${escapeHtml(h.program)}</td>
                    <td style="color:var(--ink-dim);">${escapeHtml(h.vulnerability)}</td>
                    <td style="font-family:var(--font-mono);font-size:0.78rem;">${escapeHtml(h.platform)}</td>
                    <td style="font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-faint);">${escapeHtml(h.date)}</td>
                    <td style="font-family:var(--font-mono);font-size:0.76rem;color:#10b981;">${escapeHtml(h.status)}</td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Championship Belts (Certificates) -->
    <section class="section" style="border-bottom:none;">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="kicker">TITLE DEFENSES</span>
            <h2 class="section-title">${escapeHtml(t('beltsTitle'))}</h2>
          </div>
          <a href="./admin.html#certificates" class="btn btn-outline btn-sm">+ Manage Belts</a>
        </div>
        <div class="grid-3">
          ${(siteData.certificates || [])
            .map(
              (c) => `
            <article class="card card-hover" style="border-inline-start:4px solid var(--gold);display:flex;flex-direction:column;gap:8px;">
              <div style="font-family:var(--font-mono);font-size:0.68rem;color:var(--gold);font-weight:700;">${escapeHtml(c.rank || 'CERTIFIED')}</div>
              <h3 style="font-family:var(--font-display);font-size:1.3rem;">${escapeHtml(c.title)}</h3>
              <div style="font-size:0.86rem;color:var(--ink-dim);">${escapeHtml(c.issuer)}</div>
              <div style="margin-top:auto;padding-top:12px;border-top:1px solid var(--border);display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-faint);">
                <span>${escapeHtml(c.date)}${c.credentialId ? ` · ${escapeHtml(c.credentialId)}` : ''}</span>
                ${c.verifyUrl ? `<a href="${escapeHtml(c.verifyUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--gold);font-weight:700;">${escapeHtml(t('verifyBtn'))}</a>` : ''}
              </div>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

/* ==========================================================================
   PAGE 6: CONTACT & SOCIALS (contact.html)
   ========================================================================== */
function renderContactPage() {
  const email = siteData?.site?.contactEmail || 'contact@tiv3.sec';
  const socials = siteData.socials || [];

  document.getElementById('pageRoot').innerHTML = `
    <section class="page-hero">
      <div class="wrap">
        <span class="kicker">${escapeHtml(t('contactKicker'))}</span>
        <h1 class="section-title">${escapeHtml(t('contactTitle'))}</h1>
        <p class="section-sub">${escapeHtml(t('contactSub'))}</p>
      </div>
    </section>

    <section class="section" style="border-bottom:none;">
      <div class="wrap grid-2">
        <div class="card">
          <span class="kicker">${escapeHtml(t('socialsTitle'))}</span>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:var(--bg);border:1px solid var(--accent);border-radius:var(--radius-sm);margin:14px 0 20px;font-family:var(--font-mono);font-size:0.86rem;">
            <span>${escapeHtml(email)}</span>
            <button id="copyEmailBtn" class="btn btn-primary btn-sm" style="padding:5px 12px;font-size:0.72rem;">${escapeHtml(t('copyEmail'))}</button>
          </div>
          <div class="grid-2" style="gap:10px;">
            ${socials
              .map(
                (soc) => `
              <a href="${escapeHtml(soc.url)}" target="_blank" rel="noopener noreferrer" class="card card-hover" style="padding:14px 16px;display:flex;align-items:center;justify-content:space-between;">
                <div>
                  <span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;color:var(--accent);margin-inline-end:8px;">${escapeHtml(soc.icon)}</span>
                  <strong style="font-size:0.92rem;">${escapeHtml(soc.label)}</strong>
                  <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-faint);margin-top:2px;">${escapeHtml(soc.handle || '')}</div>
                </div>
                <span style="font-family:var(--font-mono);color:var(--ink-faint);">↗</span>
              </a>`
              )
              .join('')}
          </div>
        </div>

        <div class="card">
          <span class="kicker">${escapeHtml(t('formTitle'))}</span>
          <form id="contactForm" style="display:flex;flex-direction:column;gap:14px;margin-top:14px;">
            <input id="cfName" class="form-control" type="text" placeholder="${escapeHtml(t('formName'))}" required />
            <input id="cfSubject" class="form-control" type="text" placeholder="${escapeHtml(t('formSubject'))}" required />
            <textarea id="cfMessage" class="form-control" rows="5" placeholder="${escapeHtml(t('formMsg'))}" required></textarea>
            <button type="submit" class="btn btn-primary">${escapeHtml(t('formSend'))}</button>
          </form>
        </div>
      </div>
    </section>
  `;

  document.getElementById('copyEmailBtn').addEventListener('click', (e) => {
    navigator.clipboard?.writeText(email).then(() => {
      e.target.textContent = t('copied');
      setTimeout(() => (e.target.textContent = t('copyEmail')), 1500);
    });
  });

  document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = document.getElementById('cfName').value.trim();
    const sub = document.getElementById('cfSubject').value.trim();
    const msg = document.getElementById('cfMessage').value.trim();
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`[TIV3] ${sub}`)}&body=${encodeURIComponent(`From: ${n}\n\n${msg}`)}`;
  });
}

/* ==========================================================================
   PAGE 7: PRINTABLE / DOWNLOADABLE PDF CV (cv.html)
   ========================================================================== */
function renderCvPage() {
  const lang = getLang();
  const s = siteData.site || {};
  const fp = siteData.fighterProfile || {};
  const roles = lang === 'ar' && s.rolesAr ? s.rolesAr : (s.roles || []);
  const bio = lang === 'ar' && s.bioAr ? s.bioAr : (s.bio || '');

  document.getElementById('pageRoot').innerHTML = `
    <div class="wrap no-print" style="padding-top:26px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
      <a href="./about.html" class="btn btn-outline btn-sm">${escapeHtml(t('cvBackBtn'))}</a>
      <button id="printCvBtn" class="btn btn-primary btn-sm">${escapeHtml(t('cvPrintBtn'))}</button>
    </div>

    <div class="wrap">
      <article class="cv-sheet">
        <header style="border-bottom:2px solid var(--accent);padding-bottom:18px;margin-bottom:24px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div>
            <h1 style="font-family:var(--font-display);font-size:2.4rem;line-height:1.05;">${escapeHtml(s.fighterName || 'Muhamed Ashraf')}</h1>
            <div style="font-family:var(--font-mono);font-size:0.82rem;color:var(--accent);margin-top:6px;">${escapeHtml(roles.join(' · '))}</div>
          </div>
          <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-dim);text-align:end;">
            <div>${escapeHtml(s.contactEmail || 'contact@tiv3.sec')}</div>
            <div>https://tiv3.github.io/</div>
            <div>${escapeHtml(fp.location || 'Egypt')}</div>
          </div>
        </header>

        <section style="margin-bottom:24px;">
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:8px;">${lang === 'ar' ? 'الملخص المهني' : 'PROFESSIONAL SUMMARY'}</h2>
          <p style="font-size:0.94rem;color:var(--ink-dim);">${escapeHtml(bio)}</p>
        </section>

        <section style="margin-bottom:24px;">
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:12px;">${escapeHtml(t('timelineTitle'))}</h2>
          ${(siteData.experience || [])
            .map(
              (ex) => `
            <div style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;">
                <strong>${escapeHtml(ex.role)} — ${escapeHtml(ex.org)}</strong>
                <span style="font-family:var(--font-mono);font-size:0.76rem;color:var(--ink-faint);">${escapeHtml(ex.period)}</span>
              </div>
              <p style="font-size:0.88rem;color:var(--ink-dim);margin-top:3px;">${escapeHtml(ex.summary)}</p>
            </div>`
            )
            .join('')}
        </section>

        <section style="margin-bottom:24px;">
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:10px;">${escapeHtml(t('toolboxTitle'))}</h2>
          ${(siteData.toolbox || [])
            .map(
              (tb) => `<div style="margin-bottom:8px;font-size:0.9rem;"><strong>${escapeHtml(tb.category)}:</strong> <span style="color:var(--ink-dim);">${escapeHtml((tb.items || []).join(', '))}</span></div>`
            )
            .join('')}
        </section>

        <section style="margin-bottom:24px;">
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:10px;">${escapeHtml(t('projectsTitle'))}</h2>
          ${(siteData.projects || [])
            .map(
              (p) => `<div style="margin-bottom:8px;font-size:0.9rem;"><strong>${escapeHtml(p.title)}</strong> (${escapeHtml(p.category)}) — <span style="color:var(--ink-dim);">${escapeHtml(p.description)}</span></div>`
            )
            .join('')}
        </section>

        <section>
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:10px;">${escapeHtml(t('beltsTitle'))}</h2>
          ${(siteData.certificates || [])
            .map(
              (c) => `<div style="margin-bottom:6px;font-size:0.9rem;"><strong>${escapeHtml(c.title)}</strong> — ${escapeHtml(c.issuer)} (${escapeHtml(c.date)})</div>`
            )
            .join('')}
        </section>
      </article>
    </div>
  `;

  document.getElementById('printCvBtn').addEventListener('click', () => window.print());
}

/* ==========================================================================
   SHARED CARD TEMPLATES
   ========================================================================== */
function writeupRowHtml(w, num) {
  return `
    <article class="writeup-row" data-wid="${escapeHtml(w.id)}">
      <div class="w-num">
        <strong>LOG ${String(num).padStart(2, '0')}</strong>
        <span>${escapeHtml((w.date || '').replace(/-/g, '.'))}</span>
      </div>
      <div>
        <h3 class="w-title">${escapeHtml(w.title)}</h3>
        <p class="w-excerpt">${escapeHtml(w.excerpt || '')}</p>
        <div class="tag-row">
          ${(w.tags || []).slice(0, 5).map((tg) => `<span class="tag-chip">#${escapeHtml(tg)}</span>`).join('')}
        </div>
      </div>
      <div class="w-meta">
        <div class="pill-badge">${escapeHtml(w.category || 'Writeup')}</div>
        <div>${escapeHtml(w.platform || 'Lab')} · ${escapeHtml(w.difficulty || 'Medium')}</div>
      </div>
      <div style="font-family:var(--font-mono);font-size:1.15rem;color:var(--accent);text-align:end;">↗</div>
    </article>
  `;
}

function projectCardHtml(p, idx) {
  return `
    <article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
      <div>
        <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-faint);margin-bottom:8px;">
          <span>CASE ${String(idx).padStart(2, '0')} // ${escapeHtml(p.category || 'SEC')}</span>
          <span style="color:#10b981;font-weight:700;">${escapeHtml(p.status || 'ACTIVE')}</span>
        </div>
        <h3 style="font-family:var(--font-display);font-size:1.55rem;margin-bottom:8px;">${escapeHtml(p.title)}</h3>
        <p style="font-size:0.9rem;color:var(--ink-dim);">${escapeHtml(p.description || '')}</p>
      </div>
      <div>
        <div class="tag-row" style="margin-bottom:14px;">
          ${(p.tags || []).map((tg) => `<span class="tag-chip">${escapeHtml(tg)}</span>`).join('')}
        </div>
        <div style="display:flex;gap:10px;padding-top:12px;border-top:1px solid var(--border);">
          ${p.githubUrl ? `<a href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">${escapeHtml(t('sourceBtn'))}</a>` : ''}
          ${p.liveUrl ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${escapeHtml(t('liveBtn'))}</a>` : ''}
        </div>
      </div>
    </article>
  `;
}

function bindWriteupRows() {
  document.querySelectorAll('.writeup-row').forEach((row) => {
    row.addEventListener('click', () => openWriteupModal(siteData, row.dataset.wid));
  });
}

boot();
