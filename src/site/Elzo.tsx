import React from "react";
import { motion, useReducedMotion } from "motion/react";

/** Aset maskot Elzo (SVG di public/assets/mascot). */
export const mascotSrc = (name: string) => `${import.meta.env.BASE_URL}assets/mascot/${name}`;

type StatusPose = "terbang" | "kosong" | "rayakan";

const POSE_FILE: Record<StatusPose, string> = {
  terbang: "elzo-terbang.svg",
  kosong: "elzo-kosong.svg",
  rayakan: "elzo-rayakan.svg",
};

const POSE_ALT: Record<StatusPose, string> = {
  terbang: "Elzo terbang menunggu simulasi selesai",
  kosong: "Elzo memegang boarding pass",
  rayakan: "Elzo melompat merayakan hasil",
};

/** Gelembung ucapan Elzo. */
export const ElzoBubble: React.FC<{ children: React.ReactNode; className?: string; delay?: number; tone?: "light" | "glass" }> = ({
  children,
  className = "",
  delay = 0.5,
  tone = "light",
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.7, y: 8 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ type: "spring", stiffness: 360, damping: 20, delay }}
    className={`rounded-2xl px-4 py-3 text-sm font-semibold leading-snug ${
      tone === "glass"
        ? "bg-white text-[#1F2B68] shadow-[0_12px_28px_-12px_rgba(10,16,50,0.6)]"
        : "bg-white text-[#1F2B68] border-2 border-[#DCE6F7] shadow-[0_12px_28px_-14px_rgba(20,28,71,0.45)]"
    } ${className}`}
  >
    {children}
  </motion.div>
);

/**
 * Elzo dengan pesan singkat, diletakkan di ruang kosong (bukan menimpa teks):
 * simulasi berjalan, hasil masih kosong, atau merayakan metode tercepat.
 */
export const ElzoStatus: React.FC<{
  pose: StatusPose;
  message: React.ReactNode;
  className?: string;
  imgClassName?: string;
  bubbleTone?: "light" | "glass";
}> = ({ pose, message, className = "", imgClassName = "w-40 sm:w-48", bubbleTone = "light" }) => {
  const reduce = useReducedMotion();
  const loop =
    pose === "terbang"
      ? { animate: { x: [-14, 14, -14], y: [3, -8, 3], rotate: [-3, 2, -3] }, transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" as const } }
      : pose === "rayakan"
        ? { animate: { y: [0, 0, -22, 0, 0], scaleY: [1, 0.92, 1.04, 0.95, 1] }, transition: { duration: 1.1, repeat: Infinity, ease: "easeInOut" as const } }
        : { animate: { y: [0, -8, 0] }, transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" as const } };

  return (
    <div className={`flex items-center justify-center gap-1 sm:gap-2 ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.6 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }}
        className={`shrink-0 ${imgClassName}`}
      >
        <motion.img
          src={mascotSrc(POSE_FILE[pose])}
          alt={POSE_ALT[pose]}
          {...(reduce ? {} : loop)}
          className="block w-full h-auto origin-bottom drop-shadow-[0_10px_12px_rgba(20,28,71,0.22)]"
        />
      </motion.div>
      <ElzoBubble tone={bubbleTone} className="max-w-[230px]">
        {message}
      </ElzoBubble>
    </div>
  );
};

/**
 * Tombol bantuan "Tanya Elzo" yang melayang di pojok kanan bawah panel teknisi.
 * Hanya tampil di layar lebar (xl), tempat ada ruang kosong di samping konten sehingga tidak menutupi teks;
 * di layar kecil panduan tetap bisa dibuka lewat tombol info di header.
 */
export const ElzoHelperButton: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Tanya Elzo: buka panduan ZoneFlow"
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.8 }}
      className="group fixed right-5 bottom-5 z-40 hidden xl:flex flex-col items-center gap-1.5 cursor-pointer"
    >
      <span className="hidden sm:block rounded-xl bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1F2B68] shadow-[0_8px_18px_-8px_rgba(20,28,71,0.45)] border border-[#DCE6F7] transition-transform group-hover:-translate-y-0.5">
        Tanya Elzo
      </span>
      <span className="block w-[52px] h-[52px] sm:w-16 sm:h-16 rounded-full overflow-hidden border-[3px] border-white bg-[radial-gradient(circle_at_35%_30%,#8ACDFB,#3BA3F0_60%,#1E7FD2)] shadow-[0_10px_24px_-6px_rgba(20,40,90,0.45)] transition-transform group-hover:scale-105 group-active:scale-95">
        <motion.img
          src={mascotSrc("elzo-kepala.svg")}
          alt=""
          animate={reduce ? undefined : { y: [0, -3, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="block w-full h-full"
        />
      </span>
    </motion.button>
  );
};
