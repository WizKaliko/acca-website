// Marks scored facts that rest only on secondary sources (from the ledger) and adds the sourcing line.
const fs=require("fs"),vm=require("vm");const W="/home/claude/work/";
const c={window:{}};vm.runInNewContext(fs.readFileSync(W+"out/data_v2.js","utf8"),c);const D=c.window.SC_DATA;
const L=JSON.parse(fs.readFileSync(W+"out/ledger_rows.json","utf8"));const byName={};for(const s in D.states)byName[D.states[s].n]=s;
const P={Access:"access",Protections:"rights",Equity:"equity",Market:"market"};let n=0,tot=0,ok=0;
for(const r of L){if(r[6]!=="Yes")continue;tot++;if(r[4]==="Ready")ok++;if(r[4]!=="Secondary source only")continue;const s=byName[r[0]],q=P[r[1]];const i=D.rows[q].indexOf(r[2]);if(i<0)continue;D.states[s].rows[q][i][2]="secondary";n++;}
D.sourcing=`${ok.toLocaleString("en-US")} of ${tot.toLocaleString("en-US")} scored facts come from statutes, regulations or regulator data. ${tot-ok} come from news reports or company statements and are marked "Secondary source."`;
D.corrections=D.corrections||[];
// Brand rule: "cannabis" in our own voice. Lowercase "marijuana" becomes "cannabis"; capitalized proper names (agencies, statutes, license types) are kept.
let mj=0;const fix=t=>typeof t==="string"?t.replace(/\bmarijuana\b/g,()=>{mj++;return "cannabis"}):t;
for(const s in D.states){for(const q in D.rows)D.states[s].rows[q].forEach(r=>{r[0]=fix(r[0]);r[1]=fix(r[1]);});if(D.states[s].say)for(const q in D.states[s].say)D.states[s].say[q]=fix(D.states[s].say[q]);}
console.log("marijuana->cannabis",mj);
fs.writeFileSync(W+"out/data_v2.js","window.SC_DATA="+JSON.stringify(D)+";");console.log("marked",n,D.sourcing);
