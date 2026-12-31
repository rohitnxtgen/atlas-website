// Product screens shown on the 3D models, drawn as real interface: readable text, one type scale, one palette.
// Everything on them is sample content for the maintenance-team story told on the opening screen.
import { iconPath } from '../icons.js';

const F = 'Metropolis,sans-serif', C = { bg: '#0b1a23', panel: '#12262f', line: '#23424d', ink: '#f1f8f8', dim: '#9db6bf', mint: '#6FD6C8', teal: '#028285', deep: '#0a3a40' };
const text = (g, s, x, y, px, c = C.ink, w = 500, al = 'left') => { g.font = `${w} ${px}px ${F}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
const box = (g, x, y, w, h, r, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
const ico = (g, n, x, y, s, c = C.mint) => { g.save(); g.translate(x, y); g.scale(s / 256, s / 256); g.fillStyle = c; g.fill(new Path2D(iconPath(n))); g.restore(); };
const pill = (g, s, x, y, on) => { g.font = `600 19px ${F}`; const w = g.measureText(s).width + 30; box(g, x - w, y, w, 34, 17, on ? 'rgba(111,214,200,.18)' : 'rgba(157,182,191,.14)'); text(g, s, x - w / 2, y + 24, 19, on ? C.mint : C.dim, 600, 'center'); };
const back = (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#12303a'); f.addColorStop(0.55, C.bg); f.addColorStop(1, '#0a1820'); g.fillStyle = f; g.fillRect(0, 0, w, h); };
const head = (g, w, icon, s, sub) => { ico(g, icon, 34, 30, 52); text(g, s, 102, sub ? 54 : 67, 30, C.ink, 600); if (sub) text(g, sub, 102, 83, 21, C.dim); };

export const SCREENS = {
  app(g, w, h) {
    back(g, w, h); g.fillStyle = 'rgba(8,20,27,.8)'; g.fillRect(0, 0, 92, h); ['clipboard-text', 'wrench', 'calendar-check', 'chart-line-up'].forEach((n, i) => { if (!i) box(g, 16, 88, 60, 60, 16, 'rgba(111,214,200,.16)'); ico(g, n, 27, 99 + i * 84, 38, i ? C.dim : C.mint); });
    text(g, 'Work orders', 130, 70, 38, C.ink, 600); text(g, 'Maintenance app', 130, 106, 23, C.dim); box(g, w - 250, 40, 214, 58, 29, C.teal); text(g, 'New request', w - 143, 77, 24, '#fff', 600, 'center');
    [['wrench', 'Pump inspection', 'Plant room 2', 'In progress', 1], ['thermometer', 'Cooling check', 'Hall A', 'Scheduled'], ['gauge', 'Pressure test', 'Line 4', 'Scheduled'], ['shield-check', 'Safety review', 'Hall B', 'Approved', 1]].forEach(([n, a, b, s, on], i) => { const y = 142 + i * 126; box(g, 130, y, w - 166, 108, 18, C.panel, i ? null : 'rgba(111,214,200,.55)'); ico(g, n, 156, y + 28, 52); text(g, a, 232, y + 49, 29, C.ink, 600); text(g, b, 232, y + 82, 22, C.dim); pill(g, s, w - 62, y + 37, on); });
  },
  code(g, w, h) {
    back(g, w, h); g.fillStyle = 'rgba(8,20,27,.85)'; g.fillRect(0, 0, w, 66); ico(g, 'notebook', 26, 14, 38); text(g, 'fine-tune.ipynb', 78, 43, 25, C.ink, 600); pill(g, 'GPU ready', w - 26, 16, 1);
    const L = [[['for ', 1], ['batch '], ['in ', 1], ['loader:']], [['    loss = model(batch).loss']], [['    loss.backward()']], [['    optimizer.step()']], [['']], [['score = evaluate(model, tests)']], [['if ', 1], ['score.passed:']], [['    save(model, '], ['"release"', 2], [')']]];
    L.forEach((r, i) => { const y = 126 + i * 60; text(g, String(i + 1), 52, y, 24, '#4f6d78', 500, 'right'); let x = 84; r.forEach(([s, k]) => { g.font = `500 29px ${F}`; const n = s.length - s.trimStart().length; x += n > 1 ? n * 12 : 0; text(g, n > 1 ? s.trimStart() : s, x, y, 29, k === 1 ? C.mint : k === 2 ? '#ffd9a0' : C.ink); x += g.measureText(n > 1 ? s.trimStart() : s).width; }); });
  },
  chart(g, w, h) {
    back(g, w, h); text(g, 'Requests', 44, 76, 42, C.ink, 600); text(g, 'By day', 44, 114, 27, C.dim); const d = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    g.strokeStyle = C.line; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(44, 180 + i * 112); g.lineTo(w - 44, 180 + i * 112); g.stroke(); }
    [0.5, 0.62, 0.56, 0.78, 0.94, 0.42, 0.36].forEach((v, i) => { const x = 58 + i * 73, y = 516 - v * 330, f = g.createLinearGradient(0, y, 0, 516); f.addColorStop(0, i === 4 ? '#a9f5e9' : '#13a3a3'); f.addColorStop(1, i === 4 ? C.teal : '#07474c'); box(g, x, y, 44, v * 330, 10, f); text(g, d[i], x + 22, 560, 25, C.dim, 500, 'center'); });
  },
  table(g, w, h) {
    back(g, w, h); g.fillStyle = C.teal; g.fillRect(0, 0, w, 84); ['Asset', 'Site', 'Status'].forEach((s, i) => text(g, s, 40 + i * 190, 54, 29, '#fff', 600));
    [['Pump 14', 'Hall A', 'Ready'], ['Valve 7', 'Hall B', 'Ready'], ['Fan 22', 'Line 4', 'Check'], ['Motor 3', 'Hall A', 'Ready'], ['Pump 9', 'Line 2', 'Ready'], ['Chiller 1', 'Hall C', 'Check']].forEach((r, i) => r.forEach((s, k) => text(g, s, 40 + k * 190, 140 + i * 76, 28, k ? C.dim : C.ink, k ? 500 : 600)));
  },
  search(g, w, h) {
    back(g, w, h); box(g, 36, 36, w - 72, 78, 39, 'rgba(111,214,200,.12)', 'rgba(111,214,200,.6)'); ico(g, 'magnifying-glass', 58, 55, 40); text(g, 'pump seal', 114, 85, 30);
    ['Pump manual', 'Service record', 'Parts list'].forEach((s, i) => { box(g, 36, 144 + i * 142, w - 72, 122, 18, C.panel); ico(g, i ? 'clipboard-text' : 'file-text', 60, 176 + i * 142, 54); text(g, s, 136, 200 + i * 142, 31, C.ink, 600); text(g, ['Section 4', 'Last visit', 'Seal kit'][i], 136, 236 + i * 142, 25, C.dim); });
  },
  chat(g, w, h) {
    back(g, w, h); g.fillStyle = 'rgba(8,20,27,.8)'; g.fillRect(0, 0, w, 108); ico(g, 'sparkle', 32, 34, 48); text(g, 'Assistant', 94, 70, 34, C.ink, 600);
    box(g, 92, 146, 384, 130, 28, C.teal); text(g, 'Which manual', 122, 200, 31, '#fff'); text(g, 'covers this pump?', 122, 240, 31, '#fff');
    box(g, 36, 312, 412, 268, 28, '#17323d'); text(g, 'Pump manual,', 66, 366, 31, C.ink, 600); text(g, 'section 4. It covers', 66, 408, 31); text(g, 'seal replacement.', 66, 450, 31); box(g, 66, 484, 230, 62, 31, 'rgba(111,214,200,.16)'); ico(g, 'file-text', 84, 497, 36); text(g, 'Open source', 130, 524, 25, C.mint, 600);
    box(g, 126, 616, 350, 88, 28, C.teal); text(g, 'Book the repair', 156, 671, 31, '#fff');
    box(g, 36, 740, 412, 130, 28, '#17323d', 'rgba(111,214,200,.6)'); ico(g, 'user-check', 58, 776, 56); text(g, 'Waiting for a', 132, 796, 29, C.ink, 600); text(g, 'person to approve', 132, 836, 29);
    box(g, 36, 912, w - 72, 74, 37, 'rgba(157,182,191,.12)'); text(g, 'Ask a question', 68, 958, 27, C.dim);
  },
  signin(g, w, h) {
    back(g, w, h); ico(g, 'fingerprint', w / 2 - 78, 48, 156); text(g, 'Sign in', w / 2, 270, 48, C.ink, 600, 'center'); text(g, 'with your identity provider', w / 2, 312, 26, C.dim, 500, 'center');
    box(g, 48, 352, w - 96, 80, 40, C.teal); text(g, 'Continue', w / 2, 403, 32, '#fff', 600, 'center'); text(g, 'OIDC  or  SAML', w / 2, 482, 25, C.mint, 600, 'center');
  },
  alert(g, w, h) { back(g, w, h); ico(g, 'siren', 32, 34, 84); text(g, 'Service alert', 146, 74, 37, C.ink, 600); text(g, 'Sent to the owner', 146, 114, 28, C.dim); },
  mail(g, w, h) { back(g, w, h); ico(g, 'envelope-simple', 32, 34, 84); text(g, 'Email', 146, 74, 37, C.ink, 600); text(g, 'Work order booked', 146, 114, 28, C.dim); },
  push(g, w, h) { back(g, w, h); ico(g, 'device-mobile', 32, 34, 84); text(g, 'Push notification', 146, 74, 37, C.ink, 600); text(g, 'Repair approved', 146, 114, 28, C.dim); },
  jobs(g, w, h) {
    back(g, w, h); head(g, w, 'calendar-check', 'Scheduled jobs'); [['02:00', 'Backup', 1], ['04:00', 'Clean up', 1], ['06:00', 'Report']].forEach(([a, b, ok], i) => { const y = 118 + i * 104; box(g, 30, y, w - 60, 88, 16, C.panel, ok ? null : 'rgba(111,214,200,.6)'); text(g, a, 54, y + 55, 31, C.mint, 600); text(g, b, 160, y + 55, 31); ico(g, ok ? 'check' : 'timer', w - 96, y + 22, 44); });
  },
  catalog(g, w, h) {
    back(g, w, h); head(g, w, 'books', 'Maintenance records'); [['Owner', 'Operations'], ['Updated', 'Today'], ['Source', 'Work orders']].forEach(([a, b], i) => { const y = 176 + i * 86; text(g, a, 40, y, 29, C.dim); text(g, b, w - 40, y, 29, C.ink, 600, 'right'); g.fillStyle = C.line; g.fillRect(40, y + 26, w - 80, 2); });
  },
};
/** the application being built on the "use case to service" steps; `tag` is its state */
export const mini = (tag, n) => (g, w, h) => { back(g, w, h); ico(g, 'sparkle', 28, 24, 52); text(g, 'Assistant', 92, 62, 36, C.ink, 600); box(g, w * 0.34, 98, w * 0.6, 66, 22, C.teal); text(g, 'Which manual?', w * 0.4, 141, 29, '#fff'); box(g, 28, 184, w * 0.62, 66, 22, '#17323d'); text(g, 'Section 4', 54, 227, 29); box(g, 28, h - 106, w - 56, 78, 39, 'rgba(111,214,200,.18)', 'rgba(111,214,200,.6)'); ico(g, n, 50, h - 91, 48); text(g, tag, 114, h - 56, 31, C.mint, 600); };
/** icon above a word, for step cards */
export const step = (n, s, sub, on) => (g, w, h) => { back(g, w, h); if (on) { g.fillStyle = 'rgba(2,130,133,.55)'; g.fillRect(0, 0, w, h); } const k = sub ? 0 : h * 0.05; ico(g, n, w / 2 - h * 0.19, h * 0.11 + k, h * 0.38, on ? '#d9fff8' : C.mint); text(g, s, w / 2, h * 0.68 + k, h * 0.145, C.ink, 600, 'center'); if (sub) text(g, sub, w / 2, h * 0.86, h * 0.115, on ? '#d9fff8' : C.dim, 500, 'center'); };
/** icon beside a word, for flat labels */
export const tagline = (n, s, p = 0) => (g, w, h) => { back(g, w, h); ico(g, n, h * 0.17, h * 0.1, h * 0.34); text(g, s, h * 0.2, h * 0.66, h * 0.2, C.ink, 600); box(g, h * 0.2, h * 0.78, w - h * 0.4, h * 0.08, h * 0.04, C.line); if (p) box(g, h * 0.2, h * 0.78, (w - h * 0.4) * p, h * 0.08, h * 0.04, C.mint); };
export const word = (s, c = C.ink) => (g, w, h) => { back(g, w, h); text(g, s, w / 2, h * 0.66, h * 0.46, c, 600, 'center'); };
