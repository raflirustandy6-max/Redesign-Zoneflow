import React, { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Armchair,
  Dna,
  Gauge,
  LayoutGrid,
  Luggage,
  Plane,
  Rows3,
  Shuffle,
  Users,
} from "lucide-react";
import { Brand } from "./Brand";
import { IntroSplash, INTRO_DURATION } from "./IntroSplash";
import { CabinSeatMap } from "./CabinSeatMap";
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
  
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="bg-white text-ink antialiased">
      {intro && <IntroSplash targetRef={brandRef} onDone={finishIntro} />}
      {/* Bilah utilitas atas (Foto 1) */}
      <div className="bg-mist text-[13px] text-muted">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 h-11 grid grid-cols-3 items-center">
          <LayoutGrid className="w-4 h-4 text-ink/50" aria-hidden />
          <div className="hidden md:flex justify-center gap-9">
            <button onClick={() => go("cara-kerja")} className="hover:text-ink transition-colors cursor-pointer">Panduan</button>
            <span className="text-ink/70">Prototipe Riset · LOGIKA UI 2026</span>
          </div>
          <div className="col-start-3 flex justify-end gap-8">
            <button onClick={onLogin} className="hover:text-ink transition-colors cursor-pointer">Masuk Teknisi</button>
          </div>
        </div>
      </div>

      {/* Navigasi utama */}
      <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 h-[84px] flex items-center justify-between">
          <button onClick={() => go("beranda")} className="cursor-pointer relative" aria-label="ZoneFlow, ke atas">
            <span className={`transition-opacity duration-300 ${intro ? "opacity-0" : "opacity-100"}`}>
              <Brand iconRef={brandRef} />
            </span>
          </button>
          <nav className="hidden lg:flex items-center gap-11 text-[15px]">
            {NAV.map((n, i) => (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                className={`relative cursor-pointer transition-colors ${i === 0 ? "text-ink font-medium" : "text-muted hover:text-ink"}`}
              >
                {n.label}
                {i === 0 && (
                  <span className="absolute left-1/2 -translate-x-1/2 -bottom-3 flex gap-[3px]">
                    {[0, 1, 2, 3].map((d) => (
                      <i key={d} className="w-[3px] h-[3px] rounded-full bg-ink inline-block" />
                    ))}
                  </span>
                )}
              </button>
            ))}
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
          <div className="relative w-full" style={{ aspectRatio: "716 / 232" }}>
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
              <motion.img
                src={photo("hero-plane.webp")}
                alt="Pesawat penumpang tampak depan saat terbang"
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="w-full h-full object-contain drop-shadow-[0_24px_24px_rgba(20,28,71,0.18)]"
              />
            </motion.div>
          </div>

          {/* Kartu pratinjau simulasi (pengganti kartu pencarian Foto 1) */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: d0 + 0.55, ease }}
            className="relative z-10 -mt-8 sm:-mt-10 mx-auto max-w-[1000px] rounded-[28px] bg-white border border-cloud shadow-[0_30px_60px_-30px_rgba(20,28,71,0.35)] px-6 sm:px-10 pt-6 pb-8"
          >
            <div className="flex justify-center">
              <div className="inline-flex p-1 rounded-full bg-mist overflow-x-auto zf-noscrollbar max-w-full">
                {FLEET.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setTab(f.id)}
                    className={`relative shrink-0 px-5 h-9 rounded-full text-[13px] cursor-pointer transition-colors ${
                      tab === f.id ? "text-white" : "text-muted hover:text-ink"
                    }`}
                  >
                    {tab === f.id && (
                      <motion.span layoutId="hero-tab" className="absolute inset-0 rounded-full bg-brand-500" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                    )}
                    <span className="relative">{SHORT_NAME[f.id]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto] gap-x-6 gap-y-6 items-center">
              {[
                { icon: Plane, label: "Pesawat", value: SHORT_NAME[active.id] },
                { icon: Users, label: "Penumpang", value: `${active.capacity} orang` },
                { icon: Armchair, label: "Susunan Kursi", value: `${active.seatConfiguration} · ${active.nRows} baris` },
                { icon: Luggage, label: "Bawa Bagasi", value: "Atur 0–100%" },
              ].map((f, i) => (
                <div key={f.label} className={`flex items-start gap-3 ${i > 0 ? "lg:border-l lg:border-cloud lg:pl-6" : ""}`}>
                  <span className="mt-0.5 w-9 h-9 rounded-full border border-cloud flex items-center justify-center shrink-0">
                    <f.icon className="w-4 h-4 text-ink/70" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[17px] font-medium leading-tight">{f.label}</span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={active.id + f.label}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25 }}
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
      <section id="tentang" className="bg-mist py-24">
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
                <Plane className="w-5 h-5 text-sky" />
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
              <motion.article
                key={f.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, delay: i * 0.08, ease }}
                onMouseEnter={() => setHoverFleet(f.id)}
                onMouseLeave={() => setHoverFleet(null)}
                className="group relative h-[300px] rounded-[26px] overflow-hidden text-white bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 p-5 flex flex-col"
              >
                <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-sky/20 blur-2xl transition-transform duration-700 group-hover:scale-125" />
                <div className="relative flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-white/70">
                  <span>{f.seatConfiguration} · {f.nRows} baris</span>
                  <span>{f.capacity} kursi</span>
                </div>
                <div className="relative flex-1 flex items-center">
                  <CabinSeatMap
                    rows={f.nRows}
                    left={f.leftSeats}
                    right={f.rightSeats}
                    playing={hoverFleet === f.id || (hoverFleet === null && i === FLEET.length - 1)}
                    className="w-full h-auto"
                  />
                </div>
                <div className="relative flex items-end justify-between gap-3">
                  <div>
                    <h3 className="text-[19px] font-medium leading-tight">{SHORT_NAME[f.id]}</h3>
                    <p className="text-[13px] text-white/70 mt-1">{SUBTITLE[f.id]}</p>
                  </div>
                  <button
                    onClick={onLogin}
                    aria-label={`Simulasikan ${SHORT_NAME[f.id]}`}
                    className="w-10 h-10 rounded-full border border-white/50 flex items-center justify-center shrink-0 cursor-pointer transition-all group-hover:bg-white group-hover:text-brand-700"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.article>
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
            src={photo("clouds-sea.webp")}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
          <motion.div
            initial={{ x: "35%", opacity: 0 }}
            whileInView={{ x: "0%", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2.2, ease }}
            className="absolute right-[-6%] top-[14%] w-[58%] hidden md:block z-[1]"
          >
            <motion.img
              src={photo("plane-side.webp")}
              alt="Pesawat penumpang terbang di atas awan"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-auto drop-shadow-[0_24px_24px_rgba(20,28,71,0.25)]"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900/95 via-brand-800/65 to-transparent" />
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
            <img src={photo("clouds-sea.webp")} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <img src={photo("plane-side.webp")} alt="" className="absolute left-[6%] top-[18%] w-[96%] h-auto" />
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

      <footer className="border-t border-cloud">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <Brand />
          <nav className="flex flex-wrap justify-center gap-8 text-sm text-muted">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => go(n.id)} className="hover:text-ink cursor-pointer transition-colors">{n.label}</button>
            ))}
          </nav>
          <span className="text-xs text-muted">© 2026 ZoneFlow · Prototipe riset LOGIKA UI 2026</span>
        </div>
      </footer>
    </div>
  );
};
