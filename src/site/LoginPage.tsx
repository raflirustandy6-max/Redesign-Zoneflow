import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, LockKeyhole, UserRound } from "lucide-react";
import { Brand } from "./Brand";
import { mascotSrc } from "./Elzo";
import { DEMO_ACCOUNT, verifyTechnician } from "./auth";

interface LoginPageProps {
  onSuccess: (displayName: string, role: string) => void;
  onBack: () => void;
}

const ease = [0.22, 1, 0.36, 1] as const;
const photo = (name: string) => `${import.meta.env.BASE_URL}assets/photos/${name}`;

/**
 * Maskot Elzo yang duduk menunggangi pesawat, melambai dengan mata tersenyum.
 * Saat kata sandi salah, Elzo berubah marah dan meminta pengguna login ulang.
 */
const ElzoRider: React.FC<{ className: string; delay: number; angry: boolean; shakeKey: number; bubbleClassName: string }> = ({
  className,
  delay,
  angry,
  shakeKey,
  bubbleClassName,
}) => (
  <motion.div
    initial={{ opacity: 0, y: -40, scale: 0.6 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ type: "spring", stiffness: 260, damping: 14, delay }}
    className={`absolute origin-bottom ${className}`}
  >
    <motion.div
      key={shakeKey}
      animate={angry ? { x: [0, -7, 7, -5, 5, -2, 0] } : { x: 0 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      <motion.div
        animate={angry ? { y: [0, -2, 0], rotate: [0, 1.5, 0] } : { y: [0, -4, 0], rotate: [0, -2, 0] }}
        transition={{ duration: angry ? 0.7 : 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="relative origin-bottom will-change-transform"
      >
        {/* Elzo bergerak di lapisan GPU sendiri sehingga foto pesawat besar di belakangnya
            tidak perlu digambar ulang setiap frame; bayangan ada di bagian yang diam. */}
        <div className="relative drop-shadow-[0_8px_8px_rgba(20,28,71,0.25)]">
        <motion.img
          src={mascotSrc("elzo-naik-pesawat.svg")}
          alt={angry ? "" : "Elzo, maskot elang ZoneFlow, duduk menunggangi pesawat sambil melambaikan sayap"}
          animate={{ opacity: angry ? 0 : 1 }}
          transition={{ duration: 0.2 }}
          className="block w-full h-auto"
        />
        <motion.img
          src={mascotSrc("elzo-marah-naik-pesawat.svg")}
          alt={angry ? "Elzo marah karena kata sandi salah" : ""}
          initial={false}
          animate={{ opacity: angry ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 w-full h-auto"
        />
        </div>
      </motion.div>
    </motion.div>
    <AnimatePresence>
      {angry && (
        <motion.div
          key={`bubble-${shakeKey}`}
          role="alert"
          initial={{ opacity: 0, scale: 0.6, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.15 }}
          className={`absolute w-max rounded-2xl bg-white text-ink font-semibold leading-snug shadow-[0_12px_28px_-10px_rgba(20,28,71,0.45)] border-2 border-[#F3B4B4] origin-bottom-left ${bubbleClassName}`}
        >
          Hei! Kata sandinya salah.
          <br />
          Login ulang dengan benar, ya!
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onBack }) => {
  const [tab, setTab] = useState<"masuk" | "bantuan">("masuk");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [angryTries, setAngryTries] = useState(0);
  const [angry, setAngry] = useState(false);
  const [busy, setBusy] = useState(false);
  const shake = useAnimationControls();

  // Elzo marah hanya sebentar, lalu kembali tersenyum.
  useEffect(() => {
    if (!angry) return;
    const t = window.setTimeout(() => setAngry(false), 5000);
    return () => window.clearTimeout(t);
  }, [angry, angryTries]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setAngry(false);
    if (!username.trim() || !password) {
      setError("Isi nama pengguna dan kata sandi terlebih dahulu.");
      shake.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } });
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 650));
    if (verifyTechnician(username, password)) {
      onSuccess(DEMO_ACCOUNT.displayName, DEMO_ACCOUNT.role);
    } else {
      setBusy(false);
      setError("Nama pengguna atau kata sandi salah.");
      setAngry(true);
      setAngryTries((n) => n + 1);
      shake.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } });
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#C9D5E2] via-[#DDE5EE] to-[#B7C6D8] p-3 sm:p-6 lg:p-8 flex items-center justify-center text-ink">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease }}
        className="relative w-full max-w-[1320px] min-h-[calc(100vh-24px)] sm:min-h-[calc(100vh-48px)] lg:min-h-[min(860px,calc(100vh-64px))] rounded-[26px] overflow-hidden bg-[#E2E9F1] shadow-[0_40px_80px_-40px_rgba(20,28,71,0.55)]"
      >
        {/* Foto langit (Foto 3, awan biru) dengan tepi gelombang aslinya; pesawat di lapisan terpisah */}
        <div className="absolute inset-y-0 -right-[6px] hidden lg:block" style={{ aspectRatio: "1676 / 1956" }}>
          <motion.img
            src={photo("login-sky.webp")}
            alt=""
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.1, ease }}
            className="absolute inset-0 w-full h-full"
          />
          <motion.div
            initial={{ opacity: 0, x: "22%", y: "-4%" }}
            animate={{ opacity: 1, x: "0%", y: "0%" }}
            transition={{ duration: 1.8, delay: 0.35, ease }}
            className="absolute inset-0 z-[5] pointer-events-none"
          >
            <motion.div
              animate={{ y: [0, -12, 0], rotate: [0, -0.8, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-full h-full will-change-transform"
            >
              <img
                src={photo("login-plane.webp")}
                alt="Pesawat penumpang terbang di atas awan pada siang hari"
                className="w-full h-full drop-shadow-[0_30px_28px_rgba(20,28,71,0.28)]"
              />
              <ElzoRider className="left-[20.7%] top-[26.9%] w-[24%]" delay={1.6} angry={angry} shakeKey={angryTries} bubbleClassName="left-[86%] top-[4%] px-4 py-3 text-sm" />
            </motion.div>
          </motion.div>
        </div>

        {/* Versi ponsel & tablet: panel langit di atas dengan pesawat utuh melintas */}
        <div className="lg:hidden relative h-[44vh] min-h-[290px] max-h-[460px] sm:h-[48vh] overflow-hidden">
          <motion.img
            src={photo("login-sky-mobile.webp")}
            alt=""
            initial={{ scale: 1.12, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease }}
            className="absolute inset-0 w-full h-full object-cover object-[50%_45%]"
          />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-brand-900/45 to-transparent" />
          <motion.div
            initial={{ opacity: 0, x: "30%", y: "-6%" }}
            animate={{ opacity: 1, x: "0%", y: "0%" }}
            transition={{ duration: 1.6, delay: 0.3, ease }}
            className="absolute right-[-7%] sm:right-[-3%] top-[30%] sm:top-[24%] w-[100%] sm:w-[92%] pointer-events-none"
          >
            <motion.div
              animate={{ y: [0, -8, 0], rotate: [0, -0.8, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative will-change-transform"
            >
              <img
                src={photo("login-plane-mobile.webp")}
                alt="Pesawat penumpang terbang di atas awan pada siang hari"
                className="block w-full h-auto drop-shadow-[0_22px_20px_rgba(20,28,71,0.3)]"
              />
              <ElzoRider className="left-[16.3%] top-[-15.2%] w-[18%]" delay={1.5} angry={angry} shakeKey={angryTries} bubbleClassName="left-[88%] top-[2%] px-3 py-2 text-[11px] sm:text-xs" />
            </motion.div>
          </motion.div>
          {/* Tepi gelombang seperti Foto 3, di bawah panel */}
          <svg viewBox="0 0 400 48" preserveAspectRatio="none" className="absolute -bottom-px left-0 w-full h-12 text-[#E2E9F1]" aria-hidden>
            <path d="M0 30 C 70 6, 140 46, 210 26 S 340 2, 400 22 L400 48 L0 48 Z" fill="currentColor" />
          </svg>
        </div>

        {/* Kembali ke beranda */}
        <button
          onClick={onBack}
          className="absolute top-4 right-4 sm:top-8 sm:right-10 z-20 inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-medium cursor-pointer transition-colors text-white bg-white/20 hover:bg-white/30 border border-white/30 backdrop-blur"
        >
          <ArrowLeft className="w-4 h-4" /> Beranda
        </button>

        {/* Konten kiri */}
        <div className="relative z-10 lg:min-h-[inherit] flex flex-col px-6 sm:px-12 lg:px-16 -mt-2 lg:mt-0 pt-2 lg:pt-9 pb-10 w-full sm:max-w-[600px] sm:mx-auto lg:mx-0 lg:max-w-none lg:w-[50%]">
          <button onClick={onBack} className="self-start cursor-pointer" aria-label="Kembali ke beranda">
            <Brand subtitle="Ruang Kendali Teknisi" animated delay={0.25} />
          </button>

          <div className="mt-7 sm:mt-10 lg:mt-[9vh]">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease }}
              className="text-[22px] sm:text-[26px] font-light tracking-[-0.01em]"
            >
              Satu Kabin, Banyak Kemungkinan
            </motion.p>
            <h1 className="mt-2 font-display uppercase leading-[0.92] tracking-[0.005em] text-[48px] sm:text-[72px] lg:text-[88px]">
              {["Masuk ke", "Ruang Teknisi"].map((line, i) => (
                <span key={line} className="block overflow-hidden">
                  <motion.span
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, delay: 0.35 + i * 0.12, ease }}
                    className={`block ${i === 0 ? "text-brand-800" : "text-brand-500"}`}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease }}
            className="mt-8 lg:mt-10 w-full max-w-[420px]"
          >
            <div className="flex gap-1">
              {(
                [
                  ["masuk", "Masuk"],
                  ["bantuan", "Akun Demo"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`relative px-6 h-10 rounded-t-xl text-[13px] font-medium cursor-pointer transition-colors ${
                    tab === id ? "bg-white text-brand-600" : "bg-white/50 text-muted hover:text-ink"
                  }`}
                >
                  {label}
                  {tab === id && <motion.i layoutId="login-tab" className="absolute left-5 right-5 top-0 h-[3px] rounded-b bg-brand-500" />}
                </button>
              ))}
            </div>

            <motion.div animate={shake} className="rounded-b-2xl rounded-tr-2xl bg-white p-6 shadow-[0_24px_48px_-28px_rgba(20,28,71,0.45)]">
              {tab === "masuk" ? (
                <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
                  <label className="block">
                    <span className="sr-only">Nama pengguna</span>
                    <span className="flex items-center gap-3 h-12 px-4 rounded-xl bg-mist border border-transparent focus-within:border-brand-300 focus-within:bg-white transition-colors">
                      <UserRound className="w-4 h-4 text-brand-500 shrink-0" />
                      <input
                        id="login-username"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setAngry(false);
                        }}
                        placeholder="Nama pengguna"
                        className="flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-muted/80"
                      />
                    </span>
                  </label>
                  <label className="block">
                    <span className="sr-only">Kata sandi</span>
                    <span className="flex items-center gap-3 h-12 px-4 rounded-xl bg-mist border border-transparent focus-within:border-brand-300 focus-within:bg-white transition-colors">
                      <LockKeyhole className="w-4 h-4 text-brand-500 shrink-0" />
                      <input
                        id="login-password"
                        type={showPw ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setAngry(false);
                        }}
                        placeholder="Kata sandi"
                        className="flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-muted/80"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        aria-label={showPw ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                        className="text-muted hover:text-ink cursor-pointer"
                      >
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </span>
                  </label>

                  {error && (
                    <p role="alert" className="text-[13px] text-rose-600 -mt-1">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="mt-2 h-12 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-80 text-white text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {busy ? "Memeriksa akun..." : "Masuk ke Panel Teknisi"}
                  </button>
                </form>
              ) : (
                <div className="text-sm">
                  <p className="text-muted leading-relaxed">Gunakan akun berikut untuk mencoba panel teknisi pada prototipe ini.</p>
                  <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 rounded-xl bg-mist p-4">
                    <dt className="text-muted">Nama pengguna</dt>
                    <dd className="font-medium">{DEMO_ACCOUNT.username}</dd>
                    <dt className="text-muted">Kata sandi</dt>
                    <dd className="font-medium">{DEMO_ACCOUNT.password}</dd>
                  </dl>
                  <button
                    onClick={() => {
                      setUsername(DEMO_ACCOUNT.username);
                      setPassword(DEMO_ACCOUNT.password);
                      setTab("masuk");
                    }}
                    className="mt-4 w-full h-11 rounded-xl border border-brand-200 text-brand-600 hover:bg-brand-50 font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <KeyRound className="w-4 h-4" /> Isi Otomatis
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>

        </div>
      </motion.div>
    </div>
  );
};
