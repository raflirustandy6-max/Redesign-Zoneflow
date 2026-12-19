import { useEffect } from "react";

/**
 * Memberi animasi "muncul dari bawah" pada setiap blok utama halaman teknisi
 * saat blok itu masuk layar. Blok = anak langsung dari elemen akar view.
 */
export function useScrollReveal(container: React.RefObject<HTMLElement | null>, deps: unknown[]) {
  useEffect(() => {
    const host = container.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Lewati banner foto (punya animasi sendiri), lalu ambil blok dari setiap view.
    const roots = (Array.from(host.children) as HTMLElement[]).filter((el) => !el.hasAttribute("data-hero"));
    const blocks = roots.flatMap((r) => Array.from(r.children) as HTMLElement[]);
    if (!blocks.length) return;
    blocks.forEach((el) => {
      if (!el.classList.contains("zf-in")) el.classList.add("zf-reveal");
    });
    let batch = 0;
    let batchTimer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          el.style.transitionDelay = `${Math.min(batch, 6) * 90}ms`;
          batch += 1;
          el.classList.add("zf-in");
          io.unobserve(el);
        });
        window.clearTimeout(batchTimer);
        batchTimer = window.setTimeout(() => (batch = 0), 120);
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    blocks.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      window.clearTimeout(batchTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
