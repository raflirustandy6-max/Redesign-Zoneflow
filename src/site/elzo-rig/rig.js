// ============================================================================
// Rig Elzo (desain lama) mengikuti tips video referensi:
//  1. Elzo didefinisikan SEKALI dalam satu fungsi elzo(opt) yang menghasilkan <g> SVG.
//  2. Tiap bagian = <g id="{p}-nama" data-pivot="x,y">. Animasi hanya memutar/menggeser
//     bagian lewat setRot()/setPos(), tidak menggambar ulang.
//  3. Rig bersendi 3 ruas: sayap = arm (bahu) -> forearm (siku) -> hand (ujung bulu);
//     kaki = leg (pinggul) -> shin (lutut) -> foot (pergelangan). Kepala berputar di leher,
//     badan bernapas (scaleY 1 -> 1.012).
//  4. Wajah: eye-l/r, pupil-l/r (digeser untuk melirik), lid-l/r (kelopak atas untuk kedip),
//     lidlow-l/r (kelopak bawah untuk mata tersenyum), brow-l/r, dan mouth berisi 7 bentuk
//     dalam satu grup (closed, smile, grin, o, flat, worry, wavy).
// ============================================================================
import LAYERS from './layers.json';
const L = LAYERS.L, DEFS = LAYERS.defs;
const WING = 'M116,250 C90,256 76,284 76,316 Q77,337 70,346 Q84,342 86,334 Q89,352 84,358 Q97,351 98,340 Q105,354 104,356 Q112,346 108,332 C112,306 116,284 120,266 Z';
const legParts = L.legs.split('</g></g>').filter((x) => x.trim());
const footOf = (s) => s.replace(/<rect[^>]*\/>/, '').replace('<g filter="url(#pS)"><g>', '');
const UPPER_BEAK = '<g filter="url(#pS)"><path d="M125,200 Q150,185 175,200 C173,216 161,218 150,226 C139,218 127,216 125,200 Z" fill="url(#gGold)"/><ellipse cx="143" cy="201" rx="9" ry="3.2" fill="#fff" opacity=".55"/><ellipse cx="142" cy="207" rx="2.4" ry="1.6" fill="#D9850F"/><ellipse cx="158" cy="207" rx="2.4" ry="1.6" fill="#D9850F"/></g>';
const closedBeak = (line) => `<g filter="url(#pS)"><path d="M125,202 Q150,187 175,202 C173,218 161,230 150,238 C139,230 127,218 125,202 Z" fill="url(#gGold)"/><ellipse cx="143" cy="203" rx="9" ry="3.2" fill="#fff" opacity=".55"/><ellipse cx="142" cy="209" rx="2.4" ry="1.6" fill="#D9850F"/><ellipse cx="158" cy="209" rx="2.4" ry="1.6" fill="#D9850F"/></g><path d="${line}" stroke="#D9850F" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
export const MOUTHS = {
  closed: L.beakClosed,
  smile: L.beakSmile,
  grin: L.beakLaugh,
  o: `<ellipse cx="150" cy="226" rx="13" ry="17" fill="url(#gGold)"/><ellipse cx="150" cy="227" rx="9" ry="13" fill="#9B2C3B"/><ellipse cx="150" cy="234" rx="6" ry="4.5" fill="#F07C86"/>${UPPER_BEAK}`,
  flat: closedBeak('M135,218 L165,218'),
  worry: closedBeak('M134,222 Q150,212 166,222'),
  wavy: closedBeak('M134,219 q4,-4 8,0 q4,4 8,0 q4,-4 8,0 q4,4 8,0'),
};
const EYE_C = { l: [108, 178], r: [192, 178] };
const BROW = { l: 'M132,141 Q108,136 88,149', r: 'M168,141 Q192,136 212,149' };

// ---------- 1. satu fungsi pembuat Elzo ----------
export function elzo(opt = {}) {
  const p = opt.p || 'elzo';
  const wing = (side, layer) => {
    const id = `${p}-${layer}`; const flip = side === 'r' ? ' transform="translate(300,0) scale(-1,1)"' : '';
    return `<g${flip}><g id="${id}-wing-${side}" data-pivot="116,256">
      <g clip-path="url(#${p}-cArm)"><path d="${WING}" fill="url(#gBrown)" filter="url(#pM)"/></g>
      <g id="${id}-forearm-${side}" data-pivot="98,300">
        <circle cx="98" cy="300" r="15" fill="#7B4A2B"/>
        <g clip-path="url(#${p}-cFore)"><path d="${WING}" fill="url(#gBrown)" filter="url(#pM)"/></g>
        <g id="${id}-hand-${side}" data-pivot="94,330">
          <circle cx="94" cy="330" r="12" fill="#6E4126"/>
          <g clip-path="url(#${p}-cHand)"><path d="${WING}" fill="url(#gBrown)" filter="url(#pM)"/></g>
        </g></g></g></g>`;
  };
  const leg = (side, src) => {
    const x = side === 'l' ? 128 : 172;
    return `<g id="${p}-leg-${side}" data-pivot="${x},350"><rect x="${x - 9}" y="350" width="18" height="10" rx="5" fill="#18215A"/>
      <g id="${p}-shin-${side}" data-pivot="${x},358"><rect x="${x - 9}" y="356" width="18" height="12" rx="5" fill="#18215A"/>
        <g id="${p}-foot-${side}" data-pivot="${x},368"><g filter="url(#pS)"><g>${footOf(src)}</g></g></g></g></g>`;
  };
  const eye = (s) => {
    const [cx, cy] = EYE_C[s];
    return `<g id="${p}-eye-${s}" transform="translate(${cx},${cy})" data-pivot="0,0">
      <ellipse cx="0" cy="4" rx="30" ry="33" fill="#8C7350" opacity=".28" filter="url(#ao)"/>
      <g clip-path="url(#${p}-cEye)">
        <ellipse cx="0" cy="0" rx="27" ry="31" fill="#fff"/>
        <g id="${p}-pupil-${s}"><ellipse cx="0" cy="2" rx="23" ry="27" fill="url(#gIris)"/><ellipse cx="0" cy="5" rx="11" ry="13" fill="#090D28"/>
          <circle cx="8" cy="-9" r="8.5" fill="#fff"/><circle cx="-8" cy="12" r="3.6" fill="#fff" opacity=".9"/></g>
        <g id="${p}-lidlow-${s}"><path d="M-40,32 Q0,22 40,32 L40,80 L-40,80 Z" fill="#F4ECDB"/></g>
        <g id="${p}-lid-${s}"><rect x="-40" y="-110" width="80" height="78" fill="#F1E6D0"/><path d="M-34,-34 Q0,-26 34,-34" stroke="#141B47" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      </g>
      <ellipse cx="0" cy="0" rx="27" ry="31" fill="none" stroke="#C9B48E" stroke-width="1.2" opacity=".6"/>
    </g>
    <g id="${p}-shut-${s}" transform="translate(${cx},${cy})"><path d="M-22,4 Q0,13 22,4" stroke="#141B47" stroke-width="6" fill="none" stroke-linecap="round"/></g>
    <g id="${p}-happy-${s}" transform="translate(${cx},${cy})"><path d="M-20,8 Q0,-18 20,8" stroke="#141B47" stroke-width="7.5" fill="none" stroke-linecap="round"/></g>`;
  };
  const mouths = Object.entries(MOUTHS).map(([k, v]) => `<g id="${p}-mouth-${k}" opacity="${k === 'closed' ? 1 : 0}">${v}</g>`).join('');
  return `<defs>
      <clipPath id="${p}-cArm"><path d="M60,230 L140,230 L140,304 L60,304 Z"/></clipPath>
      <clipPath id="${p}-cFore"><path d="M40,296 L140,296 L140,334 L40,334 Z"/></clipPath>
      <clipPath id="${p}-cHand"><path d="M30,326 L140,326 L140,380 L30,380 Z"/></clipPath>
      <clipPath id="${p}-cEye"><ellipse cx="0" cy="0" rx="27" ry="31"/></clipPath>
    </defs>
    <g id="${p}-shadow" data-pivot="150,384">${L.shadow}</g>
    <g id="${p}-root" data-pivot="150,380">
      ${leg('l', legParts[0])}${leg('r', legParts[1])}
      <g id="${p}-wingsB">${wing('r', 'b')}${wing('l', 'b')}</g>
      <g id="${p}-torso" data-pivot="150,372">${L.body}</g>
      <g id="${p}-head" data-pivot="150,262">
        ${L.headBase}
        <g id="${p}-face" data-pivot="150,180">
          ${L.cheeks}${eye('l')}${eye('r')}
          <path id="${p}-brow-l" data-pivot="110,142" d="${BROW.l}" stroke="#7B4A2B" stroke-width="8" fill="none" stroke-linecap="round"/>
          <path id="${p}-brow-r" data-pivot="190,142" d="${BROW.r}" stroke="#7B4A2B" stroke-width="8" fill="none" stroke-linecap="round"/>
          <g id="${p}-mouth" data-pivot="150,215">${mouths}</g>
        </g>
        <g id="${p}-cap" data-pivot="150,110">${L.cap}</g>
      </g>
      <g id="${p}-wingsF">${wing('r', 'f')}${wing('l', 'f')}</g>
      <g id="${p}-props"></g>
    </g>`;
}
export const ELZO_DEFS = DEFS;

// ---------- 2. setRot / setPos: memutar di data-pivot, tanpa menggambar ulang ----------
const st = new WeakMap();
const S = (el) => { let s = st.get(el); if (!s) { const [px, py] = (el.getAttribute('data-pivot') || '0,0').split(',').map(Number); s = { px, py, r: 0, x: 0, y: 0, sx: 1, sy: 1, base: el.getAttribute('transform') || '' }; st.set(el, s); } return s; };
// Hemat kerja browser: selama pose() berjalan, perubahan dikumpulkan dulu lalu ditulis sekali
// di akhir, dan atribut hanya ditulis bila nilainya benar-benar berubah.
let batch = null;
const write = (el) => { const s = S(el); const v = `${s.base} translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.r.toFixed(2)} ${s.px} ${s.py}) translate(${s.px} ${s.py}) scale(${s.sx.toFixed(4)} ${s.sy.toFixed(4)}) translate(${-s.px} ${-s.py})`; if (s.last !== v) { s.last = v; el.setAttribute('transform', v); } };
const commit = (el) => { if (batch) batch.add(el); else write(el); };
// Bagian yang tidak tampil (mulut/mata/sayap cadangan) disembunyikan dengan display:none,
// bukan hanya opacity 0, supaya filter bayangannya tidak ikut dihitung setiap frame.
const shown = new WeakMap();
const setVis = (el, on) => { if (!el || shown.get(el) === on) return; shown.set(el, on); el.setAttribute('opacity', on ? 1 : 0); el.style.display = on ? '' : 'none'; };
export const setRot = (el, deg) => { if (!el) return; S(el).r = deg; commit(el); };
export const setPos = (el, x, y) => { if (!el) return; const s = S(el); s.x = x; s.y = y; commit(el); };
export const setScale = (el, sx, sy = sx) => { if (!el) return; const s = S(el); s.sx = sx; s.sy = sy; commit(el); };

// ---------- 3. pose: semua bagian diatur dari satu objek ----------
export const EXPR = {
  netral:   { mouth: 'closed', brow: [0, 0, 0], lid: 0, low: 0, happy: false },
  senyum:   { mouth: 'smile',  brow: [-4, 4, -3], lid: 0, low: 0.28, happy: false },
  tertawa:  { mouth: 'grin',   brow: [-6, 6, -5], lid: 0, low: 0, happy: true },
  kaget:    { mouth: 'o',      brow: [-8, 8, -12], lid: -0.15, low: 0, happy: false, pupilS: 0.82 },
  cemas:    { mouth: 'worry',  brow: [14, -14, -2], lid: 0.12, low: 0, happy: false },
  mikir:    { mouth: 'wavy',   brow: [8, -6, -4], lid: 0.22, low: 0, happy: false },
  datar:    { mouth: 'flat',   brow: [0, 0, 2], lid: 0.42, low: 0, happy: false },
  marah:    { mouth: 'flat',   brow: [-16, 16, 6], lid: 0.3, low: 0.12, happy: false },
};
export function bind(root, p = 'elzo') {
  const g = (n) => root.querySelector('#' + p + '-' + n);
  const B = {}; ['root','shadow','torso','head','face','cap','brow-l','brow-r','mouth','pupil-l','pupil-r','lid-l','lid-r','lidlow-l','lidlow-r','eye-l','eye-r','happy-l','happy-r','shut-l','shut-r',
    'leg-l','shin-l','foot-l','leg-r','shin-r','foot-r','wingsB','wingsF','props'].forEach((n) => (B[n] = g(n)));
  for (const L2 of ['b', 'f']) for (const s of ['l', 'r']) for (const k of ['wing', 'forearm', 'hand']) B[`${L2}-${k}-${s}`] = g(`${L2}-${k}-${s}`);
  B.mouths = Object.keys(MOUTHS).map((k) => [k, g('mouth-' + k)]);
  return B;
}
// P: { x,y,tilt, breath, sx,sy, head, headY, turn, expr, blink(0..1), blinkL, blinkR, look:[x,y],
//      wing:{l:[bahu,siku,tangan], r:[...]}, leg:{l:[pinggul,lutut,kaki,angkat], r:[...]} }
export function pose(B, P) {
  batch = new Set();
  try { poseParts(B, P); } finally { const b = batch; batch = null; b.forEach(write); }
}
function poseParts(B, P) {
  const e = EXPR[P.expr || 'netral'];
  setPos(B.root, P.x || 0, P.y || 0); setRot(B.root, P.tilt || 0); setScale(B.root, P.sx || 1, P.sy || 1);
  setScale(B.torso, 1 - (P.breath || 0) * 0.008, 1 + (P.breath || 0) * 0.012);
  setRot(B.head, P.head || 0); setPos(B.head, (P.turn || 0) * 3, (P.headY || 0) - (P.breath || 0) * 1.5);
  setPos(B.face, (P.turn || 0) * 12, 0); setPos(B.cap, (P.turn || 0) * 4, 0);
  const sh = Math.max(0.55, 1 - Math.max(0, -(P.y || 0)) / 90);
  setPos(B.shadow, P.x || 0, 0); setScale(B.shadow, sh, 1);
  // mata
  const lk = P.look || [0, 0];
  for (const s of ['l', 'r']) {
    setPos(B['pupil-' + s], lk[0] * 7, lk[1] * 6); setScale(B['pupil-' + s], e.pupilS || 1);
    const bl = Math.max(P.blink || 0, s === 'l' ? P.blinkL || 0 : P.blinkR || 0);
    const lid = Math.min(1, Math.max(e.lid, bl));
    // kelopak atas turun sampai tengah, kelopak bawah naik menyambut; saat hampir tertutup diganti garis mata terpejam
    setPos(B['lid-' + s], 0, lid * 40);
    setPos(B['lidlow-' + s], 0, -Math.max(e.low || 0, bl * 0.9) * 30);
    const shut = bl > 0.8, happy = e.happy && !shut;
    setVis(B['eye-' + s], !(happy || shut)); setVis(B['happy-' + s], happy);
    setVis(B['shut-' + s], shut && !e.happy);
    setScale(B['eye-' + s], 1 + (P.expr === 'kaget' ? 0.1 : 0));
  }
  const [bl, br, by] = e.brow; setRot(B['brow-l'], bl); setRot(B['brow-r'], br); setPos(B['brow-l'], 0, by + (P.browY || 0)); setPos(B['brow-r'], 0, by + (P.browY || 0));
  const m = P.mouth || e.mouth; for (const [k, el] of B.mouths) setVis(el, k === m);
  // sayap (3 ruas) — salinan depan dipakai saat sayap terangkat melewati kepala/badan
  const W = P.wing || {};
  for (const s of ['l', 'r']) {
    const [a = 0, f = 0, h = 0] = W[s] || []; const front = a > 55;
    for (const L2 of ['b', 'f']) { setRot(B[`${L2}-wing-${s}`], a); setRot(B[`${L2}-forearm-${s}`], f); setRot(B[`${L2}-hand-${s}`], h); }
    setVis(B[`b-wing-${s}`], !front); setVis(B[`f-wing-${s}`], front);
  }
  // kaki (3 ruas). Lutut hanya menekuk ke belakang (di tampak depan: kaki naik & memendek)
  const G = P.leg || {};
  for (const s of ['l', 'r']) {
    const [hip = 0, knee = 0, foot = 0, lift = 0] = G[s] || [];
    setRot(B['leg-' + s], hip); setPos(B['leg-' + s], 0, -lift);
    setPos(B['shin-' + s], 0, -Math.max(0, knee) * 0.1); setRot(B['foot-' + s], foot);
  }
}
