/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useCallback, useRef, useEffect, Suspense, lazy } from "react";
import { Sidebar, NavTab } from "./components/Sidebar";
import { LinesBackdrop } from "./site/LinesBackdrop";
const loadInfoModal = () => import("./components/InfoModal");
const InfoModal = lazy(() => loadInfoModal().then((m) => ({ default: m.InfoModal })));
import { ElzoHelperButton } from "./site/Elzo";
import { DemoSessionInfo } from "./components/DemoLoginView";
import { LandingPage } from "./site/LandingPage";
import { LoginPage } from "./site/LoginPage";
import { useHashRoute } from "./site/router";
import { PageHero, HeroChip } from "./site/PageHero";
import { LogoTransition } from "./site/LogoTransition";
import { useScrollReveal } from "./site/useScrollReveal";
import { AnimatePresence, motion } from "motion/react";
import { warmUpAzboPyodide } from "./simulation/pyodideClient";

// Halaman panel teknisi dimuat terpisah dari landing agar landing lebih cepat tampil di HP.
// Unduhannya dimulai saat halaman login dibuka (lihat preloadTechnicianViews).
const loadAircraftLayoutView = () => import("./views/AircraftLayoutView");
const loadSimulationView = () => import("./views/SimulationView");
const loadAzboResultsView = () => import("./views/AzboResultsView");
const AircraftLayoutView = lazy(() => loadAircraftLayoutView().then((m) => ({ default: m.AircraftLayoutView })));
const SimulationView = lazy(() => loadSimulationView().then((m) => ({ default: m.SimulationView })));
const AzboResultsView = lazy(() => loadAzboResultsView().then((m) => ({ default: m.AzboResultsView })));
const preloadTechnicianViews = () => {
  void loadAircraftLayoutView();
  void loadSimulationView();
  void loadAzboResultsView();
};
import {
  AIRCRAFT_LAYOUTS,
  BASE_SEED,
  computeDeterministicBaggageCount,
} from "./simulation/aircraftLayouts";
import type { AircraftLayoutConfig } from "./simulation/aircraftLayouts";
import type { AzboOptimizationSummary } from "./simulation/engine";
// Mesin simulasi (besar) baru diunduh saat dibutuhkan, tidak ikut membebani beranda.
const loadEngine = () => import("./simulation/engine");

const DEMO_SESSION_STORAGE_KEY = "zoneflow_demo_session_v3";

export default function App() {
  const [route, navigate] = useHashRoute();
  // 1. State Sesi Login / Akses Demo
  const [demoSession, setDemoSession] = useState<DemoSessionInfo | null>(() => {
    try {
      const saved = window.sessionStorage.getItem(DEMO_SESSION_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as DemoSessionInfo) : null;
    } catch {
      return null;
    }
  });

  // 2. Navigasi 3 Menu Utama: "aircraft" | "simulation" | "results"
  const [activeTab, setActiveTab] = useState<NavTab>("aircraft");
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);

  // 3. State Konfigurasi Pesawat & Persentase Bagasi (Sesuai Blueprint AZBO: 100% Kursi Terisi)
  const [selectedLayout, setSelectedLayout] = useState<AircraftLayoutConfig>(
    AIRCRAFT_LAYOUTS[0]
  );
  // Persentase penumpang membawa bagasi kabin (0 - 100%), default 70%
  const [baggagePercentInput, setBaggagePercentInput] = useState<string>("70");

  // Jumlah penumpang otomatis mengikuti kapasitas layout (100% kursi terisi)
  const passengerCountInput = String(selectedLayout.capacity);

  // Seed deterministik internal untuk reproduksibilitas
  const seed = BASE_SEED;

  const isSubmittingRef = useRef<boolean>(false);
  const viewRef = useRef<HTMLDivElement>(null);
  const [welcome, setWelcome] = useState<string | null>(null);
  // Setelah login, layar transisi logo tampil dulu dengan mulus; panel teknisi (berat)
  // baru disiapkan di belakangnya setelah animasinya berjalan, bukan bersamaan.
  const [panelReady, setPanelReady] = useState(true);
  useEffect(() => {
    if (panelReady) return;
    const t = window.setTimeout(() => setPanelReady(true), 950);
    return () => window.clearTimeout(t);
  }, [panelReady]);
  const [mountedTab, setMountedTab] = useState<string>("");

  // 4. Hasil Evaluasi & Optimasi AZBO V2 dari Mesin Python
  const [azboSummary, setAzboSummary] =
    useState<AzboOptimizationSummary | null>(null);
  const [lastEvaluatedScenarioKey, setLastEvaluatedScenarioKey] =
    useState<string>("");
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationProgressMessage, setEvaluationProgressMessage] =
    useState<string>("");
  const [evaluationProgressPercent, setEvaluationProgressPercent] =
    useState<number>(0);

  // Validasi Persentase Penumpang Membawa Bagasi (0% hingga 100%)
  const baggageError = useMemo((): string | null => {
    const trimmed = baggagePercentInput.trim();
    if (trimmed === "") {
      return "Masukkan persentase penumpang yang membawa bagasi kabin (0% hingga 100%).";
    }
    const pct = Number(trimmed);
    if (Number.isNaN(pct)) {
      return "Persentase penumpang membawa bagasi harus berupa angka (0 hingga 100).";
    }
    if (pct < 0) {
      return "Persentase penumpang membawa bagasi tidak boleh kurang dari 0%.";
    }
    if (pct > 100) {
      return "Persentase penumpang membawa bagasi tidak boleh melebihi 100%.";
    }
    return null;
  }, [baggagePercentInput]);

  // Jumlah penumpang otomatis 100% terisi sehingga selalu valid
  const passengerError: string | null = null;

  // Jumlah orang yang membawa bagasi dihitung secara otomatis: floor(n * (pct/100) + 0.5)
  const computedBaggagePassengerCount = useMemo((): number => {
    if (baggageError) return 0;
    const pct = Number(baggagePercentInput.trim());
    return computeDeterministicBaggageCount(selectedLayout.capacity, pct);
  }, [baggagePercentInput, baggageError, selectedLayout.capacity]);

  const baggageCountInput = String(computedBaggagePassengerCount);

  const currentScenarioKey = useMemo(() => {
    return `${selectedLayout.id}|${selectedLayout.capacity}|${baggagePercentInput.trim()}|${seed}`;
  }, [selectedLayout.id, selectedLayout.capacity, baggagePercentInput, seed]);

  // Menandai apabila pilihan pesawat atau persentase bagasi pada Menu 1 diubah setelah evaluasi terakhir
  const isScenarioDirty =
    azboSummary !== null && lastEvaluatedScenarioKey !== currentScenarioKey;

  // Bertambah setiap kali halaman teknisi (dimuat terpisah) selesai dipasang,
  // agar animasi "muncul saat di-scroll" tetap terpasang pada blok halaman.
  const [viewMountTick, setViewMountTick] = useState(0);
  const bumpViewMount = useCallback(() => setViewMountTick((t) => t + 1), []);
  useScrollReveal(viewRef, [mountedTab, azboSummary, route, demoSession !== null, viewMountTick]);

  // Unduh halaman teknisi sejak halaman login dibuka, dan siapkan mesin simulasi
  // di latar belakang begitu teknisi sudah masuk.
  useEffect(() => {
    if (route === "login" || demoSession) {
      preloadTechnicianViews();
      void loadEngine();
      void loadInfoModal();
    }
    if (demoSession) warmUpAzboPyodide();
  }, [route, demoSession]);

  const handleEnterDemo = (session: DemoSessionInfo) => {
    setDemoSession(session);
    setWelcome(session.operatorName);
    setPanelReady(false);
    navigate("app");
    try {
      window.sessionStorage.setItem(
        DEMO_SESSION_STORAGE_KEY,
        JSON.stringify(session)
      );
    } catch {
      // Abaikan jika sessionStorage dibatasi
    }
  };

  const handleExitDemo = () => {
    setDemoSession(null);
    navigate("landing");
    try {
      window.sessionStorage.removeItem(DEMO_SESSION_STORAGE_KEY);
    } catch {
      // Abaikan
    }
  };

  const handleSelectLayout = (newLayout: AircraftLayoutConfig) => {
    setSelectedLayout(newLayout);
  };

  const handleRunSimulationAndAzbo = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    if (isSubmittingRef.current) {
      return {
        ok: false,
        error: "Simulasi sedang berjalan. Mohon tunggu hingga proses saat ini selesai.",
      };
    }

    if (baggageError) {
      return {
        ok: false,
        error: baggageError,
      };
    }

    const bagPct = Number(baggagePercentInput.trim());
    if (!Number.isFinite(bagPct) || bagPct < 0 || bagPct > 100) {
      return {
        ok: false,
        error:
          "Persentase penumpang membawa bagasi harus berada pada rentang 0% hingga 100%.",
      };
    }

    isSubmittingRef.current = true;
    setIsEvaluating(true);
    setEvaluationProgressMessage("Menyiapkan mesin simulasi Python di browser...");
    setEvaluationProgressPercent(4);

    try {
      const { runAzboV2EvaluationViaBackend } = await loadEngine();
      const summary = await runAzboV2EvaluationViaBackend({
        layout: selectedLayout,
        baggagePercent: bagPct,
        seed,
        onProgress: (msg, pct) => {
          setEvaluationProgressMessage(msg);
          setEvaluationProgressPercent(pct);
        },
      });
      setAzboSummary(summary);
      setLastEvaluatedScenarioKey(currentScenarioKey);
      setIsEvaluating(false);
      isSubmittingRef.current = false;
      return { ok: true };
    } catch (err) {
      setIsEvaluating(false);
      isSubmittingRef.current = false;
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal menjalankan simulasi Python AZBO V2 di browser.",
      };
    }
  }, [
    baggageError,
    baggagePercentInput,
    selectedLayout,
    seed,
    currentScenarioKey,
  ]);

  // Tampilkan Halaman Login / Akses Demo terlebih dahulu jika belum masuk sesi demo
  if (route === "landing") {
    return <LandingPage onLogin={() => navigate(demoSession ? "app" : "login")} />;
  }

  if (route === "login" || !demoSession) {
    return (
      <LoginPage
        onBack={() => navigate("landing")}
        onSuccess={(operatorName, role) =>
          handleEnterDemo({
            operatorName,
            role,
            enteredAt: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
          })
        }
      />
    );
  }

  return (
    <div className="relative isolate min-h-screen bg-white text-slate-800 flex flex-col font-sans selection:bg-[#9CC4EA] selection:text-slate-900">
      {/* Latar garis yang sama dengan beranda, diam di belakang konten saat di-scroll */}
      {panelReady && <LinesBackdrop className="fixed inset-0 -z-10 will-change-transform" />}
      {panelReady && (<>
      {/* Navigasi Kapsul Horizontal di Bagian Atas */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        selectedLayout={selectedLayout}
        passengerCountInput={passengerCountInput}
        baggageCountInput={baggageCountInput}
        hasSimulationResult={azboSummary !== null && !isScenarioDirty}
        operatorName={demoSession.operatorName}
        onOpenInfoModal={() => setIsInfoModalOpen(true)}
        onExitDemo={handleExitDemo}
      />

      {/* Area Konten Utama */}
      <main className="flex-1 pb-16">
        <Suspense fallback={null}>
        <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          ref={viewRef}
          onAnimationStart={() => setMountedTab(activeTab)}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <MountSignal onMount={bumpViewMount} />
        {activeTab === "aircraft" && (
          <PageHero
            step={1}
            plane="cruise"
            eyebrow="Pilih Pesawat"
            title={<>Atur Kabin <span className="text-sky">Sebelum Boarding</span></>}
            description="Pilih tipe pesawat dan tentukan berapa persen penumpang yang membawa bagasi kabin. Data ini menjadi dasar simulasi."
            aside={<>
              <HeroChip label="Pesawat" value={selectedLayout.name} />
              <HeroChip label="Kapasitas" value={`${selectedLayout.capacity} kursi`} />
            </>}
          />
        )}
        {activeTab === "simulation" && (
          <PageHero
            step={2}
            eyebrow="Jalankan Simulasi"
            title={<>Uji 12 Metode <span className="text-sky">Dalam Sekali Jalan</span></>}
            description="Periksa kondisi penerbangan, lalu jalankan simulasi. Setiap metode diuji dengan penumpang dan bagasi yang sama persis."
            aside={<>
              <HeroChip label="Penumpang" value={`${selectedLayout.capacity} orang`} />
              <HeroChip label="Bagasi kabin" value={`${baggagePercentInput || 0}%`} />
            </>}
          />
        )}
        {activeTab === "results" && (
          <PageHero
            step={3}
            plane="climb"
            eyebrow="Hasil Rekomendasi"
            title={<>Urutan Boarding <span className="text-sky">Paling Cepat</span></>}
            description="Bandingkan waktu boarding setiap metode dan lihat pergerakan penumpang di kabin untuk metode terbaik."
            aside={<HeroChip label="Pesawat" value={selectedLayout.name} />}
          />
        )}
        {activeTab === "aircraft" && (
          <AircraftLayoutView
            selectedLayout={selectedLayout}
            onSelectLayout={handleSelectLayout}
            passengerCountInput={passengerCountInput}
            baggagePercentInput={baggagePercentInput}
            onChangeBaggagePercentInput={setBaggagePercentInput}
            computedBaggageCount={computedBaggagePassengerCount}
            passengerError={passengerError}
            baggageError={baggageError}
            onProceedToSimulation={() => {
              setActiveTab("simulation");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {activeTab === "simulation" && (
          <SimulationView
            selectedLayout={selectedLayout}
            passengerCountInput={passengerCountInput}
            baggagePercentInput={baggagePercentInput}
            computedBaggageCount={computedBaggagePassengerCount}
            passengerError={passengerError}
            baggageError={baggageError}
            isEvaluating={isEvaluating}
            evaluationProgressMessage={evaluationProgressMessage}
            evaluationProgressPercent={evaluationProgressPercent}
            onRunSimulationAndAzbo={handleRunSimulationAndAzbo}
            onNavigateToResults={() => {
              setActiveTab("results");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBackToAircraftLayout={() => {
              setActiveTab("aircraft");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {activeTab === "results" && (
          <AzboResultsView
            selectedLayout={selectedLayout}
            passengerCountInput={passengerCountInput}
            baggagePercentInput={baggagePercentInput}
            computedBaggageCount={computedBaggagePassengerCount}
            passengerError={passengerError}
            baggageError={baggageError}
            azboSummary={azboSummary}
            isScenarioDirty={isScenarioDirty}
            isEvaluating={isEvaluating}
            evaluationProgressMessage={evaluationProgressMessage}
            evaluationProgressPercent={evaluationProgressPercent}
            onRunAzboEvaluation={handleRunSimulationAndAzbo}
            onGoToAircraftLayout={() => {
              setActiveTab("aircraft");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
        </motion.div>
        </AnimatePresence>
        </Suspense>
      </main>
      </>)}

      <AnimatePresence>
        {welcome && <LogoTransition name={welcome} onDone={() => setWelcome(null)} />}
      </AnimatePresence>

      {/* Modal Integritas Sumber Data & Batasan Ilmiah */}
      {panelReady && <ElzoHelperButton onClick={() => setIsInfoModalOpen(true)} />}

      {isInfoModalOpen && (
        <Suspense fallback={null}>
          <InfoModal
            isOpen={isInfoModalOpen}
            onClose={() => setIsInfoModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

/** Memberi tahu induk bahwa isi halaman (termasuk komponen yang dimuat terpisah) sudah terpasang. */
function MountSignal({ onMount }: { onMount: () => void }) {
  useEffect(() => {
    onMount();
  }, [onMount]);
  return null;
}
