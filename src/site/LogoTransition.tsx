import React, { useEffect } from "react";
import { motion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Transisi logo setelah login berhasil: ikon berkilau + tulisan ZoneFlow perak
 * (gaya intro), garis progres, lalu memudar memperlihatkan panel teknisi.
 */
export const LogoTransition: React.FC<{ name: string; onDone: () => void }> = ({ name, onDone }) => {
  const icon = `${import.meta.env.BASE_URL}assets/zoneflow-logo-icon.png`;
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
          <motion.img
            src={icon}
            alt=""
            initial={{ opacity: 0, scale: 0.7, filter: "blur(12px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 0.1, ease }}
            className="absolute inset-0 w-full h-full object-contain"
          />
          <motion.div
            initial={{ backgroundPosition: "-150% 0" }}
            animate={{ backgroundPosition: "250% 0" }}
            transition={{ duration: 1, delay: 0.5, ease: "easeInOut" }}
            className="absolute inset-0"
            style={{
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
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 8, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.5, delay: 0.45 + i * 0.05, ease }}
              className="zf-metal-light inline-block"
            >
              {ch}
            </motion.span>
          ))}
        </span>
      </div>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9, ease }}
        className="mt-8 text-sm text-white/70"
      >
        Selamat datang, {name}. Menyiapkan panel teknisi…
      </motion.p>
      <div className="mt-4 h-[3px] w-56 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.5, delay: 0.7, ease: [0.65, 0, 0.35, 1] }}
          style={{ transformOrigin: "left" }}
          className="h-full bg-gradient-to-r from-sky to-white"
        />
      </div>
    </motion.div>
  );
};
