import { TIV3Store, escapeHtml, renderMarkdown } from './store.js';

let siteData = null;
let activeCategory = 'All';
let searchQuery = '';

async function init() {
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
    document.getElementById('writeupsGrid').innerHTML =
      `<div class="empty-state">Failed to load TIV3 data: ${escapeHtml(err.message)}</div>`;
  }
}

function renderAll() {
  const s = siteData.site || {};
  const fp = siteData.fighterProfile || {};

  // Title & Nav
  document.title = `${s.brandName || 'TIV3'} — ${s.fighterName || 'Muhamed Ashraf'}`;
  setText('navBrand', s.brandName || 'TIV3');
  setText('navJpTag', s.jpTag || 'はじめの一歩 // CYBER RING');
  setText('navFighterName', (s.fighterName || 'Muhamed Ashraf').toUpperCase());

  // Hero
  setText('heroRoundBadge', s.roundBadge || 'ROUND 01 // ACTIVE IN THE RING');
  setText('heroHeadline', s.heroHeadline || s.fighterName || 'MUHAMED ASHRAF');
  setText('heroSubHighlight', s.heroSubHighlight || 'FIGHTING SPIRIT IN CYBERSECURITY');
  setText('heroBio', s.bio || '');
  setText('heroQuote', s.quote || '');
  setText('footerText', s.footerText || 'TIV3 // MUHAMED ASHRAF');

  const heroImg = document.getElementById('heroImage');
  if (s.heroImage) heroImg.src = s.heroImage;

  // Roles
  const rolesEl = document.getElementById('heroRoles');
  rolesEl.innerHTML = (s.roles || [])
    .map((r) => `<span class="role-pill">${escapeHtml(r)}</span>`)
    .join('');

  // Dynamic stats (auto-reflect actual counts if user didn't customize, or use site stats)
  const stats = s.stats && s.stats.length ? s.stats : [
    { label: 'Writeups', value: String((siteData.writeups || []).length).padStart(2, '0') },
    { label: 'Projects', value: String((siteData.projects || []).length).padStart(2, '0') },
    { label: 'Belts', value: String((siteData.certificates || []).length).padStart(2, '0') },
    { label: 'Status', value: 'K.O. READY' }
  ];
  document.getElementById('heroStats').innerHTML = stats
    .map(
      (st) => `
      <div class="record-box">
        <div class="record-num">${escapeHtml(st.value)}</div>
        <div class="record-label">${escapeHtml(st.label)}</div>
      </div>`
    )
    .join('');

  // Tale of the Tape
  const tapeRows = [
    ['Fighter', s.fighterName || 'Muhamed Ashraf'],
    ['Alias / Brand', s.brandName || 'TIV3'],
    ['Weight Class', fp.weightClass || 'Featherweight // Cyber Ops'],
    ['Boxing Stance', fp.stance || 'Peek-a-Boo'],
    ['Home Gym', fp.gym || 'TIV3 Security Labs'],
    ['Signature Move', fp.signatureMove || 'Dempsey Roll Recon'],
    ['Base', fp.location || 'Egypt'],
    ['Status', fp.availability || 'Active']
  ];
  document.getElementById('tapeTable').innerHTML = tapeRows
    .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`)
    .join('');

  // Skills
  document.getElementById('skillsContainer').innerHTML = (fp.skills || [])
    .map(
      (sk) => `
      <div class="skill-item">
        <div class="skill-top">
          <span>${escapeHtml(sk.name)}</span>
          <span style="color:var(--belt-gold);">${Number(sk.level) || 0}%</span>
        </div>
        <div class="skill-bar-bg">
          <div class="skill-bar-fill" style="width:${Math.min(100, Math.max(0, Number(sk.level) || 0))}%;"></div>
        </div>
      </div>`
    )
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
      <button class="filter-pill ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
        ${escapeHtml(cat)}
      </button>`
    )
    .join('');

  container.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderWriteupFilters();
      renderWriteups();
    });
  });
}

function renderWriteups() {
  const grid = document.getElementById('writeupsGrid');
  const q = searchQuery.trim().toLowerCase();
  const list = (siteData.writeups || []).filter((w) => {
    const matchCat = activeCategory === 'All' || w.category === activeCategory;
    const hay = `${w.title} ${w.category} ${w.platform} ${w.excerpt} ${(w.tags || []).join(' ')}`.toLowerCase();
    const matchQ = !q || hay.includes(q);
    return matchCat && matchQ;
  });

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state">No writeups match your filter. Add a new writeup from the Admin Panel!</div>`;
    return;
  }

  grid.innerHTML = list
    .map(
      (w) => `
      <article class="writeup-card" data-id="${escapeHtml(w.id)}">
        <div>
          <div class="card-meta-row">
            <span class="badge badge-crimson">${escapeHtml(w.category || 'Writeup')}</span>
            <span style="color:var(--text-dim);">${escapeHtml(w.date || '')}</span>
          </div>
          <h3 class="card-title">${escapeHtml(w.title)}</h3>
          <p class="card-excerpt">${escapeHtml(w.excerpt || '')}</p>
        </div>
        <div>
          <div class="tags-row" style="margin-bottom:14px;">
            ${(w.tags || []).slice(0, 4).map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="card-footer">
            <span>${escapeHtml(w.platform || 'Lab')} • ${escapeHtml(w.difficulty || 'Medium')}</span>
            <span class="read-cta">READ LOG →</span>
          </div>
        </div>
      </article>`
    )
    .join('');

  grid.querySelectorAll('.writeup-card').forEach((card) => {
    card.addEventListener('click', () => openWriteupModal(card.dataset.id));
  });
}

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  const projects = siteData.projects || [];
  if (!projects.length) {
    grid.innerHTML = `<div class="empty-state">No projects yet. Add your first project in the Admin Panel.</div>`;
    return;
  }

  grid.innerHTML = projects
    .map((p) => {
      const bannerStyle = p.image
        ? `style="background-image:linear-gradient(180deg, rgba(10,11,14,0.35), rgba(10,11,14,0.92)), url('${escapeHtml(p.image)}');"`
        : '';
      return `
      <article class="project-card">
        <div class="project-banner" ${bannerStyle}>
          <div class="card-meta-row">
            <span class="badge badge-gold">${escapeHtml(p.category || 'Security')}</span>
            <span class="badge badge-green">${escapeHtml(p.status || 'Active')}</span>
          </div>
          <h3 style="font-family:var(--font-display);font-size:1.75rem;letter-spacing:1.5px;text-shadow:3px 3px 0 #000;">
            ${escapeHtml(p.title)}
          </h3>
        </div>
        <div class="project-body">
          <p style="color:var(--paper-muted);font-size:0.93rem;">${escapeHtml(p.description || '')}</p>
          <div class="tags-row">
            ${(p.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="project-links">
            ${p.githubUrl ? `<a href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-cream">GitHub Repo ↗</a>` : ''}
            ${p.liveUrl ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary">Live Demo ↗</a>` : ''}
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
    grid.innerHTML = `<div class="empty-state">No certificates added yet. Add your belts from the Admin Panel.</div>`;
    return;
  }

  grid.innerHTML = certs
    .map(
      (c) => `
      <article class="cert-card">
        <div class="cert-rank">🏆 ${escapeHtml(c.rank || 'CERTIFIED')}</div>
        <h3 class="cert-title">${escapeHtml(c.title)}</h3>
        <div class="cert-issuer">${escapeHtml(c.issuer || '')}</div>
        <div class="cert-meta">
          <span>${escapeHtml(c.date || '')} ${c.credentialId ? `• ID: ${escapeHtml(c.credentialId)}` : ''}</span>
          ${c.verifyUrl ? `<a href="${escapeHtml(c.verifyUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--belt-gold);font-weight:800;">VERIFY ↗</a>` : ''}
        </div>
      </article>`
    )
    .join('');
}

function renderSocials() {
  const grid = document.getElementById('socialsGrid');
  const socials = siteData.socials || [];
  if (!socials.length) {
    grid.innerHTML = `<div class="empty-state">No social links configured yet.</div>`;
    return;
  }

  grid.innerHTML = socials
    .map(
      (soc) => `
      <a href="${escapeHtml(soc.url)}" target="_blank" rel="noopener noreferrer" class="social-card">
        <div class="social-icon-box">${escapeHtml(soc.icon || soc.platform.slice(0, 2).toUpperCase())}</div>
        <div>
          <div class="social-label">${escapeHtml(soc.label || soc.platform)}</div>
          <div class="social-handle">${escapeHtml(soc.handle || soc.url)}</div>
        </div>
      </a>`
    )
    .join('');
}

function openWriteupModal(id) {
  const w = (siteData.writeups || []).find((item) => item.id === id);
  if (!w) return;

  document.getElementById('modalTitle').textContent = w.title;
  document.getElementById('modalBadges').innerHTML = `
    <span class="badge badge-crimson">${escapeHtml(w.category || 'Writeup')}</span>
    <span class="badge badge-gold">${escapeHtml(w.platform || 'Lab')}</span>
    <span class="badge badge-cream">${escapeHtml(w.difficulty || 'Medium')}</span>
    <span class="badge badge-blue">${escapeHtml(w.date || '')}</span>
  `;
  document.getElementById('modalContent').innerHTML = renderMarkdown(w.content || w.excerpt || '');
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

function checkDeepLinkWriteup() {
  if (location.hash.startsWith('#writeup=')) {
    const id = decodeURIComponent(location.hash.slice('#writeup='.length));
    openWriteupModal(id);
  }
}

function bindEvents() {
  document.getElementById('writeupSearch').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderWriteups();
  });

  document.getElementById('closeModalBtn').addEventListener('click', closeWriteupModal);
  document.getElementById('writeupModal').addEventListener('click', (e) => {
    if (e.target.id === 'writeupModal') closeWriteupModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeWriteupModal();
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      document.getElementById('navLinks').classList.remove('open');
    });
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
