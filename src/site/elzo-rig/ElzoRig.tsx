import React, { useEffect, useId, useRef } from "react";
import { useReducedMotion } from "motion/react";
// Rig Elzo: satu fungsi pembuat SVG + setRot/setPos (lihat rig.js).
import { elzo, ELZO_DEFS, bind, pose } from "./rig.js";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const back = (t: number, s = 1.2) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => ease(seg(t, a, a + fi)) * (1 - ease(seg(t, b - fo, b)));
const mix = (A: number[], B: number[], k: number) => A.map((v, i) => lerp(v, B[i], k));

/** Pose sapaan beranda pada detik ke-t: melirik, melambai sambil tertawa, lalu tersenyum. Selalu bernapas & berkedip. */
function greet(t: number) {
  const br = Math.sin((t * 2 * Math.PI) / 2.4);
  const bt = t % 3.3;
  const blink = bt > 3.05 ? Math.sin((Math.PI * (bt - 3.05)) / 0.25) : 0;
  const P: any = {
    breath: br, head: Math.sin((t * 2 * Math.PI) / 3.1) * 1.5, expr: "senyum", blink, look: [0, 0], turn: 0, tilt: 0, y: 0,
    wing: { l: [-br * 2, 0, 0], r: [-br * 2, 0, 0] }, leg: { l: [0, 0, 0, 0], r: [0, 0, 0, 0] },
  };
  // melirik ke arah teks lalu kembali
  const lk = win(t, 0.3, 1.4, 0.25, 0.3);
  P.look = [-lk, -0.2 * lk]; P.turn = -0.5 * lk; P.head += -3 * lk;
  // melambai: bahu naik, siku & ujung sayap ikut melambai
  const wv = win(t, 1.4, 4.9, 0.45, 0.45);
  if (wv > 0) {
    const o = Math.sin((t - 1.8) * Math.PI * 2 * 2.0) * seg(t, 1.7, 2.0);
    P.wing.l = mix(P.wing.l, [124 + o * 6, 28 + o * 18, 18 + o * 20], back(Math.min(1, wv)));
    P.expr = t > 1.9 && t < 4.6 ? "tertawa" : "senyum";
    P.tilt = Math.sin((t - 1.8) * Math.PI * 2) * 2.5 * wv; P.head += 5 * wv;
  }
  return P;
}

const STAR = `<g data-star="1"><path d="M0,-22 C3,-6 6,-3 22,0 C6,3 3,6 0,22 C-3,6 -6,3 -22,0 C-6,-3 -3,-6 0,-22Z" fill="#FFC83D" stroke="#E59A12" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-4" cy="-5" r="3" fill="#fff" opacity=".8"/></g>`;

function basePose(t: number) {
  const br = Math.sin((t * 2 * Math.PI) / 2.4);
  const bt = t % 3.3;
  const blink = bt > 3.05 ? Math.sin((Math.PI * (bt - 3.05)) / 0.25) : 0;
  const P: any = {
    breath: br, head: Math.sin((t * 2 * Math.PI) / 3.1) * 1.5, expr: "senyum", blink, look: [0, 0], turn: 0, tilt: 0, y: 0,
    wing: { l: [-br * 2, 0, 0], r: [-br * 2, 0, 0] }, leg: { l: [0, 0, 0, 0], r: [0, 0, 0, 0] },
  };
  return P;
}

/** Hasil masih kosong: tersenyum, menunjuk ke samping (ke tombol) sambil sesekali melirik ke sana. */
function kosong(t: number) {
  const P = basePose(t);
  const k = back(seg(t, 0.2, 0.8));
  const tap = Math.sin(t * Math.PI * 2 * 1.4) * seg(t, 0.8, 1.1);
  P.wing.r = mix(P.wing.r, [92 + tap * 6, -14 + tap * 10, -16 + tap * 12], k);
  const lk = 0.5 + 0.5 * Math.sin(t * 1.3);
  P.look = [0.8 * lk, 0.1]; P.turn = 0.35 * lk; P.head += 3 * lk; P.expr = "senyum";
  return P;
}

/** Simulasi berjalan: mengepakkan sayap, mata fokus ke depan, sesekali melirik ke atas. */
function terbang(t: number) {
  const P = basePose(t);
  const f = Math.sin(t * Math.PI * 2 * 2.4);
  P.wing.l = [78 + f * 34, -10 - f * 18, -12 - f * 22]; P.wing.r = [78 + f * 34, -10 - f * 18, -12 - f * 22];
  P.leg.l = [6, 30, -12, 4]; P.leg.r = [-6, 30, 12, 4];
  P.expr = "senyum"; P.look = [Math.sin(t * 0.9) * 0.5, -0.4]; P.y = -f * 3;
  return P;
}

/** Hasil ditemukan: melompat dan tertawa, kedua sayap terangkat merayakan. */
function rayakan(t: number) {
  const P = basePose(t);
  const c = (t % 1.1) / 1.1, j = Math.sin(Math.PI * seg(c, 0.25, 0.75));
  const squash = Math.sin(Math.PI * seg(c, 0, 0.25)) + Math.sin(Math.PI * seg(c, 0.75, 1));
  P.y = -j * 26; P.sy = 1 - squash * 0.05 + j * 0.04; P.sx = 1 + squash * 0.04 - j * 0.03;
  P.expr = "tertawa"; P.blink = 0;
  P.wing.l = [96 + j * 22, -16 - j * 10, -18 - j * 12]; P.wing.r = [96 + j * 22, -16 - j * 10, -18 - j * 12];
  P.leg.l = [0, j * 40, -j * 10, j * 4]; P.leg.r = [0, j * 40, j * 10, j * 4];
  P.head = Math.sin(t * Math.PI * 2 / 1.1) * 4;
  return P;
}

/** Kepala di tombol "Tanya Elzo": berkedip, melirik, dan sesekali tersenyum lebar. */
function kepala(t: number) {
  const P = basePose(t);
  const c = t % 6;
  P.look = c < 2 ? [0, 0] : c < 3.2 ? [-0.8, -0.2] : c < 4.4 ? [0.8, -0.2] : [0, 0];
  P.turn = P.look[0] * 0.4; P.expr = c > 4.6 && c < 5.6 ? "tertawa" : "senyum";
  return P;
}

const MODES = { sapa: greet, kosong, terbang, rayakan, kepala } as const;
export type ElzoRigMode = keyof typeof MODES;

/** Elzo hidup di beranda (SVG inline yang dianimasikan per bagian). */
export const ElzoRig: React.FC<{ startDelayMs?: number; className?: string; title?: string; mode?: ElzoRigMode }> = ({ startDelayMs = 0, className = "", title, mode = "sapa" }) => {
  const host = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const p = "ez" + useId().replace(/[^a-zA-Z0-9]/g, "");
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const vb = mode === "kepala" ? "34 48 232 232" : "-80 -10 460 410";
    el.innerHTML = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" style="width:100%;height:auto;overflow:visible;display:block">${title ? `<title>${title}</title>` : ""}${ELZO_DEFS}${elzo({ p })}</svg>`;
    const B = bind(el, p);
    const fn = MODES[mode];
    const star = el.querySelector(`#${p}-props`);
    if (star && mode === "rayakan") star.innerHTML = STAR;
    const starG = el.querySelector("[data-star]");
    const frame = (t: number) => {
      pose(B, fn(t));
      if (starG) {
        const c = (t % 1.1) / 1.1, k = Math.sin(Math.PI * c);
        starG.setAttribute("transform", `translate(250 70) rotate(${(t * 90).toFixed(1)}) scale(${(0.6 + k * 0.5).toFixed(3)})`);
      }
    };
    if (reduce) {
      frame(mode === "sapa" ? 2.6 : 0.9);
      return;
    }
    // Hemat: digambar maksimal 30 fps (24 fps di HP), dan berhenti saat Elzo tidak terlihat di layar atau tab disembunyikan.
    let raf = 0, last = -1, onScreen = true;
    // Di HP/tablet (layar sentuh) cukup 24 fps: gerakan tetap halus, beban prosesor berkurang ±20%.
    const frameMs = window.matchMedia?.("(pointer: coarse)").matches ? 41 : 33;
    const t0 = performance.now() + startDelayMs;
    const tick = (now: number) => {
      raf = 0;
      if (!onScreen || document.hidden) return;
      if (now - last >= frameMs) {
        last = now;
        frame(Math.max(0, (now - t0) / 1000));
      }
      raf = requestAnimationFrame(tick);
    };
    let started = false;
    const start = () => { started = true; if (!raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen && started) start(); });
    io.observe(el);
    const onVis = () => { if (!document.hidden && started) start(); };
    document.addEventListener("visibilitychange", onVis);
    frame(0);
    // Selama masih menunggu giliran tampil, pose tidak berubah: loop baru dimulai setelah jedanya habis.
    const wait = window.setTimeout(start, Math.max(0, startDelayMs));
    return () => { window.clearTimeout(wait); cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [p, reduce, startDelayMs, title, mode]);
  return <div ref={host} className={className} />;
};
