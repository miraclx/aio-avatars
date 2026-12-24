const $ = id => document.getElementById(id);
const grid = $('grid'), filters = $('filters'), sourcesEl = $('sources'), packsList = $('packs-list'), creditCards = $('credit-cards'), toast = $('toast');
let DATA = null, toastTimer = 0;
const state = {source: '', packId: '', category: 'all', search: ''};
const PAGE = 120;
let shown = PAGE;

const absolute = url => /^https?:\/\//i.test(url) ? url : `${location.origin}${url.startsWith('/') ? '' : '/'}${url}`;
const sourcesOf = () => [...new Set(DATA.packs.map(pack => pack.source || pack.name))];
const packsOf = source => DATA.packs.filter(pack => (pack.source || pack.name) === source);
const sum = list => list.reduce((n, pack) => n + (pack.items?.length ?? 0), 0);
const categoriesOf = pack => [...new Set((pack.items || []).map(item => item.category).filter(Boolean))];

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 1600);
}
async function copyText(text, note, button) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const input = document.createElement('textarea'); input.value = text; document.body.appendChild(input); input.select();
    try { document.execCommand('copy'); } catch {}
    input.remove();
  }
  if (button) { const old = button.textContent; button.textContent = 'Copied'; button.classList.add('copied'); setTimeout(() => { button.textContent = old; button.classList.remove('copied'); }, 1100); }
  showToast(note);
}

function selectSource(source) {
  state.source = source; state.packId = ''; state.category = 'all'; state.search = ''; shown = PAGE;
  $('search').value = '';
  render();
}
function selectPack(id) { state.packId = id; state.category = 'all'; shown = PAGE; render(); }
function backToPacks() { state.packId = ''; state.category = 'all'; shown = PAGE; render(); }
function setCategory(category) { state.category = category; shown = PAGE; render(); }

const wanted = () => state.search.trim().toLowerCase();
const matches = (pack, item) => { const q = wanted(); return !q || `${item.name || ''} ${item.file || ''} ${item.category || ''} ${pack.name}`.toLowerCase().includes(q); };
const itemsOf = (pack, categoryOnly) => (pack.items || []).filter(item => (!categoryOnly || state.category === 'all' || item.category === state.category) && matches(pack, item));

function renderSources() {
  sourcesEl.innerHTML = '';
  for (const source of sourcesOf()) {
    const items = sum(packsOf(source));
    const button = document.createElement('button');
    button.type = 'button';
    button.className = state.source === source ? 'on' : '';
    const label = document.createElement('span'); label.textContent = source;
    const count = document.createElement('small'); count.textContent = String(items);
    button.append(label, count);
    button.onclick = () => selectSource(source);
    sourcesEl.appendChild(button);
  }
}

function renderPackHead(pack, back) {
  const head = $('pack-head'); head.innerHTML = '';
  if (!pack) return;
  if (back) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'button pack-back'; button.setAttribute('aria-label', 'Back to packs'); button.textContent = '‹ Packs';
    button.onclick = backToPacks;
    head.appendChild(button);
  }
  const h2 = document.createElement('h2'); h2.textContent = pack.name;
  const meta = document.createElement('p'); meta.className = 'pack-meta';
  meta.textContent = [pack.source, pack.license, `${pack.items.length} avatars`].filter(Boolean).join(' · ');
  const credit = document.createElement('p'); credit.className = 'pack-credit';
  if (pack.credit) {
    if (pack.creditUrl) {const a = document.createElement('a'); a.href = pack.creditUrl; a.target = '_blank'; a.rel = 'noreferrer'; a.textContent = pack.credit; credit.appendChild(a);}
    else credit.textContent = pack.credit;
  }
  head.append(h2, meta, credit);
}

function renderFilters(pack) {
  const categories = pack && wanted() === '' ? categoriesOf(pack) : [];
  filters.hidden = categories.length < 2;
  filters.innerHTML = '';
  if (filters.hidden) return;
  for (const category of ['all', ...categories]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `chip${state.category === category ? ' on' : ''}`;
    button.textContent = category === 'all' ? 'All' : `${category.charAt(0).toUpperCase()}${category.slice(1)}`;
    button.onclick = () => setCategory(category);
    filters.appendChild(button);
  }
}

function cardOf(item, pack) {
  const card = document.createElement('article'); card.className = 'card';
  const thumb = document.createElement('div'); thumb.className = `thumb${pack.shape === 'square' ? ' square' : ''}`;
  const img = document.createElement('img'); img.loading = 'lazy'; img.decoding = 'async'; img.alt = item.name || item.id || ''; img.src = absolute(item.url);
  thumb.appendChild(img);
  const name = document.createElement('div'); name.className = 'name'; name.textContent = item.name || item.id || '';
  const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = [item.file, item.category && item.category !== pack.name ? item.category : ''].filter(Boolean).join(' · ');
  const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'copy'; copy.textContent = 'Copy URL';
  copy.onclick = () => copyText(absolute(item.url), 'Image URL copied', copy);
  card.append(thumb, name, meta, copy);
  return card;
}

function fillGrid(target, more, entries) {
  target.innerHTML = ''; more.innerHTML = '';
  if (!entries.length) {
    const empty = document.createElement('div'); empty.className = 'empty'; empty.textContent = 'No avatars match that search.';
    target.appendChild(empty); return;
  }
  const frag = document.createDocumentFragment();
  for (const {item, pack} of entries.slice(0, shown)) frag.appendChild(cardOf(item, pack));
  target.appendChild(frag);
  if (shown < entries.length) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'button';
    button.textContent = `Show ${Math.min(PAGE, entries.length - shown)} more`;
    button.onclick = () => {shown += PAGE; render();};
    more.appendChild(button);
  }
}

function renderPackCards(packs) {
  packsList.innerHTML = '';
  const wrap = document.createElement('div'); wrap.className = 'pack-cards';
  for (const pack of packs) {
    const count = pack.items?.length ?? 0;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'pack-card';
    button.setAttribute('aria-label', `${pack.name}, ${count} ${count === 1 ? 'avatar' : 'avatars'}`);
    button.onclick = () => selectPack(pack.id);
    const mosaic = document.createElement('span'); mosaic.className = 'pack-mosaic'; mosaic.setAttribute('aria-hidden', 'true');
    for (const item of (pack.items || []).slice(0, 6)) {
      const img = document.createElement('img'); img.src = absolute(item.url); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      mosaic.appendChild(img);
    }
    const body = document.createElement('span'); body.className = 'pack-card-body';
    const name = document.createElement('strong'); name.textContent = pack.name;
    const amount = document.createElement('small'); amount.textContent = `${count} ${count === 1 ? 'avatar' : 'avatars'}`;
    body.append(name, amount); button.append(mosaic, body); wrap.appendChild(button);
  }
  packsList.appendChild(wrap);
}

function renderCredits() {
  creditCards.innerHTML = '';
  const sourceKey = {'DiceBear': 'dicebear', 'DiceBear Animated': 'dicebear-animated', 'Brand packs': 'brands', 'Nuvio': 'nuvio'};
  const sourceOfKey = {'dicebear': 'DiceBear', 'dicebear-animated': 'DiceBear Animated', 'brands': 'Brand packs', 'nuvio': 'Nuvio'};
  const titleOf = key => key === 'dicebear' ? 'DiceBear' : key === 'dicebear-animated' ? 'DiceBear Animated' : key === 'brands' ? 'Brand packs' : key === 'nuvio' ? 'Nuvio' : key.charAt(0).toUpperCase() + key.slice(1);
  const keys = [...new Set([...sourcesOf().map(source => sourceKey[source] || source.toLowerCase()), ...Object.keys(DATA.notes || {})])];
  for (const key of keys) {
    const text = DATA.notes?.[key];
    const source = sourceOfKey[key] || sourcesOf().find(item => item.toLowerCase() === key) || null;
    const packs = source ? packsOf(source) : [];
    if (!text && !packs.length) continue;
    const card = document.createElement('article'); card.className = 'credit-card';
    const h3 = document.createElement('h3'); h3.textContent = titleOf(key);
    const sub = document.createElement('p'); sub.className = 'credit-sub';
    sub.textContent = packs.length ? `${packs.length} ${packs.length === 1 ? 'pack' : 'packs'} · ${sum(packs).toLocaleString()} avatars` : 'Reference';
    card.append(h3, sub);
    if (text) {const p = document.createElement('p'); p.textContent = text; card.appendChild(p);}
    if (packs.length) {
      const list = document.createElement('ul'); list.className = 'credit-packs';
      for (const pack of packs) {
        const li = document.createElement('li');
        const left = document.createElement('span');
        if (pack.creditUrl) {const a = document.createElement('a'); a.href = pack.creditUrl; a.target = '_blank'; a.rel = 'noreferrer'; a.textContent = pack.name; left.appendChild(a);}
        else left.textContent = pack.name;
        const right = document.createElement('span'); right.textContent = pack.license || '';
        li.append(left, right); list.appendChild(li);
      }
      card.appendChild(list);
    }
    creditCards.appendChild(card);
  }
}

function render() {
  if (!DATA) return;
  const packs = packsOf(state.source), multi = packs.length > 1, q = wanted();
  const activePack = multi ? packs.find(pack => pack.id === state.packId) : packs[0];
  const found = q ? packs.flatMap(pack => itemsOf(pack, false).map(item => ({pack, item}))) : [];
  renderSources();
  $('count').textContent = q ? `${found.length.toLocaleString()} avatars` : `${(activePack && multi ? activePack.items.length : sum(packs)).toLocaleString()} avatars`;
  if (multi) {
    if (q) {
      $('pack-head').hidden = true; filters.hidden = true; packsList.hidden = true; grid.hidden = false; $('more').hidden = false;
      fillGrid(grid, $('more'), found);
      return;
    }
    if (activePack) {
      $('pack-head').hidden = false; renderPackHead(activePack, true); renderFilters(activePack);
      packsList.hidden = true; grid.hidden = false; $('more').hidden = false;
      fillGrid(grid, $('more'), itemsOf(activePack, true).map(item => ({pack: activePack, item})));
      return;
    }
    $('pack-head').hidden = true; filters.hidden = true; grid.hidden = true; $('more').hidden = true; packsList.hidden = false;
    renderPackCards(packs);
    return;
  }
  packsList.hidden = true; packsList.innerHTML = '';
  const pack = packs[0];
  $('pack-head').hidden = !pack; filters.hidden = !pack; grid.hidden = !pack; $('more').hidden = !pack;
  if (!pack) return;
  renderPackHead(pack, false);
  renderFilters(pack);
  fillGrid(grid, $('more'), (q ? itemsOf(pack, false) : itemsOf(pack, true)).map(item => ({pack, item})));
}

async function start() {
  const manifestUrl = new URL('/packs.json', location.origin).href;
  $('manifest-url').textContent = manifestUrl;
  $('copy-manifest').onclick = () => copyText(manifestUrl, 'Manifest URL copied', $('copy-manifest'));
  $('search').addEventListener('input', event => {state.search = event.target.value; state.category = 'all'; shown = PAGE; render();});
  try {
    const res = await fetch('/packs.json');
    if (!res.ok) throw new Error(String(res.status));
    DATA = await res.json();
    if (!Array.isArray(DATA.packs)) throw new Error('bad manifest');
    const sources = sourcesOf(), total = sum(DATA.packs);
    $('stats').replaceChildren(...[
      ['Sources', sources.length.toLocaleString()],
      ['Packs', DATA.packs.length.toLocaleString()],
      ['Avatars', total.toLocaleString()],
    ].map(([label, value]) => {const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = label; dd.textContent = value; div.append(dt, dd); return div;}));
    const first = DATA.packs[0];
    if (first) {state.source = first.source || first.name; state.packId = '';}
    render();
    renderCredits();
  } catch {
    grid.innerHTML = '<div class="empty">Could not load the pack manifest just now.</div>';
  }
}
start();
