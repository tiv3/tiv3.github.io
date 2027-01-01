import { TIV3Store, escapeHtml, renderMarkdown } from './store.js';

let siteData = null;
let activeCategory = 'All';
let searchQuery = '';

function initTheme() {
  const saved = localStorage.getItem('tiv3_theme') || 'night';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeLabel(saved);
}

function updateThemeLabel(theme) {
  const btn = document.getElementById('themeToggleBtn');
  if (btn) btn.textContent = theme === 'night' ? 'LIGHT' : 'DARK';
}

function startRingClock() {
  const el = document.getElementById('ringClock');
  if (!el) return;
  const tick = () => {
    try {
      const t = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      el.textContent = `CAIRO · ${t} EET`;
    } catch {
      el.textContent = 'CAIRO · EET';
    }
  };
  tick();
  setInterval(tick, 30000);
}

async function init() {
  initTheme();
  startRingClock();
  try {
    const loaded = await TIV3Store.loadSiteData();
    siteData = loaded.data;

    if (loaded.isDraft) {
      document.getElementById('draftBanner').classList.add('visible');
    }

    renderAll();
    bindEvents();
    checkDeepLinkWriteup();
  } catch (err) {
    console.error(err);
    document.getElementById('writeupsLedger').innerHTML =
      `<div class="empty-state">Failed to load TIV3 data: ${escapeHtml(err.message)}</div>`;
  }
}

function renderAll() {
  const s = siteData.site || {};
  const fp = siteData.fighterProfile || {};
  const writeups = siteData.writeups || [];
  const projects = siteData.projects || [];
  const certs = siteData.certificates || [];
  const hof = siteData.hallOfFame || [];

  document.title = `${s.brandName || 'TIV3'} — ${s.fighterName || 'Muhamed Ashraf'}`;
  setText('heroRoundBadge', s.roundBadge || 'KORAKUEN HALL // MAIN EVENT');
  setText('heroSubHighlight', s.jpTag || 'はじめの一歩 · WIND GOD FEATHERWEIGHT');
  setText('heroHeadline', (s.fighterName || 'MUHAMED ASHRAF').toUpperCase());
  setText('heroBio', s.bio || '');
  setText('heroQuote', s.quote || '');
  setText('footerText', s.footerText || 'TIV3 // MUHAMED ASHRAF — BUILT WITH FIGHTING SPIRIT');
  setText('contactEmailDisplay', s.contactEmail || 'contact@tiv3.sec');

  document.getElementById('heroRoles').innerHTML = (s.roles || [])
    .map((r) => `<span class="role-chip">${escapeHtml(r)}</span>`)
    .join('');

  setText('statWriteups', String(writeups.length).padStart(2, '0'));
  setText('statHof', String(hof.length).padStart(2, '0'));
  setText('statProjects', String(projects.length).padStart(2, '0'));
  setText('statCerts', String(certs.length).padStart(2, '0'));

  // Tale of the Tape
  const specs = [
    ['Fighter', s.fighterName || 'Muhamed Ashraf'],
    ['Handle / Brand', s.brandName || 'TIV3'],
    ['Division', fp.weightClass || 'Featherweight // Offensive & DFIR'],
    ['Boxing Stance', fp.stance || 'Peek-a-Boo'],
    ['Home Gym', fp.gym || 'TIV3 Security Labs'],
    ['Signature Move', fp.signatureMove || 'Dempsey Roll Recon'],
    ['Base', fp.location || 'Egypt'],
    ['Status', fp.availability || 'Active']
  ];
  document.getElementById('tapeSpecs').innerHTML = specs
    .map(
      ([k, v]) => `
      <div class="tape-spec">
        <div class="tape-k">${escapeHtml(k)}</div>
        <div class="tape-v">${escapeHtml(v)}</div>
      </div>`
    )
    .join('');

  renderExperience();
  renderToolbox();
  renderWriteupFilters();
  renderWriteups();
  renderHallOfFame();
  renderProjects();
  renderCertificates();
  renderSocials();
}

function renderExperience() {
  const container = document.getElementById('experienceTimeline');
  const items = siteData.experience || [];
  if (!items.length) {
    container.innerHTML = `<div class="empty-state">Add your experience timeline in Admin.</div>`;
    return;
  }
  container.innerHTML = items
    .map(
      (ex) => `
      <div class="timeline-item">
        <div class="timeline-period">${escapeHtml(ex.period)}</div>
        <div class="timeline-role">${escapeHtml(ex.role)}</div>
        <div class="timeline-org">${escapeHtml(ex.org)}</div>
        <p class="timeline-summary">${escapeHtml(ex.summary)}</p>
      </div>`
    )
    .join('');
}

function renderToolbox() {
  const grid = document.getElementById('toolboxGrid');
  const boxes = siteData.toolbox || [];
  if (!boxes.length) {
    grid.style.display = 'none';
    return;
  }
  grid.innerHTML = boxes
    .map(
      (tb) => `
      <div class="toolbox-col">
        <h3 class="toolbox-title">${escapeHtml(tb.category)}</h3>
        <div class="toolbox-chips">
          ${(tb.items || []).map((it) => `<span class="tool-chip">${escapeHtml(it)}</span>`).join('')}
        </div>
      </div>`
    )
    .join('');
}

function renderWriteupFilters() {
  const writeups = siteData.writeups || [];
  const cats = ['All', ...new Set(writeups.map((w) => w.category).filter(Boolean))];
  const container = document.getElementById('writeupFilters');
  container.innerHTML = cats
    .map(
      (cat) => `
      <button class="filter-tab ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
        ${escapeHtml(cat)}
      </button>`
    )
    .join('');

  container.querySelectorAll('.filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderWriteupFilters();
      renderWriteups();
    });
  });
}

function renderWriteups() {
  const container = document.getElementById('writeupsLedger');
  const q = searchQuery.trim().toLowerCase();
  const list = (siteData.writeups || []).filter((w) => {
    const matchCat = activeCategory === 'All' || w.category === activeCategory;
    const hay = `${w.title} ${w.category} ${w.platform} ${w.excerpt} ${(w.tags || []).join(' ')}`.toLowerCase();
    const matchQ = !q || hay.includes(q);
    return matchCat && matchQ;
  });

  if (!list.length) {
    container.innerHTML = `<div class="empty-state">No matching writeups found. Upload one from the Admin dashboard.</div>`;
    return;
  }

  container.innerHTML = list
    .map((w, idx) => {
      const num = String(list.length - idx).padStart(2, '0');
      return `
      <article class="ledger-row" data-id="${escapeHtml(w.id)}">
        <div class="ledger-idx">
          <strong>LOG ${num}</strong>
          <span>${escapeHtml((w.date || '').replace(/-/g, '.'))}</span>
        </div>
        <div>
          <h3 class="ledger-title">${escapeHtml(w.title)}</h3>
          <p class="ledger-excerpt">${escapeHtml(w.excerpt || '')}</p>
          <div class="ledger-tags">
            ${(w.tags || []).slice(0, 5).map((t) => `<span>#${escapeHtml(t)}</span>`).join('')}
          </div>
        </div>
        <div class="ledger-meta">
          <div class="cat-pill">${escapeHtml(w.category || 'Writeup')}</div>
          <div>${escapeHtml(w.platform || 'Lab')} · ${escapeHtml(w.difficulty || 'Medium')}</div>
        </div>
        <div class="ledger-arrow">↗</div>
      </article>`;
    })
    .join('');

  container.querySelectorAll('.ledger-row').forEach((row) => {
    row.addEventListener('click', () => openWriteupModal(row.dataset.id));
  });
}

function renderHallOfFame() {
  const tbody = document.getElementById('hofTableBody');
  const items = siteData.hallOfFame || [];
  if (!items.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-faint);padding:28px;">No disclosures listed yet. Add them in Admin.</td></tr>`;
    return;
  }

  tbody.innerHTML = items
    .map((h) => {
      const sev = (h.severity || 'Medium').toLowerCase();
      const sevClass = sev.includes('crit') ? 'sev-critical' : sev.includes('high') ? 'sev-high' : sev.includes('low') ? 'sev-low' : 'sev-medium';
      return `
      <tr>
        <td><span class="sev-badge ${sevClass}">${escapeHtml(h.severity || 'Medium')}</span></td>
        <td style="font-weight:700;">${escapeHtml(h.program)}</td>
        <td style="color:var(--text-dim);">${escapeHtml(h.vulnerability)}</td>
        <td style="font-family:var(--font-mono);font-size:0.78rem;">${escapeHtml(h.platform || '')}</td>
        <td style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-faint);">${escapeHtml(h.date || '')}</td>
        <td style="font-family:var(--font-mono);font-size:0.76rem;color:var(--emerald);">${escapeHtml(h.status || 'Resolved')}</td>
      </tr>`;
    })
    .join('');
}

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  const projects = siteData.projects || [];
  if (!projects.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No projects yet.</div>`;
    return;
  }

  grid.innerHTML = projects
    .map((p, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      return `
      <article class="project-card">
        <div>
          <div class="project-top">
            <span>CASE ${num} // ${escapeHtml(p.category || 'SECURITY')}</span>
            <span class="project-status">${escapeHtml(p.status || 'ACTIVE')}</span>
          </div>
          <h3 class="project-title">${escapeHtml(p.title)}</h3>
          <p class="project-desc">${escapeHtml(p.description || '')}</p>
        </div>
        <div class="project-foot">
          <div class="project-tags">${(p.tags || []).join(' · ')}</div>
          <div class="project-links">
            ${p.githubUrl ? `<a href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-mono">SOURCE ↗</a>` : ''}
            ${p.liveUrl ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-cobalt btn-mono">LIVE ↗</a>` : ''}
          </div>
        </div>
      </article>`;
    })
    .join('');
}

function renderCertificates() {
  const grid = document.getElementById('certsGrid');
  const certs = siteData.certificates || [];
  if (!certs.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No certificates added yet.</div>`;
    return;
  }

  grid.innerHTML = certs
    .map(
      (c) => `
      <article class="cert-card">
        <div class="cert-rank">${escapeHtml(c.rank || 'CERTIFIED')}</div>
        <h3 class="cert-title">${escapeHtml(c.title)}</h3>
        <div class="cert-issuer">${escapeHtml(c.issuer || '')}</div>
        <div class="cert-foot">
          <span>${escapeHtml(c.date || '')}${c.credentialId ? ` · ${escapeHtml(c.credentialId)}` : ''}</span>
          ${c.verifyUrl ? `<a href="${escapeHtml(c.verifyUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--gold);font-weight:700;">VERIFY ↗</a>` : ''}
        </div>
      </article>`
    )
    .join('');
}

function renderSocials() {
  const grid = document.getElementById('socialsGrid');
  const socials = siteData.socials || [];
  grid.innerHTML = socials
    .map(
      (soc) => `
      <a href="${escapeHtml(soc.url)}" target="_blank" rel="noopener noreferrer" class="social-tile">
        <div style="display:flex;align-items:center;">
          <span class="social-code">${escapeHtml(soc.icon || soc.platform.slice(0, 2).toUpperCase())}</span>
          <div>
            <div class="social-name">${escapeHtml(soc.label || soc.platform)}</div>
            <div class="social-handle">${escapeHtml(soc.handle || '')}</div>
          </div>
        </div>
        <span style="font-family:var(--font-mono);color:var(--text-faint);">↗</span>
      </a>`
    )
    .join('');
}

function openWriteupModal(id) {
  const w = (siteData.writeups || []).find((item) => item.id === id);
  if (!w) return;

  document.getElementById('modalMeta').textContent =
    `${w.category || 'Writeup'}  ·  ${w.platform || 'Lab'}  ·  ${w.difficulty || 'Medium'}  ·  ${w.date || ''}`;
  document.getElementById('modalTitle').textContent = w.title;

  const contentEl = document.getElementById('modalContent');
  contentEl.innerHTML = renderMarkdown(w.content || w.excerpt || '');

  // Build Table of Contents from headings
  const tocEl = document.getElementById('readerTocLinks');
  const headings = contentEl.querySelectorAll('h2, h3');
  if (headings.length) {
    tocEl.innerHTML = Array.from(headings)
      .map((h, i) => {
        const hid = `sec-h-${i}`;
        h.id = hid;
        return `<a href="#${hid}" data-target="${hid}">${escapeHtml(h.textContent)}</a>`;
      })
      .join('');
    tocEl.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = contentEl.querySelector(`#${a.dataset.target}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  } else {
    tocEl.innerHTML = `<span style="color:var(--text-faint);">Overview</span>`;
  }

  // Copy code buttons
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
  document.getElementById('writeupModal').classList.remove('open');
  document.body.style.overflow = '';
  if (location.hash.startsWith('#writeup=')) {
    history.replaceState(null, '', '#writeups');
  }
}

/* Command Palette */
function openCmdPalette() {
  const modal = document.getElementById('cmdModal');
  const input = document.getElementById('cmdInput');
  modal.classList.add('open');
  input.value = '';
  renderCmdResults('');
  setTimeout(() => input.focus(), 40);
}

function closeCmdPalette() {
  document.getElementById('cmdModal').classList.remove('open');
}

function renderCmdResults(query) {
  const q = query.trim().toLowerCase();
  const items = [
    ...(siteData.writeups || []).map((w) => ({
      label: w.title,
      kind: `Writeup · ${w.category}`,
      action: () => { closeCmdPalette(); openWriteupModal(w.id); }
    })),
    ...(siteData.projects || []).map((p) => ({
      label: p.title,
      kind: `Project · ${p.category}`,
      action: () => { closeCmdPalette(); location.hash = '#projects'; }
    })),
    { label: 'Bug Bounty Hall of Fame', kind: 'Section', action: () => { closeCmdPalette(); location.hash = '#hof'; } },
    { label: 'Tale of the Tape & Toolbox', kind: 'Section', action: () => { closeCmdPalette(); location.hash = '#dossier'; } },
    { label: 'Contact & Direct Signal', kind: 'Section', action: () => { closeCmdPalette(); location.hash = '#contact'; } },
    { label: 'Open Corner Admin Dashboard', kind: 'Admin', action: () => { location.href = './admin.html'; } }
  ];

  const filtered = items.filter((it) => !q || `${it.label} ${it.kind}`.toLowerCase().includes(q));
  const box = document.getElementById('cmdResults');
  box.innerHTML = filtered.length
    ? filtered
        .slice(0, 10)
        .map((it, i) => `<div class="cmd-item" data-i="${i}"><span>${escapeHtml(it.label)}</span><span>${escapeHtml(it.kind)}</span></div>`)
        .join('')
    : `<div class="empty-state" style="padding:20px;border:none;">No matches</div>`;

  box.querySelectorAll('.cmd-item').forEach((el) => {
    el.addEventListener('click', () => filtered[Number(el.dataset.i)].action());
  });
}

function checkDeepLinkWriteup() {
  if (location.hash.startsWith('#writeup=')) {
    openWriteupModal(decodeURIComponent(location.hash.slice('#writeup='.length)));
  }
}

function bindEvents() {
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'night';
    const next = current === 'night' ? 'day' : 'night';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('tiv3_theme', next);
    updateThemeLabel(next);
  });

  document.getElementById('writeupSearch').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderWriteups();
  });

  document.getElementById('closeModalBtn').addEventListener('click', closeWriteupModal);
  document.getElementById('writeupModal').addEventListener('click', (e) => {
    if (e.target.id === 'writeupModal') closeWriteupModal();
  });

  document.getElementById('shareWriteupBtn').addEventListener('click', (e) => {
    navigator.clipboard?.writeText(location.href).then(() => {
      e.target.textContent = 'COPIED';
      setTimeout(() => (e.target.textContent = 'COPY LINK'), 1500);
    });
  });

  document.getElementById('readerBody').addEventListener('scroll', (e) => {
    const el = e.target;
    const pct = el.scrollHeight > el.clientHeight ? (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100 : 0;
    document.getElementById('readerProgress').style.width = `${pct}%`;
  });

  document.getElementById('copyEmailBtn').addEventListener('click', (e) => {
    const email = siteData?.site?.contactEmail || 'contact@tiv3.sec';
    navigator.clipboard?.writeText(email).then(() => {
      e.target.textContent = 'COPIED';
      setTimeout(() => (e.target.textContent = 'COPY'), 1500);
    });
  });

  document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = siteData?.site?.contactEmail || 'contact@tiv3.sec';
    const name = document.getElementById('cfName').value.trim();
    const subject = document.getElementById('cfSubject').value.trim();
    const msg = document.getElementById('cfMessage').value.trim();
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`[TIV3] ${subject}`)}&body=${encodeURIComponent(`From: ${name}\n\n${msg}`)}`;
  });

  document.getElementById('cmdOpenBtn').addEventListener('click', openCmdPalette);
  document.getElementById('cmdModal').addEventListener('click', (e) => {
    if (e.target.id === 'cmdModal') closeCmdPalette();
  });
  document.getElementById('cmdInput').addEventListener('input', (e) => renderCmdResults(e.target.value));

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmdPalette();
    } else if (e.key === 'Escape') {
      closeWriteupModal();
      closeCmdPalette();
    }
  });

  document.getElementById('mobileToggleBtn').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => document.getElementById('navLinks').classList.remove('open'));
  });

  const clearBtn = document.getElementById('clearDraftBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      TIV3Store.clearLocalDraft();
      location.reload();
    });
  }
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

init();
