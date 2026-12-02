// Scorecard scoring, edition adopted Nov 28, 2026 (decisions 1-15). Usage: node score_v2.js <data.js>
// Builds on rescore.js component tables; applies the adopted rules and cutoffs 80/55/30.
const path = process.argv[2] || "/home/claude/work/out/data_final.js";
process.argv[2] = path;
const { F, S, D } = require("./rescore.js");
const row = (s, q, n) => S[s].rows[q][D.rows[q].indexOf(n)][0];
const note = (s, q, n) => S[s].rows[q][D.rows[q].indexOf(n)][1] || "";
const num = v => { const m = String(v).replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
const AMAX = [40, 10, 15, 10, 10, 15], EMAX = [15, 15, 15, 10, 10, 15, 10, 5, 5], MMAX = [25, 20, 15, 15, 15, 10];
const CUT = [80, 55, 30];                                   // Decision 4
const tier = (sc, names) => sc >= CUT[0] ? names[0] : sc >= CUT[1] ? names[1] : sc >= CUT[2] ? names[2] : names[3];
const pct = (p, M) => { let s = 0, m = 0; p.forEach((v, i) => { if (v != null) { s += v; m += M[i]; } }); return m ? Math.round(s / m * 100) : null; };
const NO_AU_STORES = ["DC", "VA"];                          // adult use legal, no adult-use store open
const licensed = s => S[s].ls === "adult_use" || S[s].ls === "medical_only";
const fs_ = require("fs");
const CONC = JSON.parse(fs_.readFileSync(__dirname + "/conc.json", "utf8"));
const STEPS = JSON.parse(fs_.readFileSync(__dirname + "/steps.json", "utf8"));
const RESTRICTED = Object.keys(STEPS).filter(k => STEPS[k].medical && STEPS[k].medical.recommended_category === "Restricted medical");
const LADDER = { "Destroyed automatically": 30, "Partly destroyed automatically": 24, "Destroyed on petition": 18, "Sealed automatically": 12, "Sealed on petition": 6, "None": 0 };
function concBand(s) { const c = CONC[s]; if (!c || c.top1 == null || c.top4 == null) return { band: c && c.universe === 0 ? "No stores open" : "Not documented", pts: null };
  const t1 = c.top1, t4 = c.top4;
  if (t4 >= 0.75 || t1 >= 0.35) return { band: "Highly concentrated", pts: 0 };
  if (t4 >= 0.5 || t1 >= 0.2) return { band: "Concentrated", pts: 5 };
  if (t4 >= 0.25 || t1 >= 0.1) return { band: "Moderate", pts: 15 };
  return { band: "Competitive", pts: 25 }; }

function access(s) {
  if (S[s].ls === "prohibited") return { score: null, tier: "Prohibited" };
  if (S[s].ls === "low_thc_only" && !RESTRICTED.includes(s)) return { score: null, tier: "Low-THC only" };
  if (S[s].ls === "low_thc_only") S[s].ls = "medical_only";
  const p = [...F.access(s)[2]];
  if (p[3] === 5) p[3] = 0;                                 // Decision 2: medical-only delivery is patient-only
  if (S[s].ls === "medical_only") { p[1] = 0; p[2] = 0; p[3] = 0; p[4] = 0;   // Decision 2: patient-only rights score 0
    p[0] = String(row(s, "access", "Licensed stores")).trim() === "0" ? 10 : 20; if (RESTRICTED.includes(s)) p[0] = 5; }  // Restricted medical route: 5 points        // medical route: 20, or 10 with no store open
  if (NO_AU_STORES.includes(s) || S[s].ls === "medical_only") p[5] = null;  // Decision 5: no adult-use tax to score
  const sc = pct(p, AMAX); return { score: sc, tier: tier(sc, ["Strong", "Moderate", "Limited", "Minimal"]), parts: p };
}
function rights(s) {
  const p = [...F.rights(s)[2]]; const a = row(s, "rights", "Can I be arrested for using?");
  if (a === "Patients only") p[0] = 0;                      // Decision 1: score the adult without a card
  if (STEPS[s]) p[1] = LADDER[STEPS[s].step];               // Records ladder (30/24/18/12/6/0)
  if (S[s].ls !== "adult_use") { p[2] = 0; p[3] = 0; }      // patient-only job/housing protections
  const sc = Math.round(p.reduce((x, y) => x + y, 0) / 140 * 100);
  let t = tier(sc, ["Strong", "Moderate", "Limited", "Weak"]);
  if (/jail/.test(a) || a === "Patients only") t = "Weak";                       // jail possible caps at Weak
  else if (/Fine only/.test(a) && (t === "Strong" || t === "Moderate")) t = "Limited"; // crime, no jail: caps at Limited
  return { score: sc, tier: t, parts: p };
}
function equity(s) {
  if (S[s].ls === "prohibited") return { score: null, tier: "Prohibited" };
  if (!licensed(s)) return { score: null, tier: "No licensed market" };
  const p = F.equity(s)[2]; const sc = pct(p, EMAX);
  let t = tier(sc, ["Strong", "Moderate", "Limited", "Minimal"]);
  if (t === "Minimal" && /No program|Ended/.test(row(s, "equity", "Equity program"))) t = "No program";  // Decision 7
  return { score: sc, tier: t, parts: p };
}
function market(s) {
  if (S[s].ls === "prohibited") return { score: null, tier: "Prohibited" };
  if (!licensed(s)) return { score: null, tier: "No licensed market" };
  const p = [...F.market(s)[2]]; const nl = row(s, "market", "New licenses available");
  if (/moratorium|freeze/i.test(note(s, "market", "State license cap"))) p[1] = 0;   // Decision 6: a freeze is a cap
  if (nl === "No") p[5] = null;                             // Decision 6: real-estate rule not scored with no licenses open
  const cb = concBand(s); p[0] = cb.pts;                    // In-state concentration replaces chain share (25 pts)
  const provisional = cb.pts == null && cb.band !== "No stores open";
  const sc = pct(p, MMAX); const big = num(row(s, "market", "Largest single owner")), ch = num(row(s, "market", "Stores held by chains in 2+ states"));
  const t = tier(sc, ["Open", "Mixed", "Limited access", "Closed"]);
  return { score: sc, tier: t, concentration: cb.band, concentrated: cb.pts != null && cb.pts <= 5, capped: /yes/i.test(String((CONC[s] || {}).cap)), provisional, parts: p };   // Decision 7: flag
}
const V2 = { access, rights, equity, market };
module.exports = { V2, S, D, CUT, CONC, STEPS, RESTRICTED, concBand };
if (require.main === module) {
  for (const s of Object.keys(S).sort()) console.log(s, ["access", "rights", "equity", "market"].map(q => { const r = V2[q](s); return `${q}:${r.score ?? "-"} ${r.tier}${r.concentration ? " [" + r.concentration + (r.capped ? ", capped" : "") + "]" : ""}${r.provisional ? "(prov)" : ""}`; }).join(" | "));
}
