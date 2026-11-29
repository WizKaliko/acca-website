// Regenerate each state's one-line answers ("say") from the verified facts, and replace the Oct 3 researcher summary.
const fs = require("fs"), vm = require("vm");
const p = "/home/claude/work/out/data_v2.js"; const c = { window: {} }; vm.runInNewContext(fs.readFileSync(p, "utf8"), c);
const D = c.window.SC_DATA, S = D.states;
const g = (s, q, n) => S[s].rows[q][D.rows[q].indexOf(n)][0];
const pct = x => x < 0.01 ? "less than 1%" : Math.round(x * 100) + "%";
const clearing = { "Destroyed automatically": "Old cannabis records are destroyed automatically", "Partly destroyed automatically": "Some old cannabis records are cleared automatically; others take a petition", "Destroyed on petition": "Old records can be cleared, but only if you petition", "Sealed automatically": "Old records are sealed automatically but not destroyed", "Sealed on petition": "Old records can only be sealed, and only if you petition", "None": "There's no way to clear or seal old cannabis records" };
function access(s) {
  const st = S[s], lm = g(s, "access", "Legal market");
  if (st.ls === "prohibited") return "Cannabis is illegal for everyone, including patients.";
  if (st.ls === "low_thc_only") return "Only low-THC or CBD products are legal, for certain patients.";
  if (st.med === "restricted") return "Only patients in a narrow medical program can buy, with tight limits on conditions, products or THC. Adults without a card have no legal way to buy.";
  if (st.ls === "medical_only") return g(s, "access", "Licensed stores") === "0" ? "Medical cannabis is legal, but no dispensary is open yet. Adults without a card have no legal way to buy." : "Only registered patients can buy. Adults without a medical card have no legal way to buy.";
  if (["DC", "VA"].includes(s)) return s === "DC" ? "Legal for adults to possess and grow, but the city can't license adult-use sales; adults buy at medical stores by self-certifying." : "Legal for adults to possess and grow, but no adult-use store opens until July 2027.";
  const parts = [`Adult-use stores are open. Adults can carry up to ${g(s, "access", "Possession limit")}`];
  const hg = g(s, "access", "Home grow"); parts[0] += /Not allowed/.test(hg) ? " but can't grow at home." : ` and grow ${hg.replace(/ per adult/, "")}.`;
  const tax = g(s, "access", "Total tax at the register"); if (/%/.test(tax)) parts.push(`Total tax is ${tax} of the price.`);
  return parts.join(" ");
}
function rights(s) {
  const a = g(s, "rights", "Can I be arrested for using?"); const out = [];
  out.push(/legal for adults/.test(a) ? "Adults can't be arrested for a small amount." : /Civil/.test(a) ? "A small amount brings a civil fine, not a criminal record." : /Fine only/.test(a) ? "A small amount is still a crime, though not one that can mean jail." : "An adult without a medical card can be jailed for a small amount.");
  out.push(clearing[g(s, "rights", "Clearing old records")] + ".");
  const j = g(s, "rights", "Job protections"); out.push(j === "Yes" ? "Off-duty use is protected at work." : j === "Limited" ? "Job protections are limited." : "There's no protection from being fired for off-duty use.");
  return out.join(" ");
}
function equity(s) {
  const st = S[s]; if (st.ls === "prohibited" || st.ls === "low_thc_only") return "No licensed market, so equity isn't rated.";
  const pr = g(s, "equity", "Equity program"); const paid = g(s, "equity", "Money paid out"); const open = g(s, "equity", "Equity businesses open");
  if (/None|No program|Ended/.test(pr)) return /Ended/.test(pr) ? "Its equity program has ended." : "Has no equity program.";
  const bits = [`${pr === "Active" ? "Has an active" : pr === "Limited" ? "Has a limited" : "Has passed, but not started, an"} equity program.`];
  if (/^\$0\b/.test(paid)) bits.push("Nothing paid out yet."); else if (/\$/.test(paid)) bits.push(`${paid} paid out so far.`); else bits.push("Payouts are not published.");
  if (/^0\b/.test(open)) bits.push("No equity business is open."); else { const m = String(open).match(/^(At least )?(\d+)/); if (m) bits.push(`${m[1] || ""}${m[2]} equity business${m[2] === "1" ? "" : "es"} open.`); }
  return bits.join(" ");
}
function market(s) {
  const st = S[s]; if (st.ls === "prohibited" || st.ls === "low_thc_only") return "No licensed market, so the market isn't rated.";
  const k = st.conc; const cap = g(s, "market", "State license cap"); const nl = g(s, "market", "New licenses available");
  let a;
  if (!k || k.top1 == null) a = st.r.market[3] && st.r.market[3].concentration === "No stores open" ? "No store is open yet." : "Store ownership isn't documented well enough to measure.";
  else if (k.top4 >= 0.5 || k.top1 >= 0.2) a = `A few companies run most stores: the top four hold ${pct(k.top4)} and the largest ${pct(k.top1)}.`;
  else if (k.top4 >= 0.25 || k.top1 >= 0.1) a = `Ownership is moderately spread: the top four hold ${pct(k.top4)}.`;
  else a = `Ownership is spread out: no company runs ${k.top1 < 0.01 ? "even 1%" : "more than " + pct(k.top1)} of stores.`;
  const b = (/Yes/.test(cap) || /freeze|moratorium/i.test(S[s].rows.market[D.rows.market.indexOf("State license cap")][1] || "")) ? "The state caps licenses" : "No state license cap";
  return `${a} ${b}${nl === "No" ? "; no new licenses are available." : nl === "Limited" ? "; few new licenses are available." : "."}`;
}
for (const s in S) {
  S[s].say = { access: access(s), rights: rights(s), equity: equity(s), market: market(s) };
  S[s].sum = null; // Oct 3 narrative summaries removed: not re-verified against the final data
}
fs.writeFileSync(p, "window.SC_DATA=" + JSON.stringify(D) + ";");
for (const s of ["CA", "FL", "IA", "OH", "NY", "DC"]) console.log(s, JSON.stringify(S[s].say));
