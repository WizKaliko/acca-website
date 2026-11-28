// Build the final-edition data file: rows updated for the adopted rules, ratings from score_v2, rubric rewritten.
const fs = require("fs");
const { V2, S, D, CONC, STEPS, RESTRICTED, concBand } = require("/home/claude/work/score_v2.js");
const Q = ["access", "rights", "equity", "market"];
const pc = x => x == null ? null : (Math.round(x * 1000) / 10) + "%";
// 1) Rows: records ladder, restricted medical, concentration row
const ci = D.rows.rights.indexOf("Clearing old records");
for (const s in S) {
  const st = STEPS[s]; if (st) S[s].rows.rights[ci] = [st.step, st.note || S[s].rows.rights[ci][1], "high"];
  if (RESTRICTED.includes(s)) { const li = D.rows.access.indexOf("Legal market"); const m = STEPS[s].medical || {};
    S[s].rows.access[li] = ["Restricted medical", m.note || "Narrow medical program: limited conditions, product forms or THC amounts.", "high"]; S[s].med = "restricted"; }
}
// concentration becomes the first market row; chain share stays as a shown, unscored row
D.rows.market = ["In-state concentration", ...D.rows.market];
for (const s in S) {
  const c = CONC[s]; let val, note;
  if (!c) { val = S[s].ls === "prohibited" || S[s].ls === "low_thc_only" ? "No licensed market" : "Not documented"; note = ""; }
  else { const b = concBand(s).band; val = b === "No stores open" || b === "Not documented" ? b : `${b}: top 4 hold ${pc(c.top4)}, largest ${pc(c.top1)}`;
    const named = (c.groups || []).filter(g => g.wording).slice(0, 3).map(g => g.wording).join(" ");
    note = [`${c.universe ?? "No"} ${/licen/i.test(c.basis || "") ? "licensed locations" : "stores"}${c.date ? " (" + c.date + ")" : ""}.`, c.note, named].filter(Boolean).join(" ").slice(0, 600); }
  S[s].rows.market = [[val, note, c ? c.confidence || "medium" : "high"], ...S[s].rows.market];
  S[s].conc = c ? { top1: c.top1, top4: c.top4, universe: c.universe, basis: c.basis, cap: c.cap, multistate: c.multistate } : null;
}
// 2) Ratings
for (const s in S) for (const q of Q) { const r = V2[q](s); S[s].r[q] = [r.score, r.tier, r.parts || null, { concentration: r.concentration || null, capped: !!r.capped, provisional: !!r.provisional }]; }
// IA and other restricted programs: legal status shown as medical
for (const s of RESTRICTED) if (S[s].ls === "low_thc_only") S[s].ls = "medical_only";
// 3) Rubric
const T = (a, b, c, d) => [[80, a], [55, b], [30, c], [0, d]];
D.rubric.access.tiers = T("Strong", "Moderate", "Limited", "Minimal");
D.rubric.rights.tiers = T("Strong", "Moderate", "Limited", "Weak");
D.rubric.equity.tiers = T("Strong", "Moderate", "Limited", "Minimal");
D.rubric.market.tiers = T("Open", "Mixed", "Limited access", "Closed");
D.rubric.access.note = "We score the adult 21+ without a medical card. In medical states, buying with a card earns 20 of the 40 legal-market points (10 if no store is open; 5 in restricted medical programs); patient-only possession, home grow and delivery earn nothing. Tax is not scored where no adult-use store is open. Store counts are shown for context and are not scored.";
D.rubric.rights.note = "We score the adult 21+ without a medical card, under state law for a first offense with a small amount. If possession can mean jail, the rating cannot be above Weak; if it is a crime without jail, not above Limited. Record clearing is scored on a ladder: destroyed automatically 30, partly destroyed automatically 24, destroyed on petition 18, sealed automatically 12, sealed on petition 6, none 0. Any power to deny a worker or owner over a criminal record counts as a bar. Scored out of 140, shown out of 100.";
D.rubric.equity.note = "Results outweigh promises. A state's unpublished equity results score 0 and are marked 'Not published'.";
D.rubric.market.note = "In-state concentration (25 points) counts stores owned or run under management agreements, documented in a license record, SEC filing, court record or the company's own statement: competitive (top 4 under 25% and largest under 10%) 25; moderate (top 4 under 50% and largest under 20%) 15; concentrated (top 4 at 50%+ or largest at 20%+) 5; highly concentrated (top 4 at 75%+ or largest at 35%+) 0. Multi-state chain share is shown but not scored. A license freeze counts as a cap; the real-estate rule is not scored where no licenses are open.";
const ri = D.rubric.market.rules.findIndex(r => /chains/i.test(r[0])); if (ri >= 0) D.rubric.market.rules[ri][0] = "In-state concentration";
const setRule = (q, name, text) => { const r = D.rubric[q].rules.find(x => x[0] === name); if (r) r[2] = text; };
setRule("access", "Legal market", "Adult-use with stores open 40 · adult-use, no stores yet 25 · medical program 20 (10 if no store is open) · restricted medical 5 · none 0");
setRule("access", "Possession limit", "The most an adult may hold without penalty: 2 oz or more 10 · 1 oz or more 7 · less than 1 oz 4 · none, or patients only 0");
setRule("access", "Home grow", "Any adult: 6+ plants 15 · 1–5 plants 10 · not allowed, or patients only 0");
setRule("access", "Delivery", "Any adult: allowed 10 · patients only or no 0");
setRule("access", "Total tax at the register", "Includes wholesale and cultivation taxes passed through. 15% or less 15 · 15–22% 9 · 22–30% 5 · over 30% 2 · no adult-use store open: not scored");
setRule("rights", "Can I be arrested for using?", "For an adult without a medical card: legal 40 · civil fine, no criminal record 25 · fine-only crime, no jail 15 · a crime that can mean jail 0");
setRule("rights", "Clearing old records", "Destroyed automatically 30 · partly destroyed automatically 24 · destroyed on petition 18 · sealed automatically 12 · sealed on petition 6 · none 0");
setRule("rights", "Job protections", "For any adult (not just patients): yes 20 · limited 10 · none 0");
setRule("rights", "Housing, family, benefits", "Named protections for any adult in housing, custody, benefits or licensing: several 15 · one 8 · none 0");
setRule("rights", "Records and industry jobs", "No power to deny over a record 10 · may deny, but cannabis offenses excluded 6 · may deny, cannabis offenses can count 0 · no licensed market 0");
setRule("rights", "Records and owning a business", "No power to deny over a record 10 · may deny, but cannabis offenses excluded 6 · may deny, cannabis offenses can count 0 · no licensed market 0");
setRule("equity", "Results: money paid out", "Grants or loans actually paid: $10M+ 15 · $1M+ 10 · any 5 · none or not published 0");
setRule("market", "In-state concentration", "Stores owned or run by each company: competitive 25 · moderate 15 · concentrated 5 · highly concentrated 0 (see note)");
setRule("market", "State license cap", "No cap 20 · capped, or licenses frozen 0");
setRule("market", "Real estate before applying", "Not required 10 · required 0 · no licenses open: not scored");
D.special["Restricted medical"] = "A medical program so narrow (no flower, pain excluded or limited, or a very low THC cap) that few patients qualify or can get what they need.";
D.asOf = "2026-11-28"; D.edition = "2026 edition, rules adopted Nov. 28, 2026";
fs.writeFileSync("/home/claude/work/out/data_v2.js", "window.SC_DATA=" + JSON.stringify(D) + ";");
// summary
const cnt = {}; for (const q of Q) { cnt[q] = {}; for (const s in S) { const l = S[s].r[q][1]; cnt[q][l] = (cnt[q][l] || 0) + 1; } }
console.log(JSON.stringify(cnt));
