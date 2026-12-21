import React, { useCallback, useState } from "react";

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * Gelombang cahaya yang menyebar dari titik klik.
 * Pasang `spawn` di onPointerDown elemen induk (yang punya `relative overflow-hidden`),
 * lalu render `<RippleLayer />` di dalamnya.
 */
export function useRipple() {
  const [ripples, setRipples] = useState<RippleItem[]>([]);

  const spawn = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const size = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) * 2;
    const id = performance.now() + Math.random();
    setRipples((r) => [...r, { id, x, y, size }]);
    window.setTimeout(() => setRipples((r) => r.filter((it) => it.id !== id)), 900);
  }, []);

  return { ripples, spawn };
}

export const RippleLayer: React.FC<{ ripples: RippleItem[]; color?: string }> = ({
  ripples,
  color = "rgba(255,255,255,0.45)",
}) => (
  <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
    {/* Animasi CSS (transform + opacity, dikerjakan GPU) */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="zf-ripple absolute rounded-full"
          style={{
            left: r.x - r.size / 2,
            top: r.y - r.size / 2,
            width: r.size,
            height: r.size,
            background: `radial-gradient(circle, ${color} 0%, ${color} 35%, transparent 70%)`,
          }}
        />
      ))}
  </span>
);
