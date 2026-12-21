import React from "react";
import { motion } from "motion/react";

const photo = (name: string) => `${import.meta.env.BASE_URL}assets/photos/${name}`;
const ease = [0.22, 1, 0.36, 1] as const;

type Props = {
  step: 1 | 2 | 3;
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  aside?: React.ReactNode;
  /** Foto pesawat di sisi kanan banner. */
  plane?: "side" | "climb" | "cruise";
};

/**
 * Banner foto di atas setiap halaman teknisi, memakai foto awan & pesawat yang sama
 * dengan landing page supaya seluruh website terasa satu kesatuan.
 */
export const PageHero: React.FC<Props> = ({ step, eyebrow, title, description, aside, plane = "side" }) => (
  <section data-hero className="px-5 sm:px-6 lg:px-8 pt-6">
    <div className="relative mx-auto max-w-[1216px] rounded-[28px] overflow-hidden bg-brand-900 text-white min-h-[210px]">
      <motion.img
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.8, ease }}
        src={photo("clouds-sea.webp")}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
      <motion.div
        initial={{ x: "40%", opacity: 0 }}
        animate={{ x: "0%", opacity: 1 }}
        transition={{ duration: 1.9, ease, delay: 0.1 }}
        className={`absolute hidden md:block z-[1] ${
          plane === "climb"
            ? "right-[5%] top-[6%] w-[31%]"
            : plane === "cruise"
              ? "right-[2%] top-[22%] w-[46%]"
              : "right-[-4%] top-[8%] w-[44%]"
        }`}
      >
        {/* Gerak di pembungkus (lapisan GPU), bayangan di gambar yang diam agar tidak digambar ulang tiap frame. */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="will-change-transform"
        >
          <img
            src={photo({ climb: "plane-climb.webp", cruise: "plane-cruise.webp", side: "plane-side.webp" }[plane])}
            alt=""
            decoding="async"
            className="block w-full h-auto drop-shadow-[0_24px_24px_rgba(20,28,71,0.25)]"
          />
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-brand-900/95 via-brand-800/70 to-brand-900/10" />

      <div className="relative z-[2] px-7 sm:px-10 py-9 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.15 }}
          className="flex items-center gap-3"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 backdrop-blur px-3 py-1 text-[11px] tracking-[0.14em] uppercase text-white/85">
            <span className="font-semibold text-sky">0{step}</span>
            <span className="w-px h-3 bg-white/25" />
            {eyebrow}
          </span>
          <span className="hidden sm:flex items-center gap-1.5" aria-label={`Langkah ${step} dari 3`}>
            {[1, 2, 3].map((n) => (
              <motion.span
                key={n}
                initial={{ width: 8 }}
                animate={{ width: n === step ? 26 : 8 }}
                transition={{ duration: 0.6, ease, delay: 0.35 }}
                className={`h-2 rounded-full ${n <= step ? "bg-sky" : "bg-white/25"}`}
              />
            ))}
          </span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease, delay: 0.25 }}
          className="mt-4 text-[30px] sm:text-[40px] leading-[1.06] tracking-[-0.03em] font-medium"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease, delay: 0.4 }}
          className="mt-3 text-sm sm:text-[15px] text-white/75 max-w-xl leading-relaxed"
        >
          {description}
        </motion.p>
        {aside && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.55 }}
            className="mt-5 flex flex-wrap gap-2"
          >
            {aside}
          </motion.div>
        )}
      </div>
    </div>
  </section>
);

export const HeroChip: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 backdrop-blur px-3.5 py-1.5 text-xs">
    <span className="text-white/60">{label}</span>
    <span className="font-semibold text-white">{value}</span>
  </span>
);
