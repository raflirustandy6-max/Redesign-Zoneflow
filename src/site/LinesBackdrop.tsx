import React, { useEffect, useState } from "react";

const LINES_URL = `${import.meta.env.BASE_URL}assets/bg/latar-garis.svg`;

/**
 * Latar garis-garis lengkung tipis bergaya peta cuaca penerbangan, dipakai di beranda,
 * halaman login, dan halaman teknisi supaya tampilannya selaras.
 *
 * Supaya ringan: gambar (satu SVG kecil yang tersambung mulus saat diulang) baru dimuat
 * setelah halaman selesai tampil, saat browser senggang. Gambar disiapkan dulu, lalu
 * dimunculkan dengan memudar pelan. Lapisan ini diam (tanpa animasi terus-menerus).
 */
export const LinesBackdrop: React.FC<{ className?: string; delayMs?: number }> = ({
  className = "absolute inset-0",
  delayMs = 1500,
}) => {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idle = 0;
    let alive = true;
    const show = () => {
      const img = new Image();
      img.src = LINES_URL;
      const reveal = () => alive && setOn(true);
      if (img.decode) img.decode().then(reveal, reveal);
      else img.onload = img.onerror = reveal;
    };
    const t = window.setTimeout(() => {
      if (w.requestIdleCallback) idle = w.requestIdleCallback(show, { timeout: 1500 });
      else show();
    }, delayMs);
    return () => {
      alive = false;
      window.clearTimeout(t);
      if (idle) w.cancelIdleCallback?.(idle);
    };
  }, [delayMs]);

  return (
    <div
      aria-hidden
      className={`zf-lines pointer-events-none transition-opacity duration-[2500ms] ease-out ${on ? "opacity-100" : "opacity-0"} ${className}`}
      style={on ? { backgroundImage: `url(${LINES_URL})` } : undefined}
    />
  );
};
