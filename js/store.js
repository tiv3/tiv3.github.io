/* ==========================================================================
   TIV3 — DATA STORE, LOCAL PREVIEW & GITHUB LIVE SYNC ENGINE
   Works seamlessly on GitHub Pages (tiv3.github.io / yut3ev.github.io/TIV3)
   ========================================================================== */

const TIV3_STORAGE_KEY = 'tiv3_site_data_draft_v1';
const TIV3_GH_CONFIG_KEY = 'tiv3_gh_config_v1';

export const TIV3Store = {
  async loadSiteData() {
    // 1. Check for local draft edits from Admin Panel
    const draftRaw = localStorage.getItem(TIV3_STORAGE_KEY);
    if (draftRaw) {
      try {
        const parsed = JSON.parse(draftRaw);
        return { data: parsed, isDraft: true };
      } catch (e) {
        console.warn('Invalid local draft, falling back to live JSON', e);
      }
    }

    // 2. Fetch live data/site-data.json (cache-busted for fresh GitHub Pages updates)
    const res = await fetch(`./data/site-data.json?t=${Date.now()}`);
    if (!res.ok) {
      throw new Error(`Failed to load site-data.json (${res.status})`);
    }
    const data = await res.json();
    return { data, isDraft: false };
  },

  async fetchLiveJsonOnly() {
    const res = await fetch(`./data/site-data.json?t=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  },

  saveLocalDraft(data) {
    localStorage.setItem(TIV3_STORAGE_KEY, JSON.stringify(data));
  },

  clearLocalDraft() {
    localStorage.removeItem(TIV3_STORAGE_KEY);
  },

  hasLocalDraft() {
    return Boolean(localStorage.getItem(TIV3_STORAGE_KEY));
  },

  getGitHubConfig() {
    try {
      const raw = localStorage.getItem(TIV3_GH_CONFIG_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    // Smart auto-detection from current GitHub Pages hostname
    const host = window.location.hostname;
    let owner = 'tiv3';
    let repo = 'tiv3.github.io';
    if (host.endsWith('.github.io')) {
      owner = host.replace('.github.io', '');
      const seg = window.location.pathname.split('/').filter(Boolean)[0];
      repo = seg && !seg.endsWith('.html') ? seg : `${owner}.github.io`;
    }
    return { owner, repo, branch: 'main', token: '' };
  },

  saveGitHubConfig(cfg) {
    // Store non-sensitive repo coordinates in localStorage, token in sessionStorage by default
    const safeCfg = { owner: cfg.owner, repo: cfg.repo, branch: cfg.branch || 'main', token: '' };
    localStorage.setItem(TIV3_GH_CONFIG_KEY, JSON.stringify(safeCfg));
    if (cfg.token) {
      sessionStorage.setItem('tiv3_gh_token', cfg.token);
    }
  },

  getGitHubToken() {
    return sessionStorage.getItem('tiv3_gh_token') || '';
  },

  clearGitHubToken() {
    sessionStorage.removeItem('tiv3_gh_token');
  },

  async testGitHubConnection({ owner, repo, token }) {
    const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      }
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `GitHub API error (${res.status})`);
    }
    return await res.json();
  },

  async publishToGitHub({ owner, repo, branch, token, data, commitMessage }) {
    const path = 'data/site-data.json';
    const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    };

    // 1. Get existing file SHA
    let sha = undefined;
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
    if (getRes.ok) {
      const existing = await getRes.json();
      sha = existing.sha;
    }

    // 2. Encode UTF-8 JSON to Base64 safely (supports Arabic + emojis)
    const jsonStr = JSON.stringify(data, null, 2);
    const bytes = new TextEncoder().encode(jsonStr);
    let binary = '';
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    const base64Content = btoa(binary);

    // 3. Commit updated JSON
    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: commitMessage || `chore(tiv3-admin): update site data (${new Date().toISOString().slice(0, 10)})`,
        content: base64Content,
        branch: branch || 'main',
        ...(sha ? { sha } : {})
      })
    });

    if (!putRes.ok) {
      const err = await putRes.json().catch(() => ({}));
      throw new Error(err.message || `Commit failed (${putRes.status})`);
    }

    this.clearLocalDraft();
    return await putRes.json();
  }
};

/* ==========================================================================
   SAFE, LIGHTWEIGHT MARKDOWN RENDERER (No external CDN dependency required)
   ========================================================================== */
export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderMarkdown(md = '') {
  if (!md) return '';
  // Strip HTML comments (e.g. publishing notes)
  const cleaned = md.replace(/<!--[\s\S]*?-->/g, '');
  // Extract fenced code blocks first so inline formatting doesn't touch them
  const codeBlocks = [];
  let text = cleaned.replace(/```([\w-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(
      `<pre><code class="lang-${escapeHtml(lang || 'text')}">${escapeHtml(code.trimEnd())}</code></pre>`
    );
    return `@@CODEBLOCK_${idx}@@`;
  });

  const lines = text.split(/\r?\n/);
  const out = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  };

  const formatInline = (s) => {
    let h = escapeHtml(s);
    // Images ![alt](url)
    h = h.replace(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+|\.\/[^)\s]+|assets\/[^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy" />');
    // Links [text](url)
    h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:var(--belt-gold);text-decoration:underline;">$1</a>');
    // Inline code
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Bold
    h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Italic
    h = h.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return h;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (/^@@CODEBLOCK_(\d+)@@$/.test(line)) {
      closeLists();
      const idx = Number(line.match(/^@@CODEBLOCK_(\d+)@@$/)[1]);
      out.push(codeBlocks[idx]);
      continue;
    }

    if (!line) {
      closeLists();
      continue;
    }

    if (/^---+$/.test(line)) {
      closeLists();
      out.push('<hr />');
      continue;
    }

    const hMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (hMatch) {
      closeLists();
      const lvl = hMatch[1].length;
      out.push(`<h${lvl}>${formatInline(hMatch[2])}</h${lvl}>`);
      continue;
    }

    if (line.startsWith('> ')) {
      closeLists();
      out.push(`<blockquote>${formatInline(line.slice(2))}</blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      if (inOl) { out.push('</ol>'); inOl = false; }
      if (!inUl) { out.push('<ul>'); inUl = true; }
      out.push(`<li>${formatInline(line.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (!inOl) { out.push('<ol>'); inOl = true; }
      out.push(`<li>${formatInline(line.replace(/^\d+\.\s+/, ''))}</li>`);
      continue;
    }

    closeLists();
    out.push(`<p>${formatInline(line)}</p>`);
  }

  closeLists();
  return out.join('\n');
}
