import React from "react";
import { motion } from "motion/react";

/**
 * Garis warna di bawah menu navbar saat kursor diarahkan.
 * layoutId membuat garis meluncur dari menu satu ke menu lain,
 * dan gradasinya terus bergerak (kelas .zf-nav-line di index.css).
 */
export const NavUnderline: React.FC<{ layoutId: string }> = ({ layoutId }) => (
  <motion.span
    layoutId={layoutId}
    initial={{ opacity: 0, scaleX: 0.3 }}
    animate={{ opacity: 1, scaleX: 1 }}
    exit={{ opacity: 0 }}
    transition={{ type: "spring", stiffness: 420, damping: 34 }}
    className="zf-nav-line pointer-events-none absolute -left-1 -right-1 -bottom-1.5 h-[3px] rounded-full"
    aria-hidden
  />
);
