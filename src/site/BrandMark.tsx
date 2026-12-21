import React from "react";

/**
 * Simbol burung ZoneFlow sebagai ikon kecil (pengganti ikon pesawat generik).
 * Warnanya mengikuti `currentColor`, jadi bisa diwarnai dengan kelas text-*.
 */
export const BrandMark: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => {
  const icon = `${import.meta.env.BASE_URL}assets/zoneflow-logo-icon.webp`;
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        WebkitMaskImage: `url(${icon})`,
        maskImage: `url(${icon})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
};
