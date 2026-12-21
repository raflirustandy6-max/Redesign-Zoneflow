import React, { useEffect, useRef } from "react";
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

/**
 * Kilau logam yang menyapu logo: berjalan 1,5 detik lalu berhenti, diulang tiap 5,5 detik.
 * Di antara kilau, browser tidak mengerjakan apa pun untuk logo (dulu animasi CSS tanpa henti
 * membuat logo digambar ulang di setiap frame, ±25% kerja prosesor HP di halaman teknisi).
 */
function useLogoShine(textRef: React.RefObject<HTMLElement | null>, shineRef: React.RefObject<HTMLElement | null>, shineText: boolean) {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const opts: KeyframeAnimationOptions = { duration: 1540, easing: "ease-in-out" };
    const run = () => {
      if (document.hidden) return;
      if (shineText) textRef.current?.animate?.([{ backgroundPosition: "160% 0, 0 0" }, { backgroundPosition: "-60% 0, 0 0" }], opts);
      shineRef.current?.animate?.([{ backgroundPosition: "160% 0" }, { backgroundPosition: "-60% 0" }], opts);
    };
    let iv = 0;
    const first = window.setTimeout(() => {
      run();
      iv = window.setInterval(run, 5500);
    }, 600);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(iv);
    };
  }, [shineText, textRef, shineRef]);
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
  const textRef = useRef<HTMLSpanElement>(null);
  const shineRef = useRef<HTMLSpanElement>(null);
  useLogoShine(textRef, shineRef, tone === "dark");
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <motion.span className="relative inline-block" {...iconMotion}>
        <img ref={iconRef} src={icon} alt="" className="h-9 w-auto object-contain" />
        <span
          ref={shineRef}
          className="zf-icon-shine absolute inset-0"
          style={{ WebkitMaskImage: `url(${icon})`, maskImage: `url(${icon})` }}
          aria-hidden
        />
      </motion.span>
      <motion.span className="flex flex-col leading-none" {...textMotion}>
        <span ref={textRef} className={`zf-wordmark text-[23px] leading-[1.05] ${text}`}>ZoneFlow</span>
        <span className={`mt-1 text-[10px] font-medium tracking-[0.02em] ${sub}`}>{subtitle}</span>
      </motion.span>
    </span>
  );
};
