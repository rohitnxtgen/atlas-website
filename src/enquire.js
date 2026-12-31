// The enquiry journey: visitors build their own Atlas and sign it. The 3D model lives in scene/builder.js.
import { icon } from './icons.js';

/* Where enquiries go. While both are empty the journey still runs to the end, but nothing is sent and the last step says so. Set ONE:
   endpoint: a form service or API address that accepts a JSON POST; the visitor never leaves the page.
   email:    opens the visitor's own email app with the enquiry already written. */
const TO = { endpoint: '', email: '' };
const live = () => target().endpoint || target().email, target = () => (import.meta.env.DEV && window.__enquiry) || TO;

const ASK = [
  { key: 'run', q: 'What do you want to run?', hint: 'Choose as many as you like. Each one takes its place on your platform.', many: true, opts: [
    ['apps', 'app-window', 'Applications', 'our applications'], ['ai', 'sparkle', 'An AI assistant', 'an AI assistant'], ['data', 'database', 'Data and reporting', 'data and reporting'],
    ['models', 'brain', 'Our own models', 'our own models'], ['cloud', 'cloud', 'A cloud service', 'a cloud service'], ['gpu', 'graphics-card', 'GPU capacity', 'GPU capacity']] },
  { key: 'place', q: 'Where should it live?', hint: 'This sets the boundary around your platform.', opts: [
    ['own', 'buildings', 'On our own site', 'on our own site'], ['link', 'network', 'Privately connected', 'over a private connection'], ['sealed', 'lock-key', 'Fully isolated', 'in a fully isolated environment'], ['open', 'chat-circle', 'Not decided yet', 'in a place we will choose together']] },
  { key: 'care', q: 'Who looks after it?', hint: 'Day-to-day running, updates and support.', opts: [
    ['us', 'user-check', 'Our team', 'our team'], ['nxt', 'pulse', 'NxtGen', 'NxtGen'], ['both', 'handshake', 'Both together', 'our team and NxtGen together'], ['open', 'chat-circle', 'Not sure yet', 'whoever fits best']] },
  { key: 'time', q: 'When would you like to start?', hint: 'The ring closes as your start date gets nearer.', opts: [
    ['now', 'rocket-launch', 'As soon as we can', 'as soon as we can'], ['soon', 'calendar-check', 'Within three months', 'within three months'], ['later', 'timer', 'Later than that', 'in more than three months'], ['explore', 'compass-tool', 'Just exploring', 'once we have explored the options']] },
];
const STEPS = [...ASK.map((a) => a.key), 'sign'], LEAD = { run: 'We want to run', place: '', care: ', looked after by', time: ', starting' }, BLANK = { run: 'something new', place: 'somewhere', care: 'someone', time: 'some day' };
const list = (a) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;

export function createEnquiry({ sound, still, low }) {
  const el = document.createElement('dialog'); el.id = 'build'; el.setAttribute('aria-labelledby', 'build-q'); document.body.append(el);
  const data = { run: [], place: '', care: '', time: '', name: '', org: '', mail: '', note: '' }, pointer = { x: 0, y: 0 };
  let at = 'run', scene = null, loading = null, timer = 0, opener = null, state = 'open', built = false;
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], filled = (k) => k === 'sign' ? data.name && data.org && data.mail : k === 'run' ? data.run.length : data[k];
  const words = (a) => a.many ? list(a.opts.filter((o) => data.run.includes(o[0])).map((o) => o[3])) : a.opts.find((o) => o[0] === data[a.key])?.[3];
  const brief = () => `${ASK.map((a) => `${LEAD[a.key]} ${words(a) || '(not answered)'}`).join('').trim()}.`;

  function build() {
    built = true;
    el.innerHTML = `<div class="b-view"><canvas aria-hidden="true"></canvas></div>
      <header class="b-top"><span class="logo"><img src="./brand/Atlas-White-Teal-Transparent.svg" alt="Atlas"></span><ol class="b-dots" aria-hidden="true">${STEPS.map(() => '<li></li>').join('')}</ol><button class="b-x" aria-label="Close and return to the site">${icon('x')}</button></header>
      <div class="b-ask"></div><p class="b-say"></p><p class="b-live" role="status"></p>`;
    $('.b-x').onclick = () => el.close();
    el.addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    el.addEventListener('close', () => { clearTimeout(timer); scene?.run(false); document.body.classList.remove('locked', 'building'); if (state === 'sent') reset(); opener?.focus({ preventScroll: true }); });
  }
  function reset() { Object.assign(data, { run: [], place: '', care: '', time: '', name: '', org: '', mail: '', note: '' }); state = 'open'; at = 'run'; scene?.again(); scene?.plate(''); scene?.set({ ...data }); }

  /* their answers, written as one sentence; each answer is a way back to its question */
  function say(fresh) {
    const s = $('.b-say'); s.innerHTML = `${ASK.map((a) => { const w = words(a), now = a.key === at; return `${LEAD[a.key]}${LEAD[a.key] || a.key === 'place' ? ' ' : ''}<button type="button" data-go="${a.key}" class="${w ? 'has' : ''}${now ? ' now' : ''}${fresh === a.key ? ' fresh' : ''}" ${w || now ? '' : 'disabled'} aria-label="${w ? `Change: ${w}` : `${a.q} Not answered yet`}">${w || BLANK[a.key]}</button>`; }).join('')}.`;
    s.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
    $$('.b-dots li').forEach((d, i) => { d.className = state === 'sent' || filled(STEPS[i]) ? 'did' : ''; if (STEPS[i] === at) d.classList.add('now'); });
  }
  const nextOf = (k) => STEPS.slice(STEPS.indexOf(k) + 1).find((s) => !filled(s)) || 'sign';

  function go(k, focus = true) {
    clearTimeout(timer); const back = STEPS.indexOf(k) < STEPS.indexOf(at); at = k; scene?.hover(); scene?.step(k); el.dataset.at = k;
    const box = $('.b-ask'), i = STEPS.indexOf(k), a = ASK[i]; box.classList.remove('in', 'rev'); void box.offsetWidth; box.classList.add('in'); box.classList.toggle('rev', back);
    if (a) {
      box.innerHTML = `<h2 id="build-q" tabindex="-1">${a.q}</h2><p class="b-hint">${a.hint}</p><div class="b-opts" role="group" aria-labelledby="build-q">${a.opts.map(([id, ic, t], n) => `<button type="button" class="b-opt" data-id="${id}" style="--i:${n}" aria-pressed="${a.many ? data.run.includes(id) : data[k] === id}">${icon(ic)}<span>${t}</span><i>${icon('check')}</i></button>`).join('')}</div>
        <div class="b-nav">${i ? `<button type="button" class="btn ghost b-back">Back</button>` : ''}<button type="button" class="btn b-next" ${filled(k) ? '' : 'disabled'}>Continue${icon('arrow-right')}</button></div>`;
      $$('.b-opt').forEach((b) => {
        const id = b.dataset.id; b.onpointerenter = (e) => { if (e.pointerType === 'mouse') scene?.hover(k, id); }; b.onpointerleave = () => scene?.hover(); b.onfocus = () => { if (b.matches(':focus-visible')) scene?.hover(k, id); }; b.onblur = () => scene?.hover();
        b.onclick = () => {
          clearTimeout(timer); if (a.many) data.run = data.run.includes(id) ? data.run.filter((x) => x !== id) : [...data.run, id]; else data[k] = id;
          $$('.b-opt').forEach((o) => o.setAttribute('aria-pressed', a.many ? data.run.includes(o.dataset.id) : o.dataset.id === data[k])); $('.b-next').disabled = !filled(k); scene?.hover(); scene?.set({ ...data }); say(k); if (still || !scene) sound.fx('reveal');
          if (!a.many) timer = setTimeout(() => go(nextOf(k)), still ? 500 : 1500); // long enough to watch it arrive
        };
      });
      $('.b-next').onclick = () => go(nextOf(k));
    } else {
      const f = (n, l, ph, t, ac, w) => `<label class="b-f" style="--w:${w}"><span>${l}</span><input name="${n}" type="${t}" autocomplete="${ac}" placeholder="${ph}" maxlength="120" required value="${data[n].replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></label>`;
      box.innerHTML = `<h2 id="build-q" tabindex="-1">Now put your name on it.</h2><p class="b-hint">Your organisation is engraved on the front as you type.</p>
        <form class="b-sign" novalidate>${f('org', 'Organisation', 'Organisation name', 'text', 'organization', 1)}<div class="b-two">${f('name', 'Your name', 'Full name', 'text', 'name', 1)}${f('mail', 'Work email', 'name@work.com', 'email', 'email', 1)}</div>
        <label class="b-f"><span>Anything we should know? <em>Optional</em></span><textarea name="note" rows="2" maxlength="1500" placeholder="A goal, a deadline, a question"></textarea></label><input class="b-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="b-err" role="alert"></p><div class="b-nav"><button type="button" class="btn ghost b-back">Back</button><button class="btn b-send">${live() ? 'Send' : 'Finish'} my build${icon(live() ? 'paper-plane-tilt' : 'arrow-right')}</button></div></form>`;
      const form = $('.b-sign'); form.note.value = data.note; form.oninput = (e) => { if (e.target.name in data) data[e.target.name] = e.target.value; if (e.target.name === 'org') scene?.plate(data.org); e.target.removeAttribute('aria-invalid'); $('.b-err').textContent = ''; say(); }; form.onsubmit = send;
    }
    const bk = $('.b-back'); if (bk) bk.onclick = () => go(STEPS[STEPS.indexOf(k) - 1]);
    say(); if (focus) $('#build-q').focus({ preventScroll: true }); el.scrollTop = 0;
  }

  async function send(e) {
    e.preventDefault(); if (state === 'busy') return; const f = e.target, err = $('.b-err'), miss = (n, m) => { err.textContent = m; f[n].setAttribute('aria-invalid', true); f[n].focus(); };
    ['name', 'org', 'mail', 'note'].forEach((n) => { data[n] = f[n].value.trim(); });
    const gap = ASK.find((a) => !filled(a.key)); if (gap) return go(gap.key);
    if (!data.org) return miss('org', 'Add your organisation so we can engrave it.'); if (!data.name) return miss('name', 'Add your name to sign your build.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.mail)) return miss('mail', data.mail ? 'That email address looks incomplete. Check it and try again.' : 'Add your work email to continue.');
    if (f.website.value) return; // filled only by bots
    const to = target(), b = $('.b-send'), body = { name: data.name, organisation: data.org, email: data.mail, brief: brief(), message: data.note };
    if (!to.endpoint && !to.email) return finish('off');
    if (!to.endpoint) { location.href = `mailto:${to.email}?subject=${encodeURIComponent(`Atlas enquiry from ${data.org}`)}&body=${encodeURIComponent(`${body.brief}\n\n${data.note ? `${data.note}\n\n` : ''}${data.name}\n${data.org}\n${data.mail}`)}`; return finish('mail'); }
    state = 'busy'; b.disabled = true; b.firstChild.textContent = 'Sending'; b.classList.add('busy');
    try { const r = await fetch(to.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout?.(20000) }); if (!r.ok) throw new Error(r.status); finish('sent'); }
    catch (x) { console.error(x); state = 'open'; b.disabled = false; b.classList.remove('busy'); b.firstChild.textContent = 'Send my build'; err.textContent = 'It did not go through. Your answers are still here, so please try again.'; }
  }
  function finish(how) {
    state = 'sent'; at = 'done'; el.dataset.at = 'done'; scene?.send(); sound.fx('sub'); const box = $('.b-ask'); box.classList.remove('in', 'rev'); void box.offsetWidth; box.classList.add('in', 'late');
    box.innerHTML = `<h2 id="build-q" tabindex="-1"></h2><p class="b-hint"></p><div class="b-nav">${scene ? `<button type="button" class="btn b-pic">Save a picture${icon('download-simple')}</button>` : ''}<button type="button" class="btn ghost b-end">Back to site</button></div>`;
    $('#build-q').textContent = how === 'off' ? `${data.org}, built on Atlas.` : how === 'mail' ? 'One last step: press send in your email.' : `Thank you, ${data.name.split(' ')[0]}. Your build is with us.`;
    $('.b-hint').textContent = how === 'off' ? 'All eight layers are in place. Save a picture to keep it. Online enquiries are not open yet, so your details have not been sent.' : how === 'mail' ? 'We have written the message for you. It is waiting in your email app.' : `All eight Atlas layers are now under ${data.org}. We will reply to ${data.mail}.`;
    $('.b-end').onclick = () => el.close(); const pic = $('.b-pic'); if (pic) pic.onclick = () => { scene.picture(brief(), data.org).toBlob((bl) => { const u = URL.createObjectURL(bl), l = document.createElement('a'); l.href = u; l.download = 'my-atlas-build.png'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }); };
    say(); $('#build-q').focus({ preventScroll: true });
  }

  function open(from) {
    if (el.open) return; opener = from || document.activeElement; if (!built) build(); const r = from?.getBoundingClientRect?.(); el.style.setProperty('--ox', `${r ? r.left + r.width / 2 : innerWidth / 2}px`); el.style.setProperty('--oy', `${r ? r.top + r.height / 2 : 0}px`);
    el.showModal(); document.body.classList.add('locked', 'building'); sound.fx('whoosh'); go(at === 'done' ? 'run' : at);
    loading ??= import('./scene/builder.js').then(async ({ createBuilder }) => { const s = createBuilder({ canvas: $('canvas'), low, still, pointer }); await s.warm(); return s; }).catch((e) => { console.error(e); el.classList.add('flat'); return null; });
    loading.then((s) => { if (!s) return; if (!scene) { scene = s; s.onLand(() => sound.fx('reveal')); s.set({ ...data }); s.plate(data.org); s.step(at); el.classList.add('ready'); } if (el.open) s.run(true); });
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-enquire]'); if (b) { e.preventDefault(); open(b); } });
  return { open, get scene() { return scene; }, data };
}
