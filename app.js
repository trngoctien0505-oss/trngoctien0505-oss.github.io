// Chu khong lo chua video: moi chu cai mot o video, tu nhay canh
const NS = 'http://www.w3.org/2000/svg';
const words = [];
const play = v => { const p = v.play(); if (p) p.catch(() => {}); };

function build(el) {
  const text = el.dataset.w, clips = el.dataset.c.split(' '), F = 1000;
  const c = document.createElement('canvas').getContext('2d');
  c.font = F + 'px "Dela Gothic One"';
  const m = c.measureText(text), L = -m.actualBoundingBoxLeft, W = m.actualBoundingBoxRight - L;
  const A = m.actualBoundingBoxAscent, H = A + m.actualBoundingBoxDescent;
  const o = { el, clips, next: 0, ls: [], seen: false };
  const chars = [...text];
  chars.forEach((ch, i) => {
    if (ch === ' ') return;
    const a = i ? c.measureText(chars.slice(0, i).join('')).width - L : 0;
    const b = i < chars.length - 1 ? c.measureText(chars.slice(0, i + 1).join('')).width - L : W;
    const d = document.createElement('div');
    d.className = 'l'; d.style.left = a / W * 100 + '%'; d.style.width = (b - a) / W * 100 + .15 + '%';
    d.innerHTML = '<video muted loop playsinline></video><video muted loop playsinline></video>';
    el.append(d);
    const l = { d, i: 0, busy: false }; o.ls.push(l);
    d.addEventListener('click', () => cut(o, l));
  });
  const id = 'k' + words.length, bg = getComputedStyle(el.parentElement).getPropertyValue('--bg');
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('preserveAspectRatio', 'none');
  s.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${W + 40}" height="${H + 40}"><rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="#fff"/><text x="${-L}" y="${A}" font-family="Dela Gothic One" font-size="${F}" style="font-kerning:auto">${text}</text></mask><rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${bg}" mask="url(#${id})"/>`;
  el.append(s); words.push(o); el._w = o; wio.observe(el);
}

function cut(o, l) {
  if (l.busy) return; l.busy = true;
  const vs = l.d.querySelectorAll('video'), cur = vs[l.i], nx = vs[1 - l.i];
  // tranh trung canh dang hien o chu khac
  let n; const on = o.ls.map(x => x.clip);
  for (let k = 0; k < o.clips.length; k++) { n = o.clips[o.next++ % o.clips.length]; if (!on.includes(n)) break; }
  l.clip = n; if (!cur.src) l.d.style.background = `url(${P}p/${n}.jpg) center 22%/cover`; nx.poster = P + 'p/' + n + '.jpg'; nx.src = P + n + '.mp4';
  let done = false;
  const go = () => { if (done) return; done = true; nx.classList.add('on'); cur.classList.remove('on'); cur.pause(); l.i = 1 - l.i; l.busy = false; };
  nx.addEventListener('loadeddata', go, { once: true }); setTimeout(go, 2500);
  play(nx);
}

const wio = new IntersectionObserver(es => es.forEach(e => {
  const o = e.target._w; o.vis = e.isIntersecting;
  if (o.vis && !o.seen) { o.seen = true; o.ls.forEach(l => cut(o, l)); }
  else o.ls.forEach(l => { const v = l.d.querySelectorAll('video')[l.i]; o.vis ? v.src && play(v) : v.pause(); });
}), { rootMargin: '100px' });

// may tat hieu ung chuyen dong: van doi canh nhung cham lai
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let turn = 0;
setInterval(() => {
  if (document.hidden) return; turn++;
  words.forEach(o => { if (o.vis && o.clips.length > o.ls.length) cut(o, o.ls[turn * 3 % o.ls.length]); });
}, calm ? 5000 : 2400);

document.fonts.load('100px "Dela Gothic One"', 'TIẾN47').finally(() => document.fonts.ready.then(() => document.querySelectorAll('.word').forEach(build)));

// video: chi tai va chay khi hien ra
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; play(v); } else if (v.src) v.pause();
}), { threshold: .2 });
document.querySelectorAll('video[data-src]').forEach(v => vio.observe(v));

const D = document.querySelector('dialog'), M = D.querySelector('.dm');

// bam vao so luot xem: mo video
document.querySelectorAll('button[data-n]').forEach(b => b.addEventListener('click', () => {
  const a = D.querySelector('a');
  M.innerHTML = `<video src="${P + b.dataset.n}" controls autoplay loop muted playsinline></video>`;
  D.querySelector('h3').textContent = b.dataset.t; a.href = b.dataset.l; a.textContent = b.dataset.lt;
  D.showModal();
}));

// ba khung lon: moi khung lan luot doi clip va ten dang video
document.querySelectorAll('.pn').forEach((el, k) => {
  const L = el.dataset.c.split('|').map(x => x.split(',')), lb = el.querySelector('b');
  el.insertAdjacentHTML('afterbegin', '<video muted loop playsinline></video><video muted loop playsinline></video>');
  const vs = el.querySelectorAll('video'); let i = 0, at = 0, vis = false, busy = false;
  lb.textContent = L[0][1]; el.style.backgroundImage = `url(${P}p/${L[0][0]}.jpg)`;
  const show = n => {
    if (busy) return; busy = true;
    const cur = vs[i], nx = vs[1 - i]; nx.src = P + L[n][0] + '.mp4';
    nx.onloadeddata = () => { nx.classList.add('on'); cur.classList.remove('on'); cur.pause(); i = 1 - i; at = n; lb.textContent = L[n][1]; busy = false; };
    nx.onerror = () => { busy = false; };
    play(nx);
  };
  new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; if (vis && !vs[i].src) show(0); else if (vs[i].src) vis ? play(vs[i]) : vs[i].pause(); }).observe(el);
  const go = () => vis && !document.hidden && !D.open && show((at + 1) % L.length);
  setTimeout(() => setInterval(go, calm ? 7000 : 4500), k * 1500);
});
D.querySelector('.x').onclick = () => D.close();
D.addEventListener('click', e => { if (e.target === D) D.close(); });
D.addEventListener('close', () => M.innerHTML = '');

// chan dung nhich theo chuot
const me = document.querySelector('.me');
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => me.style.setProperty('--x', (e.clientX / innerWidth - .5) * -40 + 'px'), { passive: true });
