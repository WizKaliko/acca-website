// Rebuilds every Scorecard rating from the displayed facts, using the published rubric.
// Usage: node rescore.js <data.js> [--check]  -> prints mismatches vs stored ratings
const path = process.argv[2] || "/home/claude/acca-website/scorecard/data.js";
global.window = {}; require(path); const D = window.SC_DATA; const S = D.states;

const num = v => { const m = String(v).replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
const money = v => { const s = String(v); if (!/\$/.test(s)) return null; let n = num(s); if (/M/.test(s)) n *= 1e6; else if (/K/.test(s)) n *= 1e3; else if (/B/.test(s)) n *= 1e9; return n; };
const row = (s, q, name) => S[s].rows[q][D.rows[q].indexOf(name)][0];

function access(s) {
  const st = S[s];
  if (st.ls === "prohibited") return [null, "Prohibited", null];
  if (st.ls === "low_thc_only") {
    const p = accessParts(s); return [null, "Low-THC only", p];
  }
  const p = accessParts(s); return finish(p, 100, [[70, "Strong"], [45, "Moderate"], [0, "Limited"]]);
}
function accessParts(s) {
  const st = S[s]; const lm = row(s, "access", "Legal market");
  const stores = num(row(s, "access", "Licensed stores"));
  const noAU = /No adult-use/i.test(row(s, "access", "Stores per 100K adults")) || /has no adult-use stores/i.test(S[s].rows.access[1][1] || "") || s === "DC"; // DC: Congress bars adult-use sales; adults buy only by self-certifying as patients
  let legal = lm === "Adult use" ? (stores > 0 && !noAU ? 40 : 25) : lm === "Medical only" ? 20 : /Low-THC/.test(lm) ? 5 : 0;
  const pl = row(s, "access", "Possession limit"); const oz = num(pl);
  let poss = /Not published/.test(pl) ? null : /None/.test(pl) ? 0 : /No fixed/.test(pl) ? null : oz >= 2 ? 10 : oz >= 1 ? 7 : oz > 0 ? 4 : 0;
  const hg = row(s, "access", "Home grow"); const pn = num(hg);
  let grow = /Not allowed/.test(hg) ? 0 : pn >= 6 ? 15 : pn >= 1 ? 10 : 0;
  const dl = row(s, "access", "Delivery"); let del = dl === "Yes" ? 10 : /Medical/.test(dl) ? 5 : 0;
  const lg = row(s, "access", "Consumption lounges"); let lou = lg === "Open" ? 10 : /Allowed/.test(lg) ? 5 : 0;
  const tx = row(s, "access", "Total tax at the register"); let t = num(tx);
  const txn = S[s].rows.access[D.rows.access.indexOf("Total tax at the register")][1] || ""; const cut = Math.max(txn.lastIndexOf("="), txn.lastIndexOf("->")); const tail = cut >= 0 ? txn.slice(cut) : txn; const pcts = [...tail.matchAll(/(\d+(?:\.\d+)?)%/g)];
  if (t != null && pcts.length && !/\d\.\d/.test(tx)) t = parseFloat(pcts[0][1]); // one-decimal display values are used as-is
  let tax = t == null ? null : t <= 15 ? 15 : t <= 22 ? 9 : t <= 30 ? 5 : 2;
  return [legal, poss, grow, del, lou, tax];
}
const AMAX = [40, 10, 15, 10, 10, 15];

function rights(s) {
  const a = row(s, "rights", "Can I be arrested for using?");
  const arrest = /legal for adults/.test(a) ? 40 : /Civil/.test(a) ? 25 : /Fine only/.test(a) ? 15 : /Patients only/.test(a) ? 10 : 0;
  const r = row(s, "rights", "Clearing old records"); const rec = r === "Automatic" ? 30 : /Partly/.test(r) ? 22 : /petition/.test(r) ? 12 : 0;
  const j = row(s, "rights", "Job protections"); const job = j === "Yes" ? 20 : j === "Limited" ? 10 : 0;
  const h = row(s, "rights", "Housing, family and benefits"); const hou = h === "Several" ? 15 : h === "One" ? 8 : 0;
  const d = row(s, "rights", "Impaired-driving standard"); const drv = /Actual/.test(d) ? 15 : /Fixed/.test(d) ? 8 : 0;
  const bar = v => v === "No bar" ? 10 : /except cannabis/.test(v) ? 6 : 0;
  const ij = bar(row(s, "rights", "Records and industry jobs")); const ib = bar(row(s, "rights", "Records and owning a business"));
  const p = [arrest, rec, job, hou, drv, ij, ib]; const sum = p.reduce((x, y) => x + y, 0);
  const sc = Math.round(sum / 140 * 100);
  let lab = sc >= 65 ? "Strong" : sc >= 40 ? "Moderate" : sc >= 20 ? "Limited" : "Weak";
  if (S[s].ls === "prohibited") lab = "Weak";
  return [sc, lab, p];
}

function equity(s) {
  const st = S[s];
  if (st.ls === "prohibited") return [null, "Prohibited", null];
  if (st.ls === "low_thc_only" && s !== "IA") return [null, "No licensed market", null]; // IA: low-THC but has licensed dispensaries
  const g = n => row(s, "equity", n);
  const paid = money(g("Money paid out")); const pp = paid >= 1e7 ? 15 : paid >= 1e6 ? 10 : paid > 0 ? 5 : 0;
  const open = num(g("Equity businesses open")); const op = open >= 100 ? 15 : open >= 20 ? 10 : open >= 1 ? 5 : 0;
  const ow = num(g("Awarded licenses that opened")); const opp = ow >= 60 ? 15 : ow >= 30 ? 8 : ow > 0 ? 4 : 0;
  const sh = num(g("Equity share of all licenses")); const shp = sh >= 30 ? 10 : sh >= 15 ? 6 : sh > 0 ? 3 : 0;
  const dem = g("Ownership data published") === "Yes" ? 10 : 0;
  const pr = g("Equity program"); const prp = pr === "Active" ? 15 : pr === "Limited" ? 8 : /Passed/.test(pr) ? 4 : 0;
  const sa = g("Licenses set aside") === "Yes" ? 10 : 0;
  const inv = g("Investor protections") === "Yes" ? 5 : 0;
  const tx = num(g("Tax share reinvested")); const txp = tx > 0 ? 5 : 0;
  const p = [pp, op, opp, shp, dem, prp, sa, inv, txp]; const sc = p.reduce((x, y) => x + y, 0);
  const lab = sc >= 70 ? "Strong" : sc >= 40 ? "Moderate" : sc >= 15 ? "Limited" : "No program";
  return [sc, lab, p];
}

function market(s) {
  const st = S[s];
  if (st.ls === "prohibited") return [null, "Prohibited", null];
  if (st.ls === "low_thc_only" && s !== "IA") return [null, "No licensed market", null];
  const g = n => row(s, "market", n);
  const ch = num(g("Stores held by chains in 2+ states")); const chp = ch == null ? null : ch < 10 ? 25 : ch < 25 ? 18 : ch < 50 ? 10 : 0;
  const cap = g("State license cap"); const cp = cap === "No" ? 20 : cap === "Yes" ? 0 : null;
  const vi = g("Seed-to-sale ownership"); const vp = /Restricted|Not allowed/.test(vi) ? 15 : vi === "Allowed" ? 10 : vi === "Required" ? 0 : null;
  const inc = g("Head start for medical incumbents"); const ip = inc === "No" ? 15 : inc === "Yes" ? 0 : null;
  const nl = g("New licenses available"); const np = nl === "Yes" ? 15 : nl === "Limited" ? 7 : 0; // stored data treats "Not published" as 0 here
  const re = String(st.f.GL08?.[0] || ""); const rp = /conditional|at_licensure/.test(re) ? 10 : /at_application/.test(re) ? 0 : null;
  const p = [chp, cp, vp, ip, np, rp]; const MAX = [25, 20, 15, 15, 15, 10];
  let sum = 0, max = 0; p.forEach((v, i) => { if (v != null) { sum += v; max += MAX[i]; } });
  const sc = Math.round(sum / max * 100);
  const big = num(g("Largest single owner"));
  let lab = sc >= 65 ? "Open" : sc >= 40 ? "Mixed" : ((ch >= 25) || (big >= 20)) ? "Concentrated" : "Closed to newcomers";
  return [sc, lab, p];
}

function finish(p, _, tiers) {
  let sum = 0, max = 0; p.forEach((v, i) => { if (v != null) { sum += v; max += AMAX[i]; } });
  const sc = Math.round(sum / max * 100); const lab = tiers.find(t => sc >= t[0])[1]; return [sc, lab, p];
}

const F = { access, rights, equity, market };
module.exports = { F, D, S };
if (require.main === module) {
  let bad = 0;
  for (const s of Object.keys(S)) for (const q of Object.keys(F)) {
    const mine = F[q](s), theirs = S[s].r[q];
    const same = mine[0] === theirs[0] && mine[1] === theirs[1] && JSON.stringify(mine[2]) === JSON.stringify(theirs[2]);
    if (!same && !(mine[0] == null && theirs[0] == null && mine[1] === theirs[1])) { bad++; console.log(s, q, "mine", JSON.stringify(mine), "stored", JSON.stringify(theirs)); }
  }
  console.log("mismatches:", bad);
}
