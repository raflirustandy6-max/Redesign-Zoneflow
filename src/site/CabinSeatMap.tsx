import React, { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "motion/react";

interface CabinSeatMapProps {
  rows: number;
  left: string[];
  right: string[];
  /** Selalu beranimasi (true) atau hanya saat kartu di-hover (false). */
  playing: boolean;
  className?: string;
}

/**
 * Denah kabin dari atas (hidung di kiri). Kursi menyala mengikuti urutan
 * Jendela–Tengah–Lorong dari belakang ke depan, berulang.
 */
export const CabinSeatMap: React.FC<CabinSeatMapProps> = ({
  rows,
  left,
  right,
  playing,
  className = "",
}) => {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [step, setStep] = useState(0);

  const seat = 9;
  const gap = 2.4;
  const aisle = 9;
  const pitch = seat + gap;
  const sideCount = Math.max(left.length, right.length);
  const nose = 34;
  const tail = 22;
  const width = nose + rows * pitch + tail;
  const height = sideCount * 2 * pitch + aisle + 18;
  const top = 9;

  // Urutan WMA: per kelas kursi (jendela→tengah→lorong), belakang→depan.
  const order = useMemo(() => {
    const cls = (side: string[], idx: number, isLeft: boolean) =>
      isLeft ? side.length - 1 - idx : idx; // 0 = lorong
    const seats: { key: string; prio: number; row: number }[] = [];
    for (let r = 0; r < rows; r++) {
      left.forEach((s, i) => seats.push({ key: `${r}${s}`, prio: sideCount - 1 - cls(left, i, true), row: r }));
      right.forEach((s, i) => seats.push({ key: `${r}${s}`, prio: sideCount - 1 - cls(right, i, false), row: r }));
    }
    seats.sort((a, b) => a.prio - b.prio || b.row - a.row);
    return seats.map((s) => s.key);
  }, [rows, left, right, sideCount]);

  const rank = useMemo(() => new Map(order.map((k, i) => [k, i])), [order]);
  const total = order.length;
  const active = playing && inView;

  useEffect(() => {
    if (!active) return;
    const perTick = Math.max(1, Math.round(total / 60));
    const id = window.setInterval(() => {
      setStep((s) => (s >= total + 24 ? 0 : s + perTick));
    }, 45);
    return () => window.clearInterval(id);
  }, [active, total]);

  const fill = (key: string) => {
    const k = rank.get(key) ?? 0;
    if (k < step - 6) return "#FFFFFF";
    if (k < step) return "#9CC4EA";
    return "rgba(255,255,255,0.22)";
  };

  const seatY = (i: number, isLeft: boolean) =>
    isLeft ? top + i * pitch : top + sideCount * pitch + aisle + i * pitch;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={`Denah kabin ${rows} baris`}
    >
      <path
        d={`M ${nose} 2 H ${width - tail} Q ${width - 2} 2 ${width - 2} ${height / 2} Q ${width - 2} ${height - 2} ${width - tail} ${height - 2} H ${nose} C 6 ${height - 2} 2 ${height / 2 + 8} 2 ${height / 2} C 2 ${height / 2 - 8} 6 2 ${nose} 2 Z`}
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth={1}
      />
      <rect
        x={nose - 4}
        y={top + sideCount * pitch + 1}
        width={rows * pitch + 4}
        height={aisle - 4}
        rx={2}
        fill="rgba(156,196,234,0.12)"
      />
      {Array.from({ length: rows }).map((_, r) => {
        const x = nose + r * pitch;
        return (
          <g key={r}>
            {left.map((s, i) => (
              <rect key={s} x={x} y={seatY(i, true)} width={seat} height={seat} rx={2.2} fill={fill(`${r}${s}`)} style={{ transition: "fill 220ms ease" }} />
            ))}
            {right.map((s, i) => (
              <rect key={s} x={x} y={seatY(i + (sideCount - right.length), false)} width={seat} height={seat} rx={2.2} fill={fill(`${r}${s}`)} style={{ transition: "fill 220ms ease" }} />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
