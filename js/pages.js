/* ==========================================================================
   TIV3 — MULTI-PAGE RENDERER WITH 3 GENUINELY DIFFERENT HOME ARCHITECTURES
   - Manga Home: 12-Col Comic Book Spread + Speech Bubble + Move-List Services
   - Arena Home: Centered Korakuen Ring Broadcast + Dempsey Roll + 60/40 Feed
   - Cyber Home: Bento Researcher Workspace + Live CLI Terminal + Index Table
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
   HOME DISPATCHER — 3 COMPLETELY DIFFERENT HOME LAYOUTS!
   ========================================================================== */
function renderHome() {
  const design = getActiveDesign(siteData?.site?.defaultDesign || 'manga');
  if (design === 'manga') renderHomeManga();
  else if (design === 'arena') renderHomeArena();
  else renderHomeCyber();
}

/* --- DESIGN 1 HOME: 12-COL HAJIME NO IPPO MANGA COMIC SPREAD --- */
function renderHomeManga() {
  const lang = getLang();
  const s = siteData.site || {};
  const roles = lang === 'ar' && s.rolesAr ? s.rolesAr : (s.roles || []);
  const bio = lang === 'ar' && s.bioAr ? s.bioAr : (s.bio || '');
  const writeups = (siteData.writeups || []).slice(0, 4);
  const services = (siteData.services || []).slice(0, 4);
  const projects = (siteData.projects || []).slice(0, 3);
  const moveNames = ['DEMPSEY ROLL', 'GAZELLE PUNCH', 'LIVER BLOW', 'PEEK-A-BOO'];

  document.getElementById('pageRoot').innerHTML = `
    <div class="manga-page-spread">
      <div class="wrap">
        <div class="manga-comic-grid">
          <!-- PANEL 1: MAIN FIGHTER SPREAD -->
          <section class="m-panel m-panel-hero">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span class="pill-badge">CHAPTER 01 // ${escapeHtml(s.brandName || 'TIV3')}</span>
              <span style="font-family:var(--font-mono);font-size:0.74rem;font-weight:800;color:var(--accent);">はじめの一歩 · 幕之内一歩</span>
            </div>

            <h1 class="manga-big-title">${escapeHtml(s.fighterName || 'MUHAMED ASHRAF')}</h1>

            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${roles.map((r) => `<span style="font-family:var(--font-mono);font-size:0.74rem;font-weight:800;border:2px solid var(--border-strong);padding:4px 10px;">${escapeHtml(r)}</span>`).join('')}
            </div>

            <div class="manga-speech-bubble">${escapeHtml(bio)}</div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <a href="./writeups.html" class="btn btn-primary">${escapeHtml(t('heroReadLogs'))} →</a>
              <a href="${escapeHtml(s.cvUrl || './cv.html')}" class="btn btn-secondary">${escapeHtml(t('heroDownloadCv'))}</a>
              <a href="./stats.html" class="btn btn-outline">${escapeHtml(t('navStats'))}</a>
            </div>
          </section>

          <!-- PANEL 2: RED KAMOGAWA SFX & RECORD STAMP -->
          <aside class="m-panel m-panel-sfx">
            <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.72rem;font-weight:800;letter-spacing:0.14em;">
              <span>KAMOGAWA GYM</span>
              <span>K.O. RECORD</span>
            </div>
            <div style="text-align:center;padding:24px 0;">
              <div style="font-family:var(--font-display);font-size:4.4rem;font-weight:800;font-style:italic;line-height:0.9;text-shadow:4px 4px 0 #0c0c0f;">一歩</div>
              <div style="font-family:var(--font-mono);font-size:0.75rem;letter-spacing:0.2em;margin-top:8px;">FIGHTING SPIRIT</div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div style="background:#0c0c0f;color:#f5f0e4;padding:10px;text-align:center;">
                <strong style="font-family:var(--font-display);font-size:1.7rem;display:block;line-height:1;">${String((siteData.writeups || []).length).padStart(2, '0')}</strong>
                <span style="font-family:var(--font-mono);font-size:0.62rem;">${escapeHtml(t('statWriteups'))}</span>
              </div>
              <div style="background:#0c0c0f;color:#eab308;padding:10px;text-align:center;">
                <strong style="font-family:var(--font-display);font-size:1.7rem;display:block;line-height:1;">${String((siteData.hallOfFame || []).length).padStart(2, '0')}</strong>
                <span style="font-family:var(--font-mono);font-size:0.62rem;">${escapeHtml(t('statHof'))}</span>
              </div>
              <div style="background:#0c0c0f;color:#f5f0e4;padding:10px;text-align:center;">
                <strong style="font-family:var(--font-display);font-size:1.7rem;display:block;line-height:1;">${String((siteData.projects || []).length).padStart(2, '0')}</strong>
                <span style="font-family:var(--font-mono);font-size:0.62rem;">${escapeHtml(t('statProjects'))}</span>
              </div>
              <div style="background:#0c0c0f;color:#eab308;padding:10px;text-align:center;">
                <strong style="font-family:var(--font-display);font-size:1.7rem;display:block;line-height:1;">${String((siteData.certificates || []).length).padStart(2, '0')}</strong>
                <span style="font-family:var(--font-mono);font-size:0.62rem;">${escapeHtml(t('statBelts'))}</span>
              </div>
            </div>
          </aside>

          <!-- PANEL 3: SIGNATURE MOVES (SERVICES) -->
          <section class="m-panel m-panel-moves">
            <span class="kicker">SPECIAL TECHNIQUES</span>
            <h2 style="font-family:var(--font-display);font-size:1.75rem;font-style:italic;text-transform:uppercase;margin-bottom:14px;">${escapeHtml(t('secServices'))}</h2>
            ${services
              .map(
                (sv, idx) => `
              <div class="manga-move-row">
                <span class="manga-move-num">0${idx + 1}</span>
                <div>
                  <div style="font-family:var(--font-mono);font-size:0.65rem;color:var(--accent);font-weight:800;">${moveNames[idx] || sv.tag} // ${escapeHtml(sv.tag)}</div>
                  <strong style="font-size:0.96rem;">${escapeHtml(lang === 'ar' && sv.titleAr ? sv.titleAr : sv.title)}</strong>
                  <p style="font-size:0.82rem;color:var(--ink-dim);margin-top:2px;">${escapeHtml(lang === 'ar' && sv.descAr ? sv.descAr : sv.desc)}</p>
                </div>
              </div>`
              )
              .join('')}
          </section>

          <!-- PANEL 4: STORYBOARD WRITEUPS -->
          <section class="m-panel m-panel-logs">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
              <div>
                <span class="kicker">FIGHT LOGS</span>
                <h2 style="font-family:var(--font-display);font-size:1.75rem;font-style:italic;text-transform:uppercase;">${escapeHtml(t('secLatestWriteups'))}</h2>
              </div>
              <a href="./writeups.html" class="btn btn-outline btn-sm">${escapeHtml(t('secViewAll'))}</a>
            </div>
            <div class="grid-2" style="gap:14px;">
              ${writeups
                .map(
                  (w, i) => `
                <article class="manga-story-card" data-wid="${escapeHtml(w.id)}">
                  <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.66rem;margin-bottom:6px;">
                    <strong style="color:var(--accent);">CH.0${writeups.length - i} · ${escapeHtml(w.category)}</strong>
                    <span style="color:var(--ink-faint);">${escapeHtml(w.date)}</span>
                  </div>
                  <h3 style="font-family:var(--font-display);font-size:1.12rem;line-height:1.25;margin-bottom:6px;">${escapeHtml(w.title)}</h3>
                  <p style="font-size:0.8rem;color:var(--ink-dim);">${escapeHtml((w.excerpt || '').slice(0, 110))}...</p>
                </article>`
                )
                .join('')}
            </div>
          </section>

          <!-- PANEL 5: FEATURED PROJECTS -->
          <section class="m-panel m-panel-projects">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
              <h2 style="font-family:var(--font-display);font-size:1.8rem;font-style:italic;text-transform:uppercase;">${escapeHtml(t('secFeaturedProjects'))}</h2>
              <a href="./projects.html" class="btn btn-outline btn-sm">${escapeHtml(t('secViewAll'))}</a>
            </div>
            <div class="grid-3">
              ${projects.map((p, i) => projectCardHtml(p, i + 1)).join('')}
            </div>
          </section>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-wid]').forEach((el) => {
    el.addEventListener('click', () => openWriteupModal(siteData, el.dataset.wid));
  });
}

/* --- DESIGN 2 HOME: CENTERED KORAKUEN HALL BROADCAST + 60/40 FEED --- */
function renderHomeArena() {
  const lang = getLang();
  const s = siteData.site || {};
  const ps = siteData.platformStats || {};
  const roles = lang === 'ar' && s.rolesAr ? s.rolesAr : (s.roles || []);
  const bio = lang === 'ar' && s.bioAr ? s.bioAr : (s.bio || '');
  const writeups = (siteData.writeups || []).slice(0, 4);
  const projects = (siteData.projects || []).slice(0, 2);

  document.getElementById('pageRoot').innerHTML = `
    <section class="arena-hero">
      <div class="wrap">
        <div class="arena-broadcast-pill">
          <span style="width:8px;height:8px;border-radius:50%;background:var(--accent);display:inline-block;"></span>
          <span>KORAKUEN HALL MAIN EVENT · ${escapeHtml(s.jpTag || '風神 FEATHERWEIGHT')}</span>
        </div>

        <h1 class="arena-mega-title">${escapeHtml(s.fighterName || 'MUHAMED ASHRAF')}</h1>
        <div class="arena-mega-sub">${escapeHtml(roles.join('  ·  '))}</div>

        <p style="max-width:650px;margin:0 auto 24px;color:var(--ink-dim);font-size:1.02rem;">${escapeHtml(bio)}</p>

        <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:12px;">
          <a href="./writeups.html" class="btn btn-primary">${escapeHtml(t('heroReadLogs'))} →</a>
          <a href="${escapeHtml(s.cvUrl || './cv.html')}" class="btn btn-secondary">${escapeHtml(t('heroDownloadCv'))}</a>
          <a href="./stats.html" class="btn btn-outline">${escapeHtml(t('navStats'))}</a>
        </div>

        <!-- Horizontal Animated Dempsey Roll Wave Ribbon -->
        <svg viewBox="0 0 840 66" fill="none" style="max-width:760px;margin:28px auto 0;">
          <defs>
            <linearGradient id="arenaWave" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#2563EB"/>
              <stop offset="50%" stop-color="#E11D2E"/>
              <stop offset="100%" stop-color="#F5B700"/>
            </linearGradient>
          </defs>
          <path d="M10 33 C90 4, 170 62, 250 33 C330 4, 410 62, 490 33 C570 4, 650 62, 730 33 C770 18, 800 26, 830 33" stroke="rgba(37,99,235,0.22)" stroke-width="2"/>
          <path class="dempsey-ribbon-path" d="M10 33 C90 4, 170 62, 250 33 C330 4, 410 62, 490 33 C570 4, 650 62, 730 33 C770 18, 800 26, 830 33" stroke="url(#arenaWave)" stroke-width="3.2" stroke-linecap="round"/>
        </svg>

        <!-- 4-Column Stadium Scoreboard -->
        <div class="arena-scoreboard">
          <a href="./writeups.html" class="arena-score-cell">
            <div class="arena-score-num">${String((siteData.writeups || []).length).padStart(2, '0')}</div>
            <div class="arena-score-lbl">${escapeHtml(t('statWriteups'))}</div>
          </a>
          <a href="./stats.html" class="arena-score-cell">
            <div class="arena-score-num" style="color:var(--accent);">${String((siteData.hallOfFame || []).length).padStart(2, '0')}</div>
            <div class="arena-score-lbl">${escapeHtml(t('statHof'))}</div>
          </a>
          <a href="./projects.html" class="arena-score-cell">
            <div class="arena-score-num" style="color:var(--accent-2);">${String((siteData.projects || []).length).padStart(2, '0')}</div>
            <div class="arena-score-lbl">${escapeHtml(t('statProjects'))}</div>
          </a>
          <a href="./stats.html" class="arena-score-cell">
            <div class="arena-score-num" style="color:var(--gold);">${String((siteData.certificates || []).length).padStart(2, '0')}</div>
            <div class="arena-score-lbl">${escapeHtml(t('statBelts'))}</div>
          </a>
        </div>
      </div>
    </section>

    <!-- 60/40 Broadcast Feed + Live Telemetry Sidebar -->
    <section class="section" style="border-bottom:none;">
      <div class="wrap arena-split-feed">
        <div>
          <div class="section-head">
            <div>
              <span class="kicker">MAIN CARD FEED</span>
              <h2 class="section-title">${escapeHtml(t('secLatestWriteups'))}</h2>
            </div>
            <a href="./writeups.html" class="btn btn-outline btn-sm">${escapeHtml(t('secViewAll'))}</a>
          </div>
          <div class="ledger-list">
            ${writeups.map((w, i) => writeupRowHtml(w, writeups.length - i)).join('')}
          </div>

          <div class="section-head" style="margin-top:44px;">
            <div>
              <span class="kicker">ARSENAL</span>
              <h2 class="section-title">${escapeHtml(t('secFeaturedProjects'))}</h2>
            </div>
            <a href="./projects.html" class="btn btn-outline btn-sm">${escapeHtml(t('secViewAll'))}</a>
          </div>
          <div class="grid-2">
            ${projects.map((p, i) => projectCardHtml(p, i + 1)).join('')}
          </div>
        </div>

        <aside style="display:flex;flex-direction:column;gap:18px;">
          <div class="card" style="border-top:4px solid var(--accent-2);">
            <span class="kicker">LIVE PLATFORM TELEMETRY</span>
            <div style="display:flex;flex-direction:column;gap:12px;margin-top:10px;">
              <div style="display:flex;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid var(--border);">
                <span style="font-family:var(--font-mono);font-size:0.78rem;">TryHackMe</span>
                <strong style="color:var(--accent);">${escapeHtml(ps.tryhackme?.rank || 'Top 5%')} (${escapeHtml(ps.tryhackme?.roomsCompleted || '45+')})</strong>
              </div>
              <div style="display:flex;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid var(--border);">
                <span style="font-family:var(--font-mono);font-size:0.78rem;">Hack The Box</span>
                <strong style="color:#10b981;">${escapeHtml(ps.hackthebox?.rank || 'Hacker')}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid var(--border);">
                <span style="font-family:var(--font-mono);font-size:0.78rem;">Bug Bounty</span>
                <strong style="color:var(--gold);">${escapeHtml(ps.bugbounty?.validReports || '12+')} Valid</strong>
              </div>
              <div style="display:flex;justify-content:space-between;">
                <span style="font-family:var(--font-mono);font-size:0.78rem;">GitHub</span>
                <strong style="color:var(--accent-2);">@${escapeHtml(ps.github?.username || 'yut3ev')}</strong>
              </div>
            </div>
            <a href="./stats.html" class="btn btn-secondary btn-sm" style="width:100%;margin-top:16px;">${escapeHtml(t('navStats'))} →</a>
          </div>

          <div class="card" style="border-top:4px solid var(--gold);">
            <span class="kicker">${escapeHtml(t('secServices'))}</span>
            ${(siteData.services || [])
              .map(
                (sv) => `
              <div style="padding:10px 0;border-bottom:1px solid var(--border);">
                <strong style="font-size:0.92rem;display:block;">${escapeHtml(lang === 'ar' && sv.titleAr ? sv.titleAr : sv.title)}</strong>
                <span style="font-family:var(--font-mono);font-size:0.68rem;color:var(--accent-2);">${escapeHtml(sv.tag)}</span>
              </div>`
              )
              .join('')}
            <a href="./about.html" class="btn btn-outline btn-sm" style="width:100%;margin-top:14px;">${escapeHtml(t('navAbout'))} →</a>
          </div>
        </aside>
      </div>
    </section>
  `;

  bindWriteupRows();
}

/* --- DESIGN 3 HOME: TACTICAL CYBER BENTO WORKSPACE + LIVE TERMINAL --- */
function renderHomeCyber() {
  const lang = getLang();
  const s = siteData.site || {};
  const ps = siteData.platformStats || {};
  const roles = lang === 'ar' && s.rolesAr ? s.rolesAr : (s.roles || []);
  const bio = lang === 'ar' && s.bioAr ? s.bioAr : (s.bio || '');
  const writeups = (siteData.writeups || []).slice(0, 5);
  const projects = (siteData.projects || []).slice(0, 3);
  const email = s.contactEmail || 'contact@tiv3.sec';

  document.getElementById('pageRoot').innerHTML = `
    <div class="wrap">
      <div class="cyber-bento">
        <!-- BENTO 1: MINIMALIST RESEARCHER INTRO -->
        <section class="card cb-intro" style="display:flex;flex-direction:column;justify-content:space-between;gap:18px;">
          <div>
            <span class="kicker">RESEARCHER DOSSIER // ${escapeHtml(s.brandName || 'TIV3')}</span>
            <h1 style="font-family:var(--font-display);font-size:clamp(2.2rem,4vw,3.2rem);font-weight:800;letter-spacing:-0.03em;line-height:1.08;margin-bottom:10px;">
              ${escapeHtml(s.fighterName || 'Muhamed Ashraf')}
            </h1>
            <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--accent-2);margin-bottom:14px;">
              ${escapeHtml(roles.join('  ·  '))}
            </div>
            <p style="color:var(--ink-dim);font-size:0.95rem;">${escapeHtml(bio)}</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <a href="./writeups.html" class="btn btn-primary btn-sm">${escapeHtml(t('heroReadLogs'))}</a>
            <a href="${escapeHtml(s.cvUrl || './cv.html')}" class="btn btn-outline btn-sm">${escapeHtml(t('heroDownloadCv'))}</a>
            <button id="cyberCopyEmail" class="btn btn-outline btn-sm">${escapeHtml(email)}</button>
          </div>
        </section>

        <!-- BENTO 2: LIVE CLI TERMINAL -->
        <aside class="cb-term">
          <div class="cyber-terminal">
            <div class="cyber-term-bar">
              <div class="term-dots"><span></span><span></span><span></span></div>
              <span>tiv3@kamogawa-lab:~</span>
              <span class="t-ok">● ACTIVE</span>
            </div>
            <div class="cyber-term-body">
              <div><span class="t-prompt">$</span> <span class="t-cmd">whoami</span></div>
              <div class="t-out">${escapeHtml(s.fighterName || 'Muhamed Ashraf')} (<span class="t-gold">TIV3</span>)</div>
              <div style="margin-top:6px;"><span class="t-prompt">$</span> <span class="t-cmd">cat stance.conf</span></div>
              <div class="t-out">mode: Peek-a-Boo // Dempsey_Roll_Recon</div>
              <div class="t-out">focus: BugBounty, DFIR, RedTeam</div>
              <div style="margin-top:6px;"><span class="t-prompt">$</span> <span class="t-cmd">tiv3 --summary</span></div>
              <div class="t-out">logs=<span class="t-ok">${(siteData.writeups || []).length}</span> hof=<span class="t-gold">${(siteData.hallOfFame || []).length}</span> projects=<span class="t-ok">${(siteData.projects || []).length}</span> certs=<span class="t-gold">${(siteData.certificates || []).length}</span></div>
            </div>
          </div>
        </aside>

        <!-- BENTO 3: COMPACT MONOSPACE WRITEUPS INDEX -->
        <section class="card cb-logs">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <div>
              <span class="kicker">INDEX</span>
              <h2 style="font-family:var(--font-display);font-size:1.35rem;">${escapeHtml(t('secLatestWriteups'))}</h2>
            </div>
            <a href="./writeups.html" class="ctrl-btn">${escapeHtml(t('secViewAll'))}</a>
          </div>
          <div>
            ${writeups
              .map(
                (w) => `
              <div class="cyber-compact-row" data-wid="${escapeHtml(w.id)}">
                <div style="min-width:0;">
                  <div style="font-weight:600;font-size:0.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(w.title)}</div>
                  <div style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-faint);">${escapeHtml(w.category)} · ${escapeHtml(w.platform)}</div>
                </div>
                <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-faint);white-space:nowrap;">${escapeHtml(w.date)} ↗</span>
              </div>`
              )
              .join('')}
          </div>
        </section>

        <!-- BENTO 4: LIVE TELEMETRY & BADGES SNAPSHOT -->
        <aside class="card cb-telemetry" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <span class="kicker">TELEMETRY</span>
            <h2 style="font-family:var(--font-display);font-size:1.3rem;margin-bottom:12px;">${escapeHtml(t('platformsTitle'))}</h2>
            <div style="display:flex;flex-direction:column;gap:10px;font-family:var(--font-mono);font-size:0.76rem;">
              <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--bg);border:1px solid var(--border);border-radius:6px;">
                <span>TryHackMe</span><strong style="color:var(--accent);">${escapeHtml(ps.tryhackme?.rank || 'Top 5%')}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--bg);border:1px solid var(--border);border-radius:6px;">
                <span>Hack The Box</span><strong style="color:var(--accent-2);">${escapeHtml(ps.hackthebox?.rank || 'Hacker')}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--bg);border:1px solid var(--border);border-radius:6px;">
                <span>Hall of Fame</span><strong style="color:var(--gold);">${(siteData.hallOfFame || []).length} Disclosures</strong>
              </div>
              <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--bg);border:1px solid var(--border);border-radius:6px;">
                <span>Badges</span><strong>${(siteData.badges || []).length} Earned</strong>
              </div>
            </div>
          </div>
          <a href="./stats.html" class="btn btn-outline btn-sm" style="width:100%;">${escapeHtml(t('navStats'))} →</a>
        </aside>

        <!-- BENTO 5: PROJECTS STRIP -->
        <section class="cb-projects">
          <div class="section-head" style="margin-bottom:16px;">
            <div>
              <span class="kicker">REPOSITORIES</span>
              <h2 style="font-family:var(--font-display);font-size:1.45rem;">${escapeHtml(t('secFeaturedProjects'))}</h2>
            </div>
            <a href="./projects.html" class="ctrl-btn">${escapeHtml(t('secViewAll'))}</a>
          </div>
          <div class="grid-3">
            ${projects.map((p, i) => projectCardHtml(p, i + 1)).join('')}
          </div>
        </section>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-wid]').forEach((el) => {
    el.addEventListener('click', () => openWriteupModal(siteData, el.dataset.wid));
  });
  document.getElementById('cyberCopyEmail')?.addEventListener('click', (e) => {
    navigator.clipboard?.writeText(email).then(() => {
      e.target.textContent = t('copied');
      setTimeout(() => (e.target.textContent = email), 1500);
    });
  });
}

/* ==========================================================================
   SEPARATE PAGES (writeups, projects, about, stats, contact, cv)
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
            ${cats.map((c) => `<button class="filter-tab ${c === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c === 'All' ? t('allFilter') : c)}</button>`).join('')}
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
            ${cats.map((c) => `<button class="filter-tab ${c === activeProjCat ? 'active' : ''}" data-pcat="${escapeHtml(c)}">${escapeHtml(c === 'All' ? t('allFilter') : c)}</button>`).join('')}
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
            ${specs.map(([k, v]) => `<div class="tape-item"><div class="tape-k">${escapeHtml(k)}</div><div class="tape-v">${escapeHtml(v)}</div></div>`).join('')}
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
              <h3 style="font-family:var(--font-display);font-size:1.38rem;margin:8px 0;">${escapeHtml(lang === 'ar' && sv.titleAr ? sv.titleAr : sv.title)}</h3>
              <p style="color:var(--ink-dim);font-size:0.91rem;">${escapeHtml(lang === 'ar' && sv.descAr ? sv.descAr : sv.desc)}</p>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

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
                <h3 style="font-family:var(--font-display);font-size:1.28rem;margin:2px 0;">${escapeHtml(ex.role)}</h3>
                <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--accent-2);margin-bottom:5px;">${escapeHtml(ex.org)}</div>
                <p style="font-size:0.88rem;color:var(--ink-dim);">${escapeHtml(ex.summary)}</p>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <span class="kicker">${escapeHtml(t('toolboxTitle'))}</span>
          <div style="display:flex;flex-direction:column;gap:14px;margin-top:16px;">
            ${(siteData.toolbox || [])
              .map(
                (tb) => `
              <div class="card" style="padding:18px;">
                <h3 style="font-family:var(--font-display);font-size:1.15rem;margin-bottom:8px;">${escapeHtml(tb.category)}</h3>
                <div class="tag-row">${(tb.items || []).map((it) => `<span class="tag-chip">${escapeHtml(it)}</span>`).join('')}</div>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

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
            <div style="font-family:var(--font-display);font-size:1.95rem;font-weight:800;margin:8px 0 2px;">${escapeHtml(thm.rank || 'Top 5%')}</div>
            <div style="font-family:var(--font-mono);font-size:0.73rem;color:var(--ink-dim);">${escapeHtml(thm.roomsCompleted || '45+')} Rooms · @${escapeHtml(thm.username || 'TIV3')}</div>
          </a>
          <a href="${escapeHtml(htb.profileUrl || 'https://app.hackthebox.com/')}" target="_blank" rel="noopener noreferrer" class="card card-hover">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:#10b981;font-weight:700;">HACK THE BOX</div>
            <div style="font-family:var(--font-display);font-size:1.95rem;font-weight:800;margin:8px 0 2px;">${escapeHtml(htb.rank || 'Hacker')}</div>
            <div style="font-family:var(--font-mono);font-size:0.73rem;color:var(--ink-dim);">${escapeHtml(htb.machinesOwned || '15+')} Machines · @${escapeHtml(htb.username || 'TIV3')}</div>
          </a>
          <a href="${escapeHtml(bb.profileUrl || 'https://hackerone.com/')}" target="_blank" rel="noopener noreferrer" class="card card-hover">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--gold);font-weight:700;">BUG BOUNTY</div>
            <div style="font-family:var(--font-display);font-size:1.95rem;font-weight:800;margin:8px 0 2px;">${escapeHtml(bb.validReports || '12+')} Valid</div>
            <div style="font-family:var(--font-mono);font-size:0.73rem;color:var(--ink-dim);">${escapeHtml(bb.highestSeverity || 'High / Critical')}</div>
          </a>
          <a href="${escapeHtml(gh.profileUrl || 'https://github.com/yut3ev')}" target="_blank" rel="noopener noreferrer" class="card card-hover">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-2);font-weight:700;">GITHUB</div>
            <div style="font-family:var(--font-display);font-size:1.95rem;font-weight:800;margin:8px 0 2px;">${escapeHtml(gh.publicRepos || '15+')} Repos</div>
            <div style="font-family:var(--font-mono);font-size:0.73rem;color:var(--ink-dim);">@${escapeHtml(gh.username || 'yut3ev')} · org/${escapeHtml(gh.org || 'tiv3')}</div>
          </a>
        </div>
        ${thm.userId ? `<div style="margin-top:20px;"><iframe src="https://tryhackme.com/api/v2/badges/public-profile?userPublicId=${encodeURIComponent(thm.userId)}" style="border:none;width:100%;max-width:340px;height:94px;" title="TryHackMe Badge"></iframe></div>` : ''}
      </div>
    </section>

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
              return `<article class="card card-hover badge-card">
                <div class="badge-hex ${tierCls}">${escapeHtml(b.code)}</div>
                <div>
                  <div style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-faint);">${escapeHtml(b.issuer)}</div>
                  <h3 style="font-family:var(--font-display);font-size:1.22rem;margin:2px 0 4px;">${escapeHtml(b.title)}</h3>
                  <p style="font-size:0.84rem;color:var(--ink-dim);">${escapeHtml(b.desc)}</p>
                </div>
              </article>`;
            })
            .join('')}
        </div>
      </div>
    </section>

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
              <h3 style="font-family:var(--font-display);font-size:1.28rem;">${escapeHtml(c.title)}</h3>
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
                  <strong style="font-size:0.9rem;">${escapeHtml(soc.label)}</strong>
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

function renderCvPage() {
  const lang = getLang();
  const s = siteData.site || {};
  const fp = siteData.fighterProfile || {};
  const roles = lang === 'ar' && s.rolesAr ? s.rolesAr : (s.roles || []);
  const bio = lang === 'ar' && s.bioAr ? s.bioAr : (s.bio || '');

  document.getElementById('pageRoot').innerHTML = `
    <div class="wrap no-print" style="padding-top:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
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

        <section style="margin-bottom:22px;">
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:8px;">${lang === 'ar' ? 'الملخص المهني' : 'PROFESSIONAL SUMMARY'}</h2>
          <p style="font-size:0.94rem;color:var(--ink-dim);">${escapeHtml(bio)}</p>
        </section>

        <section style="margin-bottom:22px;">
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:12px;">${escapeHtml(t('timelineTitle'))}</h2>
          ${(siteData.experience || [])
            .map(
              (ex) => `<div style="margin-bottom:14px;">
                <div style="display:flex;justify-content:space-between;flex-wrap:wrap;"><strong>${escapeHtml(ex.role)} — ${escapeHtml(ex.org)}</strong><span style="font-family:var(--font-mono);font-size:0.76rem;color:var(--ink-faint);">${escapeHtml(ex.period)}</span></div>
                <p style="font-size:0.88rem;color:var(--ink-dim);margin-top:3px;">${escapeHtml(ex.summary)}</p>
              </div>`
            )
            .join('')}
        </section>

        <section style="margin-bottom:22px;">
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:10px;">${escapeHtml(t('toolboxTitle'))}</h2>
          ${(siteData.toolbox || []).map((tb) => `<div style="margin-bottom:8px;font-size:0.9rem;"><strong>${escapeHtml(tb.category)}:</strong> <span style="color:var(--ink-dim);">${escapeHtml((tb.items || []).join(', '))}</span></div>`).join('')}
        </section>

        <section style="margin-bottom:22px;">
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:10px;">${escapeHtml(t('projectsTitle'))}</h2>
          ${(siteData.projects || []).map((p) => `<div style="margin-bottom:8px;font-size:0.9rem;"><strong>${escapeHtml(p.title)}</strong> (${escapeHtml(p.category)}) — <span style="color:var(--ink-dim);">${escapeHtml(p.description)}</span></div>`).join('')}
        </section>

        <section>
          <h2 style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent);margin-bottom:10px;">${escapeHtml(t('beltsTitle'))}</h2>
          ${(siteData.certificates || []).map((c) => `<div style="margin-bottom:6px;font-size:0.9rem;"><strong>${escapeHtml(c.title)}</strong> — ${escapeHtml(c.issuer)} (${escapeHtml(c.date)})</div>`).join('')}
        </section>
      </article>
    </div>
  `;

  document.getElementById('printCvBtn').addEventListener('click', () => window.print());
}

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
        <div class="tag-row">${(w.tags || []).slice(0, 5).map((tg) => `<span class="tag-chip">#${escapeHtml(tg)}</span>`).join('')}</div>
      </div>
      <div class="w-meta">
        <div class="pill-badge">${escapeHtml(w.category || 'Writeup')}</div>
        <div>${escapeHtml(w.platform || 'Lab')} · ${escapeHtml(w.difficulty || 'Medium')}</div>
      </div>
      <div style="font-family:var(--font-mono);font-size:1.1rem;color:var(--accent);text-align:end;">↗</div>
    </article>
  `;
}

function projectCardHtml(p, idx) {
  return `
    <article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
      <div>
        <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-faint);margin-bottom:8px;">
          <span>CASE ${String(idx).padStart(2, '0')} // ${escapeHtml(p.category || 'SEC')}</span>
          <span style="color:#10b981;font-weight:700;">${escapeHtml(p.status || 'ACTIVE')}</span>
        </div>
        <h3 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:8px;">${escapeHtml(p.title)}</h3>
        <p style="font-size:0.89rem;color:var(--ink-dim);">${escapeHtml(p.description || '')}</p>
      </div>
      <div>
        <div class="tag-row" style="margin-bottom:12px;">${(p.tags || []).map((tg) => `<span class="tag-chip">${escapeHtml(tg)}</span>`).join('')}</div>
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
