// Small helpers for the generated story pages: listen, text size, night mode, save for later, share.
(() => {
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (_) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (_) {} }
  };
  const root = document.documentElement;
  const SAVED_KEY = 'taleatlas:saved';
  const readSaved = () => {
    try { const list = JSON.parse(store.get(SAVED_KEY) || '[]'); return Array.isArray(list) ? list : []; } catch (_) { return []; }
  };

  // Saved stories page ------------------------------------------------------
  const savedList = document.getElementById('saved-list');
  if (savedList) {
    let index = {};
    try { index = JSON.parse(document.getElementById('story-index').textContent); } catch (_) {}
    const ids = readSaved().filter((id) => index[id]);
    ids.forEach((id) => {
      const item = document.createElement('li');
      item.className = 'tale-item';
      const link = document.createElement('a');
      link.className = 'tale-title';
      link.href = `../stories/${id}/`;
      link.textContent = index[id][0];
      const meta = document.createElement('span');
      meta.className = 'tale-meta';
      meta.textContent = index[id][1];
      item.append(link, meta);
      savedList.append(item);
    });
    document.getElementById('saved-empty').hidden = ids.length > 0;
  }

  // Story page tools --------------------------------------------------------
  const main = document.querySelector('[data-story-id]');
  const tools = document.querySelector('.tools');
  if (!main || !tools) return;
  const id = main.dataset.storyId;
  const title = main.dataset.storyTitle;
  const status = tools.querySelector('.tool-status');
  const say = (message) => { status.textContent = message; clearTimeout(say.timer); say.timer = setTimeout(() => { status.textContent = ''; }, 2500); };
  const button = (name) => tools.querySelector(`[data-tool="${name}"]`);

  // Text size: -1, 0, 1, 2
  const sizes = [-1, 0, 1, 2];
  const setSize = (value) => {
    if (value === 0) delete root.dataset.size; else root.dataset.size = String(value);
    store.set('taleatlas:size', value === 0 ? '' : String(value));
  };
  const currentSize = () => Number(root.dataset.size || 0);
  button('smaller').addEventListener('click', () => { const i = sizes.indexOf(currentSize()); setSize(sizes[Math.max(0, i - 1)]); });
  button('larger').addEventListener('click', () => { const i = sizes.indexOf(currentSize()); setSize(sizes[Math.min(sizes.length - 1, i + 1)]); });

  // Night mode
  const night = button('night');
  const syncNight = () => night.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  night.addEventListener('click', () => {
    if (root.dataset.theme === 'dark') { delete root.dataset.theme; store.set('taleatlas:theme', ''); }
    else { root.dataset.theme = 'dark'; store.set('taleatlas:theme', 'dark'); }
    syncNight();
  });
  syncNight();

  // Save for later
  const save = button('save');
  const syncSave = () => {
    const saved = readSaved().includes(id);
    save.setAttribute('aria-pressed', String(saved));
    save.textContent = saved ? 'Saved ✓' : 'Save for later';
  };
  save.addEventListener('click', () => {
    const list = readSaved();
    const next = list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
    store.set(SAVED_KEY, JSON.stringify(next));
    syncSave();
    say(next.includes(id) ? 'Saved on this device.' : 'Removed from saved.');
  });
  syncSave();

  // Share
  button('share').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      say('Link copied.');
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      say('Copy the address from your browser to share.');
    }
  });

  // Listen (browser text-to-speech)
  const listen = button('listen');
  if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
    listen.hidden = false;
    const speaking = () => window.speechSynthesis.speaking || window.speechSynthesis.pending;
    const stop = () => { window.speechSynthesis.cancel(); listen.textContent = 'Listen'; listen.setAttribute('aria-pressed', 'false'); };
    listen.addEventListener('click', () => {
      if (speaking()) { stop(); return; }
      const paragraphs = [...document.querySelectorAll('#story-text p')].map((p) => p.textContent);
      const moral = document.querySelector('.moral p:last-child');
      const utterance = new SpeechSynthesisUtterance([title, ...paragraphs, moral ? `The moral: ${moral.textContent}` : ''].join('. '));
      utterance.lang = 'en';
      utterance.rate = 0.9;
      utterance.onend = stop;
      utterance.onerror = stop;
      window.speechSynthesis.speak(utterance);
      listen.textContent = 'Stop';
      listen.setAttribute('aria-pressed', 'true');
    });
    window.addEventListener('pagehide', () => window.speechSynthesis.cancel());
  }
})();
