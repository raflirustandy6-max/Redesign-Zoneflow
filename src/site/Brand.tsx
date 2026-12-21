import React from "react";
import { motion } from "motion/react";

interface BrandProps {
  tone?: "dark" | "light";
  subtitle?: string;
  className?: string;
  /** Ref ke gambar ikon (dipakai intro untuk mendaratkan logo). */
  iconRef?: React.Ref<HTMLImageElement>;
  /** Mainkan animasi masuk ala intro: ikon muncul dari blur, tulisan terungkap dari kiri. */
  animated?: boolean;
  delay?: number;
}

/** Logo ZoneFlow: simbol + tulisan, mengikuti gaya wordmark referensi Foto 1. */
export const Brand: React.FC<BrandProps> = ({
  tone = "dark",
  subtitle = "Boarding Simulation",
  className = "",
  iconRef,
  animated = false,
  delay = 0,
}) => {
  const ease = [0.22, 1, 0.36, 1] as const;
  const iconMotion = animated
    ? {
        initial: { opacity: 0, scale: 0.6, filter: "blur(10px)" },
        animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
        transition: { duration: 0.9, ease, delay },
      }
    : {};
  const textMotion = animated
    ? {
        initial: { clipPath: "inset(0 100% 0 0)", x: -8 },
        animate: { clipPath: "inset(0 0% 0 0)", x: 0 },
        transition: { duration: 1, ease, delay: delay + 0.45 },
      }
    : {};
  const icon = `${import.meta.env.BASE_URL}assets/zoneflow-logo-icon.webp`;
  const text = tone === "dark" ? "zf-metal-dark" : "zf-metal-light";
  const sub = tone === "dark" ? "text-muted" : "text-white/70";
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <motion.span className="relative inline-block" {...iconMotion}>
        <img ref={iconRef} src={icon} alt="" className="h-9 w-auto object-contain" />
        <span
          className="zf-icon-shine absolute inset-0"
          style={{ WebkitMaskImage: `url(${icon})`, maskImage: `url(${icon})` }}
          aria-hidden
        />
      </motion.span>
      <motion.span className="flex flex-col leading-none" {...textMotion}>
        <span className={`zf-wordmark text-[23px] leading-[1.05] ${text}`}>ZoneFlow</span>
        <span className={`mt-1 text-[10px] font-medium tracking-[0.02em] ${sub}`}>{subtitle}</span>
      </motion.span>
    </span>
  );
};
