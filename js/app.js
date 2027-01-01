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
  if (btn) btn.textContent = theme === 'night' ? 'PAPER' : 'INK';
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
      `<div class="empty-state">Failed to load TIV3 archive: ${escapeHtml(err.message)}</div>`;
  }
}

function renderAll() {
  const s = siteData.site || {};
  const fp = siteData.fighterProfile || {};
  const writeups = siteData.writeups || [];
  const projects = siteData.projects || [];
  const certs = siteData.certificates || [];

  document.title = `${s.brandName || 'TIV3'} — ${s.fighterName || 'Muhamed Ashraf'}`;
  setText('navBrand', s.brandName || 'TIV3');
  setText('navFighterName', (s.fighterName || 'Muhamed Ashraf').toUpperCase());

  setText('heroRoundBadge', s.roundBadge || 'KAMOGAWA GYM // ACTIVE IN THE RING');
  setText('heroHeadline', s.fighterName || 'Muhamed Ashraf');
  setText('heroSubHighlight', s.jpTag || 'TIV3 · FIELD ARCHIVE & SECURITY DOSSIER');
  setText('heroBio', s.bio || '');
  setText('heroQuote', s.quote || '');
  setText('footerText', s.footerText || 'TIV3 // MUHAMED ASHRAF');

  setText('heroRoles', (s.roles || []).join('  /  '));

  setText('statWriteups', String(writeups.length).padStart(2, '0'));
  setText('statProjects', String(projects.length).padStart(2, '0'));
  setText('statCerts', String(certs.length).padStart(2, '0'));

  if (s.heroImage) {
    const heroImg = document.getElementById('heroImage');
    if (heroImg) heroImg.src = s.heroImage;
  }
  if (s.avatarImage) {
    const av = document.getElementById('fighterAvatar');
    if (av) av.src = s.avatarImage;
  }

  // Tale of the Tape Specs
  const specs = [
    ['Fighter', s.fighterName || 'Muhamed Ashraf'],
    ['Handle / Brand', s.brandName || 'TIV3'],
    ['Division', fp.weightClass || 'Featherweight // Offensive & DFIR'],
    ['Boxing Stance', fp.stance || 'Peek-a-Boo'],
    ['Home Gym', fp.gym || 'TIV3 Security Labs'],
    ['Signature Move', fp.signatureMove || 'Dempsey Roll Recon'],
    ['Base', fp.location || 'Egypt'],
    ['Availability', fp.availability || 'Active']
  ];
  document.getElementById('tapeSpecs').innerHTML = specs
    .map(
      ([k, v]) => `
      <div class="tape-spec">
        <div class="tape-spec-k">${escapeHtml(k)}</div>
        <div class="tape-spec-v">${escapeHtml(v)}</div>
      </div>`
    )
    .join('');

  // Disciplines (clean architectural chips — no cheesy progress bars!)
  document.getElementById('disciplinesList').innerHTML = (fp.skills || [])
    .map((sk) => `<span class="discipline-chip">${escapeHtml(sk.name)}</span>`)
    .join('');

  renderWriteupFilters();
  renderWriteups();
  renderProjects();
  renderCertificates();
  renderSocials();
}

function renderWriteupFilters() {
  const writeups = siteData.writeups || [];
  const cats = ['All', ...new Set(writeups.map((w) => w.category).filter(Boolean))];
  const container = document.getElementById('writeupFilters');
  container.innerHTML = cats
    .map(
      (cat) => `
      <button class="cat-tab ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
        ${escapeHtml(cat)}
      </button>`
    )
    .join('');

  container.querySelectorAll('.cat-tab').forEach((btn) => {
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
      <article class="writeup-row" data-id="${escapeHtml(w.id)}">
        <div class="w-index">
          <strong>LOG ${num}</strong>
          <span>${escapeHtml((w.date || '').replace(/-/g, '.'))}</span>
        </div>
        <div>
          <h3 class="w-main-title">${escapeHtml(w.title)}</h3>
          <p class="w-main-excerpt">${escapeHtml(w.excerpt || '')}</p>
          <div class="w-tags-inline">
            ${(w.tags || []).slice(0, 5).map((t) => `<span>#${escapeHtml(t)}</span>`).join('')}
          </div>
        </div>
        <div class="w-meta-col">
          <div class="w-cat-label">${escapeHtml(w.category || 'Writeup')}</div>
          <div>${escapeHtml(w.platform || 'Lab')} · ${escapeHtml(w.difficulty || 'Medium')}</div>
        </div>
        <div class="w-arrow">↗</div>
      </article>`;
    })
    .join('');

  container.querySelectorAll('.writeup-row').forEach((row) => {
    row.addEventListener('click', () => openWriteupModal(row.dataset.id));
  });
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
      <article class="project-cell">
        <div>
          <div class="project-top-row">
            <span>CASE ${num} // ${escapeHtml(p.category || 'SECURITY')}</span>
            <span class="project-status">${escapeHtml(p.status || 'ACTIVE')}</span>
          </div>
          <h3 class="project-name">${escapeHtml(p.title)}</h3>
          <p class="project-desc">${escapeHtml(p.description || '')}</p>
          ${p.image ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" class="project-thumb" loading="lazy" />` : ''}
        </div>
        <div class="project-foot">
          <div class="project-stack">${(p.tags || []).join(' · ')}</div>
          <div class="project-actions">
            ${p.githubUrl ? `<a href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : ''}
            ${p.liveUrl ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Live ↗</a>` : ''}
          </div>
        </div>
      </article>`;
    })
    .join('');
}

function renderCertificates() {
  const list = document.getElementById('certsList');
  const certs = siteData.certificates || [];
  if (!certs.length) {
    list.innerHTML = `<div class="empty-state">No certificates added yet.</div>`;
    return;
  }

  list.innerHTML = certs
    .map(
      (c) => `
      <div class="cert-row">
        <div class="cert-belt-tag">${escapeHtml(c.rank || 'CERTIFIED')}</div>
        <div>
          <div class="cert-name">${escapeHtml(c.title)}</div>
          <div class="cert-issuer-sub">${escapeHtml(c.issuer || '')}</div>
        </div>
        <div class="cert-id-col">${escapeHtml(c.date || '')}${c.credentialId ? ` · ${escapeHtml(c.credentialId)}` : ''}</div>
        <div class="cert-verify">
          ${c.verifyUrl ? `<a href="${escapeHtml(c.verifyUrl)}" target="_blank" rel="noopener noreferrer">VERIFY ↗</a>` : '—'}
        </div>
      </div>`
    )
    .join('');
}

function renderSocials() {
  const strip = document.getElementById('socialsStrip');
  const socials = siteData.socials || [];
  if (!socials.length) {
    strip.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No social links configured.</div>`;
    return;
  }

  strip.innerHTML = socials
    .map(
      (soc) => `
      <a href="${escapeHtml(soc.url)}" target="_blank" rel="noopener noreferrer" class="social-link-cell">
        <div class="social-left">
          <span class="social-code">${escapeHtml(soc.icon || soc.platform.slice(0, 2).toUpperCase())}</span>
          <div>
            <div class="social-name">${escapeHtml(soc.label || soc.platform)}</div>
            <div class="social-handle">${escapeHtml(soc.handle || soc.url)}</div>
          </div>
        </div>
        <span class="social-arrow">↗</span>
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

  // Attach Copy buttons to code blocks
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

/* Command Palette (Ctrl+K) */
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
    { label: 'Tale of the Tape (Fighter Dossier)', kind: 'Section', action: () => { closeCmdPalette(); location.hash = '#dossier'; } },
    { label: 'Open Corner Admin Dashboard', kind: 'Admin', action: () => { location.href = './admin.html'; } }
  ];

  const filtered = items.filter((it) => !q || `${it.label} ${it.kind}`.toLowerCase().includes(q));
  const box = document.getElementById('cmdResults');
  box.innerHTML = filtered.length
    ? filtered
        .slice(0, 10)
        .map((it, i) => `<div class="cmd-item" data-i="${i}"><span>${escapeHtml(it.label)}</span><span>${escapeHtml(it.kind)}</span></div>`)
        .join('')
    : `<div class="empty-state" style="padding:24px;">No matches</div>`;

  box.querySelectorAll('.cmd-item').forEach((el) => {
    el.addEventListener('click', () => filtered[Number(el.dataset.i)].action());
  });
}

function checkDeepLinkWriteup() {
  if (location.hash.startsWith('#writeup=')) {
    const id = decodeURIComponent(location.hash.slice('#writeup='.length));
    openWriteupModal(id);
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

  document.getElementById('readerBody').addEventListener('scroll', (e) => {
    const el = e.target;
    const pct = el.scrollHeight > el.clientHeight
      ? (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100
      : 0;
    document.getElementById('readerProgress').style.width = `${pct}%`;
  });

  // Command palette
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
    document.getElementById('navMenu').classList.toggle('open');
  });

  document.querySelectorAll('.nav-item').forEach((link) => {
    link.addEventListener('click', () => document.getElementById('navMenu').classList.remove('open'));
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
