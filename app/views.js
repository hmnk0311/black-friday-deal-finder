// TruePrice Black Friday — page HTML, built from the deal data in data.js. Every value is escaped first.
//
// The board's one idea: a discount percentage alone does not say whether a deal is real, so every card carries
// a verdict chip (NEW LOW / STRONG / ROUTINE / NOT A DEAL) with the evidence under it, a computed deal score,
// the check time and the source the price was read in. Sorting puts the best-scored deals first.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

export const VERDICTS = {
  'new-low': { label: 'NEW LOW', weight: 30, blurb: 'Lowest price the source has seen for it.' },
  strong: { label: 'STRONG DEAL', weight: 18, blurb: 'A deep cut with no lower price in the source notes.' },
  routine: { label: 'ROUTINE SALE', weight: 4, blurb: 'Real, but modest, common, or beaten before.' },
  'not-a-deal': { label: 'NOT A DEAL', weight: -30, blurb: 'Full price dressed as an event.' },
};

// Deal score 0-100, in verdict bands so the board's thesis holds: a verified new low always outranks a
// strong deal, which always outranks a routine sale. Inside a band, the discount does the work and an
// absolute saving of $100 or more adds a little. Deterministic from the deal's own fields, shown on every card.
// (Revision tournament, three variants tried: discount-only put an 81%-off wristlet above every new low;
// verdict-weighted kept it there; banded scoring is the variant that makes "best first" mean best-verified.)
const BANDS = { 'new-low': [75, 100], strong: [50, 74], routine: [20, 49], 'not-a-deal': [0, 10] };
export function score(d) {
  const [lo, hi] = BANDS[d.verdict];
  const raw = percentOff(d) * 0.72 + VERDICTS[d.verdict].weight + (d.was - d.price >= 100 ? 6 : 0);
  return Math.max(lo, Math.min(hi, Math.round(raw)));
}

export const byScore = (a, b) => score(b) - score(a) || percentOff(b) - percentOff(a);

export function card(d) {
  const v = VERDICTS[d.verdict];
  return `<article class="card v-${d.verdict}">
  <div class="card-top"><span class="chip">${v.label}</span><span class="score" title="Deal score: discount, verdict and saving combined">SCORE ${score(d)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off · save ${usd(d.was - d.price)}</span></p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${day(d.checked)} · read in ${escape(d.source)}</p>
  <p class="actions"><a class="buy" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} →</a> <a href="#/deal/${encodeURIComponent(d.id)}">Why this verdict?</a></p>
</article>`;
}

export function board(deals, stores, categories) {
  const counts = {};
  for (const d of deals) counts[d.verdict] = (counts[d.verdict] || 0) + 1;
  const totalSave = deals.reduce((s, d) => s + (d.was - d.price), 0);
  return `<section class="hero">
  <h1>Black Friday, checked.</h1>
  <p class="lede">${deals.length} real deals from ${stores.length} stores, every price read in a named source on
  Nov 6–26, 2026, with the sources consulted again on Nov 27 — each with a verdict: <b>new low</b>, <b>strong</b>,
  <b>routine</b>, or <b>not a deal</b>, and the evidence under it. No invented prices, no placeholders.</p>
  <p class="stats"><span><b>${deals.length}</b> deals</span><span><b>${counts['new-low'] || 0}</b> new lows</span><span><b>${counts.strong || 0}</b> strong</span><span><b>${counts.routine || 0}</b> routine</span><span><b>${counts['not-a-deal'] || 0}</b> not a deal</span><span><b>${usd(Math.round(totalSave))}</b> sum of the listed savings across all ${deals.length} offers</span></p>
</section>
<section class="controls" aria-label="Search and filters">
  <label class="search">Search <input id="q" type="search" placeholder="headphones, LEGO, Walmart…"></label>
  <label>Category <select id="f-cat"><option value="">All categories</option>${categories.map((c) => `<option>${escape(c)}</option>`).join('')}</select></label>
  <label>Store <select id="f-store"><option value="">All stores</option>${stores.map((s) => `<option>${escape(s)}</option>`).join('')}</select></label>
  <label>Discount <select id="f-off"><option value="0">Any discount</option><option value="25">25% off or more</option><option value="40">40% off or more</option><option value="50">50% off or more</option></select></label>
  <label>Verdict <select id="f-verdict"><option value="">Any verdict</option><option value="new-low">New lows only</option><option value="strong">Strong deals</option><option value="routine">Routine sales</option><option value="not-a-deal">Not a deal</option></select></label>
  <label>Sort <select id="f-sort"><option value="score">Best score first</option><option value="off">Biggest % off</option><option value="save">Biggest $ saving</option><option value="cheap">Lowest price</option></select></label>
  <button id="f-reset" type="button">Reset all filters</button>
</section>
<p class="count" id="count"></p>
<section class="grid" id="grid"></section>
<section class="how">
  <h2>How the verdicts work</h2>
  <p><b>NEW LOW</b> — the source's own price tracking calls it the lowest seen. <b>STRONG DEAL</b> — a deep cut
  (usually 40%+) with nothing lower in the source's notes. <b>ROUTINE SALE</b> — a real cut that is modest,
  happens at every sale, or has been beaten before; two entries on this board are flagged routine precisely
  because the same product is cheaper elsewhere or was cheaper earlier. <b>NOT A DEAL</b> — full price with a
  gift card on top, listed so nobody mistakes the Apple Store event for a discount.</p>
  <p>Cross-store proof is on the board: the same MacBook Air M5 appears at Amazon ($989, strong) and at Best Buy
  ($1,049, routine) — and the Ring doorbell is $40 at Amazon against $45 at Target and Best Buy.</p>
</section>`;
}

export function grid(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Loosen one and try again.</p>';
  return deals.map(card).join('');
}

export function dealPage(d, all) {
  const v = VERDICTS[d.verdict];
  const twins = all.filter((x) => x.id !== d.id && x.title === d.title);
  return `<p><a href="#/">← All deals</a></p>
<article class="detail v-${d.verdict}">
  <div class="card-top"><span class="chip">${v.label}</span><span class="score">SCORE ${score(d)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off · you save ${usd(d.was - d.price)}</span></p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Verdict</dt><dd><b>${v.label}</b> — ${escape(v.blurb)}</dd>
    <dt>Evidence</dt><dd>${escape(d.evidence)}</dd>
    ${d.also ? `<dt>Same product elsewhere</dt><dd>${escape(d.also)}</dd>` : ''}
    ${twins.length ? `<dt>Also on this board</dt><dd>${twins.map((t) => `<a href="#/deal/${encodeURIComponent(t.id)}">${escape(t.store)} at ${usd(t.price)}</a>`).join(' · ')}</dd>` : ''}
    <dt>Price checked</dt><dd>${day(d.checked)} (UTC)</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy big-buy" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} →</a></p>
  <p class="note">Prices move fast on Black Friday. This page records the price as read; the store page is the live word.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
