"use strict";
// SYNTHETIC practice report. All numbers come from data.js, made by kaduna-amr-python.
const D = window.AMR, MIN = 30, L = D.lists, SCREEN = "Cefoxitin (MRSA screen)";
const F = ["year", "hospital_code", "specimen", "ward"];
const state = { year: "2025", hospital_code: "", specimen: "", ward: "", organism: "Escherichia coli" };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pct = (x, d = 0) => (100 * x).toFixed(d) + "%";
const num = x => x.toLocaleString("en-GB");

// Unpack the counts: each cell's place in the grid of year x hospital x specimen x ward x organism x antibiotic.
const cells = [];
{
  const sizes = D.split.map(k => L[k].length);
  let at = 0;
  D.gaps.forEach((g, i) => {
    at += g;
    let rest = at; const idx = [];
    for (let k = sizes.length - 1; k >= 0; k--) { idx[k] = rest % sizes[k]; rest = Math.floor(rest / sizes[k]); }
    const c = { n: D.n[i], s: D.s[i], r: D.r[i] };
    D.split.forEach((k, j) => { c[k] = L[k][idx[j]]; });
    cells.push(c);
  });
}
const isoCells = D.isolates.n.map((n, i) => {
  const c = { n }; for (const k of [...F, "organism_clean"]) c[k] = D.isolates[k][i]; return c;
});

const keep = c => F.every(k => !state[k] || String(c[k]) === state[k]);
function wilson(k, n) { // 95% interval, same formula as the Python report
  const z = 1.959963984540054, p = k / n, d = 1 + z * z / n;
  const mid = (p + z * z / (2 * n)) / d, half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
}
function total(list, key) {
  const out = new Map();
  for (const c of list) {
    const k = key(c), t = out.get(k) || { n: 0, s: 0, r: 0 };
    t.n += c.n; t.s += c.s; t.r += c.r; out.set(k, t);
  }
  return out;
}
const isolates = extra => isoCells.filter(c => keep(c) && (!extra || extra(c))).reduce((a, c) => a + c.n, 0);

const NAMES = { year: "Year", hospital_code: "Hospital", specimen: "Specimen", ward: "Ward" };
const ALL = { year: "All years", hospital_code: "All hospitals", specimen: "All specimens", ward: "All wards" };
const label = (k, v) => k === "hospital_code" ? D.hospital_label[v].replace(" (synthetic)", "") : v;
function filters() {
  return `<div class="filters">${F.map(k => `<label>${NAMES[k]}<select data-k="${k}"><option value="">${ALL[k]}</option>${
    L[k].map(v => `<option value="${esc(v)}"${String(v) === state[k] ? " selected" : ""}>${esc(label(k, v))}</option>`).join("")
  }</select></label>`).join("")}</div>`;
}
const chosen = () => ["specimen", "ward", "hospital_code", "year"].map(k => state[k] ? label(k, state[k]) : ALL[k]).join(" · ");
const period = () => state.year === "2026" ? "1 January to 31 August 2026" : state.year ? `1 January to 31 December ${state.year}`
  : "1 January 2020 to 31 August 2026";
// Colour follows the whole number on screen, so a cell showing 80% is never coloured as 79%.
const shownPct = t => Math.round(100 * t.s / t.n);
const colour = t => t.n < MIN ? "few" : shownPct(t) >= 80 ? "good" : shownPct(t) >= 60 ? "mid" : "bad";
const cellText = t => t.n < MIN ? "—" : pct(t.s / t.n);
function sentence(o, a, t) {
  if (t.n < MIN) return `<b>${esc(o)} and ${esc(a)}.</b> Only ${t.n} tested, ${t.s} susceptible. That is too few to give a percentage. ${period()}.`;
  const [lo, hi] = wilson(t.s, t.n);
  return `<b>${esc(o)} and ${esc(a)}.</b> ${pct(t.s / t.n, 1)} susceptible: ${num(t.s)} of ${num(t.n)} tested. The true figure is probably between ${pct(lo)} and ${pct(hi)}. ${period()}.${
    a === SCREEN ? " This is a laboratory test for MRSA, not a treatment." : ""}`;
}

function antibiogram() {
  const list = cells.filter(keep), t = total(list, c => c.organism_clean + "|" + c.antibiotic);
  const bugs = L.organism_clean, drugs = L.antibiotic.filter(a => list.some(c => c.antibiotic === a));
  const has = new Map(bugs.map(b => [b, isolates(c => c.organism_clean === b)]));
  const shown = bugs.filter(b => has.get(b));
  const head = `<h2>How often each antibiotic still works</h2><p><b>${esc(chosen())}</b></p>${filters()}`;
  if (!shown.length) return head + `<div class="card"><p>No isolates match these choices.</p></div>`;
  if (!shown.includes(state.organism)) state.organism = shown[0];
  const key = `<ul class="key"><li><i class="good"></i>80% or more</li><li><i class="mid"></i>60 to 79%</li><li><i class="bad"></i>Under 60%</li><li><i class="few"></i>— Fewer than 30 tested, no percentage</li></ul>`;
  const grid = `<table class="grid"><caption>Percent susceptible, with the number tested. Blank means not tested. Choose a cell for detail.</caption><thead><tr><th scope="col">Organism</th>${
    drugs.map(a => `<th scope="col"><span>${esc(a)}</span></th>`).join("")}</tr></thead><tbody>${
    shown.map(b => `<tr><th scope="row">${esc(b)}</th>${drugs.map(a => {
      const x = t.get(b + "|" + a);
      return x ? `<td><button class="${colour(x)}" data-o="${esc(b)}" data-a="${esc(a)}" aria-label="${esc(b)}, ${esc(a)}: ${x.n < MIN ? "too few tested" : cellText(x) + " susceptible"}, ${x.n} tested"><b>${cellText(x)}</b>${x.n}</button></td>` : "<td></td>";
    }).join("")}</tr>`).join("")}</tbody></table>`;
  const o = state.organism, mine = drugs.map(a => [a, t.get(o + "|" + a)]).filter(x => x[1])
    .sort((p, q) => (q[1].n >= MIN) - (p[1].n >= MIN) || q[1].s / q[1].n - p[1].s / p[1].n);
  const phone = `<label class="soft"><b>Organism</b><select data-k="organism">${shown.map(b => `<option${b === o ? " selected" : ""}>${esc(b)}</option>`).join("")}</select></label>
    <ul class="rows">${mine.map(([a, x]) => `<li><div class="top"><span>${esc(a)}</span><span class="val">${x.n < MIN ? "— too few" : pct(x.s / x.n)}</span></div>${
      x.n < MIN ? "" : `<div class="bar"><span class="${colour(x)}" style="width:${pct(x.s / x.n, 1)}"></span></div>`}<div class="soft">${num(x.s)} susceptible of ${num(x.n)} tested</div></li>`).join("")}</ul>`;
  return head + `<div class="card">${key}<div class="detail wide" id="detail" aria-live="polite">Choose a cell to see the numbers behind it.</div>
    <div class="wide scroll">${grid}</div><div class="narrow">${phone}</div>
    <p class="soft">${num(isolates())} isolates. ${period()}. Intermediate results are not counted as susceptible.${state.specimen ? "" : " Urine and blood grow different bacteria, so choose a specimen before comparing."}</p></div>`;
}

function first() {
  const list = cells.filter(c => keep(c) && c.antibiotic !== SCREEN), all = isolates();
  const t = [...total(list, c => c.antibiotic)].map(([a, x]) => ({ a, ...x, share: x.n / all, aware: D.aware[a] }))
    .filter(x => x.n >= MIN).sort((p, q) => q.s / q.n - p.s / p.n);
  const main = t.filter(x => x.share >= .5), part = t.filter(x => x.share < .5);
  const few = new Set(list.map(c => c.antibiotic)).size - t.length;
  const row = x => {
    const [lo, hi] = wilson(x.s, x.n);
    return `<li><div class="top"><span><b>${esc(x.a)}</b> <span class="tag ${x.aware}">${x.aware}</span></span><span class="val">${pct(x.s / x.n)}</span></div>
      <div class="bar" role="img" aria-label="${pct(x.s / x.n)} susceptible, probably between ${pct(lo)} and ${pct(hi)}"><span class="${x.aware}" style="width:${pct(x.s / x.n, 1)}"></span><i style="left:${pct(lo, 1)};width:${pct(hi - lo, 1)}"></i></div>
      <div class="soft">${num(x.s)} of ${num(x.n)} tested. Probably between ${pct(lo)} and ${pct(hi)}. Tested on ${pct(x.share)} of these isolates.</div></li>`;
  };
  const best = main.find(x => x.aware === "Access");
  return `<h2>Which antibiotics worked, before the germ is known</h2><p><b>What worked for: ${esc(chosen())}</b></p>${filters()}
    <div class="card"><p>Ranked by percent susceptible, with at least ${MIN} tested. <b>Access</b> drugs are preferred when they work well enough. <b>Watch</b> and <b>Reserve</b> drugs should be saved. When two ranges overlap, the order between them is not certain.</p>
    ${best ? `<div class="detail"><b>Highest Access drug here: ${esc(best.a)}, ${pct(best.s / best.n)}</b> (${num(best.s)} of ${num(best.n)}).${best.s / best.n < .8 ? " It failed in more than one in five isolates, so it is not a safe choice by itself." : ""}</div>` : ""}
    ${main.length ? `<ul class="rows" id="ranked">${main.map(row).join("")}</ul>` : `<p>Too few isolates match these choices to rank anything. Choose a wider group.</p>`}
    <p class="soft">${num(all)} isolates. ${period()}. ${few ? `${few} drug${few > 1 ? "s" : ""} with fewer than ${MIN} tests left out.` : ""}</p></div>
    ${part.length ? `<div class="card"><h3 style="margin-top:0">Tested on fewer than half of these isolates, so not ranked</h3><p>A laboratory tests these only on certain bacteria. Linezolid, for example, is tested only on Gram-positive bacteria. A high figure here does not mean the drug covers an unknown infection.</p><ul class="rows" id="partial">${part.map(row).join("")}</ul></div>` : ""}
    <p class="soft">This is a practice screen. It does not advise on treatment, and it ignores allergies, dose, side effects and how a drug reaches the infection.</p>`;
}

function management() {
  const h = L.hospital_code, m = D.monthly, months = new Map();
  m.tests.forEach((n, i) => {
    if (state.hospital_code && m.hospital_code[i] !== state.hospital_code) return;
    const k = m.year[i] + "-" + String(m.month[i]).padStart(2, "0"); months.set(k, (months.get(k) || 0) + n);
  });
  const keys = []; // every month, so a month with no tests would show as zero and not vanish
  for (let y = 2020; y <= 2026; y++) for (let k = 1; k <= (y === 2026 ? 8 : 12); k++) keys.push(y + "-" + String(k).padStart(2, "0"));
  const v = keys.map(k => months.get(k) || 0), max = Math.ceil(Math.max(...v) / 250) * 250;
  const chart = (W, every) => {
    const H = 220, l = 44, X = i => l + i * (W - l - 8) / (v.length - 1), Y = n => H - 26 - n * (H - 40) / max;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tests each month, from ${num(Math.min(...v))} to ${num(Math.max(...v))}">${
      [0, .5, 1].map(f => `<line x1="${l}" x2="${W - 8}" y1="${Y(max * f)}" y2="${Y(max * f)}" stroke="#d5dbe3"/><text x="${l - 6}" y="${Y(max * f) + 4}" text-anchor="end">${num(max * f)}</text>`).join("")}${
      keys.map((k, i) => k.endsWith("-01") && (i / 12) % every === 0 ? `<text x="${X(i)}" y="${H - 6}">${k.slice(0, 4)}</text>` : "").join("")}
      <polyline fill="none" stroke="#1f5fa8" stroke-width="2" points="${v.map((n, i) => X(i) + "," + Y(n)).join(" ")}"/></svg>`;
  };
  const T = D.turnaround, sum = a => a.reduce((x, y) => x + y, 0);
  const mdr = L.ward.map(w => {
    let n = 0, k = 0; D.mdr.ward.forEach((x, i) => { if (x === w && (!state.hospital_code || D.mdr.hospital_code[i] === state.hospital_code)) { n += D.mdr.n[i]; k += D.mdr.mdr[i]; } });
    return { w, n, k };
  }).filter(x => x.n).sort((a, b) => (b.n >= MIN) - (a.n >= MIN) || b.k / b.n - a.k / a.n);
  const rate = (k, n) => n < MIN ? `— (${n} isolates, too few)` : `${pct(k / n, 1)} <span class="soft">(${wilson(k, n).map(x => pct(x)).join(" to ")})</span>`;
  return `<h2>For hospital managers</h2><p>All years, 2020 to August 2026.</p>
  <div class="filters"><label>Hospital, for the chart and the ward table<select data-k="hospital_code"><option value="">All hospitals</option>${h.map(x => `<option value="${x}"${x === state.hospital_code ? " selected" : ""}>${esc(label("hospital_code", x))}</option>`).join("")}</select></label></div>
  <section class="card"><h3 style="margin-top:0">Tests each month</h3><p class="soft">${num(sum(v))} tests. Quietest month ${num(Math.min(...v))}, busiest ${num(Math.max(...v))}.</p><div class="wide">${chart(1100, 1)}</div><div class="narrow">${chart(360, 2)}</div></section>
  <div class="two"><section class="card"><h3 style="margin-top:0">Days from sample to result</h3><table id="turn"><thead><tr><th scope="col">Hospital</th><th class="num" scope="col">Average</th><th class="num" scope="col">9 in 10 within</th><th class="num" scope="col">Isolates</th></tr></thead><tbody>${
    T.n.map((n, i) => `<tr><th scope="row">${esc(label("hospital_code", T.hospital_code[i]))}</th><td class="num">${T.mean[i].toFixed(2)}</td><td class="num">${T.p90[i]} days</td><td class="num">${num(n)}</td></tr>`).join("")}
    <tr><th scope="row">All</th><td class="num">${(sum(T.n.map((n, i) => n * T.mean[i])) / sum(T.n)).toFixed(2)}</td><td></td><td class="num">${num(sum(T.n))}</td></tr></tbody></table></section>
  <section class="card"><h3 style="margin-top:0">Isolates that resist several drugs, by ward</h3><table id="mdr"><thead><tr><th scope="col">Ward</th><th scope="col">Multidrug resistant</th><th class="num" scope="col">Isolates</th></tr></thead><tbody>${
    mdr.map(x => `<tr><th scope="row">${esc(x.w)}</th><td>${rate(x.k, x.n)}</td><td class="num">${num(x.n)}</td></tr>`).join("")}
    <tr><th scope="row">All</th><td>${rate(sum(mdr.map(x => x.k)), sum(mdr.map(x => x.n)))}</td><td class="num">${num(sum(mdr.map(x => x.n)))}</td></tr></tbody></table><p class="soft">Range in brackets: where the true figure probably lies.</p></section>
  <section class="card"><h3 style="margin-top:0">How complete is the data?</h3><table><thead><tr><th scope="col">Hospital</th><th class="num" scope="col">Age recorded</th><th class="num" scope="col">Report date recorded</th></tr></thead><tbody>${
    T.n.map((n, i) => `<tr><th scope="row">${esc(label("hospital_code", T.hospital_code[i]))}</th><td class="num">${pct(T.aged[i] / n, 1)}<br><span class="soft">${num(T.aged[i])} of ${num(n)}</span></td><td class="num">${pct(T.reported[i] / n, 1)}<br><span class="soft">${num(T.reported[i])} of ${num(n)}</span></td></tr>`).join("")}</tbody></table></section></div>
  <section class="card" style="margin-top:1rem"><h3 style="margin-top:0">Is resistance rising?</h3><p class="soft">Six pairs chosen in advance, all hospitals. One test for each, corrected for making six tests.</p><ul class="rows" id="trends">${
    D.trends.map(x => { const e = x.n.length - 1; return `<li><b>${esc(x.organism)} + ${esc(x.antibiotic)}</b><br>${esc(x.sentence)}<div class="soft">Resistant in 2020: ${pct(x.r[0] / x.n[0], 1)} (${x.r[0]} of ${x.n[0]}, range ${pct(x.low[0])} to ${pct(x.high[0])}). In 2026, to August: ${pct(x.r[e] / x.n[e], 1)} (${x.r[e]} of ${x.n[e]}, range ${pct(x.low[e])} to ${pct(x.high[e])}).</div></li>`; }).join("")}</ul></section>`;
}

const PAGES = { antibiogram, first, management };
function draw() {
  const page = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : "antibiogram";
  document.getElementById("main").innerHTML = PAGES[page]();
  document.querySelectorAll("nav a").forEach(a => a.getAttribute("href") === "#" + page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
}
document.getElementById("period").textContent = "1 January 2020 to 31 August 2026";
addEventListener("hashchange", () => { draw(); scrollTo(0, 0); });
document.addEventListener("change", e => {
  const k = e.target.dataset.k; if (!k) return;
  state[k] = e.target.value; draw();
  const again = [...document.querySelectorAll(`[data-k="${k}"]`)].find(x => x.offsetParent); if (again) again.focus();
});
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-o]"); if (!b) return;
  const { o, a } = b.dataset, t = total(cells.filter(c => keep(c) && c.organism_clean === o && c.antibiotic === a), () => "x").get("x");
  document.getElementById("detail").innerHTML = sentence(o, a, t);
});
draw();
