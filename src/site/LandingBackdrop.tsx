import React, { useEffect, useState } from "react";
import { FlightRoutes, type FlightRoute } from "./FlightRoutes";

const LINES_URL = `${import.meta.env.BASE_URL}assets/bg/latar-garis.svg`;

/* Rute terbang putus-putus. Rute dengan `plane` punya pesawat kecil yang terbang di atasnya. */
const HERO_ROUTES: FlightRoute[] = [
  { d: "M-40 360 C 260 140, 520 120, 760 210 S 1240 420, 1500 150", plane: true, duration: 20, delay: -4 },
  { d: "M-60 620 C 300 520, 560 700, 860 600 S 1300 420, 1520 520", slow: true, plane: true, duration: 26, delay: -15 },
];
const MID_ROUTES_A: FlightRoute[] = [
  { d: "M-60 420 C 300 260, 620 520, 940 360 S 1340 160, 1520 260", slow: true, plane: true, duration: 24, delay: -6 },
];
const MID_ROUTES_B: FlightRoute[] = [
  { d: "M-40 520 C 320 380, 640 620, 980 420 S 1380 220, 1500 300", slow: true, plane: true, duration: 22, delay: -14 },
];
const LOW_ROUTES: FlightRoute[] = [
  { d: "M-40 200 C 360 340, 700 120, 1020 260 S 1360 460, 1500 360", plane: true, duration: 20, delay: -3 },
];

/**
 * Lapisan latar belakang landing page:
 * - cahaya biru lembut yang bergerak pelan (gradasi lama),
 * - garis-garis melengkung tipis bergaya peta cuaca penerbangan (gambar diam, digambar sekali),
 * - garis jalur terbang putus-putus yang mengalir, dengan pesawat kecil yang terbang di atasnya.
 * Semua elemen dekoratif, tidak bisa diklik, dan berhenti bila pengguna memilih reduce motion.
 */
export const LandingBackdrop: React.FC = () => {
  // Gambar garis dimuat setelah halaman selesai tampil (saat browser senggang),
  // lalu muncul pelan, supaya tidak menambah beban di detik-detik pertama website dibuka.
  const [linesOn, setLinesOn] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idle = 0;
    let alive = true;
    // Gambar diunduh & disiapkan dulu, baru dimunculkan, supaya memudarnya mulus dari awal
    // (tidak tiba-tiba "loncat" saat gambar selesai dimuat di tengah animasi).
    const show = () => {
      const img = new Image();
      img.src = LINES_URL;
      const reveal = () => alive && setLinesOn(true);
      if (img.decode) img.decode().then(reveal, reveal);
      else img.onload = img.onerror = reveal;
    };
    const t = window.setTimeout(() => {
      if (w.requestIdleCallback) idle = w.requestIdleCallback(show, { timeout: 1500 });
      else show();
    }, 1500);
    return () => {
      alive = false;
      window.clearTimeout(t);
      if (idle) w.cancelIdleCallback?.(idle);
    };
  }, []);

  return (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    {/* Cahaya lembut */}
    <span className="zf-glow zf-glow-a" style={{ top: "-160px", left: "-180px", width: 620, height: 620 }} />
    <span className="zf-glow zf-glow-b" style={{ top: "380px", right: "-220px", width: 700, height: 700 }} />
    <span className="zf-glow zf-glow-a" style={{ top: "1500px", left: "-260px", width: 680, height: 680 }} />
    <span className="zf-glow zf-glow-b" style={{ top: "2650px", right: "-200px", width: 620, height: 620 }} />
    <span className="zf-glow zf-glow-a" style={{ top: "3700px", left: "20%", width: 560, height: 560 }} />

    {/* Garis-garis peta cuaca (isobar), satu gambar SVG ringan yang tersambung mulus saat diulang */}
    <div
      className={`zf-lines absolute inset-0 transition-opacity duration-[2500ms] ease-out ${linesOn ? "opacity-100" : "opacity-0"}`}
      style={linesOn ? { backgroundImage: `url(${LINES_URL})` } : undefined}
    />

    {/* Jalur terbang dengan pesawat yang terbang mengikutinya */}
    <FlightRoutes tone="dark" className="absolute left-0 top-0 w-full h-[900px]" routes={HERO_ROUTES} />
    <FlightRoutes
      tone="dark"
      className="absolute left-0 top-[1250px] w-full h-[700px]"
      viewBox="0 0 1440 700"
      routes={MID_ROUTES_A}
    />
    <FlightRoutes
      tone="dark"
      className="absolute left-0 top-[2150px] w-full h-[700px]"
      viewBox="0 0 1440 700"
      routes={MID_ROUTES_B}
    />
    <FlightRoutes
      tone="dark"
      className="absolute left-0 top-[3300px] w-full h-[700px]"
      viewBox="0 0 1440 700"
      routes={LOW_ROUTES}
    />
  </div>

  );
};
