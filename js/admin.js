import { TIV3Store, escapeHtml, renderMarkdown } from './store.js';

let data = null;

async function init() {
  const loaded = await TIV3Store.loadSiteData();
  data = structuredClone(loaded.data);
  updateStatusPill(loaded.isDraft);

  populateProfileForm();
  renderWriteupsList();
  renderHofList();
  renderProjectsList();
  renderCertsList();
  renderSocialsList();
  populateGitHubConfig();
  updateTabCounts();
  bindEvents();

  // Deep link to tab via hash (e.g. admin.html#writeups)
  const hashTab = location.hash.replace('#', '');
  if (['profile', 'writeups', 'hof', 'projects', 'certificates', 'socials', 'github'].includes(hashTab)) {
    switchTab(hashTab);
  }
}

function showToast(msg, isError = false) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.classList.add('show');
  clearTimeout(window.__tiv3ToastTimer);
  window.__tiv3ToastTimer = setTimeout(() => el.classList.remove('show'), 3600);
}

function updateStatusPill(isDraft) {
  const pill = document.getElementById('draftStatusPill');
  if (isDraft) {
    pill.textContent = 'UNPUBLISHED DRAFT';
    pill.style.borderColor = 'var(--crimson-bright)';
    pill.style.color = '#fca5a5';
  } else {
    pill.textContent = 'SYNCED WITH LIVE';
    pill.style.borderColor = 'var(--emerald)';
    pill.style.color = 'var(--emerald)';
  }
}

function persistDraft(silent = false) {
  TIV3Store.saveLocalDraft(data);
  updateStatusPill(true);
  updateTabCounts();
  if (!silent) showToast('Saved to local preview! Click "Publish Live to GitHub" when ready.');
}

function updateTabCounts() {
  document.getElementById('countWriteups').textContent = (data.writeups || []).length;
  const hofCountEl = document.getElementById('countHof');
  if (hofCountEl) hofCountEl.textContent = (data.hallOfFame || []).length;
  document.getElementById('countProjects').textContent = (data.projects || []).length;
  document.getElementById('countCerts').textContent = (data.certificates || []).length;
  document.getElementById('countSocials').textContent = (data.socials || []).length;
}

function switchTab(tabName) {
  document.querySelectorAll('.admin-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });
  document.querySelectorAll('.admin-section').forEach((s) => {
    s.classList.toggle('active', s.id === `tab-${tabName}`);
  });
}

/* ==========================================================================
   TAB 1: PROFILE & TEXTS
   ========================================================================== */
function populateProfileForm() {
  const s = data.site || {};
  const fp = data.fighterProfile || {};
  setVal('pBrandName', s.brandName);
  setVal('pFighterName', s.fighterName);
  setVal('pHeroHeadline', s.heroHeadline);
  setVal('pHeroSub', s.heroSubHighlight);
  setVal('pJpTag', s.jpTag);
  setVal('pRoundBadge', s.roundBadge);
  setVal('pRoles', (s.roles || []).join(', '));
  setVal('pBio', s.bio);
  setVal('pQuote', s.quote);
  setVal('pDefaultDesign', s.defaultDesign || 'arena');
  setVal('pCvUrl', s.cvUrl || './cv.html');
  setVal('pBioAr', s.bioAr || '');
  setVal('pThmUserId', data.platformStats?.tryhackme?.userId || '');
  setVal('pThmRank', data.platformStats?.tryhackme?.rank || 'Top 5%');
  setVal('pContactEmail', s.contactEmail || 'contact@tiv3.sec');
  setVal('pFooterText', s.footerText);

  setVal('fpWeightClass', fp.weightClass);
  setVal('fpStance', fp.stance);
  setVal('fpGym', fp.gym);
  setVal('fpMove', fp.signatureMove);
  setVal('fpLocation', fp.location);
  setVal('fpAvailability', fp.availability);

  renderSkillsEditor();
}

function renderSkillsEditor() {
  const list = document.getElementById('skillsEditorList');
  const skills = data.fighterProfile.skills || [];
  list.innerHTML = skills
    .map(
      (sk, idx) => `
      <div class="skill-editor-row" data-idx="${idx}">
        <input type="text" class="form-control sk-name" value="${escapeHtml(sk.name)}" placeholder="Skill name" />
        <input type="number" class="form-control sk-level" min="0" max="100" value="${Number(sk.level) || 0}" />
        <button type="button" class="btn btn-sm btn-danger sk-del">✕</button>
      </div>`
    )
    .join('');

  list.querySelectorAll('.sk-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.closest('.skill-editor-row').dataset.idx);
      data.fighterProfile.skills.splice(idx, 1);
      renderSkillsEditor();
      persistDraft(true);
    });
  });
}

function saveProfileFromForm() {
  data.site.brandName = getVal('pBrandName') || 'TIV3';
  data.site.fighterName = getVal('pFighterName') || 'Muhamed Ashraf';
  data.site.heroHeadline = getVal('pHeroHeadline') || data.site.fighterName.toUpperCase();
  data.site.heroSubHighlight = getVal('pHeroSub');
  data.site.jpTag = getVal('pJpTag');
  data.site.roundBadge = getVal('pRoundBadge');
  data.site.roles = getVal('pRoles')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  data.site.bio = getVal('pBio');
  data.site.quote = getVal('pQuote');
  data.site.defaultDesign = getVal('pDefaultDesign') || 'arena';
  data.site.cvUrl = getVal('pCvUrl') || './cv.html';
  data.site.bioAr = getVal('pBioAr');
  if (!data.platformStats) data.platformStats = {};
  if (!data.platformStats.tryhackme) data.platformStats.tryhackme = {};
  data.platformStats.tryhackme.userId = getVal('pThmUserId');
  data.platformStats.tryhackme.rank = getVal('pThmRank') || 'Top 5%';
  data.site.contactEmail = getVal('pContactEmail') || 'contact@tiv3.sec';
  data.site.footerText = getVal('pFooterText');

  data.fighterProfile.weightClass = getVal('fpWeightClass');
  data.fighterProfile.stance = getVal('fpStance');
  data.fighterProfile.gym = getVal('fpGym');
  data.fighterProfile.signatureMove = getVal('fpMove');
  data.fighterProfile.location = getVal('fpLocation');
  data.fighterProfile.availability = getVal('fpAvailability');

  const skillRows = document.querySelectorAll('#skillsEditorList .skill-editor-row');
  data.fighterProfile.skills = Array.from(skillRows)
    .map((row) => ({
      name: row.querySelector('.sk-name').value.trim(),
      level: Math.min(100, Math.max(0, Number(row.querySelector('.sk-level').value) || 0))
    }))
    .filter((s) => s.name);

  persistDraft();
}

/* ==========================================================================
   TAB 2: WRITEUPS
   ========================================================================== */
function renderWriteupsList() {
  const list = document.getElementById('writeupsAdminList');
  const items = data.writeups || [];
  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No writeups yet.</div>`;
    return;
  }

  list.innerHTML = items
    .map(
      (w) => `
      <div class="item-row">
        <div class="item-row-info">
          <div class="item-row-title">${escapeHtml(w.title)}</div>
          <div class="item-row-sub">${escapeHtml(w.category)} • ${escapeHtml(w.platform)} • ${escapeHtml(w.date)}</div>
        </div>
        <div class="item-row-actions">
          <button class="btn btn-sm btn-outline w-edit" data-id="${escapeHtml(w.id)}">Edit</button>
          <button class="btn btn-sm btn-danger w-del" data-id="${escapeHtml(w.id)}">Delete</button>
        </div>
      </div>`
    )
    .join('');

  list.querySelectorAll('.w-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const w = data.writeups.find((x) => x.id === btn.dataset.id);
      if (!w) return;
      document.getElementById('writeupFormHeading').textContent = `Editing: ${w.title}`;
      setVal('wId', w.id);
      setVal('wTitle', w.title);
      setVal('wCategory', w.category);
      setVal('wPlatform', w.platform);
      setVal('wDifficulty', w.difficulty);
      setVal('wDate', w.date);
      setVal('wTags', (w.tags || []).join(', '));
      setVal('wExcerpt', w.excerpt);
      setVal('wContent', w.content);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  list.querySelectorAll('.w-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this writeup?')) return;
      data.writeups = data.writeups.filter((x) => x.id !== btn.dataset.id);
      renderWriteupsList();
      persistDraft();
    });
  });
}

function resetWriteupForm() {
  document.getElementById('writeupFormHeading').textContent = 'Add / Upload New Writeup';
  ['wId', 'wTitle', 'wCategory', 'wPlatform', 'wDifficulty', 'wTags', 'wExcerpt', 'wContent'].forEach((id) => setVal(id, ''));
  setVal('wDate', new Date().toISOString().slice(0, 10));
}

function saveWriteup() {
  const title = getVal('wTitle');
  if (!title) return showToast('Please enter a writeup title.', true);

  const existingId = getVal('wId');
  const item = {
    id: existingId || `w-${Date.now()}`,
    title,
    category: getVal('wCategory') || 'Digital Forensics',
    platform: getVal('wPlatform') || 'TIV3 Lab',
    difficulty: getVal('wDifficulty') || 'Medium',
    date: getVal('wDate') || new Date().toISOString().slice(0, 10),
    readTime: `${Math.max(2, Math.ceil((getVal('wContent').split(/\s+/).length || 200) / 200))} min`,
    tags: getVal('wTags')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    excerpt: getVal('wExcerpt') || getVal('wContent').replace(/[#*`>_]/g, '').slice(0, 170) + '...',
    content: getVal('wContent')
  };

  if (existingId) {
    const idx = data.writeups.findIndex((x) => x.id === existingId);
    if (idx !== -1) data.writeups[idx] = item;
  } else {
    data.writeups.unshift(item);
  }

  resetWriteupForm();
  renderWriteupsList();
  persistDraft();
}

/* ==========================================================================
   TAB 2B: HALL OF FAME / DISCLOSURES
   ========================================================================== */
function renderHofList() {
  const list = document.getElementById('hofAdminList');
  if (!list) return;
  const items = data.hallOfFame || [];
  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No disclosures yet.</div>`;
    return;
  }

  list.innerHTML = items
    .map(
      (h) => `
      <div class="item-row">
        <div class="item-row-info">
          <div class="item-row-title">[${escapeHtml(h.severity)}] ${escapeHtml(h.program)}</div>
          <div class="item-row-sub">${escapeHtml(h.vulnerability)} • ${escapeHtml(h.platform || '')} • ${escapeHtml(h.date || '')}</div>
        </div>
        <div class="item-row-actions">
          <button class="btn btn-sm btn-outline h-edit" data-id="${escapeHtml(h.id)}">Edit</button>
          <button class="btn btn-sm btn-danger h-del" data-id="${escapeHtml(h.id)}">Delete</button>
        </div>
      </div>`
    )
    .join('');

  list.querySelectorAll('.h-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const h = data.hallOfFame.find((x) => x.id === btn.dataset.id);
      if (!h) return;
      document.getElementById('hofFormHeading').textContent = `Editing: ${h.program}`;
      setVal('hId', h.id);
      setVal('hProgram', h.program);
      setVal('hSeverity', h.severity);
      setVal('hVuln', h.vulnerability);
      setVal('hPlatform', h.platform);
      setVal('hDate', h.date);
      setVal('hStatus', h.status);
    });
  });

  list.querySelectorAll('.h-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this Hall of Fame entry?')) return;
      data.hallOfFame = data.hallOfFame.filter((x) => x.id !== btn.dataset.id);
      renderHofList();
      persistDraft();
    });
  });
}

function resetHofForm() {
  document.getElementById('hofFormHeading').textContent = 'Add / Edit Bug Disclosure';
  ['hId', 'hProgram', 'hVuln', 'hPlatform', 'hDate', 'hStatus'].forEach((id) => setVal(id, ''));
  setVal('hSeverity', 'Medium');
}

function saveHof() {
  const program = getVal('hProgram');
  const vulnerability = getVal('hVuln');
  if (!program || !vulnerability) return showToast('Enter Program and Vulnerability.', true);
  if (!data.hallOfFame) data.hallOfFame = [];
  const existingId = getVal('hId');
  const item = {
    id: existingId || `hof-${Date.now()}`,
    program,
    severity: getVal('hSeverity') || 'Medium',
    vulnerability,
    platform: getVal('hPlatform') || 'Private',
    date: getVal('hDate') || new Date().toISOString().slice(0, 7),
    status: getVal('hStatus') || 'Resolved & Acknowledged',
    link: ''
  };
  if (existingId) {
    const idx = data.hallOfFame.findIndex((x) => x.id === existingId);
    if (idx !== -1) data.hallOfFame[idx] = item;
  } else {
    data.hallOfFame.unshift(item);
  }
  resetHofForm();
  renderHofList();
  persistDraft();
}

/* ==========================================================================
   TAB 3: PROJECTS
   ========================================================================== */
function renderProjectsList() {
  const list = document.getElementById('projectsAdminList');
  const items = data.projects || [];
  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No projects yet.</div>`;
    return;
  }

  list.innerHTML = items
    .map(
      (p) => `
      <div class="item-row">
        <div class="item-row-info">
          <div class="item-row-title">${escapeHtml(p.title)}</div>
          <div class="item-row-sub">${escapeHtml(p.category)} • ${escapeHtml(p.status)}</div>
        </div>
        <div class="item-row-actions">
          <button class="btn btn-sm btn-outline p-edit" data-id="${escapeHtml(p.id)}">Edit</button>
          <button class="btn btn-sm btn-danger p-del" data-id="${escapeHtml(p.id)}">Delete</button>
        </div>
      </div>`
    )
    .join('');

  list.querySelectorAll('.p-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = data.projects.find((x) => x.id === btn.dataset.id);
      if (!p) return;
      document.getElementById('projectFormHeading').textContent = `Editing: ${p.title}`;
      setVal('prId', p.id);
      setVal('prTitle', p.title);
      setVal('prCategory', p.category);
      setVal('prStatus', p.status);
      setVal('prTags', (p.tags || []).join(', '));
      setVal('prGithub', p.githubUrl);
      setVal('prLive', p.liveUrl);
      setVal('prImage', p.image);
      setVal('prDesc', p.description);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  list.querySelectorAll('.p-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this project?')) return;
      data.projects = data.projects.filter((x) => x.id !== btn.dataset.id);
      renderProjectsList();
      persistDraft();
    });
  });
}

function resetProjectForm() {
  document.getElementById('projectFormHeading').textContent = 'Add / Edit Project';
  ['prId', 'prTitle', 'prCategory', 'prStatus', 'prTags', 'prGithub', 'prLive', 'prImage', 'prDesc'].forEach((id) => setVal(id, ''));
}

function saveProject() {
  const title = getVal('prTitle');
  if (!title) return showToast('Please enter a project title.', true);

  const existingId = getVal('prId');
  const item = {
    id: existingId || `p-${Date.now()}`,
    title,
    category: getVal('prCategory') || 'Security Tool',
    status: getVal('prStatus') || 'Active',
    description: getVal('prDesc'),
    tags: getVal('prTags')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    githubUrl: getVal('prGithub'),
    liveUrl: getVal('prLive'),
    image: getVal('prImage')
  };

  if (existingId) {
    const idx = data.projects.findIndex((x) => x.id === existingId);
    if (idx !== -1) data.projects[idx] = item;
  } else {
    data.projects.unshift(item);
  }

  resetProjectForm();
  renderProjectsList();
  persistDraft();
}

/* ==========================================================================
   TAB 4: CERTIFICATES
   ========================================================================== */
function renderCertsList() {
  const list = document.getElementById('certsAdminList');
  const items = data.certificates || [];
  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No certificates yet.</div>`;
    return;
  }

  list.innerHTML = items
    .map(
      (c) => `
      <div class="item-row">
        <div class="item-row-info">
          <div class="item-row-title">${escapeHtml(c.title)}</div>
          <div class="item-row-sub">${escapeHtml(c.issuer)} • ${escapeHtml(c.date)} • ${escapeHtml(c.rank || '')}</div>
        </div>
        <div class="item-row-actions">
          <button class="btn btn-sm btn-outline c-edit" data-id="${escapeHtml(c.id)}">Edit</button>
          <button class="btn btn-sm btn-danger c-del" data-id="${escapeHtml(c.id)}">Delete</button>
        </div>
      </div>`
    )
    .join('');

  list.querySelectorAll('.c-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = data.certificates.find((x) => x.id === btn.dataset.id);
      if (!c) return;
      document.getElementById('certFormHeading').textContent = `Editing: ${c.title}`;
      setVal('cId', c.id);
      setVal('cTitle', c.title);
      setVal('cIssuer', c.issuer);
      setVal('cDate', c.date);
      setVal('cRank', c.rank);
      setVal('cCredId', c.credentialId);
      setVal('cVerifyUrl', c.verifyUrl);
    });
  });

  list.querySelectorAll('.c-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this certificate?')) return;
      data.certificates = data.certificates.filter((x) => x.id !== btn.dataset.id);
      renderCertsList();
      persistDraft();
    });
  });
}

function resetCertForm() {
  document.getElementById('certFormHeading').textContent = 'Add / Edit Certificate';
  ['cId', 'cTitle', 'cIssuer', 'cDate', 'cRank', 'cCredId', 'cVerifyUrl'].forEach((id) => setVal(id, ''));
}

function saveCert() {
  const title = getVal('cTitle');
  if (!title) return showToast('Please enter a certificate title.', true);

  const existingId = getVal('cId');
  const item = {
    id: existingId || `c-${Date.now()}`,
    title,
    issuer: getVal('cIssuer'),
    date: getVal('cDate') || String(new Date().getFullYear()),
    rank: getVal('cRank') || 'CHAMPIONSHIP BELT',
    credentialId: getVal('cCredId'),
    verifyUrl: getVal('cVerifyUrl')
  };

  if (existingId) {
    const idx = data.certificates.findIndex((x) => x.id === existingId);
    if (idx !== -1) data.certificates[idx] = item;
  } else {
    data.certificates.unshift(item);
  }

  resetCertForm();
  renderCertsList();
  persistDraft();
}

/* ==========================================================================
   TAB 5: SOCIALS
   ========================================================================== */
function renderSocialsList() {
  const list = document.getElementById('socialsAdminList');
  const items = data.socials || [];
  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No social links yet.</div>`;
    return;
  }

  list.innerHTML = items
    .map(
      (s) => `
      <div class="item-row">
        <div class="item-row-info">
          <div class="item-row-title">[${escapeHtml(s.icon)}] ${escapeHtml(s.label)}</div>
          <div class="item-row-sub">${escapeHtml(s.handle)} • ${escapeHtml(s.url)}</div>
        </div>
        <div class="item-row-actions">
          <button class="btn btn-sm btn-outline s-edit" data-id="${escapeHtml(s.id)}">Edit</button>
          <button class="btn btn-sm btn-danger s-del" data-id="${escapeHtml(s.id)}">Delete</button>
        </div>
      </div>`
    )
    .join('');

  list.querySelectorAll('.s-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = data.socials.find((x) => x.id === btn.dataset.id);
      if (!s) return;
      document.getElementById('socialFormHeading').textContent = `Editing: ${s.label}`;
      setVal('sId', s.id);
      setVal('sPlatform', s.platform);
      setVal('sLabel', s.label);
      setVal('sHandle', s.handle);
      setVal('sIcon', s.icon);
      setVal('sUrl', s.url);
    });
  });

  list.querySelectorAll('.s-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this social link?')) return;
      data.socials = data.socials.filter((x) => x.id !== btn.dataset.id);
      renderSocialsList();
      persistDraft();
    });
  });
}

function resetSocialForm() {
  document.getElementById('socialFormHeading').textContent = 'Add / Edit Social Link';
  ['sId', 'sLabel', 'sHandle', 'sIcon', 'sUrl'].forEach((id) => setVal(id, ''));
}

function saveSocial() {
  const url = getVal('sUrl');
  const platform = getVal('sPlatform') || 'Website';
  const label = getVal('sLabel') || platform;
  if (!url) return showToast('Please enter a profile URL.', true);

  const existingId = getVal('sId');
  const item = {
    id: existingId || `s-${Date.now()}`,
    platform,
    label,
    handle: getVal('sHandle') || label,
    icon: (getVal('sIcon') || platform.slice(0, 2)).toUpperCase(),
    url
  };

  if (existingId) {
    const idx = data.socials.findIndex((x) => x.id === existingId);
    if (idx !== -1) data.socials[idx] = item;
  } else {
    data.socials.push(item);
  }

  resetSocialForm();
  renderSocialsList();
  persistDraft();
}

/* ==========================================================================
   TAB 6: GITHUB SYNC
   ========================================================================== */
function populateGitHubConfig() {
  const cfg = TIV3Store.getGitHubConfig();
  setVal('ghOwner', cfg.owner);
  setVal('ghRepo', cfg.repo);
  setVal('ghBranch', cfg.branch || 'main');
  setVal('ghToken', TIV3Store.getGitHubToken());
}

function readGitHubForm() {
  return {
    owner: getVal('ghOwner'),
    repo: getVal('ghRepo'),
    branch: getVal('ghBranch') || 'main',
    token: getVal('ghToken') || TIV3Store.getGitHubToken()
  };
}

async function handlePublishLive() {
  // Capture latest profile inputs before publishing
  saveProfileFromForm();

  const cfg = readGitHubForm();
  if (!cfg.owner || !cfg.repo || !cfg.token) {
    switchTab('github');
    showToast('Enter your GitHub Owner, Repo, and PAT Token in the GitHub Sync tab first.', true);
    return;
  }

  TIV3Store.saveGitHubConfig(cfg);
  showToast('Publishing changes to GitHub...');

  try {
    await TIV3Store.publishToGitHub({
      ...cfg,
      data,
      commitMessage: `update(tiv3): live update from TIV3 Admin (${new Date().toISOString().slice(0, 16)})`
    });
    updateStatusPill(false);
    showToast(`✅ Published live to ${cfg.owner}/${cfg.repo}! GitHub Pages updates in ~30s.`);
  } catch (err) {
    showToast(`Publish failed: ${err.message}`, true);
  }
}

/* ==========================================================================
   EVENT BINDINGS
   ========================================================================== */
function bindEvents() {
  document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('saveLocalBtn').addEventListener('click', () => saveProfileFromForm());
  document.getElementById('applyProfileBtn').addEventListener('click', () => saveProfileFromForm());
  document.getElementById('publishGitHubBtn').addEventListener('click', handlePublishLive);
  document.getElementById('publishGhTabBtn').addEventListener('click', handlePublishLive);

  document.getElementById('addSkillRowBtn').addEventListener('click', () => {
    data.fighterProfile.skills.push({ name: 'New Security Skill', level: 80 });
    renderSkillsEditor();
  });

  // Writeups
  document.getElementById('newWriteupBtn').addEventListener('click', resetWriteupForm);
  document.getElementById('saveWriteupBtn').addEventListener('click', saveWriteup);
  document.getElementById('cancelWriteupBtn').addEventListener('click', resetWriteupForm);

  document.getElementById('toggleMdPreviewBtn').addEventListener('click', () => {
    const box = document.getElementById('mdPreviewBox');
    const isHidden = box.style.display === 'none';
    box.style.display = isHidden ? 'block' : 'none';
    if (isHidden) {
      box.innerHTML = renderMarkdown(getVal('wContent'));
    }
  });

  document.getElementById('mdFileUpload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const titleMatch = content.match(/^#\s+(.+)$/m);
      const parsedTitle = titleMatch ? titleMatch[1].trim() : file.name.replace(/\.(md|markdown|txt)$/i, '');
      setVal('wTitle', parsedTitle);
      setVal('wContent', content);
      const cleanSummary = content
        .replace(/^#.*$/gm, '')
        .replace(/[`*_>\-]/g, '')
        .trim()
        .slice(0, 180);
      if (!getVal('wExcerpt')) setVal('wExcerpt', cleanSummary);
      if (!getVal('wDate')) setVal('wDate', new Date().toISOString().slice(0, 10));
      showToast(`Loaded "${file.name}" into writeup editor!`);
    };
    reader.readAsText(file);
  });

  // Hall of Fame
  const saveHofBtn = document.getElementById('saveHofBtn');
  if (saveHofBtn) saveHofBtn.addEventListener('click', saveHof);
  const cancelHofBtn = document.getElementById('cancelHofBtn');
  if (cancelHofBtn) cancelHofBtn.addEventListener('click', resetHofForm);

  // Projects
  document.getElementById('newProjectBtn').addEventListener('click', resetProjectForm);
  document.getElementById('saveProjectBtn').addEventListener('click', saveProject);
  document.getElementById('cancelProjectBtn').addEventListener('click', resetProjectForm);

  document.getElementById('prImageUpload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setVal('prImage', String(reader.result || ''));
      showToast('Project image attached!');
    };
    reader.readAsDataURL(file);
  });

  // Certs
  document.getElementById('saveCertBtn').addEventListener('click', saveCert);
  document.getElementById('cancelCertBtn').addEventListener('click', resetCertForm);

  // Socials
  document.getElementById('saveSocialBtn').addEventListener('click', saveSocial);
  document.getElementById('cancelSocialBtn').addEventListener('click', resetSocialForm);

  // GitHub Settings & Backup
  document.getElementById('saveGhCfgBtn').addEventListener('click', () => {
    TIV3Store.saveGitHubConfig(readGitHubForm());
    showToast('GitHub sync settings saved.');
  });

  document.getElementById('testGhBtn').addEventListener('click', async () => {
    const cfg = readGitHubForm();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      return showToast('Fill in Owner, Repo, and Token first.', true);
    }
    try {
      const repoInfo = await TIV3Store.testGitHubConnection(cfg);
      TIV3Store.saveGitHubConfig(cfg);
      showToast(`✅ Connected to ${repoInfo.full_name} (Push access: ${repoInfo.permissions?.push ? 'YES' : 'Check Token'})`);
    } catch (err) {
      showToast(`Connection error: ${err.message}`, true);
    }
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    saveProfileFromForm();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'site-data.json';
    a.click();
    showToast('Downloaded site-data.json');
  });

  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.site || !parsed.writeups) throw new Error('Invalid TIV3 JSON schema');
        data = parsed;
        populateProfileForm();
        renderWriteupsList();
        renderProjectsList();
        renderCertsList();
        renderSocialsList();
        persistDraft();
        showToast('Imported site-data.json successfully!');
      } catch (err) {
        showToast(`Import failed: ${err.message}`, true);
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('resetLiveBtn').addEventListener('click', async () => {
    if (!confirm('Discard all unpublished local draft edits and reload live data?')) return;
    TIV3Store.clearLocalDraft();
    location.reload();
  });

  // Set default date on writeup form
  setVal('wDate', new Date().toISOString().slice(0, 10));
}

function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function setVal(id, v) {
  const el = document.getElementById(id);
  if (el) el.value = v ?? '';
}

init();
