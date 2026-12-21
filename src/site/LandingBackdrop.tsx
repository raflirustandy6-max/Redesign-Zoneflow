import React from "react";
import { LinesBackdrop } from "./LinesBackdrop";
import { FlightRoutes, type FlightRoute } from "./FlightRoutes";

/* Rute terbang putus-putus. */
const HERO_ROUTES: FlightRoute[] = [
  { d: "M-40 360 C 260 140, 520 120, 760 210 S 1240 420, 1500 150" },
  { d: "M-60 620 C 300 520, 560 700, 860 600 S 1300 420, 1520 520", slow: true },
];
const MID_ROUTES_A: FlightRoute[] = [
  { d: "M-60 420 C 300 260, 620 520, 940 360 S 1340 160, 1520 260", slow: true },
];
const MID_ROUTES_B: FlightRoute[] = [
  { d: "M-40 520 C 320 380, 640 620, 980 420 S 1380 220, 1500 300", slow: true },
];
const LOW_ROUTES: FlightRoute[] = [
  { d: "M-40 200 C 360 340, 700 120, 1020 260 S 1360 460, 1500 360" },
];

/**
 * Lapisan latar belakang landing page:
 * - cahaya biru lembut yang bergerak pelan (gradasi lama),
 * - garis-garis melengkung tipis bergaya peta cuaca penerbangan (gambar diam, digambar sekali),
 * - garis jalur terbang putus-putus yang mengalir.
 * Semua elemen dekoratif, tidak bisa diklik, dan berhenti bila pengguna memilih reduce motion.
 */
export const LandingBackdrop: React.FC = () => {
  return (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    {/* Cahaya lembut */}
    <span className="zf-glow zf-glow-a" style={{ top: "-160px", left: "-180px", width: 620, height: 620 }} />
    <span className="zf-glow zf-glow-b" style={{ top: "380px", right: "-220px", width: 700, height: 700 }} />
    <span className="zf-glow zf-glow-a" style={{ top: "1500px", left: "-260px", width: 680, height: 680 }} />
    <span className="zf-glow zf-glow-b" style={{ top: "2650px", right: "-200px", width: 620, height: 620 }} />
    <span className="zf-glow zf-glow-a" style={{ top: "3700px", left: "20%", width: 560, height: 560 }} />

    {/* Garis-garis peta cuaca (isobar), satu gambar SVG ringan yang tersambung mulus saat diulang */}
    <LinesBackdrop />

    {/* Jalur terbang putus-putus */}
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
