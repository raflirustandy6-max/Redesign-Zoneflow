import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Armchair,
  Dna,
  Gauge,
  Luggage,
  Rows3,
  Shuffle,
  Check,
  Users,
} from "lucide-react";
import { ElzoBubble, ELZO_SHOW_MS, useElzoVisible } from "./Elzo";
import { ElzoRig } from "./elzo-rig/ElzoRig";
import { BrandMark } from "./BrandMark";
import { Brand } from "./Brand";
import { NavUnderline } from "./NavUnderline";
import { LandingBackdrop } from "./LandingBackdrop";
import { IntroSplash, INTRO_DURATION } from "./IntroSplash";
import { CabinSeatMap } from "./CabinSeatMap";
import { useRipple, RippleLayer } from "./Ripple";
import { AisleSimulation } from "./AisleSimulation";

import { AIRCRAFT_LAYOUTS } from "../simulation/engine";

interface LandingPageProps {
  onLogin: () => void;
}

const INTRO_KEY = "zoneflow_intro_seen_v1";

function shouldPlayIntro(): boolean {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return window.sessionStorage.getItem(INTRO_KEY) !== "1";
  } catch {
    return true;
  }
}


const NAV = [
  { id: "beranda", label: "Beranda" },
  { id: "tentang", label: "Tentang" },
  { id: "armada", label: "Armada" },
  { id: "cara-kerja", label: "Cara Kerja" },
  { id: "keunggulan", label: "Keunggulan" },
];

const ease = [0.22, 1, 0.36, 1] as const;
const photo = (name: string) => `${import.meta.env.BASE_URL}assets/photos/${name}`;

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.8, ease },
};

const Eyebrow: React.FC<{ children: React.ReactNode; tone?: "dark" | "light" }> = ({ children, tone = "dark" }) => (
  <span
    className={`inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.28em] uppercase ${
      tone === "dark" ? "text-ink" : "text-white/85"
    }`}
  >
    {children}
    <i className={`inline-block h-px w-8 ${tone === "dark" ? "bg-ink/40" : "bg-white/50"}`} />
  </span>
);

/* Urutan tab kartu hero: dari kabin terkecil ke terbesar. */
const FLEET = [...AIRCRAFT_LAYOUTS].sort((a, b) => a.capacity - b.capacity);
const SHORT_NAME: Record<string, string> = {
  "atr72-600-72": "ATR 72-600",
  "a220-100-125": "Airbus A220-100",
  "b737-700-144": "Boeing 737-700",
  "b737-800-180": "Boeing 737-800",
};
const SUBTITLE: Record<string, string> = {
  "atr72-600-72": "Turboprop regional",
  "a220-100-125": "Jet regional asimetris",
  "b737-700-144": "Jet lorong tunggal",
  "b737-800-180": "Setara Airbus A320-200",
};

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  const [tab, setTab] = useState(FLEET[FLEET.length - 1].id);
  const [hoverFleet, setHoverFleet] = useState<string | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const selectFleet = useCallback((id: string) => {
    setTab(id);
    setPulseKey((k) => k + 1);
  }, []);
  const [intro, setIntro] = useState(shouldPlayIntro);
  // Hero mulai beranimasi saat logo intro mendarat di navbar.
  const [d0] = useState(() => (shouldPlayIntro() ? INTRO_DURATION - 0.7 : 0));
  const brandRef = useRef<HTMLImageElement>(null);
  const finishIntro = useCallback(() => {
    setIntro(false);
    document.documentElement.classList.remove("zf-intro");
    try {
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* abaikan */
    }
  }, []);
  const active = FLEET.find((f) => f.id === tab)!;

  const { scrollY } = useScroll();
  const heroImgY = useTransform(scrollY, [0, 700], [0, 40]);
  // Pesawat hero hanya "melayang" saat area hero terlihat (hemat kerja saat sudah di-scroll jauh).
  const heroRef = useRef<HTMLDivElement>(null);
  const heroInView = useInView(heroRef, { margin: "100px 0px" });
  // Elzo menyapa sebentar setelah muncul, lalu menghilang agar hero tetap bersih.
  const elzoVisible = useElzoVisible(ELZO_SHOW_MS, (d0 + 1.3) * 1000);
  
  const [hoverNav, setHoverNav] = useState<string | null>(null);
  const [activeNav, setActiveNav] = useState<string>("beranda");
  const go = (id: string) => {
    setActiveNav(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  // Menu aktif mengikuti bagian yang sedang terlihat saat di-scroll.
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setActiveNav(vis.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="relative isolate bg-white text-ink antialiased">
      <LandingBackdrop />
      {intro && <IntroSplash targetRef={brandRef} onDone={finishIntro} />}
      {/* Navigasi utama */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 h-[84px] flex items-center justify-between">
          <button onClick={() => go("beranda")} className="cursor-pointer relative" aria-label="ZoneFlow, ke atas">
            <span className={`transition-opacity duration-300 ${intro ? "opacity-0" : "opacity-100"}`}>
              <Brand iconRef={brandRef} />
            </span>
          </button>
          <nav
            className="hidden lg:flex items-center gap-11 text-[15px]"
            onMouseLeave={() => setHoverNav(null)}
          >
            {NAV.map((n) => {
              const isActive = activeNav === n.id;
              const lineHere = (hoverNav ?? activeNav) === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => go(n.id)}
                  onMouseEnter={() => setHoverNav(n.id)}
                  onFocus={() => setHoverNav(n.id)}
                  onBlur={() => setHoverNav(null)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative py-1 cursor-pointer transition-colors ${
                    isActive || hoverNav === n.id ? "text-ink" : "text-muted"
                  } ${isActive ? "font-medium" : ""}`}
                >
                  {n.label}
                  {lineHere && <NavUnderline layoutId="landing-nav-line" />}
                </button>
              );
            })}
          </nav>
          <button
            onClick={onLogin}
            className="h-11 px-7 rounded-full bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium transition-colors cursor-pointer shadow-[0_8px_20px_-8px_rgba(68,88,186,0.7)]"
          >
            Masuk Teknisi
          </button>
        </div>
      </header>

      {/* HERO (Foto 1) */}
      <section id="beranda" className="relative pt-10 pb-28 overflow-hidden">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: d0, ease }}
          className="text-center font-medium tracking-[-0.035em] leading-[1.04] text-[44px] sm:text-[60px] lg:text-[72px] px-6"
        >
          Atur Boarding Lebih Cepat,
          <br />
          Kabin Lebih Teratur
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: d0 + 0.12, ease }}
          className="mt-5 text-center text-muted text-base sm:text-lg max-w-xl mx-auto px-6"
        >
          ZoneFlow mensimulasikan setiap penumpang di lorong kabin untuk menemukan urutan panggilan boarding tercepat.
        </motion.p>

        <div className="relative mx-auto mt-12 max-w-[1180px] px-4 sm:px-6">
          {/* Bingkai foto Foto 1: proporsi asli 716 × 232, kapsul + pesawat yang keluar bingkai */}
          <div ref={heroRef} className="relative w-full" style={{ aspectRatio: "716 / 232" }}>
            <motion.div
              initial={{ opacity: 0, clipPath: "inset(20% 24% round 999px)" }}
              animate={{ opacity: 1, clipPath: "inset(0% 0% round 999px)" }}
              transition={{ duration: 1.2, delay: d0 + 0.2, ease }}
              className="absolute overflow-hidden rounded-full bg-sky"
              style={{ left: "9.08%", width: "81.7%", top: "4.3%", height: "92.7%" }}
            >
              <motion.img
                src={photo("hero-sky.webp")}
                alt=""
                style={{ y: heroImgY, maxWidth: "none", left: "-11.11%", top: "-4.64%", width: "122.4%", height: "107.9%" }}
                className="absolute object-cover"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 70, scale: 0.82 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.5, delay: d0 + 0.45, ease }}
              className="pointer-events-none absolute inset-0"
            >
              {/* Gerak melayang ada di pembungkus (lapisan GPU sendiri), bayangan di gambar yang diam:
                  bayangan cukup digambar sekali, tidak dihitung ulang setiap frame. */}
              <motion.div
                animate={heroInView ? { y: [0, -7, 0] } : { y: 0 }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="w-full h-full will-change-transform"
              >
                <img
                  src={photo("hero-plane.webp")}
                  alt="Pesawat penumpang tampak depan saat terbang"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-contain drop-shadow-[0_24px_24px_rgba(20,28,71,0.18)]"
                />
              </motion.div>
            </motion.div>

            {/* Maskot Elzo berdiri di atas ujung sayap kiri, melambai menyapa lalu menghilang sendiri */}
            <AnimatePresence>
              {elzoVisible && (
                <motion.div
                  key="elzo-sambut"
                  initial={{ opacity: 0, y: 40, scale: 0.6 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 30, scale: 0.7, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } }}
                  transition={{ type: "spring", stiffness: 240, damping: 14, delay: d0 + 1.3 }}
                  className="pointer-events-none absolute z-[2] left-[-6.5%] top-[-4%] w-[21%] origin-bottom will-change-transform"
                >
                  <ElzoRig
                    startDelayMs={(d0 + 1.3) * 1000}
                    title="Elzo, maskot elang ZoneFlow, melambai menyapa pengunjung"
                    className="block w-full drop-shadow-[0_12px_14px_rgba(20,28,71,0.22)]"
                  />
                </motion.div>
              )}
              {elzoVisible && (
                <motion.div
                  key="elzo-sapa"
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.3 } }}
                  className="hidden xl:block absolute z-[2] left-[-3.8%] top-[-26%] origin-bottom-left"
                >
                  <ElzoBubble delay={d0 + 1.9}>
                    Halo! Aku Elzo. Yuk cari urutan
                    <br />
                    boarding tercepat!
                  </ElzoBubble>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Kartu pratinjau simulasi (pengganti kartu pencarian Foto 1) */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: d0 + 0.55, ease }}
            className="relative z-10 mt-6 sm:mt-8 mx-auto max-w-[1000px] rounded-[28px] bg-white border border-cloud shadow-[0_30px_60px_-30px_rgba(20,28,71,0.35)] px-6 sm:px-10 pt-6 pb-8"
          >
            <div className="flex justify-center">
              <div className="inline-flex p-1 rounded-full bg-mist overflow-x-auto zf-noscrollbar max-w-full">
                {FLEET.map((f) => (
                  <FleetPill key={f.id} label={SHORT_NAME[f.id]} active={tab === f.id} onSelect={() => selectFleet(f.id)} />
                ))}
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto] gap-x-6 gap-y-6 items-center">
              {[
                { icon: BrandMark, label: "Pesawat", value: SHORT_NAME[active.id] },
                { icon: Users, label: "Penumpang", value: `${active.capacity} orang` },
                { icon: Armchair, label: "Susunan Kursi", value: `${active.seatConfiguration} · ${active.nRows} baris` },
                { icon: Luggage, label: "Bawa Bagasi", value: "Atur 0–100%" },
              ].map((f, i) => (
                <div key={f.label} className={`flex items-start gap-3 ${i > 0 ? "lg:border-l lg:border-cloud lg:pl-6" : ""}`}>
                  <span className="relative mt-0.5 w-9 h-9 shrink-0">
                    <motion.span
                      key={active.id + "-ring"}
                      initial={{ scale: 0.6, opacity: 0.9 }}
                      animate={{ scale: 1.9, opacity: 0 }}
                      transition={{ duration: 0.9, delay: i * 0.07, ease }}
                      className="absolute inset-0 rounded-full border-2 border-brand-400"
                    />
                    <motion.span
                      key={active.id + "-icon"}
                      initial={{ scale: 0.7, rotate: -25, backgroundColor: "rgba(68,88,186,1)", color: "#ffffff" }}
                      animate={{ scale: 1, rotate: 0, backgroundColor: "rgba(255,255,255,1)", color: "rgba(20,28,71,0.7)" }}
                      transition={{ type: "spring", stiffness: 380, damping: 16, delay: i * 0.07, backgroundColor: { duration: 0.7, delay: 0.25 + i * 0.07 }, color: { duration: 0.7, delay: 0.25 + i * 0.07 } }}
                      className="absolute inset-0 rounded-full border border-cloud flex items-center justify-center"
                    >
                      <f.icon className="w-4 h-4" />
                    </motion.span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[17px] font-medium leading-tight">{f.label}</span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={active.id + f.label}
                        initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                        transition={{ duration: 0.35, delay: i * 0.06, ease }}
                        className="block text-[13px] text-muted mt-1 truncate"
                      >
                        {f.value}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>
              ))}
              <button
                onClick={onLogin}
                aria-label="Mulai simulasi"
                className="col-span-2 lg:col-span-1 justify-self-center lg:justify-self-end w-14 h-14 rounded-full bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center cursor-pointer transition-colors shadow-[0_12px_24px_-10px_rgba(68,88,186,0.8)]"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* TENTANG (struktur Foto 2) */}
      <section id="tentang" className="relative py-24">
        <motion.div {...reveal} className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="rounded-[36px] bg-white p-6 sm:p-10 lg:p-12 grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-14 items-center shadow-[0_30px_60px_-40px_rgba(20,28,71,0.3)]">
            <div className="lg:pl-4">
              <Eyebrow>Tentang ZoneFlow</Eyebrow>
              <h2 className="mt-5 text-[38px] sm:text-[46px] leading-[1.05] tracking-[-0.03em] font-medium">
                Cara Baru Mengatur <span className="text-brand-500">Boarding</span> Pesawat
              </h2>
              <p className="mt-5 text-muted leading-relaxed max-w-md">
                Penumpang yang saling menunggu di lorong membuat boarding lambat. ZoneFlow menguji berbagai urutan panggilan
                boarding pada kabin yang terisi penuh, lalu merekomendasikan pembagian zona yang paling cepat untuk pesawat
                dan jumlah bagasi kabin yang kamu pilih.
              </p>
              <button onClick={() => go("cara-kerja")} className="mt-8 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 decoration-ink/30 hover:decoration-ink cursor-pointer">
                Lihat Cara Kerjanya <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="relative h-[300px] sm:h-[380px] rounded-[28px] overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 flex items-center px-6 sm:px-10">
              <div className="absolute -left-10 -bottom-20 w-72 h-72 rounded-full bg-sky/25 blur-3xl" />
              <CabinSeatMap rows={30} left={["A", "B", "C"]} right={["D", "E", "F"]} playing className="relative w-full h-auto" />
              <div className="absolute top-5 left-5 inline-flex items-center gap-3 rounded-2xl bg-white/12 backdrop-blur px-4 py-3 text-white border border-white/15">
                <BrandMark className="w-5 h-5 text-sky" />
                <span className="text-sm leading-tight">Kabin<br />Lorong Tunggal</span>
              </div>
              <div className="absolute bottom-5 right-5 rounded-2xl bg-white px-4 py-3 text-ink shadow-lg">
                <span className="block text-[11px] text-muted">Urutan contoh</span>
                <span className="block text-sm font-medium">Jendela → Tengah → Lorong</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ARMADA (Foto 2: "World-Class Private Jets") */}
      <section id="armada" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <motion.div {...reveal} className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>Armada yang Didukung</Eyebrow>
              <h2 className="mt-4 text-[34px] sm:text-[42px] tracking-[-0.03em] font-medium leading-tight">
                Empat Tipe Pesawat <span className="text-brand-500">Lorong Tunggal</span>
              </h2>
            </div>
            <button onClick={onLogin} className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 decoration-ink/30 hover:decoration-ink cursor-pointer">
              Coba Simulasinya <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FLEET.map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, delay: i * 0.08, ease }}
              >
                <FleetCard
                  fleet={f}
                  selected={tab === f.id}
                  pulseKey={pulseKey}
                  playing={hoverFleet === f.id || (hoverFleet === null && tab === f.id)}
                  onHover={(on) => setHoverFleet(on ? f.id : null)}
                  onSelect={() => selectFleet(f.id)}
                  onLogin={onLogin}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BANNER (Foto 2: "Travel in Absolute Luxury") */}
      <section id="cara-kerja" className="px-4 sm:px-6">
        <motion.div {...reveal} className="relative mx-auto max-w-[1320px] rounded-[40px] overflow-hidden min-h-[480px] text-white">
          <motion.img
            initial={{ scale: 1.12 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.8, ease }}
            src={photo("cara-kerja.webp")}
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-[70%_40%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900/95 via-brand-900/75 via-45% to-transparent" />
          <div className="relative z-[2]">
          <div className="relative px-8 sm:px-14 py-14 max-w-2xl">
            <Eyebrow tone="light">Dari Gerbang ke Kursi</Eyebrow>
            <h2 className="mt-5 text-[38px] sm:text-[50px] leading-[1.04] tracking-[-0.03em] font-medium">
              Tiga Langkah Menuju <span className="text-sky">Boarding Tercepat</span>
            </h2>
            <ol className="mt-8 space-y-5">
              {[
                ["Pilih pesawat & bagasi", "Tentukan tipe kabin dan persentase penumpang yang membawa bagasi kabin."],
                ["Jalankan simulasi", "Algoritma genetika mencari pembagian zona terbaik dan membandingkannya dengan 12 metode."],
                ["Lihat rekomendasi", "Dapatkan urutan panggilan boarding, waktu rata-rata, dan animasi pergerakan penumpang."],
              ].map(([t, d], i) => (
                <motion.li
                  key={t}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 + i * 0.12, ease }}
                  className="flex gap-4"
                >
                  <span className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center text-sm shrink-0">{i + 1}</span>
                  <span>
                    <span className="block font-medium">{t}</span>
                    <span className="block text-sm text-white/70 mt-0.5">{d}</span>
                  </span>
                </motion.li>
              ))}
            </ol>
            <button
              onClick={onLogin}
              className="mt-10 h-12 px-7 rounded-full bg-white text-brand-700 hover:bg-brand-50 text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              Mulai Simulasi <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          </div>
        </motion.div>
      </section>

      {/* KEUNGGULAN (Foto 2: "More Than Just a Flight") */}
      <section id="keunggulan" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-[1.25fr_1fr] gap-12 items-center">
          <motion.div {...reveal}>
            <Eyebrow>Mengapa ZoneFlow</Eyebrow>
            <h2 className="mt-4 text-[34px] sm:text-[42px] tracking-[-0.03em] font-medium leading-tight">
              Lebih dari Sekadar <span className="text-brand-500">Simulasi</span>
            </h2>
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4">
              {[
                { icon: Rows3, t: "Simulasi Sel Lorong", d: "Gerak tiap penumpang per 0,4 m" },
                { icon: Dna, t: "Algoritma Genetika", d: "Mencari batas zona terbaik" },
                { icon: Shuffle, t: "Uji Adil (CRN)", d: "Kondisi acak yang sama" },
                { icon: Gauge, t: "12 Metode", d: "Dibandingkan berdampingan" },
              ].map((f, i) => (
                <motion.div
                  key={f.t}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease }}
                  className={`flex flex-col items-center text-center px-3 py-4 ${i > 0 ? "sm:border-l sm:border-cloud" : ""}`}
                >
                  <f.icon className="w-7 h-7 text-ink" strokeWidth={1.4} />
                  <span className="mt-4 text-[15px] font-medium leading-tight">{f.t}</span>
                  <span className="mt-1.5 text-xs text-muted leading-snug">{f.d}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
          <motion.div {...reveal} className="rounded-[30px] bg-mist p-6 sm:p-7">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium">Pratinjau pergerakan penumpang</span>
              <span className="text-[11px] tracking-[0.18em] uppercase text-muted">Ilustrasi</span>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <AisleSimulation />
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA (Foto 2: "Your Next Destination Awaits") */}
      <section className="px-4 sm:px-6 pb-16">
        <motion.div {...reveal} className="relative mx-auto max-w-[1320px] rounded-[32px] overflow-hidden bg-brand-900 text-white grid md:grid-cols-[1fr_1.3fr_auto] items-center">
          <div className="relative h-44 md:h-full min-h-[180px] overflow-hidden">
            <motion.img
              initial={{ scale: 1.15, x: -20 }}
              whileInView={{ scale: 1.02, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 2, ease }}
              src={photo("siap-menguji.webp")}
              alt="Pesawat penumpang terbang menembus langit biru"
              className="absolute inset-0 w-full h-full object-cover object-[12%_55%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-brand-900" />
          </div>
          <div className="px-8 py-8">
            <h2 className="text-[28px] sm:text-[34px] leading-tight tracking-[-0.02em] font-medium">
              Siap Menguji <span className="text-sky">Strategi Boarding?</span>
            </h2>
            <p className="mt-2 text-sm text-white/70 max-w-md">Masuk sebagai teknisi untuk mengatur pesawat, menjalankan simulasi, dan melihat rekomendasi.</p>
          </div>
          <div className="px-8 pb-8 md:pb-0 md:pr-12">
            <button onClick={onLogin} className="h-12 px-7 rounded-full bg-brand-500 hover:bg-brand-400 text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
              Masuk Teknisi <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </section>

    </div>
  );
};

type FleetItem = (typeof FLEET)[number];

/** Pil pilihan pesawat di kartu hero: tekan mengecil, gelombang cahaya, pil aktif meluncur. */
const FleetPill: React.FC<{ label: string; active: boolean; onSelect: () => void }> = ({ label, active, onSelect }) => {
  const { ripples, spawn } = useRipple();
  return (
    <motion.button
      type="button"
      onPointerDown={spawn}
      onClick={onSelect}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      className={`relative shrink-0 px-5 h-9 rounded-full text-[13px] cursor-pointer transition-colors overflow-hidden ${
        active ? "text-white" : "text-muted hover:text-ink"
      }`}
    >
      {active && (
        <motion.span
          layoutId="hero-tab"
          className="absolute inset-0 rounded-full bg-brand-500 shadow-[0_8px_18px_-8px_rgba(68,88,186,0.9)]"
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
        />
      )}
      <RippleLayer ripples={ripples} color={active ? "rgba(255,255,255,0.55)" : "rgba(68,88,186,0.28)"} />
      <motion.span
        key={String(active)}
        initial={active ? { y: 6, opacity: 0 } : false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease }}
        className="relative inline-block"
      >
        {label}
      </motion.span>
    </motion.button>
  );
};

/** Kartu armada: klik untuk memilih, dengan efek tekan, gelombang, kilau, dan cincin terpilih. */
const FleetCard: React.FC<{
  fleet: FleetItem;
  selected: boolean;
  pulseKey: number;
  playing: boolean;
  onHover: (on: boolean) => void;
  onSelect: () => void;
  onLogin: () => void;
}> = ({ fleet: f, selected, pulseKey, playing, onHover, onSelect, onLogin }) => {
  const { ripples, spawn } = useRipple();
  return (
    <motion.article
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onPointerDown={spawn}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.97 }}
      animate={{ scale: selected ? 1 : 0.985 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className={`group relative h-[300px] rounded-[26px] overflow-hidden text-white bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 p-5 flex flex-col cursor-pointer outline-none transition-shadow duration-500 focus-visible:ring-4 focus-visible:ring-sky ${
        selected
          ? "shadow-[0_28px_50px_-22px_rgba(68,88,186,0.95)]"
          : "shadow-[0_18px_40px_-30px_rgba(20,28,71,0.6)]"
      }`}
    >
      <div className={`absolute -right-16 -top-16 w-56 h-56 rounded-full bg-sky/20 blur-2xl transition-transform duration-700 group-hover:scale-125 ${selected ? "scale-150" : ""}`} />

      {/* Kilau yang menyapu kartu saat dipilih */}
      {selected && (
        <motion.span
          key={`shine-${pulseKey}`}
          aria-hidden
          initial={{ x: "-120%" }}
          animate={{ x: "220%" }}
          transition={{ duration: 1.1, ease: [0.45, 0, 0.2, 1] }}
          className="pointer-events-none absolute inset-y-0 -left-1/4 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
      )}

      <RippleLayer ripples={ripples} />

      {/* Cincin terpilih */}
      <AnimatePresence>
        {selected && (
          <motion.span
            aria-hidden
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.45, ease }}
            className="pointer-events-none absolute inset-0 rounded-[26px] ring-2 ring-inset ring-sky/90"
          />
        )}
      </AnimatePresence>

      <div className="relative flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-white/70">
        <span>{f.seatConfiguration} · {f.nRows} baris</span>
        <AnimatePresence mode="wait" initial={false}>
          {selected ? (
            <motion.span
              key="on"
              initial={{ opacity: 0, scale: 0.6, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 460, damping: 20 }}
              className="inline-flex items-center gap-1 rounded-full bg-white text-brand-700 px-2.5 py-1 tracking-[0.12em] font-medium"
            >
              <Check className="w-3 h-3" strokeWidth={3} /> Dipilih
            </motion.span>
          ) : (
            <motion.span key="off" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {f.capacity} kursi
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        key={selected ? `map-${pulseKey}` : "map"}
        initial={selected ? { opacity: 0.4, scale: 0.94 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="relative flex-1 flex items-center"
      >
        <CabinSeatMap rows={f.nRows} left={f.leftSeats} right={f.rightSeats} playing={playing} className="w-full h-auto" />
      </motion.div>

      <div className="relative flex items-end justify-between gap-3">
        <div>
          <h3 className="text-[19px] font-medium leading-tight">{SHORT_NAME[f.id]}</h3>
          <p className="text-[13px] text-white/70 mt-1">{SUBTITLE[f.id]}</p>
        </div>
        <motion.button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onLogin();
          }}
          aria-label={`Simulasikan ${SHORT_NAME[f.id]}`}
          animate={{ rotate: selected ? -45 : 0 }}
          whileTap={{ scale: 0.85 }}
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
          className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors group-hover:bg-white group-hover:text-brand-700 ${
            selected ? "bg-white text-brand-700 border-white" : "border-white/50"
          }`}
        >
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.article>
  );
};
