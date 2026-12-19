import React, { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";

/**
 * Animasi mini lorong kabin 3-3 (10 baris): penumpang masuk dari pintu depan,
 * berjalan di lorong, berhenti menyimpan bagasi, lalu duduk.
 * Hanya ilustrasi untuk landing page, bukan hasil model.
 */
const ROWS = 10;
const SEATS = ["A", "B", "C", "D", "E", "F"] as const;
const PITCH = 34;
const X0 = 96;
const SPEED = 95; // px per detik
const GAP = 24;

type Pax = {
  row: number;
  seat: (typeof SEATS)[number];
  x: number;
  stow: number;
  state: "wait" | "walk" | "stow" | "seated";
};

function makeQueue(): Pax[] {
  const prio: Record<string, number> = { A: 0, F: 0, B: 1, E: 1, C: 2, D: 2 };
  const list: Pax[] = [];
  for (let r = 0; r < ROWS; r++)
    for (const s of SEATS) list.push({ row: r, seat: s, x: 0, stow: 0, state: "wait" });
  // WMA dengan sedikit acak di dalam kelas, seperti penumpang sungguhan.
  const jitter = new Map(list.map((p) => [p, p.row + (Math.random() - 0.5) * 2.5]));
  list.sort((a, b) => prio[a.seat] - prio[b.seat] || jitter.get(b)! - jitter.get(a)!);
  let seed = 7;
  for (const p of list) {
    seed = (seed * 9301 + 49297) % 233280;
    p.stow = 0.35 + (seed / 233280) * 0.9;
  }
  return list;
}

export const AisleSimulation: React.FC<{ className?: string }> = ({ className = "" }) => {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const queue = useRef<Pax[]>(makeQueue());
  const restartAt = useRef<number | null>(null);
  const [, force] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const q = queue.current;
      let prevX = Infinity;
      let doorFree = true;
      for (const p of q) {
        if (p.state === "seated") continue;
        if (p.state === "wait") {
          if (doorFree && prevX > GAP + 8) {
            p.state = "walk";
            p.x = 0;
          } else break;
        }
        const target = X0 + p.row * PITCH;
        if (p.state === "walk") {
          const limit = Math.min(target, prevX - GAP);
          p.x = Math.min(limit, p.x + SPEED * dt);
          if (p.x >= target - 0.5) p.state = "stow";
        } else if (p.state === "stow") {
          p.stow -= dt;
          if (p.stow <= 0) p.state = "seated";
        }
        if (p.state !== "seated") {
          prevX = p.x;
          doorFree = p.x > GAP + 8;
        }
      }
      if (q.every((p) => p.state === "seated")) {
        if (restartAt.current === null) restartAt.current = now + 1600;
        else if (now > restartAt.current) {
          queue.current = makeQueue();
          restartAt.current = null;
        }
      }
      force((n) => (n + 1) % 1_000_000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView]);

  const q = queue.current;
  const seated = new Set(q.filter((p) => p.state === "seated").map((p) => `${p.row}${p.seat}`));
  const seatedCount = seated.size;
  const width = X0 + ROWS * PITCH + 20;
  const seatY = (s: string) => {
    const i = SEATS.indexOf(s as (typeof SEATS)[number]);
    return i < 3 ? 18 + i * 26 : 18 + 3 * 26 + 30 + (i - 3) * 26;
  };
  const aisleY = 18 + 3 * 26 + 9;

  return (
    <div className={className}>
      <svg ref={ref} viewBox={`0 0 ${width} 214`} className="w-full h-auto" role="img" aria-label="Ilustrasi penumpang boarding di lorong kabin">
        <rect x={X0 - 14} y={aisleY - 6} width={ROWS * PITCH + 6} height={24} rx={6} fill="#EEF1FB" />
        <text x={2} y={aisleY - 12} fontSize={10} fill="#6B7280" fontWeight={600}>PINTU ▸</text>
        {Array.from({ length: ROWS }).map((_, r) =>
          SEATS.map((s) => {
            const on = seated.has(`${r}${s}`);
            return (
              <rect
                key={`${r}${s}`}
                x={X0 + r * PITCH - 10}
                y={seatY(s)}
                width={20}
                height={20}
                rx={5}
                fill={on ? "#4458BA" : "#F3F5FB"}
                stroke={on ? "#4458BA" : "#A9B3D6"}
                strokeWidth={1.6}
                style={{ transition: "fill 250ms ease, stroke 250ms ease" }}
              />
            );
          })
        )}
        {q
          .filter((p) => p.state === "walk" || p.state === "stow")
          .map((p, i) => (
            <g key={`${p.row}${p.seat}${i}`} transform={`translate(${p.x + 6}, ${aisleY + 6})`}>
              {p.state === "stow" && <circle r={11} fill="#9CC4EA" opacity={0.45} />}
              <circle r={6.5} fill={p.state === "stow" ? "#F59E0B" : "#0F1222"} />
            </g>
          ))}
      </svg>
      <div className="mt-3 flex items-center justify-between text-xs text-muted">
        <span className="inline-flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-ink inline-block" />Berjalan</span>
          <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />Simpan bagasi</span>
          <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm bg-brand-500 inline-block" />Duduk</span>
        </span>
        <span className="tabular-nums font-medium text-ink">{seatedCount}/60 duduk</span>
      </div>
    </div>
  );
};
