// Page structure: navigation, sections, glass cards, detail sheets and footer. The 3D scenes are driven by main.js.
import { INTRO, LAYERS, ARCH, CLOSE } from './content.js';
import * as D from './detail.js';
import { MODEL, DELIVERY } from './pillars.js';
import { icon } from './icons.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const lines = (a) => a.map((l) => `<span class="ln"><span>${l}</span></span>`).join(' ');
const pair = (s) => s.split('|'), two = (n) => String(n).padStart(2, '0');
const flow = (f) => `<ol class="flow">${f.map(pair).map(([h, s]) => `<li><b>${h}</b><span>${s}</span></li>`).join('')}</ol>`;
const parts = (a) => `<ol class="parts">${a.map(([h, t]) => `<li><h3>${h}</h3><div><p>${t}</p></div></li>`).join('')}</ol>`;
const owners = (keys, a) => `<ul class="own">${a.map((x, i) => `<li class="o${i}"><b>${keys[i]}</b>${x}</li>`).join('')}</ul>`;
const model = (m) => `<section id="${m.id}" class="scene layer model"><div class="pin"><div class="panel"><p class="lbl fade">${icon(m.icon)}${m.tag}</p><h2>${lines([m.title])}</h2><p class="lede fade">${m.text}</p><ol class="parts">${m.parts.map(([h, t]) => `<li><h3>${h}</h3><div>${Array.isArray(t) ? owners(m.keys, t) : `<p>${t}</p>`}</div></li>`).join('')}</ol>${m.sum ? `<p class="sum fade">${m.sum}</p>` : ''}</div></div></section>`;
const PDF = CLOSE.href;
const NAV = [['platform', 'Platform'], ['pillars', 'Pillars'], ['who', 'Solutions'], ['in-use', 'In use'], ['trust', 'Trust'], ['services', 'Services'], ['technology', 'Technology']];

/* What each layer does for the one request shown in the intro, bottom layer first */
export const JOURNEY = ['Runs on servers you control', 'Inside your private cloud', 'Given the capacity it needs', 'Signs the technician in', 'Finds the right manual page', 'Uses a tested model release', 'The model writes the answer', 'Checks what the agent may do'];

/* ---------- small product screens used inside the cards ---------- */
const row = (ic, a, b, c = '') => `<li class="${c}">${icon(ic)}<span>${a}</span><em>${b}</em></li>`;
const win = (ic, title, body, c = '') => `<div class="win ${c}"><header>${icon(ic)}<b>${title}</b><i></i></header>${body}</div>`;
const WHO = [
  `<ul class="list">${row('graphics-card', 'GPU server', 'Published', 'ok')}${row('stack', 'Managed Kubernetes', 'Published', 'ok')}${row('lightning', 'Model endpoint', 'Published', 'ok')}</ul>`,
  `<div class="bound"><span>Your boundary</span><ul><li>${icon('sliders-horizontal')}Control plane</li><li>${icon('fingerprint')}Identity</li><li>${icon('key')}Keys</li><li>${icon('clock-counter-clockwise')}Recovery</li></ul></div>`,
  `<div class="join"><div>${icon('app-window')}Established application</div><div>${icon('sparkle')}New AI workflow</div><p>${icon('shield-check')}Same access and audit controls</p></div>`,
  `<div class="spark"><svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="M0 78C40 74 60 60 96 62S150 40 184 42 240 18 300 10V90H0Z"/><path d="M0 78C40 74 60 60 96 62S150 40 184 42 240 18 300 10"/></svg><ul><li>${icon('timer')}Latency</li><li>${icon('pulse')}Reliability</li><li>${icon('currency-circle-dollar')}Cost</li></ul></div>`,
];
const SCREENS = [
  win('wrench', 'Work order', `<dl><div><dt>Equipment</dt><dd>Pump</dd></div><div><dt>Raised by</dt><dd>Technician</dd></div><div><dt>Status</dt><dd class="tagm">Open</dd></div></dl><ul class="list">${row('database', 'Saved to', 'Atlas Databases')}${row('queue', 'Background task sent to', 'Atlas Messaging')}</ul>`),
  win('tree-structure', 'Published data', `<div class="merge"><div><span>${icon('clipboard-text')}Work-order changes</span><span>${icon('books')}Equipment manuals</span></div><i></i><div><span>${icon('chart-line-up')}Reporting view</span><span>${icon('magnifying-glass')}Search index</span><span>${icon('files')}Versioned test dataset</span></div></div>`),
  win('flask', 'Release check', `<ul class="list">${row('check', 'Tested against known work orders', 'Done', 'ok')}${row('check', 'Retrieves only permitted material', 'Done', 'ok')}${row('check', 'Model endpoint defined', 'Done', 'ok')}</ul><p class="bar-b">${icon('seal-check')}Version ready to release</p>`),
  win('sparkle', 'Maintenance assistant', `<div class="chat"><p class="me">What does this pump need before I restart it?</p><p class="ai">Here is the procedure from the manual, with the last repair on this unit.<small>${icon('file-text')}Equipment manual</small></p></div><ul class="meters"><li><b>Response time</b><i style="--v:34%"></i></li><li><b>Tokens</b><i style="--v:58%"></i></li><li><b>Cost</b><i style="--v:22%"></i></li></ul>`),
  win('user-check', 'Approval needed', `<div class="chat"><p class="ai">I have drafted a work order for this pump.<small>${icon('robot')}Drafted by the assistant</small></p></div><div class="ok-row"><span>${icon('check')}Authorise</span><span>Send back</span></div><ul class="list">${row('shield-check', 'Decision recorded', 'Governed Actions', 'ok')}${row('pulse', 'Alerts linked to', 'One service')}</ul>`),
];

export function build() {
  $('.nav').innerHTML = `<div class="isle"><a class="logo" href="#top" aria-label="Atlas home"><img src="./brand/Atlas-White-Teal-Transparent.svg" alt="Atlas"></a>
    <span class="here" aria-hidden="true"></span>
    <nav class="links" aria-label="Main"><i class="ink"></i>${NAV.map(([id, t], i) => i ? `<a href="#${id}">${t}</a>` : `<button class="drop" aria-expanded="false" aria-controls="mega">${t}${icon('caret-down')}</button>`).join('')}</nav>
    <button class="snd" data-sound aria-pressed="false" aria-label="Sound">${icon('speaker-high')}${icon('speaker-slash')}</button>
    <button class="go" data-enquire>Enquire</button>
    <button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu">${icon('list')}${icon('x')}</button></div>
    <div id="mega" class="gc" hidden><div class="mega-l">${LAYERS.map((l, i) => `<a href="#layer-${i + 1}">${icon(D.LAYER_ICONS[i])}<span><b>${l.short}</b><small>${l.tag}</small></span></a>`).join('')}</div>
      <div class="mega-r"><a href="#control">${icon('sliders-horizontal')}<span><b>Atlas Control</b><small>Request, place and account</small></span></a><a href="#trust">${icon('shield-check')}<span><b>Atlas Assurance</b><small>Health, security, recovery</small></span></a><a href="#integrations">${icon('network')}<span><b>Integrations</b><small>24 interface classes</small></span></a><a href="#architecture">${icon('cube')}<span><b>Full architecture</b><small>All eight layers together</small></span></a><a href="#delivery">${icon('user-check')}<span><b>Responsibilities</b><small>Who acts and who decides</small></span></a></div></div>
    <div id="menu" hidden>${NAV.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}<a href="#integrations">Integrations</a><a href="#start">How to begin</a><button class="btn" data-enquire>Enquire</button></div>`;

  $('#main').innerHTML = `
  <section id="top" class="scene hero"><div class="pin">
    <div class="hero-text"><h1>${lines(INTRO.title)}</h1><p class="fade">${INTRO.statement}</p><div class="acts fade"><a class="btn" href="#platform">Explore the layers${icon('arrow-down')}</a><button class="btn ghost" data-enquire>Enquire</button></div><button class="listen fade" data-sound aria-pressed="false">${icon('speaker-high')}<span>Play with sound</span></button></div>
    <div class="arrive"><h2>${D.PREFACE.lead}</h2><p>${D.PREFACE.text}</p><dl>${D.PREFACE.stats.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></div>
    <div class="ask gc" aria-hidden="true"><header>${icon('wrench')}<b>Maintenance app</b><i></i></header><p class="q">Which manual covers this pump?</p><p class="st"></p><p class="an">${icon('check')}Found it. Work order drafted for approval.</p></div>
  </div></section>
  ${LAYERS.map((l, i) => `<section id="layer-${i + 1}" class="scene layer"><div class="pin"><div class="panel"><p class="lbl fade">${icon(D.LAYER_ICONS[i])}<span class="pl">Pillar 1</span>0${i + 1}. ${l.tag}</p><h2>${lines([l.title])}</h2><p class="lede fade">${l.text}</p>${parts(l.parts)}<button class="more fade" data-sheet="${i}">Read the full detail${icon('arrow-right')}</button></div></div></section>`).join('')}
  <section id="architecture" class="scene arch"><div class="pin"><div class="panel"><p class="lbl fade">${icon('cube')}<span class="pl">Pillar 1</span>Atlas software</p><h2>${lines([ARCH.title])}</h2><p class="lede fade">${ARCH.text}</p>${parts(ARCH.planes)}</div></div></section>
  ${MODEL.map(model).join('')}

  <div id="content">
  <section id="who" class="block"><div class="wrap">
    <h2 class="rv">Four kinds of organisation. Four different questions.</h2><p class="lead rv">Cloud providers, public institutions, enterprises and product teams use Atlas for different jobs. The same platform supports all of them.</p>
    <div class="bento who">${D.NEEDS.map((n, i) => `<article class="gc rv" style="--i:${i % 2}"><div class="viz">${WHO[i]}</div><p class="for">${icon(n.icon)}${n.who}</p><h3>${n.q}</h3><p>${n.a}</p></article>`).join('')}</div>
  </div></section>

  <section id="control" class="block"><div class="wrap">
    <h2 class="rv">Atlas Control: from request to release</h2><p class="lead rv">${D.CONTROL.text}</p>
    <ol class="life">${D.CONTROL.steps.map((s, i) => `<li class="gc rv" style="--i:${i}"><span class="orb">${icon(s.icon)}</span><h3>${s.h}</h3><small>${s.s}</small><h4>${s.t}</h4><p>${s.p}</p></li>`).join('')}</ol>
    <div class="profile rv"><h3>What a service profile tells you</h3><ul>${D.CONTROL.profile.map((p) => `<li>${p}</li>`).join('')}</ul></div>
  </div></section>

  <section id="in-use" class="block"><div class="wrap">
    <h2 class="rv">${D.STORY.title}</h2><p class="lead rv">${D.STORY.text}</p>
    <div class="story"><div class="stage"><div class="deck">${SCREENS.map((s, i) => `<div class="face gc${i ? '' : ' on'}">${s}</div>`).join('')}</div>
      <div class="record"><h3>One service record</h3><ul>${D.STORY.record.map(([t, k]) => `<li data-k="${k}">${icon('check')}${t}</li>`).join('')}</ul></div></div>
      <ol class="story-steps">${D.STORY.steps.map((s, i) => `<li class="${i ? '' : 'on'}"><div class="inl gc">${SCREENS[i]}</div><p class="scene-line">${s.scene}</p><h3><span>${i + 1}</span>${s.h}</h3><p>${s.p}</p><ul class="use">${s.use.map(([ic, t]) => `<li>${icon(ic)}${t}</li>`).join('')}</ul></li>`).join('')}</ol></div>
  </div></section>

  <section id="trust" class="block"><div class="wrap">
    <h2 class="rv">Atlas Assurance: from telemetry to service health</h2><p class="lead rv">${D.TRUST.text}</p>
    <div class="rv">${flow(D.TRUST.flow)}</div>
    <div class="bento sig">${D.TRUST.signals.map(([ic, h, p], i) => `<div class="gc rv" style="--i:${i % 3}"><span class="orb">${icon(ic)}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div><p class="note rv">${D.TRUST.signalsNote}</p>
    <h2 class="rv sub">Trust, sovereignty and recovery</h2><p class="lead rv">${D.TRUST.sov}</p>
    <div class="quad">${D.TRUST.controls.map(([ic, h, p]) => `<div class="rv">${icon(ic)}<h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
    <div class="recov gc rv"><h3>Recovery by workload</h3><dl>${D.TRUST.recovery.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join('')}</dl><p class="note">${D.TRUST.recoveryNote}</p></div>
  </div></section>

  <section id="services" class="block"><div class="wrap">
    <p class="lbl rv">${icon('pulse')}Pillar 2</p><h2 class="rv">NxtGen Operations</h2><p class="lead rv">${D.SERVICES.text}</p>
    <div class="bento ops">${D.SERVICES.ops.map(([ic, h, p, l], i) => `<div class="gc rv" style="--i:${i % 2}"><div class="hd"><span class="orb">${icon(ic)}</span><em>${l.length} services</em></div><h3>${h}</h3><p>${p}</p><ul class="pills">${l.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
    <p class="lbl rv sub">${icon('brain')}Pillar 3</p><h2 class="rv">NxtGen AI &amp; Engineering</h2><p class="lead rv">${D.SERVICES.engText}</p>
    <div class="eng">${D.SERVICES.eng.map(([ic, h, p, l], i) => `<div class="rv" style="--i:${i}">${icon(ic)}<h3>${h}</h3><p>${p}</p><ul>${l.map((x) => `<li>${icon('check')}${x}</li>`).join('')}</ul></div>`).join('')}</div>
    <h3 class="tt rv">Responsibilities in day-to-day operation</h3>
    <div class="gc rv tw"><table><thead><tr><th>Activity</th>${DELIVERY.keys.map((k) => `<th>${k}</th>`).join('')}</tr></thead><tbody>${DELIVERY.parts.map(([a, c]) => `<tr><th scope="row">${a}</th>${c.map((x, i) => `<td data-h="${DELIVERY.keys[i]}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note rv">${DELIVERY.sum}</p>
  </div></section>

  <section id="integrations" class="block"><div class="wrap">
    <h2 class="rv">How Atlas connects to the estate</h2><p class="lead rv">${D.INTERFACES.text}</p>
    <div class="bento ifs">${D.INTERFACES.groups.map(([ic, h, l], g) => `<div class="gc rv" style="--i:${g % 3}"><div class="hd"><span class="orb">${icon(ic)}</span></div><h3>${h}</h3><ol start="${g * 4 + 1}">${l.map((x, i) => `<li><span>${two(g * 4 + i + 1)}</span>${x}</li>`).join('')}</ol></div>`).join('')}</div>
    <p class="note rv">${D.INTERFACES.note}</p>
  </div></section>

  <section id="technology" class="block"><div class="wrap">
    <h2 class="rv">Technology reference</h2><p class="lead rv">See what each part of a layer does, and the components behind it. Choices vary by service profile.</p>
    <div class="tech gc rv"><div role="tablist" aria-label="Layers" aria-orientation="vertical">${LAYERS.map((l, i) => `<button role="tab" id="tab-${i}" aria-controls="tp" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${icon(D.LAYER_ICONS[i])}${l.short}</button>`).join('')}</div><div id="tp" role="tabpanel" aria-labelledby="tab-0" tabindex="0"><p class="tp-t"></p><div class="tgrid"><canvas aria-hidden="true"></canvas><ol></ol></div></div></div>
  </div></section>

  <section id="start" class="block"><div class="wrap">
    <h2 class="rv">How to begin</h2><p class="lead rv">${D.START.text}</p>
    <ol class="life four">${D.START.steps.map(([ic, h, p], i) => `<li class="gc rv" style="--i:${i}"><span class="orb">${icon(ic)}</span><h3>${i + 1}. ${h}</h3><p>${p}</p></li>`).join('')}</ol>
    <div class="invite gc rv"><div><h3>Build your own Atlas</h3><p>Answer four quick questions, watch your platform take shape, then put your name on it.</p></div><button class="btn" data-enquire>Start building${icon('arrow-right')}</button></div>
  </div></section>
  </div>

  <section id="finale"><div class="pin"><div class="fin-text"><p class="promise">${D.START.promise}</p><h2>${lines(CLOSE.title)}</h2><p>${D.START.promiseText}</p><div class="acts"><button class="btn" data-enquire>Build your own Atlas${icon('arrow-right')}</button><a class="btn ghost" href="${PDF}" target="_blank" rel="noopener">${CLOSE.cta}${icon('arrow-up-right')}</a></div></div></div></section>`;

  $('.foot').innerHTML = `<div class="wrap"><div class="foot-a"><a class="logo" href="#top" aria-label="Atlas home"><img src="./brand/Atlas-White-Teal-Transparent.svg" alt="Atlas"></a><p>${INTRO.statement}</p><a class="dl" href="${PDF}" target="_blank" rel="noopener">${icon('download-simple')}Product overview (PDF)</a></div>
    <nav aria-label="Platform"><h3>Platform</h3>${LAYERS.map((l, i) => `<a href="#layer-${i + 1}">${l.short}</a>`).join('')}</nav>
    <nav aria-label="Shared services"><h3>Shared services</h3><a href="#control">Atlas Control</a><a href="#trust">Atlas Assurance</a><a href="#integrations">Integrations</a><a href="#technology">Technology</a></nav>
    <nav aria-label="Delivery model"><h3>Delivery model</h3>${MODEL.map((m) => `<a href="#${m.id}">${m.short}</a>`).join('')}</nav>
    <nav aria-label="Working with Atlas"><h3>Working with Atlas</h3><a href="#who">Solutions</a><a href="#in-use">In use</a><a href="#services">Services</a><a href="#start">How to begin</a><button data-enquire>Enquire</button></nav></div>`;
}

export function behave({ goTo, onLayer }) {
  const nav = $('.nav'), drop = $('.drop'), mega = $('#mega'), burger = $('.burger'), menu = $('#menu'), ink = $('.ink'), here = $('.here'), links = $$('.links>:not(.ink)');
  $$('#menu [data-enquire]').forEach((b) => b.addEventListener('click', () => setMenu(false)));
  const setMega = (o) => { mega.hidden = !o; drop.setAttribute('aria-expanded', o); }, setMenu = (o) => { menu.hidden = !o; burger.setAttribute('aria-expanded', o); document.body.classList.toggle('menu', o); };
  const hover = matchMedia('(hover:hover)').matches; drop.onclick = () => setMega(hover ? true : mega.hidden); burger.onclick = () => setMenu(menu.hidden);
  if (hover) {
    let tm; const later = (ms) => { clearTimeout(tm); tm = setTimeout(() => setMega(false), ms); };
    nav.addEventListener('pointerover', (e) => { if (e.target.closest('.drop,#mega')) { clearTimeout(tm); setMega(true); } else if (!mega.hidden) later(200); }); nav.addEventListener('pointerleave', () => later(240));
  }
  /* the highlight slides to the hovered link, then returns to the current one */
  const slide = (el) => { if (!el) { ink.style.opacity = 0; return; } ink.style.opacity = 1; ink.style.width = `${el.offsetWidth}px`; ink.style.transform = `translateX(${el.offsetLeft}px)`; };
  const cur = () => links.find((l) => l.classList.contains('cur')); links.forEach((l) => { l.onpointerenter = l.onfocus = () => slide(l); }); $('.links').onpointerleave = () => slide(cur());
  /* the bar folds down to logo, place and button while reading, and opens again on scroll up, hover or focus */
  let ly = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - ly) < 6) return; const down = y > ly && y > innerHeight * 0.5; nav.classList.toggle('min', down); if (down && !nav.matches(':hover')) setMega(false); ly = y; }, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!mega.hidden) { setMega(false); drop.focus(); } if (!menu.hidden) { setMenu(false); burger.focus(); } } });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav')) setMega(false);
    const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return;
    const id = a.hash.slice(1), t = document.getElementById(id === 'platform' ? 'layer-1' : id); if (!t) return;
    e.preventDefault(); setMega(false); setMenu(false); goTo(t); history.pushState(null, '', a.hash);
  });
  const place = (id) => { const md = MODEL.find((m) => m.id === id), key = md ? 'pillars' : /^(layer|arch|control)/.test(id) ? 'platform' : id === 'integrations' ? 'technology' : id; links.forEach((l) => l.classList.toggle('cur', key === (l.hash ? l.hash.slice(1) : 'platform'))); if (!$('.links').matches(':hover')) slide(cur());
    const n = /^layer-(\d)/.exec(id); here.textContent = md ? md.short : n ? LAYERS[n[1] - 1].short : { top: 'Overview', architecture: 'Architecture', control: 'Atlas Control', integrations: 'Integrations', start: 'How to begin', finale: 'Eight layers, one platform' }[id] || (cur()?.textContent ?? ''); };
  const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) place(e.target.id); }), { rootMargin: '-45% 0px -54% 0px' }); $$('main section[id]').forEach((s) => spy.observe(s)); addEventListener('resize', () => slide(cur()));

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.rv').forEach((e) => io.observe(e));
  if (hover) document.addEventListener('pointermove', (e) => { const c = e.target.closest?.('.gc'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }, { passive: true });

  const st = $$('.story-steps>li'), fc = $$('.face'), rec = $$('.record li');
  const setStep = (i) => { st.forEach((x, k) => x.classList.toggle('on', k === i)); fc.forEach((x, k) => { x.classList.toggle('on', k === i); x.classList.toggle('past', k < i); x.style.setProperty('--n', Math.max(0, k - i)); }); rec.forEach((x) => x.classList.toggle('done', +x.dataset.k <= i)); };
  const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setStep(st.indexOf(e.target)); }), { rootMargin: '-48% 0px -50% 0px' }); st.forEach((x) => so.observe(x)); setStep(0);

  const tabs = $$('[role=tab]'), tp = $('#tp');
  const pick = (i) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); tp.setAttribute('aria-labelledby', `tab-${i}`); const [p, rows] = D.TECH[i]; $('.tp-t', tp).textContent = p; const ol = $('ol', tp); ol.className = `n${rows.length}`; ol.innerHTML = rows.map(pair).map(([a, b]) => `<li><div class="cell"></div><h3>${a}</h3><p>${b}</p></li>`).join(''); onLayer(i, $$('.cell', ol)); };
  tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + 8) % 8; pick(n); tabs[n].focus(); } }; }); pick(0);

  const sh = $('#sheet');
  $$('[data-sheet]').forEach((b) => b.onclick = () => {
    const i = +b.dataset.sheet, l = LAYERS[i], s = D.SHEETS[i];
    sh.innerHTML = `<div class="sh"><button class="close" aria-label="Close">${icon('x')}</button><p class="lbl">${icon(D.LAYER_ICONS[i])}0${i + 1}. ${l.tag}</p><h2 id="sheet-h">${l.title}</h2><p class="lead">${s.intro}</p>${flow(s.flow)}<div class="sh-items">${s.items.map(pair).map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>${s.more.map(([h, p]) => `<section class="sh-more"><h3>${h}</h3><p>${p}</p></section>`).join('')}<button class="btn to-tech">Technology for this layer${icon('arrow-right')}</button></div>`;
    sh.showModal(); sh.scrollTop = 0; document.body.classList.add('locked');
    $('.close', sh).onclick = () => sh.close(); $('.to-tech', sh).onclick = () => { sh.close(); pick(i); goTo($('#technology')); };
  });
  sh.addEventListener('close', () => document.body.classList.remove('locked')); sh.addEventListener('click', (e) => { if (e.target === sh) sh.close(); });
}
