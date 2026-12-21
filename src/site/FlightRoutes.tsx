import React, { useEffect, useRef } from "react";

/** Siluet pesawat tampak atas, hidung menghadap ke kanan (arah gerak di rute). */
const PLANE_D =
  "M0 -14 C2 -14 2.6 -11 2.6 -8 L2.6 -3 L14 3 L14 6 L2.6 3 L2.4 9 L6 12 L6 14 L0 12.6 L-6 14 L-6 12 L-2.4 9 L-2.6 3 L-14 6 L-14 3 L-2.6 -3 L-2.6 -8 C-2.6 -11 -2 -14 0 -14 Z";

export type FlightRoute = {
  d: string;
  /** Rute ini punya pesawat yang terbang di atasnya. */
  plane?: boolean;
  /** Lama satu kali terbang (detik). */
  duration?: number;
  /** Pesawat mulai di tengah perjalanan (detik negatif = sudah berjalan). */
  delay?: number;
  slow?: boolean;
  /** Sembunyikan rute ini di layar HP (misalnya bila melintasi teks). */
  hideOnMobile?: boolean;
};

const SAMPLES = 72;
const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Satu lapisan rute terbang putus-putus dengan pesawat kecil yang terbang mengikutinya.
 *
 * Supaya ringan di HP:
 * - pesawat adalah elemen kecil terpisah yang digerakkan dengan animasi transform (dikerjakan GPU,
 *   tanpa JavaScript per frame dan tanpa menggambar ulang lapisan rute);
 * - posisi di sepanjang rute dihitung sekali saja (dan saat ukuran layar berubah);
 * - semua animasi ditahan saat lapisan tidak terlihat di layar.
 */
export const FlightRoutes: React.FC<{
  routes: FlightRoute[];
  tone: "light" | "dark";
  className?: string;
  viewBox?: string;
}> = ({ routes, tone, className = "", viewBox = "0 0 1440 900" }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const svg = svgRef.current;
    if (!host || !svg) return;
    const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path.zf-route"));
    const planes = Array.from(host.querySelectorAll<HTMLElement>(".zf-plane"));
    let anims: Animation[] = [];
    let visible = true;

    const build = () => {
      anims.forEach((a) => a.cancel());
      anims = [];
      const box = svg.getBoundingClientRect();
      const ctm = svg.getScreenCTM();
      if (!ctm || box.width === 0) return;
      const toBox = (x: number, y: number) => {
        const p = new DOMPoint(x, y).matrixTransform(ctm);
        return [p.x - box.left, p.y - box.top] as const;
      };
      routes.forEach((r, i) => {
        const el = planes.find((p) => p.dataset.route === String(i));
        const path = paths[i];
        if (!r.plane || !el || !path) return;
        const len = path.getTotalLength();
        const pts = Array.from({ length: SAMPLES + 1 }, (_, k) => {
          const q = path.getPointAtLength((len * k) / SAMPLES);
          return toBox(q.x, q.y);
        });
        const frames = pts.map(([x, y], k) => {
          const [nx, ny] = pts[Math.min(k + 1, SAMPLES)];
          const [px, py] = pts[Math.max(k - 1, 0)];
          const ang = (Math.atan2(ny - py, nx - px) * 180) / Math.PI;
          return { transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${ang.toFixed(1)}deg)` };
        });
        el.style.opacity = "1";
        if (reduceMotion()) {
          el.style.transform = frames[Math.round(SAMPLES * 0.55)].transform;
          return;
        }
        const a = el.animate(frames, {
          duration: (r.duration ?? 20) * 1000,
          delay: (r.delay ?? 0) * 1000,
          iterations: Infinity,
          easing: "linear",
        });
        if (!visible) a.pause();
        anims.push(a);
      });
    };

    // Hitung rute setelah halaman selesai tampil (saat browser senggang), supaya tidak
    // menambah beban di detik-detik pertama website dibuka. Saat ukuran layar berubah,
    // hitung ulang sekali setelah perubahan selesai.
    let timer = 0;
    let idle = 0;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const schedule = (wait: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (w.requestIdleCallback) idle = w.requestIdleCallback(build, { timeout: 1500 });
        else build();
      }, wait);
    };
    schedule(1800);
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      schedule(250);
    });
    ro.observe(host);

    // Animasi ditahan saat lapisan ini tidak terlihat di layar, supaya HP tidak bekerja sia-sia.
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        host.classList.toggle("zf-offscreen", !visible);
        anims.forEach((a) => (visible ? a.play() : a.pause()));
      },
      { rootMargin: "150px 0px" }
    );
    io.observe(host);
    return () => {
      window.clearTimeout(timer);
      if (idle) w.cancelIdleCallback?.(idle);
      ro.disconnect();
      io.disconnect();
      anims.forEach((a) => a.cancel());
    };
  }, [routes]);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className={`pointer-events-none overflow-hidden ${tone === "light" ? "zf-routes-light" : ""} ${className}`}
    >
      <svg
        ref={svgRef}
        className="zf-route-layer absolute inset-0 w-full h-full"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {routes.map((r, i) => (
          <path
            key={i}
            className={`zf-route ${r.slow ? "zf-route-slow" : ""} ${r.hideOnMobile ? "max-sm:hidden" : ""}`}
            d={r.d}
          />
        ))}
      </svg>
      {routes.map((r, i) =>
        r.plane ? (
          <span
            key={i}
            data-route={i}
            className={`zf-plane absolute left-0 top-0 opacity-0 transition-opacity duration-700 ${r.hideOnMobile ? "max-sm:hidden" : ""}`}
          >
            <svg viewBox="-16 -16 32 32" width="34" height="34" className="block -translate-x-1/2 -translate-y-1/2">
              <path d={PLANE_D} transform="rotate(90)" />
            </svg>
          </span>
        ) : null
      )}
    </div>
  );
};
