# Web export: runs at the end of build.py (exec), so it reuses the exact page content of the PDF.
# Writes /scorecard/report/index.html, /scorecard/<code>/index.html and /scorecard/report.css into the website repo.
import shutil
SITE = Path('/home/claude/acca-website/scorecard')
ORDER = sorted(FS, key=lambda k: FS[k]['n'])
PDF_NAME = 'state-of-the-american-cannabis-consumer-2026-ae98f012.pdf'   # hard-to-guess name, so the direct link isn't passed around
PRESS_KEY = 'press-54f1f3'   # /scorecard/?press-54f1f3 opens the full report without the form (for reporters)
# Flip to True when the final PDF is approved: the form then unlocks the download instead of promising an email.
PDF_LIVE = True

WEB_CSS = (HERE / 'style.css').read_text().replace('@page { size: 8.5in 11in; margin: 0; }', '') + '''
/* ---------- screen overrides: the print pages become web sections ---------- */
html, body { background: #fff; }
body.web { font-size: 16px; }
.web .page { width: auto; height: auto; overflow: visible; break-after: auto; page-break-after: auto; max-width: 1080px; margin: 0 auto; padding: 56px 28px; border-bottom: 1px solid var(--line); }
.web .page.profile { border-bottom: 0; }
.web .content, .web .profile .content { position: static; inset: auto; }
.web .foot { display: none; }
.web .purl { position: static; margin-top: 28px; font-size: 15px; display: flex; flex-wrap: wrap; gap: 10px 22px; }
.web .purl a { color: var(--black); font-weight: 600; }
.web svg { max-width: 100%; height: auto; }
.web table.data { width: 100%; }
.web a { color: inherit; }
.wbar { background: var(--black); color: var(--paper); position: sticky; top: 0; z-index: 5; }
.wbar-in { max-width: 1080px; margin: 0 auto; padding: 12px 28px; display: flex; align-items: center; gap: 22px; flex-wrap: wrap; }
.wbar .org { font-family: 'Barlow Condensed', sans-serif; font-size: 19px; font-weight: 600; text-decoration: none; color: var(--paper); text-transform: uppercase; letter-spacing: .02em; }
.wbar .org b { color: var(--red); font-weight: 800; }
.wbar nav { display: flex; gap: 18px; flex: 1; }
.wbar nav a { color: #E8E4DC; text-decoration: none; font-weight: 600; font-size: 15px; }
.wbar nav a[aria-current] { color: #fff; box-shadow: inset 0 -2px 0 var(--red); }
.wbar select { font: inherit; font-size: 14px; padding: 6px 8px; border-radius: 3px; border: 0; }
.crumb { max-width: 1080px; margin: 0 auto; padding: 18px 28px 0; font-size: 14px; color: var(--mid); }
.crumb a { color: var(--ink2); }
.wfoot { max-width: 1080px; margin: 0 auto; padding: 28px; font-size: 13px; color: var(--mid); }
.hero { background: var(--black); color: var(--paper); }
.hero-in { max-width: 1080px; margin: 0 auto; padding: 56px 28px 48px; }
.hero .kicker { font-size: 15px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; display: inline-block; background: var(--red); padding: 4px 12px; margin-bottom: 16px; }
.hero h1 { font-family: 'Barlow Condensed', sans-serif; font-size: clamp(40px, 7vw, 76px); line-height: .92; font-weight: 800; text-transform: uppercase; margin-bottom: 16px; }
.hero p { font-size: 19px; max-width: 46ch; color: #E8E4DC; }
.hero .meta a { color: inherit; text-decoration: none; } .hero .meta { margin-top: 18px; font-family: 'IBM Plex Mono', monospace; font-size: 13px; color: #CFC8BC; display: flex; gap: 22px; flex-wrap: wrap; }
.btns { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 26px; }
.btn { display: inline-block; padding: 11px 18px; font-weight: 700; text-decoration: none; border-radius: 3px; background: var(--red); color: #fff !important; }
.btn.ghost { background: transparent; border: 1.5px solid var(--paper); }
.hero .cover-mapwrap { position: static; margin-top: 34px; }
.hero .cover-map a rect { transition: opacity .15s; } .hero .cover-map a:hover rect, .hero .cover-map a:focus rect { opacity: .75; }
.hero .cover-map a { text-decoration: none; } .hero .cover-map a:focus { outline: none; } .hero .cover-map a:focus-visible rect { stroke: #fff; stroke-width: 2; }
@media (min-width: 1000px) {
  .hero-in { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr); gap: 44px; align-items: center; max-width: 1080px; padding: 48px 28px 44px; }
  .hero h1 { font-size: clamp(44px, 4.6vw, 68px); }
  .hero p { font-size: 18px; }
  .hero .cover-mapwrap { margin-top: 0; }
}
.statelinks { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; margin-top: 18px; }
.statelinks a { display: block; padding: 10px 12px; background: var(--paper); text-decoration: none; border-left: 4px solid var(--red); }
.statelinks a b { display: block; font-size: 16px; }
.statelinks a span { font-size: 13px; color: var(--mid); }
.pnav { display: flex; justify-content: space-between; gap: 12px; max-width: 1080px; margin: 0 auto; padding: 0 28px 28px; font-size: 15px; }
.pnav a { color: var(--black); font-weight: 600; }
.web .cover-leg { font-size: 13px; flex-wrap: wrap; gap: 10px 18px; } .web .cover-leg b { font-size: 16px; }
.web .qbox dl { grid-template-columns: 130px 1fr; font-size: 15px; } .web .qbox dt { font-size: 16px; } .web .qbox p { font-size: 15px !important; }
.web .howto dl { grid-template-columns: 130px 1fr; }
/* email-gated download */
.gate { background: var(--paper); border-bottom: 1px solid var(--line); }
.gate-in { max-width: 1080px; margin: 0 auto; padding: 44px 28px; display: grid; grid-template-columns: 1fr 1.2fr; gap: 40px; }
.gate h2 { font-size: 36px; margin: 6px 0 12px; } .gate p { font-size: 17px; line-height: 1.5; }
.gate .fine { font-size: 14px; color: var(--mid); margin-top: 10px; }
.gate .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.gate .form-grid label { display: grid; gap: 4px; font: 600 16px 'Barlow Condensed', sans-serif; }
.gate .form-grid input { font: 17px 'Barlow', sans-serif; padding: 11px; border: 2px solid var(--black); background: #fff; border-radius: 0; min-width: 0; }
.gate .btn { border: 0; font: 700 16px 'Barlow', sans-serif; cursor: pointer; }
.gate .form-msg { min-height: 1.5em; font-size: 16px; margin-top: 10px; font-weight: 500; }
.dl-ready { margin-top: 14px; }
.tease { position: relative; max-height: 360px; overflow: hidden; pointer-events: none; user-select: none; }
.tease::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,255,255,0) 0%, #fff 78%); }
.corr-list { font-size: 17px; line-height: 1.6; padding-left: 1.3em; } .corr-email { font-size: 19px; font-weight: 600; margin-top: 18px; }
#get-report { scroll-margin-top: 70px; } @media (max-width: 800px) { #get-report { scroll-margin-top: 150px; } }
@media (max-width: 800px) { .gate-in { grid-template-columns: 1fr; gap: 20px; padding: 32px 18px; } .gate .form-grid { grid-template-columns: 1fr; } }
/* profile at reading size, full notes */
.web h2.pname { font-size: 46px; white-space: normal; }
.web .pmeta { font-size: 14px; flex-wrap: wrap; white-space: normal; }
.web .tiles { grid-template-columns: repeat(4, 132px); gap: 8px; }
.web .tile { min-height: 104px; padding: 10px 11px; }
.web .tile-q { font-size: 13px; } .web .tile .tile-t { font-size: 19px; } .web .tile.nd .tile-t { font-size: 15px; }
.web .tile-s { font-size: 24px; } .web .tile-s span { font-size: 11px; } .web .tile-c { font-size: 12px; }
.web .pgrid { gap: 36px; }
.web .pblock { margin-bottom: 26px; }
.web .pb-h { font-size: 20px; padding-top: 8px; }
.web .say { font-size: 15.5px; line-height: 1.45; margin: 6px 0 10px; }
.web .fr { grid-template-columns: 44% 56%; padding: 8px 0; }
.web .fl, .web .fv { font-size: 14.5px; line-height: 1.35; }
.web .fn { display: block; -webkit-line-clamp: unset; overflow: visible; font-size: 13.5px; line-height: 1.4; margin-top: 3px; }
.web .sec { font-size: 11px; }
/* report sections at reading size */
.web .page:not(.profile) p, .web .page:not(.profile) li { font-size: 17px; line-height: 1.55; }
.web .page:not(.profile) p.src, .web .page:not(.profile) .chart-sub { font-size: 14px; }
.web .page:not(.profile) table.data { font-size: 14px; }
.web .page:not(.profile) h2 { font-size: 40px; }
.web .kf-l { font-size: 20px; } .web .kf-t { font-size: 15.5px; }
.web .letter-cols p { font-size: 17px; line-height: 1.55; margin-bottom: 12px; }
.web .letter-cols { column-gap: 44px; }
.web .lhead { grid-template-columns: 1fr 150px; } .web .ldeck { font-size: 24px; } .web .sigimg { height: 64px; } .web .portrait-sm { width: 150px; height: 176px; }
.web .lsrc { font-size: 13px !important; }
.web .pull { font-size: 24px; }
@media (max-width: 800px) {
  .web h2.pname { font-size: 36px; }
  .web .letter-cols { column-count: 1; }
  .web .lhead { grid-template-columns: 1fr 96px; gap: 14px; } .web .portrait-sm { width: 96px; height: 112px; }
  .web .tbwrap, .web .page svg { max-width: 100%; }
  .web .page { overflow-x: hidden; }
  .web .tiles { grid-template-columns: 1fr 1fr; }
  .web .page:not(.profile) h2 { font-size: 30px; }
  .web .page { padding: 36px 18px; }
  .web .letter-grid, .web .two, .web .pgrid, .web .kf-grid, .web .howto { display: block !important; }
  .web .letter-side { margin-top: 24px; max-width: 320px; }
  .web .prof-head { display: block !important; }
  .web .tiles { display: grid !important; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 16px; }
  .web .pblock, .web .kf { margin-bottom: 18px; }
  .web h2 { font-size: 26px; }
  .web table.data { display: block; overflow-x: auto; white-space: normal; }
  .wbar nav { flex-basis: 100%; order: 3; }
}
'''

def shell(title, body, cur='', desc='', signup=False, script=False):
    opts = ''.join(f'<option value="{s.lower()}">{E(FS[s]["n"])}</option>' for s in ORDER)
    nav = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if k == cur else ""}>{l}</a>' for k, h, l in
                  [('report', '/scorecard/', 'The report'), ('explore', '/scorecard/explore/', 'Explore the data'), ('method', '/scorecard/explore/#method', 'How we rate')])
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{E(desc or 'Draft. Not for publication.')}">
<link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<meta name="theme-color" content="#0A0A0A">
<title>{E(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap">
<link rel="stylesheet" href="/scorecard/report.css">
{ML_HEAD if signup else ''}
{REDIRECT_OLD if cur == 'report' else ''}
</head>
<body class="web">
<header class="wbar"><div class="wbar-in">
<a class="org" href="/"><b>American</b> Cannabis Consumer Alliance</a>
<nav aria-label="Scorecard">{nav}</nav>
<select aria-label="Go to a state" onchange="if(this.value)location.href='/scorecard/'+this.value+'/'"><option value="">Go to a state</option>{opts}</select>
</div></header>
{body}
<footer class="wfoot">Ratings reflect state law and official records as of November 28, 2026. Corrections, with a source: {CORR_HTML}. <a href="/">American Cannabis Consumer Alliance</a></footer>
{'<script src="/assets/site.js"></script>' if (signup or script) else ''}
</body>
</html>
'''

ML_HEAD = ""

REDIRECT_OLD = """<script>(function(){var h=location.hash;if(/^#(overview|access|rights|equity|market|compare|method|[A-Z]{2})$/.test(h))location.replace('/scorecard/explore/'+h);})();</script>"""

def sec(b, cls=''):
    return f'<section class="page {cls}"><div class="content">{b}</div></section>'

# ---------- report page ----------
appx = next(i for i, (b, c, f) in enumerate(pages) if 'eyebrow">Appendix' in b)
links = ''.join(f'<a href="/scorecard/{s.lower()}/"><b>{E(FS[s]["n"])}</b><span>{E(legal(s))}</span></a>' for s in ORDER)
CMAP_WEB = re.sub(r'(<rect [^>]*/><text [^>]*>([A-Z]{2})</text>)', lambda m: f'<a href="/scorecard/{m.group(2).lower()}/" aria-label="{E(FS[m.group(2)]["n"])}">{m.group(1)}</a>', CMAP)
hero = f'''<div class="hero"><div class="hero-in"><div class="hero-copy">
<div class="kicker">2026 Scorecard Report</div>
<h1>The State of the American Cannabis Consumer</h1>
<p>How all 50 states and Washington, D.C., treat the adults who use cannabis: access, protections, equity and who controls the market.</p>
<div class="btns"><a class="btn" href="#get-report">Get the full report</a><a class="btn ghost" href="/scorecard/explore/">Explore the data</a></div>
</div><div class="cover-mapwrap">{CMAP_WEB}<div class="cover-leg"><b>Am I protected?</b> {CLEG}</div></div>
</div></div>'''
if PDF_LIVE:
    GATE_LEDE = f'Read all four findings, the full state-by-state ratings and how we rated every state, plus the {len(pages)}-page PDF with a one-page profile for every state. It\u2019s free.'
    GATE_ATTR = 'data-unlock="#dl-ready, #full-report" data-event="report-download" data-event-title="Report download" data-ok="Thanks! The full report is open below, and your PDF is ready."'
    GATE_BTN = 'Read the full report'
    GATE_DL = f'<div id="dl-ready" class="dl-ready" hidden><a class="btn" href="/scorecard/report/{PDF_NAME}" download>Download the report (PDF)</a></div>'
else:
    GATE_LEDE = 'The full report, with a one-page profile for every state, is coming soon. Sign up and we’ll email it to you the day it’s out.'
    GATE_ATTR = 'data-event="report-waitlist" data-event-title="Report waitlist" data-ok="You’re on the list. We’ll email you the report when it’s out."'
    GATE_BTN = 'Email me the report'
    GATE_DL = ''
GATE = f'''<section class="gate" id="get-report" aria-labelledby="gate-h"><div class="gate-in">
<div><div class="eyebrow">Free with your email</div><h2 id="gate-h">{'Keep reading: get the full report' if PDF_LIVE else 'Be the first to get the full report'}</h2>
<p>{GATE_LEDE}</p>
<p class="fine">You'll also join the American Cannabis Consumer Alliance's free list. We'll email you when a bill moves. Unsubscribe anytime.</p></div>
<div><form data-signup {GATE_ATTR} novalidate>
<div class="form-grid">
<label for="g-first">First name<input id="g-first" name="first" autocomplete="given-name"></label>
<label for="g-last">Last name<input id="g-last" name="last" autocomplete="family-name"></label>
<label for="g-email">Email<input id="g-email" name="email" type="email" autocomplete="email" required></label>
<label for="g-zip">ZIP code<input id="g-zip" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="10" required></label>
</div>
<p style="margin-top:16px"><button class="btn" type="submit">{GATE_BTN}</button></p>
<p class="form-msg" role="status" aria-live="polite"></p>
</form>
{GATE_DL}
</div></div></section>'''
OPEN_N = 3   # cover is pages[0]; the letter and key findings stay open
TEASE = pages[OPEN_N][0]
body = hero + ''.join(sec(b, c) for b, c, f in pages[1:OPEN_N])
body += f'<div class="tease" aria-hidden="true">{sec(TEASE)}</div>' + GATE
body += '<div id="full-report" hidden>' + ''.join(sec(b, c) for b, c, f in pages[OPEN_N:appx]) + '</div>'
body += f'''<script>(function(){{ // press link: /scorecard/?{PRESS_KEY} opens everything without the form
  if (location.search.indexOf('{PRESS_KEY}') < 0) return;
  try {{ localStorage.setItem('acca-unlock:#dl-ready, #full-report', '1'); }} catch (e) {{}}
  ['dl-ready', 'full-report'].forEach(function (id) {{ var el = document.getElementById(id); if (el) el.hidden = false; }});
}})();</script>'''
body += sec(f'''<div class="eyebrow">State profiles</div><h2>Every state, one page each</h2>
<p class="lede">Each profile shows the four ratings and the facts behind them. Every fact links to its source in the full research file.</p>
<div class="statelinks">{links}</div>''')
(SITE / 'report').mkdir(exist_ok=True)
(SITE / 'report' / 'index.html').write_text('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://americancannabisconsumer.com/scorecard/"><title>The State of the American Cannabis Consumer 2026</title><script>location.replace(\'/scorecard/\' + location.hash);</script><meta http-equiv="refresh" content="0; url=/scorecard/"></head><body><p>The report moved to <a href="/scorecard/">americancannabisconsumer.com/scorecard</a>.</p></body></html>\n')
(SITE / 'index.html').write_text(shell('The State of the American Cannabis Consumer 2026 · American Cannabis Consumer Alliance', body, 'report',
    'How all 50 states and D.C. treat the adults who use cannabis: access, protections, equity and who controls the market.', signup=True))
if PDF_LIVE:
    for old in (SITE / 'report').glob('*.pdf'):
        if old.name != PDF_NAME: old.unlink()
    shutil.copy(HERE / 'ACCA_State_of_the_Consumer_2026.pdf', SITE / 'report' / PDF_NAME)
elif (SITE / 'report' / PDF_NAME).exists(): (SITE / 'report' / PDF_NAME).unlink()

# ---------- state pages ----------
for i, s in STATE_OF_PAGE.items():
    b = pages[i][0]
    k = ORDER.index(s); prv = ORDER[k - 1] if k else None; nxt = ORDER[k + 1] if k + 1 < len(ORDER) else None
    more = (f'<div class="purl"><a href="/scorecard/explore/#{s}">Full research file, with a source for every fact →</a>'
            f'<a href="/scorecard/explore/#compare">Compare with another state →</a><a href="/scorecard/">Read the 2026 report →</a><a href="/scorecard/#get-report">Get the full report →</a></div>')
    b = re.sub(r'<div class="purl">.*?</div>', more, b, flags=re.S)
    crumb = f'<div class="crumb"><a href="/scorecard/">Scorecard</a> › {E(FS[s]["n"])}</div>'
    pn = '<div class="pnav">' + (f'<a href="/scorecard/{prv.lower()}/">← {E(FS[prv]["n"])}</a>' if prv else '<span></span>') + \
         (f'<a href="/scorecard/{nxt.lower()}/">{E(FS[nxt]["n"])} →</a>' if nxt else '<span></span>') + '</div>'
    d = SITE / s.lower(); d.mkdir(exist_ok=True)
    (d / 'index.html').write_text(shell(f'{FS[s]["n"]} · American Cannabis Consumer Scorecard', crumb + sec(b, 'profile') + pn, '',
        f'How {FS[s]["n"]} treats adults who use cannabis: access, protections, equity and market ratings, with the facts behind them.'))
(SITE / 'report.css').write_text(WEB_CSS)
# corrections page: the address shows from CORRECTIONS_EMAIL in /assets/site.js (set by Kaliko on GitHub)
(SITE / 'corrections').mkdir(exist_ok=True)
(SITE / 'corrections' / 'index.html').write_text(shell('Send a correction · American Cannabis Consumer Scorecard', sec('''<div class="eyebrow">Corrections</div>
<h2>Found an error? Tell us.</h2>
<p class="lede">Every rating in the American Cannabis Consumer Scorecard rests on a public record: a statute, a regulation or a regulator's own data. If a fact is wrong or out of date, we want to fix it.</p>
<h3 style="margin-top:28px">Send us three things</h3>
<ol class="corr-list"><li>The state and the fact you're correcting (for example, "Ohio, possession limit").</li><li>What it should say.</li><li>A link to the source: the statute, regulation or official record.</li></ol>
<p class="corr-email" data-corrections hidden>Email your correction to <a data-corrections-email href="#"></a>.</p>
<p class="corr-email" data-corrections-missing>Our corrections inbox is being set up. Check back soon.</p>
<p>We review every correction. When one changes a rating, we update the Scorecard and list the change, with its date, in the <a href="/scorecard/explore/#method">corrections log</a>.</p>'''), '', 'How to send a correction to the American Cannabis Consumer Scorecard.', script=True))
# explore tool: method page links to the corrections page
xp = SITE / 'explore' / 'index.html'; xh = xp.read_text()
xh = xh.replace('Corrections: <a href="mailto:[corrections email]">[corrections email]</a>.', 'Corrections: <a href="/scorecard/corrections/">send a correction</a>, with a source.'); xp.write_text(xh)
if CORR:
    xp = SITE / 'explore' / 'index.html'; xh = xp.read_text()
    xh = xh.replace('mailto:[corrections email]', f'mailto:{CORR}').replace('[corrections email]', CORR); xp.write_text(xh)
print('web: report +', len(STATE_OF_PAGE), 'state pages')

# ---------- homepage: protections map and key findings, filled between markers in /index.html ----------
HOME = SITE.parent / 'index.html'
if HOME.exists():
    h = HOME.read_text()
    hmap = CMAP_WEB.replace('class="cover-map"', 'class="hx-mapsvg"') + f'<div class="hx-leg">{CLEG}</div>'
    cards = ''.join(f'<a class="kfx-card" href="/scorecard/"><div class="kfx-n">{E(n)}<span>{E(u)}</span></div><div class="kfx-l">{E(l[0].upper() + l[1:])}</div></a>' for n, u, l in big)
    h = re.sub(r'<!--ACCA:map-->.*?<!--/ACCA:map-->', lambda m: f'<!--ACCA:map-->{hmap}<!--/ACCA:map-->', h, flags=re.S)
    h = re.sub(r'<!--ACCA:findings-->.*?<!--/ACCA:findings-->', lambda m: f'<!--ACCA:findings--><div class="kfx-grid">{cards}</div><!--/ACCA:findings-->', h, flags=re.S)
    HOME.write_text(h)
    print('web: homepage map and findings updated')
