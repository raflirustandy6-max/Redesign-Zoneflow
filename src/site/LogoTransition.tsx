import React, { useEffect } from "react";
import { motion } from "motion/react";


/**
 * Transisi logo setelah login berhasil: ikon berkilau + tulisan ZoneFlow perak
 * (gaya intro), garis progres, lalu memudar memperlihatkan panel teknisi.
 */
export const LogoTransition: React.FC<{ name: string; onDone: () => void }> = ({ name, onDone }) => {
  const icon = `${import.meta.env.BASE_URL}assets/zoneflow-logo-icon.webp`;
  useEffect(() => {
    const t = window.setTimeout(onDone, 2300);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeOut" } }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ background: "radial-gradient(120% 90% at 50% 42%, #24316F 0%, #141C47 42%, #0A0F2A 100%)" }}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-5">
        <div className="relative" style={{ height: 64, width: 64 * (496 / 386) }}>
          {/* Animasi CSS (dikerjakan GPU), bukan dihitung JavaScript tiap frame */}
          <img
            src={icon}
            alt=""
            className="zf-icon-in absolute inset-0 w-full h-full object-contain"
            style={{ animationDelay: "0.1s", animationDuration: "0.8s" }}
          />
          <div
            className="zf-sweep absolute inset-0"
            style={{
              animationDelay: "0.5s",
              animationDuration: "1s",
              backgroundImage: "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.85) 50%, transparent 65%)",
              backgroundSize: "200% 100%",
              backgroundRepeat: "no-repeat",
              WebkitMaskImage: `url(${icon})`,
              maskImage: `url(${icon})`,
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              mixBlendMode: "screen",
            }}
          />
        </div>
        <span className="flex zf-wordmark text-[42px] leading-none">
          {"ZoneFlow".split("").map((ch, i) => (
            <span
              key={i}
              className="zf-letter-in zf-metal-light inline-block"
              style={{ animationDelay: `${(0.45 + i * 0.05).toFixed(2)}s`, animationDuration: "0.5s" }}
            >
              {ch}
            </span>
          ))}
        </span>
      </div>
      {/* Teks & garis progres juga animasi CSS: tetap mulus walau panel teknisi sedang disiapkan di belakang. */}
      <p
        className="zf-letter-in mt-8 text-sm text-white/70"
        style={{ animationDelay: "0.9s", animationDuration: "0.6s" }}
      >
        Selamat datang, {name}. Menyiapkan panel teknisi…
      </p>
      <div className="mt-4 h-[3px] w-56 rounded-full bg-white/10 overflow-hidden">
        <div className="zf-progress h-full bg-gradient-to-r from-sky to-white" />
      </div>
    </motion.div>
  );
};
