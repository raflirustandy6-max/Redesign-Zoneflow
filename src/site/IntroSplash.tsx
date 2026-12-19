import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "motion/react";

interface IntroSplashProps {
  /** Elemen logo di navbar, tujuan akhir logo intro. */
  targetRef: React.RefObject<HTMLElement | null>;
  onDone: () => void;
}

const ICON_H = 96; // tinggi ikon intro (px); ikon navbar 36px
const WORD = "ZoneFlow";
const ease = [0.22, 1, 0.36, 1] as const;

/** Durasi total intro (detik). Dipakai landing page untuk menunda animasi hero. */
export const INTRO_DURATION = 3.1;

/**
 * Intro logo: ikon muncul berkilau di tengah, tulisan ZoneFlow terungkap huruf
 * demi huruf, lalu logo mengecil dan berpindah tepat ke posisi logo navbar
 * sementara latar gelap memudar memperlihatkan halaman.
 */
export const IntroSplash: React.FC<IntroSplashProps> = ({ targetRef, onDone }) => {
  const icon = `${import.meta.env.BASE_URL}assets/zoneflow-logo-icon.png`;
  const groupRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);
  const group = useAnimationControls();
  const iconCtl = useAnimationControls();
  const bg = useAnimationControls();
  const [textDark, setTextDark] = useState(false);

  // Geser ikon ke tengah selama tulisan belum muncul.
  useLayoutEffect(() => {
    const w = wordRef.current?.offsetWidth ?? 0;
    setShift(w / 2 + 14);
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await document.fonts?.ready;
      const w = wordRef.current?.offsetWidth ?? 0;
      const s = w / 2 + 14;
      setShift(s);
      iconCtl.set({ x: s });
      await wait(1000);
      if (cancelled) return;
      // Fase 2: ikon bergeser ke kiri, huruf-huruf muncul.
      iconCtl.start({ x: 0, transition: { duration: 0.75, ease } });
      await wait(1250);
      if (cancelled) return;
      // Fase 3: logo pindah ke navbar.
      const g = groupRef.current;
      const t = targetRef.current;
      if (g && t) {
        const from = g.getBoundingClientRect();
        const to = t.getBoundingClientRect();
        const scale = to.height / ICON_H;
        group.start({
          x: to.left - from.left,
          y: to.top - from.top,
          scale,
          transition: { duration: 0.85, ease: [0.65, 0, 0.35, 1] },
        });
      }
      setTextDark(true);
      document.documentElement.classList.remove("zf-intro");
      bg.start({ opacity: 0, transition: { duration: 0.75, delay: 0.15, ease: "easeOut" } });
      await wait(900);
      if (!cancelled) onDone();
    })();
    return () => {
      cancelled = true;
    };
  }, [bg, group, iconCtl, onDone, targetRef]);

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none" aria-hidden>
      <motion.div
        animate={bg}
        initial={{ opacity: 1 }}
        className="absolute inset-0 pointer-events-auto"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 42%, #24316F 0%, #141C47 42%, #0A0F2A 100%)",
        }}
      >
        <div className="absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(156,196,234,0.18),transparent)]" />
      </motion.div>

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          ref={groupRef}
          animate={group}
          style={{ transformOrigin: "0 0" }}
          className="flex items-center gap-[27px]"
        >
          {/* Ikon + kilau logam */}
          <motion.div
            animate={iconCtl}
            initial={{ x: shift }}
            className="relative shrink-0"
            style={{ height: ICON_H, width: ICON_H * (496 / 386) }}
          >
            <motion.img
              src={icon}
              alt=""
              initial={{ opacity: 0, scale: 0.72, filter: "blur(14px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.15, ease }}
              className="absolute inset-0 w-full h-full object-contain"
            />
            <motion.div
              initial={{ backgroundPosition: "-150% 0" }}
              animate={{ backgroundPosition: "250% 0" }}
              transition={{ duration: 1.1, delay: 0.55, ease: "easeInOut" }}
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.85) 50%, transparent 65%)",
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
          </motion.div>

          {/* Tulisan ZoneFlow, huruf demi huruf: perak di latar gelap, lalu gelap saat mendarat di navbar */}
          <span ref={wordRef} className="relative flex zf-wordmark text-[61px] leading-none">
            {WORD.split("").map((ch, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.55, delay: 1.05 + i * 0.055, ease }}
                className="relative inline-block"
              >
                <span className="zf-metal-light transition-opacity duration-700" style={{ opacity: textDark ? 0 : 1 }}>
                  {ch}
                </span>
                <span
                  className="zf-metal-dark absolute inset-0 transition-opacity duration-700"
                  style={{ opacity: textDark ? 1 : 0, animation: "none" }}
                  aria-hidden
                >
                  {ch}
                </span>
              </motion.span>
            ))}
          </span>
        </motion.div>
      </div>
    </div>
  );
};
