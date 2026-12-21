import React, { useEffect, useRef } from "react";

/**
 * Lapisan latar belakang landing page:
 * - pola titik halus yang memudar di tepi,
 * - cahaya biru lembut yang bergerak pelan,
 * - garis jalur terbang putus-putus yang mengalir.
 * Semua elemen dekoratif, tidak bisa diklik, dan berhenti bila pengguna memilih reduce motion.
 */
export const LandingBackdrop: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);

  // Hentikan sementara animasi elemen latar yang sedang tidak terlihat di layar,
  // supaya laptop/HP tidak menggambar ulang sesuatu yang tidak dilihat.
  useEffect(() => {
    const host = ref.current;
    if (!host || typeof IntersectionObserver === "undefined") return;
    const items = Array.from(host.querySelectorAll<HTMLElement | SVGElement>(".zf-glow, svg"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("zf-offscreen", !e.isIntersecting)),
      { rootMargin: "150px 0px" }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
  <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    {/* Pola titik */}
    <div className="zf-dots absolute inset-0" />

    {/* Cahaya lembut */}
    <span className="zf-glow zf-glow-a" style={{ top: "-160px", left: "-180px", width: 620, height: 620 }} />
    <span className="zf-glow zf-glow-b" style={{ top: "380px", right: "-220px", width: 700, height: 700 }} />
    <span className="zf-glow zf-glow-a" style={{ top: "1500px", left: "-260px", width: 680, height: 680 }} />
    <span className="zf-glow zf-glow-b" style={{ top: "2650px", right: "-200px", width: 620, height: 620 }} />
    <span className="zf-glow zf-glow-a" style={{ top: "3700px", left: "20%", width: 560, height: 560 }} />

    {/* Jalur terbang di area hero */}
    <svg className="zf-route-layer absolute left-0 top-0 w-full h-[900px]" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
      <path className="zf-route" d="M-40 360 C 260 140, 520 120, 760 210 S 1240 420, 1500 150" />
      <path className="zf-route zf-route-slow" d="M-60 620 C 300 520, 560 700, 860 600 S 1300 420, 1520 520" />
    </svg>

    {/* Jalur terbang di tengah halaman */}
    <svg className="zf-route-layer absolute left-0 top-[1900px] w-full h-[700px]" viewBox="0 0 1440 700" preserveAspectRatio="none" fill="none">
      <path className="zf-route zf-route-slow" d="M-40 520 C 320 380, 640 620, 980 420 S 1380 220, 1500 300" />
    </svg>
    <svg className="zf-route-layer absolute left-0 top-[3300px] w-full h-[700px]" viewBox="0 0 1440 700" preserveAspectRatio="none" fill="none">
      <path className="zf-route" d="M-40 200 C 360 340, 700 120, 1020 260 S 1360 460, 1500 360" />
    </svg>
  </div>
);
};
