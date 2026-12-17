import { chair, clipper } from './b3d.js?v=11';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let lang = 'ca';
const say = (ca, es) => lang === 'ca' ? ca : es;
const eur = n => n == null ? 'A consultar' : n.toFixed(2).replace('.', ',').replace(',00', '') + ' €';
const mins = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
// Canvi de text suau: entra amb un punt de desenfocament
const swap = (el, t) => { if (el.textContent === t) return; el.textContent = t; if (!still && el.animate) el.animate([{ opacity: 0, filter: 'blur(5px)', transform: 'translateY(5px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' }); };
// Xifres que entren una darrere l'altra; el lector de pantalla en llegeix una de sola
const roll = (el, t) => { if (el.dataset.t === t) return; el.dataset.t = t; const sr = document.createElement('span'), v = document.createElement('span'); sr.className = 'sr'; sr.textContent = t; v.className = 'roll'; v.setAttribute('aria-hidden', 'true'); [...t].forEach((c, i) => { const x = document.createElement('i'); x.textContent = c; x.style.setProperty('--i', i); v.append(x); }); el.replaceChildren(sr, v); };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Dades: carta de Booksy (14/12/2026) ---------- */
const CATS = { tall: ['Tall', 'Corte'], barba: ['Barba', 'Barba'], color: ['Color', 'Color'], pack: ['Packs', 'Packs'] };
const S = [
  { c: 'tall', p: 19, m: 30, ca: ['Tall de cabell', 'Degradat, tisora o màquina. Abans de començar en parleu i trieu què us queda bé.'], es: ['Corte de pelo', 'Degradado, tijera o máquina. Antes de empezar lo habláis y elegís qué te queda bien.'] },
  { c: 'tall', p: 25, m: 60, ca: ['Tall i barba', 'El tall i la barba alhora, perquè quedin a joc.'], es: ['Corte y barba', 'El corte y la barba a la vez, para que queden a juego.'] },
  { c: 'tall', p: 15, m: 30, ca: ['Tall júnior', 'De 9 a 11 anys.'], es: ['Corte júnior', 'De 9 a 11 años.'] },
  { c: 'tall', p: 13.5, m: 30, ca: ['Tall infantil', 'D’1 a 8 anys.'], es: ['Corte infantil', 'De 1 a 8 años.'] },
  { c: 'tall', p: 10, m: 30, ca: ['Afaitat del cap', 'Cap rapat a zero amb màquina d’afaitar.'], es: ['Afeitado de cabeza', 'Cabeza rapada a cero con máquina de afeitar.'] },
  { c: 'barba', p: 13.5, m: 30, ca: ['Barba completa', 'Retallar, donar forma i perfilar tota la barba.'], es: ['Barba completa', 'Recortar, dar forma y perfilar toda la barba.'] },
  { c: 'barba', p: 12.5, m: 30, ca: ['Perfilat de barba', 'Només les línies: galtes, coll i contorn.'], es: ['Perfilado de barba', 'Solo las líneas: mejillas, cuello y contorno.'] },
  { c: 'barba', p: 11, m: 30, ca: ['Afaitat de barba', 'Barba fora amb màquina d’afaitar.'], es: ['Afeitado de barba', 'Barba fuera con máquina de afeitar.'] },
  { c: 'color', p: null, m: 210, ca: ['Blanc nuclear i tall', 'Decoloració fins al blanc i tall. Preu i temps a consultar, segons el cabell.'], es: ['Blanco nuclear y corte', 'Decoloración hasta el blanco y corte. Precio y tiempo a consultar, según el pelo.'] },
  { c: 'color', p: null, m: 210, ca: ['Metxes i tall', 'Metxes i tall. Preu i temps a consultar, segons el cabell.'], es: ['Mechas y corte', 'Mechas y corte. Precio y tiempo a consultar, según el pelo.'] },
  { c: 'pack', p: 22.5, m: 30, ca: ['Tall, rentat i celles', 'El tall, el cabell rentat i les celles arreglades.'], es: ['Corte, lavado y cejas', 'El corte, el pelo lavado y las cejas arregladas.'] },
  { c: 'pack', p: 20.5, m: 30, ca: ['Tall i rentat', 'El tall amb el cabell rentat.'], es: ['Corte y lavado', 'El corte con el pelo lavado.'] },
  { c: 'pack', p: 18, m: 30, ca: ['Afaitat de cap i barba', 'Cap i barba a zero amb màquina d’afaitar.'], es: ['Afeitado de cabeza y barba', 'Cabeza y barba a cero con máquina de afeitar.'] }
];
const GUARDS = [
  ['Sense pinta: a pell. És on comença un skin fade.', 'Sin peine: a piel. Es donde empieza un skin fade.'],
  ['3 mm. Molt curt, però encara es veu el color del cabell.', '3 mm. Muy corto, pero aún se ve el color del pelo.'],
  ['6 mm. Curt i net, fàcil de portar cada dia.', '6 mm. Corto y limpio, fácil de llevar cada día.'],
  ['9 mm. Prou llarg per pentinar-lo per sobre.', '9 mm. Lo bastante largo para peinarlo por encima.']
];

/* ---------- 3D: la cadira i la màquina ---------- */
const ui = {};
try { chair($('#chair'), $('#poster')); clipper($('#clipper'), ui); }
catch (e) { $('#chair').hidden = true; $('.mstage').hidden = true; }
const hero = $('.hero');
let hx = 0, hq = false;
addEventListener('pointermove', e => { hx = e.clientX / innerWidth - .5; if (hq || scrollY > innerHeight) return; hq = true; requestAnimationFrame(() => { hq = false; hero.style.setProperty('--mx', hx.toFixed(3)); }); }, { passive: true });
// Lletra cinètica: el nom gegant s'obre en baixar i la frase final puja lletra a lletra
let sq = false;
if (!still) addEventListener('scroll', () => { if (sq || scrollY > innerHeight * 1.2) return; sq = true; requestAnimationFrame(() => { sq = false; hero.style.setProperty('--sy', Math.min(1, scrollY / innerHeight).toFixed(3)); }); }, { passive: true });
const bye = $('.bye');
const split = () => { const t = bye.textContent, sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = t; let i = 0; bye.replaceChildren(sr, ...t.split(' ').flatMap((w, n) => { const o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true'); [...w].forEach(c => { const x = document.createElement('i'); x.textContent = c; x.style.setProperty('--i', i++); o.append(x); }); return n ? [' ', o] : [o]; })); };
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { bye.classList.add('go'); o.disconnect(); } }, { threshold: .5 }).observe(bye);

let mm = 0;
function setGuard(v) {
  mm = v; ui.guard?.(v);
  $$('#guards button').forEach(b => b.setAttribute('aria-checked', +b.dataset.mm === v));
  swap($('#gtext'), GUARDS[v][lang === 'ca' ? 0 : 1]);
}
$$('#guards button').forEach(b => {
  b.onclick = () => setGuard(+b.dataset.mm);
  b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = (mm + d + 4) % 4; setGuard(n); $(`#guards [data-mm="${n}"]`).focus(); } };
});
const openText = () => swap($('#open-t'), $('#open').getAttribute('aria-pressed') === 'true' ? say('Tanca-la', 'Ciérrala') : say('Obre-la per dins', 'Ábrela por dentro'));
$('#open').onclick = () => { const on = $('#open').getAttribute('aria-pressed') !== 'true'; $('#open').setAttribute('aria-pressed', on); ui.open?.(on); openText(); };

/* ---------- Carta: anell 3D ---------- */
const N = S.length, STEP = 360 / N, ring = $('#ring'), wrap = $('#ringwrap');
let rot = 0, front = 0;
const picked = new Set();
function drawRing() {
  ring.replaceChildren(...S.map((s, i) => {
    const li = document.createElement('li'); li.style.setProperty('--a', i * STEP + 'deg');
    li.innerHTML = '<span class="c"></span><h3></h3><span class="p"></span><span class="t"></span><button class="add" type="button"></button>';
    li.querySelector('.c').textContent = CATS[s.c][lang === 'ca' ? 0 : 1];
    li.querySelector('h3').textContent = s[lang][0]; li.querySelector('.p').textContent = eur(s.p);
    li.querySelector('.t').textContent = s.p == null ? say('unes ', 'unas ') + mins(s.m) : mins(s.m);
    li.querySelector('.add').onclick = e => { e.stopPropagation(); toggle(i); };
    li.onclick = () => { if (i !== front) go(i); };
    return li;
  }));
  mark();
}
// Targeta flotant de la portada: el tall de cabell, amb un toc va a la cita
const fast = () => { const s = S[0], on = picked.has(0); $('#f-n').textContent = s[lang][0]; $('#f-p').textContent = eur(s.p); $('#f-t').textContent = mins(s.m); $('#fast').setAttribute('aria-pressed', on); swap($('#f-a'), on ? say('Ja és a la cita', 'Ya está en la cita') : say('Afegeix a la cita', 'Añadir a la cita')); };
$('#fast').onclick = () => { go(0); toggle(0); };
function mark() {
  fast();
  $$('#ring li').forEach((li, i) => {
    li.classList.toggle('front', i === front); li.classList.toggle('in', picked.has(i));
    li.setAttribute('aria-hidden', i !== front);
    const b = li.querySelector('.add'); b.tabIndex = i === front ? 0 : -1;
    b.textContent = picked.has(i) ? say('Treu de la cita', 'Quitar de la cita') : say('Afegeix a la cita', 'Añadir a la cita');
  });
  swap($('#v-text'), S[front][lang][1]);
  $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.c === S[front].c));
}
function go(i) {
  // pel camí més curt al voltant de l'anell
  const cur = Math.round(-rot / STEP), d = ((((i - cur) % N) + N + Math.floor(N / 2)) % N) - Math.floor(N / 2);
  rot = -(cur + d) * STEP; front = ((i % N) + N) % N;
  ring.style.setProperty('--rot', rot + 'deg'); mark();
}
function drawTabs() {
  $('#tabs').replaceChildren(...Object.entries(CATS).map(([id, n]) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.c = id; b.textContent = n[lang === 'ca' ? 0 : 1];
    b.onclick = () => go(S.findIndex(s => s.c === id)); return b;
  }));
}
$('#prev').onclick = () => go(front - 1); $('#next').onclick = () => go(front + 1);
let dx = null, moved = 0;
wrap.addEventListener('pointerdown', e => { moved = 0; if (e.target.closest('.add')) return; dx = e.clientX; });
addEventListener('pointermove', e => {
  if (dx == null) return; const d = e.clientX - dx; dx = e.clientX; moved += Math.abs(d);
  if (moved > 6) { wrap.classList.add('grab'); rot += d * .18; ring.style.setProperty('--rot', rot + 'deg'); }
});
const release = () => {
  if (dx == null) return; dx = null; if (moved <= 6) return;
  wrap.classList.remove('grab'); const i = Math.round(-rot / STEP); rot = -i * STEP; front = ((i % N) + N) % N;
  ring.style.setProperty('--rot', rot + 'deg'); mark();
};
addEventListener('pointerup', release); addEventListener('pointercancel', release);
wrap.addEventListener('click', e => { if (moved > 6) e.stopPropagation(); }, true);

const hideCita = () => { const top = scrollY < innerHeight * .45; $('#cita').classList.toggle('off', !picked.size && top); $('#cita').classList.toggle('side', top); };
addEventListener('scroll', hideCita, { passive: true }); hideCita();
function toggle(i) { picked.has(i) ? picked.delete(i) : picked.add(i); mark(); sum(true); hideCita();
  if (picked.has(i)) $$('#ring li')[i].querySelector('.add').insertAdjacentHTML('afterbegin', '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
}
// Reflex sota el ratolí a la targeta del davant
wrap.addEventListener('pointermove', e => { const li = e.target; if (!li.matches('li.front')) return; li.style.setProperty('--gx', e.offsetX + 'px'); li.style.setProperty('--gy', e.offsetY + 'px'); });
function sum(bump) {
  const it = [...picked].map(i => S[i]), cita = $('#cita');
  if (!it.length) { $('#c-sum').dataset.t = ''; $('#c-sum').textContent = say('La teva cita és buida', 'Tu cita está vacía'); $('#c-list').textContent = say('Tria un servei de la carta', 'Elige un servicio de la carta'); return; }
  const fixed = it.filter(s => s.p != null), p = fixed.reduce((a, s) => a + s.p, 0), m = it.reduce((a, s) => a + s.m, 0);
  roll($('#c-sum'), !fixed.length ? eur(null) : (it.length > fixed.length ? say('Des de ', 'Desde ') : '') + eur(p) + ', ' + mins(m));
  $('#c-list').textContent = it.map(s => s[lang][0]).join(', ');
  if (bump && !still) { cita.classList.remove('bump'); void cita.offsetWidth; cita.classList.add('bump'); }
}

/* ---------- Equip i ressenyes ---------- */
$$('#names button').forEach(b => b.onclick = () => {
  $$('#names button').forEach(x => x.classList.toggle('on', x === b));
  swap($('#who'), say(`A Booksy pots triar ${b.textContent} quan reservis.`, `En Booksy puedes elegir a ${b.textContent} al reservar.`));
});
const bars = $('#bars'), max = Math.max(...$$('#bars li').map(l => +l.dataset.n));
$$('#bars li').forEach(l => l.querySelector('i').style.setProperty('--w', l.dataset.n / max));
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { bars.classList.add('go'); o.disconnect(); } }, { threshold: .4 }).observe(bars);

/* ---------- Idioma ---------- */
$$('[data-es]').forEach(e => e.dataset.ca = e.textContent);
$$('[data-es-label]').forEach(e => e.dataset.caLabel = e.getAttribute('aria-label'));
function setLang(l) {
  lang = l; document.documentElement.lang = l;
  $$('[data-es]').forEach(e => e.textContent = e.dataset[l]); split();
  $$('[data-es-label]').forEach(e => e.setAttribute('aria-label', l === 'ca' ? e.dataset.caLabel : e.dataset.esLabel));
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  bars.setAttribute('aria-label', say('Ressenyes per estrelles', 'Reseñas por estrellas'));
  drawTabs(); drawRing(); sum(); setGuard(mm); openText();
}
$$('.lang button').forEach(b => b.onclick = () => setLang(b.dataset.lang));
setLang('ca');
