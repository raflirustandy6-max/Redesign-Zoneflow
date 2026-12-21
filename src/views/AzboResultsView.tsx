import React, { useState, useEffect, useRef, useMemo } from "react";
import { CountUp } from "../site/CountUp";
import {
  Award,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Users,
  Luggage,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Cpu,
  X,
  ArrowDown,
  DoorOpen,
} from "lucide-react";
import { BrandMark } from "../site/BrandMark";
import { ElzoStatus } from "../site/Elzo";
import {
  AircraftLayoutConfig,
  AzboOptimizationSummary,
  zoneOfRow,
  PassengerTimelineDetail,
} from "../simulation/engine";

interface AzboResultsViewProps {
  selectedLayout: AircraftLayoutConfig;
  passengerCountInput: string;
  baggagePercentInput: string;
  computedBaggageCount: number;
  passengerError: string | null;
  baggageError: string | null;
  azboSummary: AzboOptimizationSummary | null;
  isScenarioDirty: boolean;
  isEvaluating: boolean;
  evaluationProgressMessage: string;
  evaluationProgressPercent: number;
  onRunAzboEvaluation: () => Promise<{
    ok: boolean;
    error?: string;
  }>;
  onGoToAircraftLayout: () => void;
}

export const AzboResultsView: React.FC<AzboResultsViewProps> = ({
  selectedLayout,
  passengerCountInput,
  baggagePercentInput,
  computedBaggageCount,
  passengerError,
  baggageError,
  azboSummary,
  isScenarioDirty,
  isEvaluating,
  evaluationProgressMessage,
  evaluationProgressPercent,
  onRunAzboEvaluation,
  onGoToAircraftLayout,
}) => {
  const animationSectionRef = useRef<HTMLDivElement | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  const [playSignal, setPlaySignal] = useState<number>(0);

  const hasValidationError = Boolean(passengerError || baggageError);

  // Data animasi metode terbaik (dipakai untuk menampilkan bagian animasi)
  const bestMethodSimulationData = useMemo(() => {
    if (!azboSummary) return null;
    if (
      azboSummary.animationDetails &&
      azboSummary.animationDetails.length > 0 &&
      azboSummary.animationMetrics
    ) {
      return {
        metrics: azboSummary.animationMetrics,
        details: azboSummary.animationDetails,
      };
    }
    return null;
  }, [azboSummary]);

  const scrollToAnimationSection = () => {
    if (animationSectionRef.current) {
      animationSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleTriggerEvaluation = async () => {
    if (isEvaluating) return;
    setRunError(null);
    const res = await onRunAzboEvaluation();
    if (!res.ok) {
      setRunError(
        res.error || "Gagal menjalankan simulasi boarding di browser."
      );
    }
  };

  // Jika input saat ini tidak valid, tampilkan pesan kesalahan yang jelas dan tombol perbaikan
  if (hasValidationError) {
    return (
      <div className="flex flex-col gap-6 p-5 sm:p-6 lg:p-8 max-w-5xl mx-auto">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-200 shadow-xs flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-rose-50 text-rose-700 shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-medium tracking-[-0.02em] text-slate-900">
                Kondisi Penerbangan Perlu Diperbaiki Sebelum Menjalankan Simulasi
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sistem tidak menjalankan perhitungan atau menampilkan rekomendasi ketika persentase
                penumpang membawa bagasi belum valid untuk pesawat yang dipilih.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-xs">
            {baggageError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-medium">
                • <strong>Penumpang Membawa Bagasi:</strong> {baggageError}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToAircraftLayout}
              className="px-4 py-2.5 rounded-xl bg-[#4458BA] hover:bg-[#3647A3] text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Perbaiki Input di Menu Pesawat
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Jika belum ada hasil evaluasi atau pengguna baru masuk ke halaman Hasil
  if (!azboSummary) {
    return (
      <div className="flex flex-col gap-6 p-5 sm:p-6 lg:p-8 max-w-5xl mx-auto">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-sky-50 text-[#4458BA] shrink-0">
              <Cpu className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-medium tracking-[-0.02em] text-slate-900">
                Siap Menjalankan Simulasi Boarding
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Kondisi penerbangan Anda ({selectedLayout.name}, {passengerCountInput} penumpang —
                100% kursi terisi, {computedBaggageCount} orang atau {baggagePercentInput}% membawa
                bagasi kabin) siap dievaluasi. Klik tombol di bawah untuk menjalankan simulasi dan
                melihat metode yang direkomendasikan beserta animasi boarding.
              </p>
            </div>
          </div>

          {isEvaluating && (
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#4458BA]">
                <span className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 animate-spin shrink-0" />
                  <span>
                    {evaluationProgressMessage || "Menjalankan simulasi boarding..."}
                  </span>
                </span>
                <span className="font-mono font-semibold">
                  {Math.round(evaluationProgressPercent)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-sky-200/70 overflow-hidden">
                <div
                  className="h-full bg-[#4458BA] transition-all duration-300 rounded-full"
                  style={{
                    width: `${Math.max(5, Math.min(100, evaluationProgressPercent))}%`,
                  }}
                />
              </div>
            </div>
          )}

          {runError && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-xs text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <strong className="block">Simulasi Tidak Dapat Dijalankan:</strong>
                <span>{runError}</span>
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              disabled={isEvaluating}
              onClick={() => handleTriggerEvaluation()}
              className={`px-5 py-3 rounded-xl font-semibold text-xs shadow-md transition-all inline-flex items-center gap-2 ${
                isEvaluating
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-[#4458BA] hover:bg-[#3647A3] text-white shadow-[#4458BA]/20 cursor-pointer"
              }`}
            >
              {isEvaluating ? (
                <>
                  <Cpu className="w-4 h-4 animate-spin" />
                  <span>Menjalankan Simulasi...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Jalankan Simulasi Sekarang</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Maskot Elzo di ruang kosong di bawah kartu: menunggu atau menemani simulasi */}
        {isEvaluating ? (
          <ElzoStatus
            key="elzo-terbang"
            pose="terbang"
            autoHide={false}
            className="pt-2"
            message={<>Sedang menguji 12 metode boarding<span className="zf-typing" /></>}
          />
        ) : (
          !runError && (
            <ElzoStatus
              key="elzo-kosong"
              pose="kosong"
              className="pt-2"
              message="Belum ada hasil. Tekan tombol di atas untuk menjalankan simulasi, yuk!"
            />
          )
        )}
      </div>
    );
  }

  const {
    scenario,
    recommendedMethod,
    evaluatedMethods,
    selectionRationale,
  } = azboSummary;

  const slowestTimeS =
    evaluatedMethods[evaluatedMethods.length - 1]?.metrics.boarding_time_seconds ||
    recommendedMethod.metrics.boarding_time_seconds;

  const callingSteps =
    recommendedMethod.callingSteps && recommendedMethod.callingSteps.length > 0
      ? recommendedMethod.callingSteps
      : [];

  return (
    <div className="flex flex-col gap-6 p-5 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Pemberitahuan jika input pada Menu 1 telah diubah namun evaluasi belum diperbarui */}
      {isScenarioDirty && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Kondisi Penerbangan Baru Belum Disimulasikan:</span>{" "}
              Hasil di bawah ini berasal dari simulasi sebelumnya ({scenario.layout.name},{" "}
              {scenario.passengerCount} penumpang, {scenario.baggagePassengerCount} orang membawa
              bagasi kabin). Klik tombol di samping untuk memperbarui hasil sesuai kondisi terbaru (
              {selectedLayout.name}, {passengerCountInput} penumpang, {computedBaggageCount} orang
              membawa bagasi kabin).
            </div>
          </div>
          <button
            type="button"
            disabled={isEvaluating}
            onClick={() => handleTriggerEvaluation()}
            className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold text-xs shrink-0 transition-colors cursor-pointer"
          >
            {isEvaluating ? "Memperbarui..." : "Perbarui Simulasi"}
          </button>
        </div>
      )}

      {runError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-xs text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div>
            <strong className="block">Gagal Memperbarui Simulasi:</strong>
            <span>{runError}</span>
          </div>
        </div>
      )}

      {/* Ringkasan Kondisi Penerbangan yang Disimulasikan */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4458BA]">1. Kondisi yang Disimulasikan</span>
            <p className="text-xs text-slate-500 mt-0.5">Semua metode diuji dengan kondisi penerbangan di bawah ini.</p>
          </div>
          <button
            type="button"
            disabled={isEvaluating}
            onClick={() => handleTriggerEvaluation()}
            className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
          >
            {isEvaluating ? "Menjalankan..." : "Jalankan Ulang Simulasi"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
              <BrandMark className="w-3.5 h-3.5 text-[#4458BA]" />
              Pilih Pesawat
            </span>
            <span className="text-sm font-semibold text-slate-900">
              {scenario.layout.name}
            </span>
            <span className="text-xs text-slate-600 font-mono">
              Susunan {scenario.layout.seatConfiguration} • {scenario.layout.nRows} Baris •{" "}
              {scenario.layout.capacity} Kursi
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#4458BA]" />
              Kondisi Penumpang
            </span>
            <span className="text-lg font-medium tracking-[-0.02em] text-slate-900 font-mono">
              {scenario.passengerCount} Orang
            </span>
            <span className="text-xs text-slate-600 font-mono">
              100% kursi terisi ({scenario.layout.capacity} kursi)
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
              <Luggage className="w-3.5 h-3.5 text-amber-700" />
              Penumpang Membawa Bagasi
            </span>
            <span className="text-lg font-medium tracking-[-0.02em] text-slate-900 font-mono">
              {scenario.baggagePassengerCount} Orang (
              {scenario.baggagePercent ??
                Math.round(
                  (scenario.baggagePassengerCount / Math.max(1, scenario.passengerCount)) * 100
                )}
              %)
            </span>
            <span className="text-xs text-slate-600 font-mono">
              {Math.max(0, scenario.passengerCount - scenario.baggagePassengerCount)} orang tanpa
              bagasi kabin
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#4458BA] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#4458BA]" />
              Metode yang Diuji
            </span>
            <span className="text-lg font-medium tracking-[-0.02em] text-[#4458BA] font-mono">
              {evaluatedMethods.length} Metode
            </span>
            <span className="text-xs text-slate-600 font-mono">
              Rata-rata dari {scenario.testReplications ?? 20} simulasi berulang
            </span>
          </div>
        </div>
      </div>

      {/* 2. Kartu Metode yang Direkomendasikan & Urutan Boarding */}
      <div className="bg-gradient-to-r from-[#4458BA] via-[#3647A3] to-[#6577CB] rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-[#4458BA]/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-[#EEF1FB]">
              <Award className="w-4 h-4" />
              <span>2. METODE YANG DIREKOMENDASIKAN</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
              {recommendedMethod.shortLabel}
            </h2>

            <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
              {selectionRationale}
            </p>

            {/* Urutan Boarding (Urutan Pemanggilan Penumpang untuk Petugas Operasional) */}
            {callingSteps.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-900/35 border border-white/15 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF1FB]">
                  Urutan Boarding (Panduan Pemanggilan Penumpang):
                </div>
                <ol className="space-y-1.5 text-xs text-sky-50 leading-relaxed list-decimal list-inside">
                  {callingSteps.map((stepText, idx) => (
                    <li key={idx} className="font-medium">
                      {stepText}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {recommendedMethod.zoneConfigUsed && (
              <div className="p-3 rounded-2xl bg-slate-900/30 border border-white/15 text-xs font-mono text-[#EEF1FB]">
                Jumlah Zona: {recommendedMethod.zoneConfigUsed.kZones ?? recommendedMethod.zoneConfigUsed.sizes.length} Zona •{" "}
                {recommendedMethod.zoneConfigUsed.boundaries.length > 0
                  ? `Batas baris [${recommendedMethod.zoneConfigUsed.boundaries.join(", ")}] • `
                  : ""}
                Ukuran [{recommendedMethod.zoneConfigUsed.sizes.join(", ")} baris] • Urutan panggilan
                Zona {recommendedMethod.zoneConfigUsed.order.join(" → ")}
              </div>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  scrollToAnimationSection();
                  setPlaySignal((n) => n + 1);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#EEF1FB] hover:bg-[#DCE2F6] text-slate-900 font-semibold text-xs shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Lihat Animasi Boarding di Bawah</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 bg-slate-900/35 backdrop-blur-md p-5 rounded-2xl border border-white/15">
            <div className="p-3.5 rounded-xl bg-white/10">
              <span className="text-[11px] text-sky-200 block">
                Perkiraan Waktu Boarding (Detik)
              </span>
              <span className="text-2xl font-medium tracking-[-0.02em] text-white font-mono tabular-nums">
                <CountUp value={recommendedMethod.metrics.boarding_time_seconds} decimals={1} /> dtk
              </span>
              {recommendedMethod.sdSeconds !== undefined && (
                <span className="block text-[10px] text-sky-200 font-mono mt-0.5">
                  ±{recommendedMethod.sdSeconds.toFixed(1)} dtk (Rentang 95%:{" "}
                  {recommendedMethod.ci95Seconds?.[0].toFixed(1)}–
                  {recommendedMethod.ci95Seconds?.[1].toFixed(1)} dtk)
                </span>
              )}
            </div>
            <div className="p-3.5 rounded-xl bg-white/10">
              <span className="text-[11px] text-sky-200 block">
                Perkiraan Waktu Boarding (Menit)
              </span>
              <span className="text-2xl font-medium tracking-[-0.02em] text-[#EEF1FB] font-mono tabular-nums">
                <CountUp value={recommendedMethod.metrics.boarding_time_minutes} decimals={2} /> mnt
              </span>
              <span className="block text-[10px] text-sky-200 font-mono mt-0.5">
                Rata-rata {scenario.testReplications ?? 20} kali simulasi
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/10">
              <span className="text-[11px] text-sky-200 block">
                Rata-rata Antre di Lorong
              </span>
              <span className="text-lg font-medium tracking-[-0.02em] text-white font-mono tabular-nums">
                <CountUp value={recommendedMethod.metrics.aisle_interference_events} /> kali
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/10">
              <span className="text-[11px] text-sky-200 block">
                Rata-rata Halangan Kursi
              </span>
              <span className="text-lg font-medium tracking-[-0.02em] text-white font-mono tabular-nums">
                <CountUp value={recommendedMethod.metrics.seat_interference_events} /> kali
              </span>
            </div>
          </div>
          {/* Maskot Elzo merayakan di ruang kosong di bawah angka statistik */}
          <ElzoStatus
            pose="rayakan"
            autoHide={false}
            bubbleTone="glass"
            imgClassName="w-36 sm:w-44"
            message="Ketemu! Ini yang tercepat."
          />
          </div>
        </div>
      </div>

      {/* 3. Perbandingan Metode yang Benar-Benar Diuji */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base sm:text-lg font-medium tracking-[-0.02em] text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#4458BA]" />
              <span>3. Perbandingan Metode Boarding</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Diurutkan berdasarkan rata-rata perkiraan waktu boarding tercepat dari{" "}
              {scenario.testReplications ?? 20} simulasi berulang pada {scenario.layout.name}.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Satuan: Detik (dtk) & Menit (mnt)
          </span>
        </div>

        {/* Grafik Batang Horisontal Skala Konsisten */}
        <div className="flex flex-col gap-3">
          {evaluatedMethods.map((row, idx) => {
            const widthPct =
              slowestTimeS > 0
                ? Math.max(
                    12,
                    (row.metrics.boarding_time_seconds / slowestTimeS) * 100
                  )
                : 100;
            const isBest = row.rank === 1;

            return (
              <div
                key={row.methodName}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isBest
                    ? "bg-emerald-50/50 border-emerald-200"
                    : "bg-slate-50/70 border-slate-200/80"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-semibold font-mono flex items-center justify-center shrink-0 ${
                        isBest
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {row.rank}
                    </span>
                    <span className="font-semibold text-slate-900 break-words">
                      {row.shortLabel}
                    </span>
                    <span className="text-[11px] text-slate-500 hidden sm:inline">
                      ({row.category})
                    </span>
                    {isBest && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Direkomendasikan (Tercepat)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 font-mono text-xs shrink-0">
                    <span className="font-semibold text-slate-900">
                      {row.metrics.boarding_time_seconds.toFixed(1)} dtk (
                      {row.metrics.boarding_time_minutes.toFixed(2)} mnt)
                    </span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-md ${
                        isBest
                          ? "bg-emerald-100 text-emerald-800 font-semibold"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {isBest
                        ? "Tercepat"
                        : `+${row.differenceFromBestSeconds.toFixed(1)} dtk (+${row.differenceFromBestPercent.toFixed(1)}%)`}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    className={`zf-grow h-full rounded-full ${
                      isBest
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                        : "bg-gradient-to-r from-brand-600 to-brand-400"
                    }`}
                    style={{ width: `${widthPct}%`, animationDelay: `${150 + idx * 70}ms` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabel Detail Evaluasi */}
        <div className="overflow-x-auto border border-slate-200 rounded-2xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-3 px-4">Peringkat</th>
                <th className="py-3 px-4">Metode Boarding</th>
                <th className="py-3 px-4 text-right">Waktu (Detik)</th>
                <th className="py-3 px-4 text-right">Waktu (Menit)</th>
                <th className="py-3 px-4 text-right">Selisih dr Tercepat</th>
                <th className="py-3 px-4 text-right">Antre Lorong</th>
                <th className="py-3 px-4 text-right">Halangan Kursi</th>
                <th className="py-3 px-4 text-center">Status Evaluasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {evaluatedMethods.map((row) => {
                const isBest = row.rank === 1;
                return (
                  <tr
                    key={row.methodName}
                    className={
                      isBest
                        ? "bg-emerald-50/40 font-medium"
                        : "hover:bg-slate-50/80"
                    }
                  >
                    <td className="py-3 px-4 font-mono font-semibold">
                      #{row.rank}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">
                        {row.shortLabel}
                      </div>
                      {row.zoneConfigUsed && (
                        <div className="text-[11px] font-mono text-slate-500">
                          Batas baris [{row.zoneConfigUsed.boundaries.join(", ")}] • Urutan [
                          {row.zoneConfigUsed.order.join("→")}]
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                      {row.metrics.boarding_time_seconds.toFixed(1)} dtk
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700">
                      {row.metrics.boarding_time_minutes.toFixed(2)} mnt
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-600">
                      {isBest
                        ? "0,0 dtk (Tercepat)"
                        : `+${row.differenceFromBestSeconds.toFixed(1)} dtk`}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700">
                      {row.metrics.aisle_interference_events} kali
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700">
                      {row.metrics.seat_interference_events} kali
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isBest ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 font-semibold text-[11px] inline-flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          <span>Metode Terbaik</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 font-mono text-[11px]">
                          Peringkat #{row.rank}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Bagian Simulasi Gerakan Metode Terbaik & Visualisasi Animasi Denah Kabin */}
      {/* Dipisah ke komponen sendiri agar hanya bagian ini yang dirender ulang setiap frame animasi */}
      {bestMethodSimulationData && (
        <BestMethodAnimation
          azboSummary={azboSummary}
          sectionRef={animationSectionRef}
          playSignal={playSignal}
        />
      )}
    </div>
  );
};

interface BestMethodAnimationProps {
  azboSummary: AzboOptimizationSummary;
  sectionRef: React.RefObject<HTMLDivElement | null>;
  /** Bertambah setiap kali tombol "putar animasi" di kartu rekomendasi ditekan. */
  playSignal: number;
}

const BestMethodAnimation = React.memo(function BestMethodAnimation({
  azboSummary,
  sectionRef: animationSectionRef,
  playSignal,
}: BestMethodAnimationProps) {
  // State Animasi Metode Terbaik pada Halaman Hasil Akhir
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(5);
  const [currentTimeS, setCurrentTimeS] = useState<number>(0);
  const [selectedSeatDetail, setSelectedSeatDetail] =
    useState<PassengerTimelineDetail | null>(null);

  const animationFrameRef = useRef<number | null>(null);
  const lastWallTimeRef = useRef<number | null>(null);


  // Gunakan langsung event trace / timeline_details dari backend Python AZBO V2
  const bestMethodSimulationData = useMemo(() => {
    if (!azboSummary) return null;
    if (
      azboSummary.animationDetails &&
      azboSummary.animationDetails.length > 0 &&
      azboSummary.animationMetrics
    ) {
      return {
        metrics: azboSummary.animationMetrics,
        details: azboSummary.animationDetails,
      };
    }
    return null;
  }, [azboSummary]);

  const totalDurationS =
    bestMethodSimulationData?.metrics.boarding_time_seconds || 0;

  // Reset state animasi setiap kali hasil evaluasi AZBO berganti
  useEffect(() => {
    setCurrentTimeS(0);
    setIsPlaying(false);
    setSelectedSeatDetail(null);
  }, [
    azboSummary?.scenario.layout.id,
    azboSummary?.scenario.passengerCount,
    azboSummary?.scenario.baggagePassengerCount,
    azboSummary?.scenario.seed,
    azboSummary?.recommendedMethod.methodName,
  ]);

  // Loop Animasi Metode Terbaik
  useEffect(() => {
    if (!isPlaying || !bestMethodSimulationData || totalDurationS <= 0) {
      lastWallTimeRef.current = null;
      if (animationFrameRef.current)
        cancelAnimationFrame(animationFrameRef.current);
      return;
    }

    const step = (now: number) => {
      if (lastWallTimeRef.current === null) {
        lastWallTimeRef.current = now;
      }
      // Perbarui tampilan maksimal ~30 kali per detik: status kursi berubah secara
      // diskret, jadi gerakannya tetap sama, tetapi beban render di HP turun separuh.
      if (now - lastWallTimeRef.current < 32) {
        animationFrameRef.current = requestAnimationFrame(step);
        return;
      }
      const deltaWallS = (now - lastWallTimeRef.current) / 1000;
      lastWallTimeRef.current = now;

      setCurrentTimeS((prev) => {
        const next = prev + deltaWallS * playbackSpeed;
        if (next >= totalDurationS) {
          setIsPlaying(false);
          return totalDurationS;
        }
        return next;
      });

      animationFrameRef.current = requestAnimationFrame(step);
    };

    animationFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animationFrameRef.current)
        cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying, playbackSpeed, totalDurationS, bestMethodSimulationData]);

  // Hitung status penumpang pada detik currentTimeS
  const seatedCount = useMemo(() => {
    if (!bestMethodSimulationData) return 0;
    return bestMethodSimulationData.details.filter(
      (d) => d.finish_time_s <= currentTimeS
    ).length;
  }, [bestMethodSimulationData, currentTimeS]);

  const inAisleCount = useMemo(() => {
    if (!bestMethodSimulationData) return 0;
    return bestMethodSimulationData.details.filter(
      (d) => currentTimeS >= d.entry_time_s && currentTimeS < d.finish_time_s
    ).length;
  }, [bestMethodSimulationData, currentTimeS]);

  const waitingInQueueCount = useMemo(() => {
    if (!bestMethodSimulationData) return 0;
    return Math.max(
      0,
      bestMethodSimulationData.metrics.passenger_count -
        seatedCount -
        inAisleCount
    );
  }, [bestMethodSimulationData, seatedCount, inAisleCount]);

  // Pemetaan setiap sel (0..2N-1) dan baris lorong (1..nRows) terhadap penumpang dari data backend Python
  const rowOccupation = useMemo(() => {
    const map: Record<
      number,
      {
        passenger: PassengerTimelineDetail;
        secondaryPassenger?: PassengerTimelineDetail;
        cellIndex?: number;
        isTargetRow: boolean;
        hasConflict: boolean;
      } | null
    > = {};
    if (!azboSummary) return map;
    const nRows = azboSummary.scenario.layout.nRows;
    for (let r = 1; r <= nRows; r++) map[r] = null;
    if (!bestMethodSimulationData) return map;

    // 1. Petakan setiap sel diskret (kapasitas ketat 1 penumpang per sel)
    const cellMap: Record<
      number,
      {
        passenger: PassengerTimelineDetail;
        row: number;
        isTargetRow: boolean;
        hasConflict: boolean;
      }
    > = {};

    for (const p of bestMethodSimulationData.details) {
      if (currentTimeS < p.entry_time_s || currentTimeS >= p.finish_time_s)
        continue;

      if (Array.isArray(p.cell_intervals) && p.cell_intervals.length > 0) {
        const activeCell = p.cell_intervals.find(
          (iv) => currentTimeS >= iv.enter_s && currentTimeS < iv.leave_s
        );
        if (activeCell) {
          const isTarget =
            activeCell.row === p.row && currentTimeS >= p.arrival_target_s;
          cellMap[activeCell.cell] = {
            passenger: p,
            row: activeCell.row,
            isTargetRow: isTarget,
            hasConflict: p.occupied_blockers > 0 && isTarget,
          };
          continue;
        }
      }

      const currentSeg = p.aisle_transit?.find(
        (seg) => currentTimeS >= seg.enter_s && currentTimeS < seg.leave_s
      );
      if (currentSeg) {
        const fallbackCell = currentSeg.row * 2 - (currentSeg.is_target_row ? 1 : 2);
        cellMap[fallbackCell] = {
          passenger: p,
          row: currentSeg.row,
          isTargetRow: currentSeg.is_target_row,
          hasConflict: p.occupied_blockers > 0 && currentSeg.is_target_row,
        };
      }
    }

    // 2. Susun tampilan per baris tanpa menimpa penumpang yang berada pada sub-sel berbeda
    const sortedCells = Object.keys(cellMap)
      .map(Number)
      .sort((a, b) => a - b);

    for (const cIdx of sortedCells) {
      const entry = cellMap[cIdx];
      const existing = map[entry.row];
      if (!existing) {
        map[entry.row] = {
          passenger: entry.passenger,
          cellIndex: cIdx,
          isTargetRow: entry.isTargetRow,
          hasConflict: entry.hasConflict,
        };
      } else if (entry.isTargetRow && !existing.isTargetRow) {
        map[entry.row] = {
          passenger: entry.passenger,
          secondaryPassenger: existing.passenger,
          cellIndex: cIdx,
          isTargetRow: entry.isTargetRow,
          hasConflict: entry.hasConflict,
        };
      } else if (existing.passenger.seat_id !== entry.passenger.seat_id) {
        map[entry.row] = {
          ...existing,
          secondaryPassenger: entry.passenger,
        };
      }
    }
    return map;
  }, [bestMethodSimulationData, currentTimeS, azboSummary]);

  // Lookup detail kursi berdasarkan seat_id
  const seatDetailsMap = useMemo(() => {
    const map: Record<string, PassengerTimelineDetail> = {};
    if (!bestMethodSimulationData) return map;
    for (const d of bestMethodSimulationData.details) {
      map[d.seat_id] = d;
    }
    return map;
  }, [bestMethodSimulationData]);

  // Batas zona hanya digunakan apabila metode yang direkomendasikan adalah metode berbasis zona (ZONE)
  const activeZoneBoundaries = useMemo<number[] | null>(() => {
    if (!azboSummary) return null;
    if (azboSummary.recommendedMethod.zoneConfigUsed) {
      return azboSummary.recommendedMethod.zoneConfigUsed.boundaries;
    }
    return null;
  }, [azboSummary]);

  const progressPercent =
    totalDurationS > 0 ? Math.min(100, (currentTimeS / totalDurationS) * 100) : 0;

  const handleStartOrResume = () => {
    if (!bestMethodSimulationData) return;
    if (currentTimeS >= totalDurationS) {
      setCurrentTimeS(0);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleRepeat = () => {
    setIsPlaying(false);
    setCurrentTimeS(0);
  };


  useEffect(() => {
    if (playSignal > 0) handleStartOrResume();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playSignal]);

  const {
    scenario,
    recommendedMethod,
    evaluatedMethods,
    selectionRationale,
  } = azboSummary;

  const slowestTimeS =
    evaluatedMethods[evaluatedMethods.length - 1]?.metrics.boarding_time_seconds ||
    recommendedMethod.metrics.boarding_time_seconds;

  const callingSteps =
    recommendedMethod.callingSteps && recommendedMethod.callingSteps.length > 0
      ? recommendedMethod.callingSteps
      : [];

  if (!bestMethodSimulationData) return null;

  return (
    <>
      {/* 4. Bagian Simulasi Gerakan Metode Terbaik & Visualisasi Animasi Denah Kabin */}
      {bestMethodSimulationData && (
        <div
          ref={animationSectionRef}
          className="flex flex-col gap-5 scroll-mt-24"
        >
          {/* Kontrol Pemutaran Animasi & Indikator Kemajuan Metode Terbaik */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4458BA]">
                  4. Simulasi Gerakan Metode Terbaik
                </span>
                <h3 className="text-base sm:text-lg font-medium tracking-[-0.02em] text-slate-900 mt-0.5">
                  Visualisasi Pergerakan Boarding: {recommendedMethod.shortLabel}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Menampilkan simulasi pergerakan {scenario.passengerCount} penumpang (
                  {scenario.baggagePassengerCount} orang membawa bagasi kabin) pada{" "}
                  {scenario.layout.name} menggunakan metode terbaik hasil optimasi AZBO.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 self-start sm:self-auto">
                Metode Terbaik: {recommendedMethod.shortLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Tombol Mulai, Jeda, Lanjutkan, Ulangi */}
              <div className="flex flex-wrap items-center gap-2">
                {!isPlaying ? (
                  <button
                    type="button"
                    onClick={handleStartOrResume}
                    className="px-4 py-2.5 rounded-xl bg-[#4458BA] hover:bg-[#3647A3] text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>
                      {currentTimeS > 0 && currentTimeS < totalDurationS
                        ? "Lanjutkan"
                        : "Mulai"}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePause}
                    className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                  >
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Jeda</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleRepeat}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Ulangi</span>
                </button>

                {/* Pengatur Kecepatan Animasi */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 ml-1">
                  <span className="text-[11px] font-semibold text-slate-500 px-2 flex items-center gap-1">
                    <FastForward className="w-3 h-3" />
                    Kecepatan Visual:
                  </span>
                  {[1, 2, 5, 10, 20].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer ${
                        playbackSpeed === spd
                          ? "bg-[#4458BA] text-white shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Catatan Pemisahan Kecepatan Visual vs Waktu Model */}
              <div className="text-[11px] text-slate-500">
                Kecepatan visual ({playbackSpeed}x) hanya mempercepat tayangan animasi dan{" "}
                <strong>tidak mengubah hasil waktu boarding model</strong>.
              </div>
            </div>

            {/* Slider Kemajuan Simulasi */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-[#4458BA]">
                  Waktu Berjalan: {currentTimeS.toFixed(1)} dtk / {totalDurationS.toFixed(1)}{" "}
                  dtk ({bestMethodSimulationData.metrics.boarding_time_minutes.toFixed(2)} menit)
                </span>
                <span className="font-semibold text-slate-700">
                  Kemajuan Simulasi: {progressPercent.toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={totalDurationS}
                step={0.1}
                value={currentTimeS}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentTimeS(parseFloat(e.target.value));
                }}
                className="w-full accent-[#4458BA] cursor-pointer h-2 rounded-lg bg-slate-200"
                aria-label="Linimasa waktu simulasi metode terbaik"
              />
            </div>

            {/* 4 Kartu Indikator Animasi Real-Time */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block">
                    Waktu Boarding Model
                  </span>
                  <span className="text-lg font-medium tracking-[-0.02em] text-slate-900 font-mono">
                    {totalDurationS.toFixed(1)} dtk
                  </span>
                  <span className="block text-[11px] text-[#4458BA] font-mono font-semibold">
                    ({bestMethodSimulationData.metrics.boarding_time_minutes.toFixed(2)} menit)
                  </span>
                </div>
                <Clock className="w-5 h-5 text-[#4458BA]" />
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-emerald-800 block">
                    Penumpang Sudah Duduk
                  </span>
                  <span className="text-lg font-medium tracking-[-0.02em] text-emerald-950 font-mono">
                    {seatedCount} / {bestMethodSimulationData.metrics.passenger_count}
                  </span>
                  <span className="block text-[11px] text-emerald-700 font-mono">
                    (
                    {(
                      (seatedCount / bestMethodSimulationData.metrics.passenger_count) *
                      100
                    ).toFixed(0)}
                    % selesai)
                  </span>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-amber-900 block">
                    Masih Menunggu / di Lorong
                  </span>
                  <span className="text-lg font-medium tracking-[-0.02em] text-amber-950 font-mono">
                    {waitingInQueueCount + inAisleCount} orang
                  </span>
                  <span className="block text-[11px] text-amber-800 font-mono">
                    {inAisleCount} di lorong • {waitingInQueueCount} antre pintu
                  </span>
                </div>
                <Users className="w-5 h-5 text-amber-700" />
              </div>

              <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-[#4458BA] block">
                    Antre Lorong & Halangan Kursi
                  </span>
                  <span className="text-lg font-medium tracking-[-0.02em] text-slate-900 font-mono">
                    {bestMethodSimulationData.metrics.aisle_interference_events} antrean
                  </span>
                  <span className="block text-[11px] text-slate-600 font-mono">
                    {bestMethodSimulationData.metrics.seat_interference_events} halangan kursi
                  </span>
                </div>
                <Layers className="w-5 h-5 text-[#4458BA]" />
              </div>
            </div>
          </div>

          {/* Visualisasi Denah Kabin & Animasi Pergerakan Penumpang Metode Terbaik */}
          <div className="bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-lg text-slate-200 flex flex-col gap-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <BrandMark className="w-4 h-4 text-[#9CC4EA]" />
                  <h4 className="text-base font-semibold text-white">
                    Animasi Denah Kabin dari Atas: {scenario.layout.name} (
                    {scenario.layout.seatConfiguration})
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#9CC4EA]/20 text-[#9CC4EA]">
                    Metode Rekomendasi: {recommendedMethod.shortLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Klik kursi untuk memeriksa waktu masuk, durasi simpan bagasi, dan halangan
                  kursi penumpang tersebut.
                </p>
              </div>

              {/* Legenda Status Visual */}
              <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-800/80 px-3.5 py-2 rounded-2xl border border-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-sky-400 inline-block" />
                  <span>Berjalan di Lorong</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                  <span>Menyimpan Bagasi</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                  <span>Terhalang Kursi</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-emerald-500 inline-block" />
                  <span>Sudah Duduk</span>
                </span>
              </div>
            </div>

            {/* Area Denah Kabin Adaptif (Mendukung 2-2, 2-3, dan 3-3) */}
            <div className="zoneflow-dark-scrollbar overflow-x-auto pb-2">
              <div className="min-w-[680px] flex flex-col gap-2">
                {/* Baris Kursi Sisi Kiri */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.14em]">
                    Sisi Kiri Kabin (Kursi {scenario.layout.leftSeats.join(", ")})
                  </span>
                  {scenario.layout.leftSeats.map((seatLetter) => (
                    <div
                      key={`left-${seatLetter}`}
                      className="grid gap-1"
                      style={{
                        gridTemplateColumns: `repeat(${scenario.layout.nRows}, minmax(20px, 1fr))`,
                      }}
                    >
                      {Array.from(
                        { length: scenario.layout.nRows },
                        (_, i) => i + 1
                      ).map((rowNum) => {
                        const rowStr = rowNum.toString().padStart(2, "0");
                        const seatId = `R${rowStr}${seatLetter}`;
                        const detail = seatDetailsMap[seatId];
                        const isOccupied = Boolean(detail);
                        const isSeated =
                          detail && currentTimeS >= detail.finish_time_s;
                        const isEnteringSeat =
                          detail &&
                          currentTimeS >= detail.arrival_target_s &&
                          currentTimeS < detail.finish_time_s;

                        return (
                          <SeatCell
                            key={seatId}
                            seatId={seatId}
                            seatLetter={seatLetter}
                            detail={detail}
                            status={!isOccupied ? "empty" : isSeated ? "seated" : isEnteringSeat ? "entering" : "waiting"}
                            onSelect={setSelectedSeatDetail}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* Lorong Pesawat (1..nRows) */}
                <div className="py-2 px-2 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
                    <span className="font-semibold text-emerald-400 inline-flex items-center gap-1">
                      <DoorOpen className="w-3 h-3" /> PINTU MASUK DEPAN (Baris 1)
                    </span>
                    <span className="font-mono text-[#9CC4EA]">
                      LORONG TUNGGAL KABIN ({scenario.layout.nRows} BARIS)
                    </span>
                    <span>BAGIAN EKOR (Baris {scenario.layout.nRows})</span>
                  </div>

                  <div
                    className="grid gap-1"
                    style={{
                      gridTemplateColumns: `repeat(${scenario.layout.nRows}, minmax(20px, 1fr))`,
                    }}
                  >
                    {Array.from(
                      { length: scenario.layout.nRows },
                      (_, i) => i + 1
                    ).map((rowNum) => {
                      const occ = rowOccupation[rowNum];
                      const zoneId =
                        activeZoneBoundaries !== null
                          ? zoneOfRow(rowNum, activeZoneBoundaries)
                          : null;

                      return (
                        <div
                          key={`aisle-row-${rowNum}`}
                          className={`h-8 rounded-lg border flex flex-col items-center justify-center relative transition-colors ${
                            occ
                              ? occ.hasConflict
                                ? "bg-rose-600 border-rose-300 text-white shadow-md"
                                : occ.isTargetRow
                                ? "bg-amber-500 border-amber-200 text-slate-950 shadow-md"
                                : "bg-sky-500 border-sky-200 text-slate-950"
                              : zoneId === 2
                              ? "bg-slate-900/80 border-slate-800 text-slate-500"
                              : "bg-slate-900 border-slate-800 text-slate-500"
                          }`}
                          title={
                            occ
                              ? occ.secondaryPassenger
                                ? `Baris ${rowNum}: Sel #1 Penumpang #${occ.secondaryPassenger.queue_position} (${occ.secondaryPassenger.seat_id}) & Sel #2 Penumpang #${occ.passenger.queue_position} (${occ.passenger.seat_id})`
                                : `Baris ${rowNum}: Penumpang #${occ.passenger.queue_position} menuju ${occ.passenger.seat_id}`
                              : zoneId !== null
                              ? `Lorong Baris ${rowNum} (Zona ${zoneId})`
                              : `Lorong Baris ${rowNum}`
                          }
                        >
                          {occ ? (
                            occ.secondaryPassenger ? (
                              <span className="text-[7px] leading-tight font-mono font-semibold text-center">
                                #{occ.secondaryPassenger.queue_position}
                                <br />#{occ.passenger.queue_position}
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono font-semibold">
                                #{occ.passenger.queue_position}
                              </span>
                            )
                          ) : (
                            <span className="text-[9px] font-mono">{rowNum}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Baris Kursi Sisi Kanan */}
                <div className="flex flex-col gap-1">
                  {scenario.layout.rightSeats.map((seatLetter) => (
                    <div
                      key={`right-${seatLetter}`}
                      className="grid gap-1"
                      style={{
                        gridTemplateColumns: `repeat(${scenario.layout.nRows}, minmax(20px, 1fr))`,
                      }}
                    >
                      {Array.from(
                        { length: scenario.layout.nRows },
                        (_, i) => i + 1
                      ).map((rowNum) => {
                        const rowStr = rowNum.toString().padStart(2, "0");
                        const seatId = `R${rowStr}${seatLetter}`;
                        const detail = seatDetailsMap[seatId];
                        const isOccupied = Boolean(detail);
                        const isSeated =
                          detail && currentTimeS >= detail.finish_time_s;
                        const isEnteringSeat =
                          detail &&
                          currentTimeS >= detail.arrival_target_s &&
                          currentTimeS < detail.finish_time_s;

                        return (
                          <SeatCell
                            key={seatId}
                            seatId={seatId}
                            seatLetter={seatLetter}
                            detail={detail}
                            status={!isOccupied ? "empty" : isSeated ? "seated" : isEnteringSeat ? "entering" : "waiting"}
                            onSelect={setSelectedSeatDetail}
                          />
                        );
                      })}
                    </div>
                  ))}
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.14em] mt-0.5">
                    Sisi Kanan Kabin (Kursi {scenario.layout.rightSeats.join(", ")})
                  </span>
                </div>
              </div>
            </div>

            {/* Urutan Antrean Penumpang sesuai Metode Terbaik */}
            <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Urutan Antrean Masuk Penumpang ({recommendedMethod.shortLabel}):
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Menampilkan 30 urutan pertama dari{" "}
                  {bestMethodSimulationData.details.length} penumpang
                </span>
              </div>
              <div className="zoneflow-dark-scrollbar flex items-center gap-1.5 overflow-x-auto pb-2">
                {bestMethodSimulationData.details.slice(0, 30).map((d) => {
                  const done = currentTimeS >= d.finish_time_s;
                  const active =
                    currentTimeS >= d.entry_time_s &&
                    currentTimeS < d.finish_time_s;
                  return (
                    <button
                      key={d.seat_id}
                      type="button"
                      onClick={() => setSelectedSeatDetail(d)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold shrink-0 border transition-colors cursor-pointer ${
                        done
                          ? "bg-emerald-950/80 border-emerald-700 text-emerald-300"
                          : active
                          ? "bg-amber-500 border-amber-300 text-slate-950 font-semibold"
                          : "bg-slate-800 border-slate-700 text-slate-300"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        #{d.queue_position} {d.seat_id}
                        {d.has_bag && <Luggage className="w-3 h-3" aria-label="membawa bagasi" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Detail Penumpang Terpilih */}
            {selectedSeatDetail && (
              <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-[#EEF1FB] text-sm">
                      Kursi {selectedSeatDetail.seat_id} (Antrean #
                      {selectedSeatDetail.queue_position})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-[10px]">
                      {selectedSeatDetail.has_bag
                        ? "Membawa Bagasi Kabin"
                        : "Tanpa Bagasi Kabin"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-slate-300 font-mono text-[11px]">
                    <span>
                      Masuk Pintu: {selectedSeatDetail.entry_time_s.toFixed(1)} dtk
                    </span>
                    <span>
                      Tiba di Baris {selectedSeatDetail.row}:{" "}
                      {selectedSeatDetail.arrival_target_s.toFixed(1)} dtk
                    </span>
                    <span>
                      Antre Lorong: {selectedSeatDetail.aisle_wait_s.toFixed(1)} dtk
                    </span>
                    <span>
                      Simpan Bagasi: {selectedSeatDetail.bag_stowage_s.toFixed(1)} dtk
                    </span>
                    <span>
                      Halangan Kursi: {selectedSeatDetail.seat_interference_s.toFixed(1)}{" "}
                      dtk ({selectedSeatDetail.occupied_blockers} penghalang)
                    </span>
                    <span className="text-emerald-300 font-semibold">
                      Selesai Duduk: {selectedSeatDetail.finish_time_s.toFixed(1)} dtk
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSeatDetail(null)}
                  className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 self-end sm:self-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
});

type SeatStatus = "empty" | "seated" | "entering" | "waiting";

/**
 * Satu kursi pada animasi denah kabin. Di-memo agar setiap frame animasi hanya
 * kursi yang statusnya berubah yang dirender ulang (penting untuk HP).
 */
const SeatCell = React.memo(function SeatCell({
  seatId,
  seatLetter,
  detail,
  status,
  onSelect,
}: {
  seatId: string;
  seatLetter: string;
  detail: PassengerTimelineDetail | undefined;
  status: SeatStatus;
  onSelect: (d: PassengerTimelineDetail) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => detail && onSelect(detail)}
      className={`h-6 rounded-md text-[9px] font-mono font-semibold border transition-colors flex items-center justify-center ${
        status === "empty"
          ? "bg-slate-900/50 border-slate-800 text-slate-600 cursor-default"
          : status === "seated"
          ? "bg-emerald-600 border-emerald-400 text-white shadow-2xs cursor-pointer"
          : status === "entering"
          ? "bg-amber-500 border-amber-300 text-slate-950 animate-pulse cursor-pointer"
          : "bg-slate-800 border-slate-600 text-slate-300 hover:border-sky-400 cursor-pointer"
      }`}
      title={
        detail
          ? `Kursi ${seatId} (Antrean #${detail.queue_position}, Selesai: ${detail.finish_time_s.toFixed(1)}s)`
          : `Kursi ${seatId} (Kosong pada skenario ini)`
      }
    >
      {seatLetter}
    </button>
  );
});
