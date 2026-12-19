import React from "react";
import { motion } from "motion/react";

/**
 * Garis tebal berwarna di bawah menu navbar: menandai menu yang dipilih,
 * dan ikut meluncur ke menu yang sedang diarahkan kursor.
 * layoutId membuat garis meluncur dari menu satu ke menu lain,
 * dan gradasinya terus bergerak (kelas .zf-nav-line di index.css).
 */
export const NavUnderline: React.FC<{ layoutId: string }> = ({ layoutId }) => (
  <motion.span
    layoutId={layoutId}
    initial={{ opacity: 0, scaleX: 0.2 }}
    animate={{ opacity: 1, scaleX: 1 }}
    transition={{ type: "spring", stiffness: 420, damping: 34 }}
    className="zf-nav-line pointer-events-none absolute -left-1.5 -right-1.5 -bottom-2 h-[4px] rounded-full"
    aria-hidden
  />
);
