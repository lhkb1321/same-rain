// Same Rain's stylesheet: the whole site's system, in one sheet.
//
// The design stage's recipe lives here (palette, type, the 4:5 window, the tool
// card) and every page, the header and the footer are built from these
// variables, so one change to a token moves the whole site with it.
//
// Palette: rain at night. The visitor's own words sit on warm glass (accent),
// the page around them stays quiet. Flat fills only, no gradients, no glow.

export const recipeStyles = `
:root{
  --background:#0D1A1C;
  --surface:#14282B;
  --surface-2:#1C3438;
  --surface-3:#0A1416;
  --text:#EFEAE1;
  --muted:#A7B9B7;
  --accent:#E7B366;
  --accent-hi:#D9A24E;
  --accent-lo:#C89038;
  --secondary:#8FB4BD;
  --edge:#6E9296;
  --edge-soft:#2C4A4E;
  --danger:#F0A08A;
  --ok:#93C9A6;

  --font-display:"Newsreader",Georgia,"Times New Roman","Songti SC","Hiragino Mincho ProN","Noto Serif CJK JP","Apple SD Gothic Neo",serif;
  --font-text:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI","Hiragino Sans","Hiragino Kaku Gothic ProN","Apple SD Gothic Neo","Malgun Gothic","PingFang SC","Noto Sans CJK JP","Microsoft YaHei",system-ui,sans-serif;

  --radius-card:20px;
  --radius-control:12px;
  --radius-pill:999px;

  --s1:8px;
  --s2:14px;
  --s3:24px;
  --s4:40px;
  --s5:64px;
  --s6:96px;

  --container:1200px;
  --gutter:clamp(18px,4vw,32px);
  --space-section:clamp(56px,7vw,88px);
  --space-group:clamp(20px,3vw,32px);
  --space-related:12px;
  --measure:68ch;
  color-scheme:dark;
}

*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
html,body{margin:0;padding:0}
body{
  background:var(--background);
  color:var(--text);
  font-family:var(--font-text);
  font-size:17px;
  line-height:1.6;
  -webkit-font-smoothing:antialiased;
  text-rendering:optimizeLegibility;
}
img,svg,canvas{display:block;max-width:100%}
h1,h2,h3,h4{font-family:var(--font-display);font-weight:400;line-height:1.14;margin:0;text-wrap:balance;letter-spacing:-0.005em}
h1{font-size:clamp(30px,4.4vw,52px)}
h2{font-size:clamp(24px,2.7vw,34px);line-height:1.2}
h3{font-size:clamp(19px,1.6vw,22px);line-height:1.3}
p{margin:0;text-wrap:pretty}
ul,ol{margin:0;padding:0}
a{color:var(--text);text-decoration-thickness:1px;text-underline-offset:3px}
a:hover{color:var(--accent)}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
::selection{background:var(--accent);color:#221706}

.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.skip{
  position:absolute;left:12px;top:-64px;z-index:60;
  background:var(--accent);color:#221706;
  padding:12px 18px;border-radius:var(--radius-control);
  font-weight:600;text-decoration:none;transition:top .15s ease;
}
.skip:focus{top:12px;color:#221706}

/* ---------- shell ---------- */
.container{
  box-sizing:border-box;width:100%;max-width:var(--container);
  margin-inline:auto;padding-inline:var(--gutter);
}

/* ---------- header ---------- */
.site-header{
  position:relative;z-index:30;
  background:var(--background);
  padding-block:18px;
}
.header-inner{
  box-sizing:border-box;width:100%;max-width:var(--container);margin-inline:auto;
  padding-inline:var(--gutter);
  display:flex;align-items:center;gap:clamp(16px,3vw,40px);
}
.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:var(--text);flex:0 0 auto}
.brand:hover{color:var(--text)}
.brand-mark,.brand-logo{width:28px;height:28px;flex:0 0 auto}
.brand-name{font-family:var(--font-display);font-size:21px;letter-spacing:.01em;white-space:nowrap}
.nav{display:flex;align-items:center;gap:clamp(18px,2.4vw,30px);list-style:none;margin:0;padding:0}
.nav-link{
  display:inline-flex;align-items:center;min-height:44px;
  color:var(--muted);text-decoration:none;font-size:16px;
  border-bottom:2px solid transparent;
}
.nav-link:hover{color:var(--text);border-bottom-color:var(--edge)}
.nav-link[aria-current="page"]{color:var(--text);border-bottom-color:var(--accent)}
.header-cta{margin-left:auto;flex:0 0 auto}
.menu-toggle{display:none}

/* ---------- footer ---------- */
.site-footer{
  margin-top:var(--s6);
  background:var(--surface);
  border-top:0;
  padding-block:clamp(40px,6vw,64px) 32px;
}
.footer-inner{
  box-sizing:border-box;width:100%;max-width:var(--container);margin-inline:auto;
  padding-inline:var(--gutter);
  display:grid;gap:var(--s4);
}
.footer-top{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.6fr);gap:var(--s4)}
.footer-groups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s3)}
.footer-group h2{
  font-family:var(--font-text);font-size:14px;font-weight:600;letter-spacing:.02em;
  color:var(--muted);margin:0 0 10px;text-transform:none;
}
.footer-links{list-style:none;display:grid;gap:2px}
.footer-links a{
  display:inline-flex;align-items:center;min-height:44px;
  color:var(--text);text-decoration:none;font-size:16px;
}
.footer-links a:hover{color:var(--accent);text-decoration:underline}
.footer-note{
  border-top:1px solid var(--edge-soft);padding-top:20px;
  color:var(--muted);font-size:14px;line-height:1.65;max-width:78ch;
}
.footer-meta{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;color:var(--muted);font-size:14px}
.footer-meta a{min-height:24px;display:inline-flex;align-items:center}
.footer-claim{font-family:var(--font-display);font-size:20px;color:var(--text);max-width:24ch;line-height:1.3}

/* ---------- page heads and sections ---------- */
main{display:block}
.page-head{padding-block:clamp(20px,2.6vw,30px) clamp(10px,1.4vw,16px)}
.page-head h1{max-width:26ch}
.page-head .lede{margin-top:var(--s1);max-width:60ch;text-wrap:pretty}
.section.tool-section{padding-top:clamp(8px,1.2vw,14px)}
.lede{font-size:clamp(17px,1.35vw,19px);line-height:1.6;color:var(--muted);max-width:62ch}
.section{padding-block:var(--space-section)}
.section:first-of-type{padding-block-start:clamp(28px,4vw,44px)}
.section-head{display:flex;flex-direction:column;gap:var(--s2);max-width:64ch;margin-bottom:var(--space-group)}
.section-head h2{max-width:26ch}
.section-head p{color:var(--muted);max-width:60ch}
.band{background:var(--surface)}
.section-body{display:grid;gap:var(--space-group)}
.split{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:start}
.prose{display:grid;gap:var(--s2);max-width:var(--measure)}
.prose p{color:var(--text)}
.prose p.muted{color:var(--muted)}

/* points / steps / cards */
.points{list-style:none;display:grid;gap:var(--s3)}
.points>li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:6px 12px;align-items:start}
.points>li::before{
  content:"";width:8px;height:8px;margin-top:11px;border-radius:50%;
  background:var(--accent);
}
.points h3{font-size:20px;margin-bottom:6px}
.points p{color:var(--muted);max-width:52ch}

/* A point keeps its marker in its own column: its words always take the second. */
.points>li>*,.steps>li>*{grid-column:2}
.points>li::before,.steps>li::before{grid-column:1;grid-row:1 / span 8}
.points>li>strong,.steps>li>strong{display:block;margin-bottom:4px;font-size:18px;color:var(--text)}
.points>li>span,.steps>li>span{color:var(--muted);max-width:62ch;display:block}
.points.two{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--s3) var(--s4)}
.steps{list-style:none;display:grid;gap:var(--s3);counter-reset:step}
.steps>li{display:grid;grid-template-columns:32px minmax(0,1fr);gap:6px 14px;align-items:start;counter-increment:step}
.steps>li::before{
  content:counter(step);font-family:var(--font-display);font-size:15px;font-variant-numeric:tabular-nums;
  color:var(--accent);border:1px solid var(--edge-soft);border-radius:50%;
  width:28px;height:28px;display:grid;place-items:center;margin-top:2px;
}
.steps h3{font-size:19px;margin-bottom:4px}
.steps p{color:var(--muted);max-width:54ch}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s2)}
.card{
  background:var(--surface);border-radius:var(--radius-card);
  padding:var(--s3);display:flex;flex-direction:column;gap:10px;
}
.card h3{font-size:20px}
.card p{color:var(--muted);font-size:16px}
.card .card-kind{font-size:13px;color:var(--secondary);letter-spacing:.04em}
.card h3 + p{margin-top:0}

/* tables */
.table-wrap{overflow-x:auto;background:var(--surface);border-radius:var(--radius-card);padding:var(--s2) var(--s3)}
table{width:100%;border-collapse:collapse;font-size:16px}
caption{text-align:left;font-size:14px;color:var(--muted);padding-bottom:10px}
th,td{text-align:left;padding:12px 16px;vertical-align:top;border-bottom:1px solid var(--edge-soft)}
th{color:var(--muted);font-weight:600;font-size:14px}
tr:last-child th,tr:last-child td{border-bottom:0}
td:first-child,th:first-child{padding-left:0}
.table-notes{margin-top:10px;font-size:14px;color:var(--muted)}

/* faq */
.faq{display:grid;gap:0;max-width:var(--measure)}
.faq details{border-bottom:1px solid var(--edge-soft)}
.faq details:first-of-type{border-top:1px solid var(--edge-soft)}
.faq summary{
  cursor:pointer;list-style:none;padding:18px 40px 18px 0;position:relative;
  font-family:var(--font-display);font-size:19px;min-height:44px;color:var(--text);
}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{
  content:"";position:absolute;right:6px;top:26px;
  width:12px;height:12px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);
  transform:rotate(45deg);transition:transform .18s ease;
}
.faq details[open] summary::after{transform:rotate(-135deg)}
.faq summary:hover{color:var(--accent)}
.faq .faq-answer{padding:0 40px 20px 0;color:var(--muted);max-width:64ch}

/* closing */
.closing{
  background:var(--surface);border-radius:var(--radius-card);
  padding:clamp(28px,4vw,44px);display:grid;gap:var(--s2);justify-items:start;
}
.closing h2{max-width:24ch}
.closing p{color:var(--muted);max-width:52ch}
.closing .btn{margin-top:var(--s1)}

/* ---------- buttons ---------- */
.btn{
  display:inline-flex;align-items:center;justify-content:center;gap:10px;
  min-height:48px;padding:12px 22px;
  border-radius:var(--radius-control);
  font-family:var(--font-text);font-size:16px;font-weight:600;line-height:1.2;
  border:1px solid transparent;cursor:pointer;text-decoration:none;
  transition:background-color .15s ease,color .15s ease,border-color .15s ease,transform .06s ease;
}
.btn-primary{background:var(--accent);color:#221706;border-color:var(--accent)}
.btn-primary:hover{background:var(--accent-hi);border-color:var(--accent-hi);color:#221706}
.btn-primary:active{background:var(--accent-lo);border-color:var(--accent-lo);transform:translateY(1px)}
.btn-outline{background:transparent;color:var(--text);border-color:var(--edge)}
.btn-outline:hover{background:var(--surface-2);border-color:var(--text);color:var(--text)}
.btn-outline:active{background:var(--surface-3);transform:translateY(1px)}
.btn[aria-disabled="true"]{background:var(--surface-3);border-color:var(--edge-soft);color:var(--muted);cursor:not-allowed;transform:none}
.btn[aria-disabled="true"]:hover{background:var(--surface-3);border-color:var(--edge-soft);color:var(--muted)}
.btn-dl{background:transparent;color:var(--text);border:1px solid var(--edge)}
.btn-dl:hover{background:var(--surface-2);border-color:var(--text)}
.card-column{display:grid;gap:12px;align-content:start;justify-items:start}
.card-column .window{justify-self:stretch}
.link-quiet{
  display:inline-flex;align-items:center;min-height:44px;
  color:var(--muted);font-size:16px;text-decoration:underline;text-underline-offset:3px;
  background:none;border:0;padding:0 2px;cursor:pointer;font-family:inherit;
}
.link-quiet:hover{color:var(--accent)}

/* ---------- the tool ---------- */
.stage{
  display:grid;grid-template-columns:minmax(0,1fr) 420px;
  gap:clamp(20px,3vw,40px);align-items:start;
}
.toolcard{
  background:var(--surface);border-radius:var(--radius-card);
  padding:clamp(20px,2.6vw,32px);
  display:grid;gap:var(--s2);align-content:start;
}
.field{display:grid;gap:8px}
.field-label{font-size:15px;color:var(--muted)}
/* the field's hints stay beside the field they describe: in the tool card they
   sit in one group, so no hint is left a full card-width out of line */
.field-hints{display:grid;gap:2px;min-width:0}
textarea.field,
input.field{
  width:100%;min-height:120px;resize:vertical;
  background:var(--surface-3);color:var(--text);
  border:1px solid var(--edge);border-radius:var(--radius-control);
  padding:14px 16px;font-family:var(--font-text);font-size:17px;line-height:1.6;
}
input.field{min-height:48px;resize:none}
textarea.field::placeholder,input.field::placeholder{color:#8FA5A3}
textarea.field:hover,input.field:hover{border-color:var(--text)}
textarea.field:focus,input.field:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px rgba(231,179,102,.28)}
textarea.field[aria-invalid="true"],input.field[aria-invalid="true"]{border-color:var(--danger)}
.err{color:var(--danger);font-size:14px;line-height:1.5;margin-top:-2px}
.counter{font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums;justify-self:end;margin-top:-4px}
.tool-actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;margin-top:2px}
.tool-actions .btn-primary{flex:1 1 240px}
.tool-status{font-size:15px;color:var(--muted);min-height:22px}
.tool-status[data-tone="error"]{color:var(--danger)}
.tool-status[data-tone="ok"]{color:var(--ok)}
.progress{
  width:100%;height:6px;border-radius:var(--radius-pill);
  background:var(--surface-3);overflow:hidden;
}
.progress>span{display:block;height:100%;width:0;background:var(--accent);transition:width .3s ease}
.more{margin-top:4px}
.more>summary{
  cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:44px;
  color:var(--muted);font-size:15px;list-style:none;
}
.more>summary::-webkit-details-marker{display:none}
.more>summary::after{content:"";width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-top:-3px}
.more[open]>summary::after{transform:rotate(-135deg);margin-top:3px}
.more>summary:hover{color:var(--text)}
.more-body{display:grid;gap:var(--s2);padding-top:8px}
fieldset.settings{border:1px solid var(--edge-soft);border-radius:var(--radius-control);padding:12px 16px 16px;margin:0;display:grid;gap:12px}
fieldset.settings legend{padding:0 6px;color:var(--muted);font-size:14px}
.settings-row{display:grid;gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))}
select.field{
  width:100%;min-height:48px;appearance:none;
  background:var(--surface-3);color:var(--text);
  border:1px solid var(--edge);border-radius:var(--radius-control);
  padding:10px 38px 10px 14px;font-family:inherit;font-size:16px;cursor:pointer;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path d='M1 1l5 5 5-5' fill='none' stroke='%23E7B366' stroke-width='2'/></svg>");
  background-repeat:no-repeat;background-position:right 14px center;
}
select.field:hover{border-color:var(--text)}
select.field:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px rgba(231,179,102,.28)}
input[type="range"].field{
  appearance:none;width:100%;height:36px;background:transparent;border:0;padding:0;cursor:pointer;
}
input[type="range"].field::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:var(--edge-soft)}
input[type="range"].field::-moz-range-track{height:6px;border-radius:999px;background:var(--edge-soft)}
input[type="range"].field::-webkit-slider-thumb{
  appearance:none;width:22px;height:22px;border-radius:50%;background:var(--accent);border:2px solid #221706;margin-top:-8px;
}
input[type="range"].field::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:var(--accent);border:2px solid #221706}
input[type="range"].field:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
.slider-row{display:grid;grid-template-columns:minmax(0,1fr) 52px;gap:12px;align-items:center;border:0}
.slider-row output{font-variant-numeric:tabular-nums;color:var(--muted);font-size:15px;text-align:right}

/* the window: the site's signature, 4:5 */
.window{
  margin:0;position:relative;width:100%;max-width:480px;aspect-ratio:4/5;
  border-radius:var(--radius-card);overflow:hidden;background:var(--surface-2);
}
.window img{width:100%;height:100%;object-fit:cover}
.window .window-card{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
/* the caption and the download are painted over the card, and must stay clickable */
.window figcaption{position:relative;z-index:2}
.window .btn-dl{position:relative;z-index:2}
/* the caption sits under the frame, never over the visitor's picture */
.window figcaption{
  position:static;padding:10px 2px 0;font-size:14px;line-height:1.45;color:var(--muted);
}
.stage:not([data-state="result"]) .window{max-width:352px}
.window .placeholder{
  position:absolute;inset:0;display:grid;place-content:center;gap:8px;text-align:center;
  padding:24px;color:var(--muted);font-size:15px;line-height:1.5;
}
.window .placeholder strong{display:block;font-family:var(--font-display);font-size:20px;color:var(--text);font-weight:400}
.card-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}

/* result: the three lines and the matches */
.result{display:grid;gap:var(--s2);margin-top:var(--s1)}
.result[aria-hidden="true"]{display:none}
.response{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 14px;align-items:baseline}
.response-line{display:block}
.response-line dt{font-size:13px;color:var(--secondary);letter-spacing:.02em}
.response-line dd{margin:0;font-family:var(--font-display);font-size:clamp(19px,1.8vw,23px);line-height:1.35}
.response-line dd.echo{color:var(--text)}
.response-line dd.today{color:var(--accent)}
.matches{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:4px}
.matches h3,.matches-count,.matches>p{grid-column:1/-1;margin:0}
.err:empty{display:none}
.matches h3{font-size:16px;font-family:var(--font-text);font-weight:600;color:var(--muted)}
.match{
  background:var(--surface-2);border-radius:var(--radius-control);padding:14px 16px;
  display:grid;gap:6px;
}
.match p{font-family:var(--font-display);font-size:17px;line-height:1.45}
.match .match-meta{font-size:13px;color:var(--muted);line-height:1.5}
.match a{color:var(--secondary)}
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.result[data-enter="true"] .response-line,
.result[data-enter="true"] .matches,
.window[data-enter="true"]{animation:rise .45s ease both}
@media (prefers-reduced-motion:reduce){
  .result[data-enter="true"] .response-line,
  .result[data-enter="true"] .matches,
  .window[data-enter="true"]{animation:none}
  .skip,.progress>span,.faq summary::after{transition:none}
}

/* ---------- journal ---------- */
.archive{display:grid;gap:var(--s2)}
.archive-item{
  background:var(--surface);border-radius:var(--radius-card);padding:var(--s3);
  display:grid;gap:12px;
}
.archive-item h3{font-size:20px}
.archive-meta{font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.archive-echo{color:var(--text);font-family:var(--font-display);font-size:18px}
.archive-actions{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.empty{
  background:var(--surface);border-radius:var(--radius-card);padding:clamp(24px,3vw,36px);
  display:grid;gap:12px;justify-items:start;
}

/* ---------- forms (contact) ---------- */
.form{display:grid;gap:var(--s2);max-width:640px}
.form .field-label{color:var(--text);font-size:15px}
.form .hint{font-size:13px;color:var(--muted)}
.form .btn-primary{justify-self:start;min-width:200px}
.status{font-size:15px;min-height:24px;color:var(--muted)}
.status[data-tone="ok"]{color:var(--ok)}
.status[data-tone="error"]{color:var(--danger)}

/* ---------- support / legal ---------- */
.support-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(24px,4vw,48px);align-items:start}
.callout{
  background:var(--surface-2);border-radius:var(--radius-card);padding:var(--s3);
  display:grid;gap:10px;
}
.callout h2,.callout h3{font-size:20px}
.callout p{color:var(--muted);font-size:16px}
.legal .section{padding-block:clamp(32px,4vw,48px)}
.legal .section-head{margin-bottom:var(--s2)}
.legal h2{font-size:clamp(21px,2vw,26px)}
.legal .prose{max-width:70ch}
.steps-note{color:var(--muted);font-size:15px}

/* ---------- pricing ---------- */
.tiers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s2)}
.tier{
  background:var(--surface);border-radius:var(--radius-card);padding:var(--s3);
  display:grid;gap:12px;align-content:start;
}
.tier[data-featured]{background:var(--surface-2)}
.tier h2{font-size:22px}
.tier .price{font-family:var(--font-display);font-size:40px;line-height:1;font-variant-numeric:tabular-nums}
.tier .price small{font-size:15px;font-family:var(--font-text);color:var(--muted)}
.tier ul{list-style:none;display:grid;gap:8px;font-size:16px;color:var(--muted)}
.tier li{padding-left:18px;position:relative}
.tier li::before{content:"";position:absolute;left:0;top:.62em;width:8px;height:8px;border-radius:50%;background:var(--secondary)}
.tier .btn{width:100%;margin-top:8px}
.note{color:var(--muted);font-size:15px;max-width:70ch}

/* ---------- phone ---------- */
/* Result state at desktop width: the writing shrinks to one line and the answer,
   the notes and the card share one row, so the whole loop stays on one screen. */
.stage[data-state="result"]{grid-template-columns:minmax(0,300px) minmax(0,1fr) minmax(0,286px);gap:clamp(16px,2.2vw,32px);align-items:start}
.stage[data-state="result"] .toolcard{padding:20px;gap:10px}
.stage[data-state="result"] .toolcard textarea{height:72px;min-height:72px;resize:none}
.stage[data-state="result"] .toolcard .hint,.stage[data-state="result"] .toolcard .counter{display:none}
.stage[data-state="result"] .tool-actions{margin-top:0}
.stage[data-state="result"] .tool-actions .btn-primary{flex:1 1 100%}
.stage[data-state="result"] .result{grid-column:2;margin-top:0;align-content:start}
.stage[data-state="result"] .result+.matches{grid-column:2;margin-top:0}
.stage[data-state="result"] .response-line{grid-template-columns:auto minmax(0,1fr);gap:2px 12px}
.stage[data-state="result"] .response-line dd{font-size:clamp(17px,1.5vw,20px)}
.stage[data-state="result"] .matches{grid-template-columns:minmax(0,1fr);gap:8px}
.stage[data-state="result"] .match{padding:8px 12px}
.stage[data-state="result"] .match p{font-size:16px}
.stage[data-state="result"] .card-column{justify-items:stretch;gap:10px}
.stage[data-state="result"] .window{max-width:100%}
/* result state: the head's sentence steps aside and the notes tighten, so the
   answer and the card share the screen with the tool they came from */
body:has(.stage[data-state="result"]) .page-head .lede{display:none}
body:has(.stage[data-state="result"]) .page-head{padding-bottom:0}
.stage[data-state="result"] .result{gap:14px}
.stage[data-state="result"] .matches{gap:8px;margin-top:0}
.stage[data-state="result"] .matches-count{font-size:13px}
.stage[data-state="result"] .match{padding:7px 12px;gap:2px}
.stage[data-state="result"] .match blockquote{font-size:15px;line-height:1.4}
.stage[data-state="result"] .match p{font-size:15px;line-height:1.4}
.stage[data-state="result"] .match .match-meta{font-size:12px;line-height:1.4}
.stage[data-state="result"] .window figcaption{font-size:13px;padding:10px 12px}

@media (max-width:1080px){
  .stage{grid-template-columns:minmax(0,1fr)}
  /* On a phone the writing box and its button come first: the window is where
     the result lands, so it follows the tool until there is a result, and then
     it moves above it, small, so the picture and the download stay on screen. */
  .stage .window{order:1;max-width:100%;aspect-ratio:16/10}
  .stage[data-state="result"]{grid-template-columns:minmax(0,1fr)}
  .stage[data-state="result"] .toolcard{order:1}
  .stage[data-state="result"] .card-column{order:2;justify-items:center}
  .stage[data-state="result"] .window{max-width:210px;aspect-ratio:4/5;margin-inline:auto}
  .stage[data-state="result"] .result{order:3;grid-column:auto;width:100%}
  .stage[data-state="result"] .toolcard textarea{height:84px}
  .split,.support-grid,.footer-top{grid-template-columns:minmax(0,1fr)}
  .points.two{grid-template-columns:minmax(0,1fr)}
  .cards,.tiers{grid-template-columns:minmax(0,1fr)}
  .footer-groups{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:820px){
  body{font-size:16px}
  .nav{display:none}
  .header-cta{display:none}
  .menu-toggle{
    display:inline-flex;margin-left:auto;align-items:center;gap:8px;
    background:var(--surface);color:var(--text);border:1px solid var(--edge);
    border-radius:var(--radius-control);min-height:44px;padding:10px 14px;font-family:inherit;font-size:15px;cursor:pointer;
  }
  .menu-toggle:hover{background:var(--surface-2)}
  .mobile-menu{position:relative}
  .mobile-menu[open] .menu-toggle{background:var(--surface-2)}
  .mobile-menu-panel{
    position:absolute;right:0;top:calc(100% + 10px);min-width:232px;z-index:40;
    background:var(--surface);border-radius:var(--radius-control);padding:10px;
    box-shadow:0 18px 40px rgba(0,0,0,.45);
    display:grid;gap:2px;
  }
  .mobile-menu-panel .nav-link{min-height:48px;border-bottom:0;color:var(--text)}
  .mobile-menu-panel .nav-link[aria-current="page"]{color:var(--accent)}
  /* the MENU word is only a label for the sheet it opens, not a link */
  a.menu-word{display:none}
  /* the sheet fits inside the phone: every link wraps inside the viewport and
     the sheet scrolls on its own when the list is taller than the screen */
  .menu-sheet{
    position:absolute;top:calc(100% + 8px);right:0;
    box-sizing:border-box;max-width:calc(100vw - 2 * 14px);min-width:0;
    max-height:80vh;overflow-y:auto;overflow-x:hidden;
    padding:10px 12px;
    background:var(--surface-2);border:1px solid var(--edge-soft);border-radius:14px;
    box-shadow:0 18px 40px rgba(0,0,0,.35);
  }
  .menu-sheet nav{display:grid;gap:2px;max-width:100%;min-width:0}
  .menu-sheet .menu-link{
    box-sizing:border-box;display:block;max-width:100%;min-width:0;
    white-space:normal;overflow-wrap:anywhere;
    color:var(--text);text-decoration:none;font-size:16px;line-height:1.35;
    padding:10px 4px;border-radius:10px;
  }
  .menu-sheet .menu-link:hover,.menu-sheet .menu-link:focus-visible{color:var(--accent)}
  .mobile-menu-panel .btn{margin-top:8px;width:100%}
  /* ---------- the header menu (details.menu) ---------- */
  /* The sheet is pinned to the header's own width, so no link can run past the
     viewport whatever its label; long sheets scroll inside it. */
  .menu{position:static}
  .menu[open] .menu-toggle{background:var(--surface-2)}
  .menu-sheet{
    box-sizing:border-box;
    position:absolute;left:var(--gutter);right:var(--gutter);top:100%;z-index:40;
    width:auto;max-width:calc(100% - (2 * var(--gutter)));
    margin-top:8px;padding:10px;
    background:var(--surface);border:1px solid var(--edge);border-radius:var(--radius-control);
    box-shadow:0 18px 40px rgba(0,0,0,.45);
    max-height:80vh;overflow-y:auto;overscroll-behavior:contain;
  }
  .menu-sheet nav{display:grid;gap:2px;min-width:0;max-width:100%}
  .menu-sheet .menu-link{
    box-sizing:border-box;
    display:flex;align-items:center;width:100%;max-width:100%;min-width:0;
    min-height:44px;padding:2px 4px;
    color:var(--text);text-decoration:none;font-size:16px;
    white-space:normal;overflow-wrap:anywhere;
    border-bottom:1px solid var(--edge-soft);
  }
  .menu-sheet .menu-link:last-child{border-bottom:0}
  .menu-sheet .menu-link:hover{color:var(--text)}
  .menu-sheet .menu-link[aria-current="page"]{color:var(--accent)}
  .menu-sheet .menu-link-quiet{color:var(--muted);font-size:15px}
  .section{padding-block:clamp(40px,8vw,56px)}
  .toolcard{padding:18px}
  .tool-actions .btn-primary{flex:1 1 100%}
  .window figcaption{font-size:13px}
  .matches{grid-template-columns:minmax(0,1fr)}
  .response{grid-template-columns:auto minmax(0,1fr);gap:6px 10px}
  .settings-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .table-wrap{padding:12px 14px}
  th,td{padding:10px 12px}
}
@media (max-width:480px){
  .footer-groups{grid-template-columns:minmax(0,1fr)}
  .settings-row{grid-template-columns:minmax(0,1fr)}
  .tool-actions{gap:10px}
}
`;
