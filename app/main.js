// TruePrice Black Friday — routing and the working board.
//   #/                       the board: search plus category / store / discount / verdict filters and four sorts
//   #/?q=macbook&off=50      the same board with filters applied — a shareable, screenshot-able filtered view
//   #/deal/<id>              one deal, with its verdict evidence and any cross-store twin
// Filter state lives in one object; the controls are always rendered from it, so coming back from a deal page
// (or following a filtered link) can never show controls that disagree with the results under them.
// The deals are data in data.js, so the site needs no network to run; each deal links out to its store.
// window.__shotReady flips true once a page is on screen, so the maker's screenshot script knows when to capture.

import { deals } from './data.js';
import { board, byScore, dealPage, grid, missing, percentOff } from './views.js';

const app = document.getElementById('app');
const stores = [...new Set(deals.map((d) => d.store))].sort();
const categories = [...new Set(deals.map((d) => d.category))].sort();

const state = { q: '', cat: '', store: '', off: 0, verdict: '', sort: 'score' };

function applyParams(params) {
  state.q = params.get('q') || '';
  state.cat = params.get('cat') || '';
  state.store = params.get('store') || '';
  state.off = Number(params.get('off')) || 0;
  state.verdict = params.get('verdict') || '';
  state.sort = params.get('sort') || 'score';
}

function shown() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) =>
    (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
    (state.cat === '' || d.category === state.cat) &&
    (state.store === '' || d.store === state.store) &&
    percentOff(d) >= state.off &&
    (state.verdict === '' || d.verdict === state.verdict));
  if (state.sort === 'off') out = [...out].sort((a, b) => percentOff(b) - percentOff(a));
  else if (state.sort === 'save') out = [...out].sort((a, b) => (b.was - b.price) - (a.was - a.price));
  else if (state.sort === 'cheap') out = [...out].sort((a, b) => a.price - b.price);
  else out = [...out].sort(byScore);
  return out;
}

function paint() {
  const out = shown();
  document.getElementById('grid').innerHTML = grid(out);
  document.getElementById('count').textContent = `Showing ${out.length} of ${deals.length} deals`;
}

function wire() {
  const on = (id, key, parse = (v) => v) => {
    const el = document.getElementById(id);
    el.value = key === 'off' ? String(state.off) : state[key];
    el.addEventListener('input', () => { state[key] = parse(el.value); paint(); });
    el.addEventListener('change', () => { state[key] = parse(el.value); paint(); });
  };
  on('q', 'q');
  on('f-cat', 'cat');
  on('f-store', 'store');
  on('f-off', 'off', Number);
  on('f-verdict', 'verdict');
  on('f-sort', 'sort');
  document.getElementById('f-reset').addEventListener('click', () => {
    applyParams(new URLSearchParams());
    wire();
    paint();
  });
  paint();
}

function safeDecode(s) {
  try { return decodeURIComponent(s); } catch { return null; }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const id = safeDecode(match[1]);
    const found = id === null ? undefined : deals.find((d) => d.id === id);
    document.title = `${found ? found.title : 'Not found'} | TruePrice Black Friday`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else {
    const qIndex = location.hash.indexOf('?');
    applyParams(new URLSearchParams(qIndex === -1 ? '' : location.hash.slice(qIndex + 1)));
    document.title = 'TruePrice Black Friday: 34 checked deals, 5 stores, every verdict earned';
    app.innerHTML = board(deals, stores, categories);
    wire();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
