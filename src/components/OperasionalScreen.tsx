import React, { useState } from 'react';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  TreePine,
  Shield,
  Users,
  PieChart,
  Eye,
  LogOut,
  FolderOpen,
  RefreshCw,
  MapPin,
  Building2,
  BarChart3,
  Check,
  Database,
  ClipboardCheck,
  Award,
} from 'lucide-react';
import {
  CarbonProject,
  ProjectCategory,
  AllocationKey,
  calculateBenefitBreakdown,
  rebalanceAllocations,
  formatRupiah,
  formatNumberID,
  SIMULATED_REPORT_PRESETS,
} from '../utils/carbonCalc';
import { HoneycombWatermark } from './OpenPublikScreen';

interface OperasionalScreenProps {
  operatorName: string;
  projects: CarbonProject[];
  draftProject: CarbonProject;
  onUpdateDraft: (updated: CarbonProject) => void;
  onPublishDraft: (projectToPublish: CarbonProject) => void;
  onSelectProjectToEdit: (project: CarbonProject) => void;
  onSwitchToOpenPublik: (projectId?: string) => void;
  onLogout: () => void;
}

type TopNavTab = 'pembuatan' | 'unggah' | 'integritas' | 'daftar';
type CategoryFilter = 'semua' | 'lokasi' | 'pemilik' | 'bagihasil';

export const OperasionalScreen: React.FC<OperasionalScreenProps> = ({
  operatorName,
  projects,
  draftProject,
  onUpdateDraft,
  onPublishDraft,
  onSelectProjectToEdit,
  onSwitchToOpenPublik,
  onLogout,
}) => {
  const [activeTopTab, setActiveTopTab] = useState<TopNavTab>('pembuatan');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('semua');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [justPublishedId, setJustPublishedId] = useState<string | null>(null);
  const [autoBalance100, setAutoBalance100] = useState<boolean>(true);

  const breakdown = calculateBenefitBreakdown(draftProject);

  const claimedTon =
    draftProject.claimedReductionTon ?? Math.round(draftProject.forestAreaHa * 42);
  const verifiedTon =
    draftProject.verifiedReductionTon ??
    Math.round(
      draftProject.forestAreaHa * (draftProject.integrityStatus === 'lolos' ? 41 : 28)
    );
  const verificationAccPct = Math.round((verifiedTon / Math.max(1, claimedTon)) * 100);

  const updateField = <K extends keyof CarbonProject>(field: K, value: CarbonProject[K]) => {
    setJustPublishedId(null);
    onUpdateDraft({
      ...draftProject,
      [field]: value,
    });
  };

  const handleAllocationChange = (key: AllocationKey, rawVal: number) => {
    setJustPublishedId(null);
    if (autoBalance100) {
      const balanced = rebalanceAllocations(
        {
          shareCommunityPct: draftProject.shareCommunityPct,
          sharePatrolPct: draftProject.sharePatrolPct,
          shareStatePct: draftProject.shareStatePct,
          shareCompanyPct: draftProject.shareCompanyPct,
        },
        key,
        rawVal
      );
      onUpdateDraft({
        ...draftProject,
        ...balanced,
      });
    } else {
      const clamped = Math.min(100, Math.max(0, Math.round(rawVal)));
      onUpdateDraft({
        ...draftProject,
        [key]: clamped,
      });
    }
  };

  const handleApplySimulatedPreset = (presetIndex: number) => {
    const preset = SIMULATED_REPORT_PRESETS[presetIndex] || SIMULATED_REPORT_PRESETS[0];
    setUploadedFileName(`${preset.fileName} (${preset.fileSize})`);
    setJustPublishedId(null);
    onUpdateDraft({
      ...draftProject,
      ...preset.data,
    });
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isCsv = file.name.toLowerCase().endsWith('.csv');
    const preset = isCsv ? SIMULATED_REPORT_PRESETS[1] : SIMULATED_REPORT_PRESETS[0];
    setUploadedFileName(`${file.name} (Diekstrak Otomatis)`);
    setJustPublishedId(null);
    onUpdateDraft({
      ...draftProject,
      ...preset.data,
      projectName: `Proyek Karbon ${file.name.replace(/\.(pdf|csv)$/i, '').replace(/[_-]/g, ' ')}`,
    });
  };

  const handleAutoGenerateNews = () => {
    const headline = `Dana Karbon ${formatRupiah(breakdown.communityIDR, true)} untuk Warga ${draftProject.villageLocation} dari ${draftProject.projectName}`;
    const summary = `Dari penjualan karbon senilai ${formatRupiah(draftProject.totalCarbonValueIDR, true)} di kawasan hutan ${formatNumberID(draftProject.forestAreaHa)} Ha, masyarakat desa menerima ${draftProject.shareCommunityPct}% (${formatRupiah(breakdown.communityIDR, true)}). Saat ini ${draftProject.disbursementProgressPct}% dana telah cair ke Kas Desa.`;
    onUpdateDraft({
      ...draftProject,
      newsHeadline: headline,
      newsSummary30s: summary,
    });
  };

  const handlePublish = () => {
    let projectToSave: CarbonProject = {
      ...draftProject,
      claimedReductionTon: claimedTon,
      verifiedReductionTon: verifiedTon,
      referenceCode: draftProject.referenceCode || 'ET-REG-2026-WLA-009',
      category: draftProject.category || 'Hutan & Gambut',
    };
    if (!breakdown.isExact100) {
      const balanced = rebalanceAllocations(
        {
          shareCommunityPct: draftProject.shareCommunityPct,
          sharePatrolPct: draftProject.sharePatrolPct,
          shareStatePct: draftProject.shareStatePct,
          shareCompanyPct: draftProject.shareCompanyPct,
        },
        'shareCommunityPct',
        draftProject.shareCommunityPct
      );
      projectToSave = {
        ...projectToSave,
        ...balanced,
      };
    }
    const published: CarbonProject = {
      ...projectToSave,
      publishedAt: 'Baru Saja Diterbitkan · Terverifikasi Operasional',
    };
    onPublishDraft(published);
    setJustPublishedId(published.id);
  };

  const showLokasiSection = activeCategory === 'semua' || activeCategory === 'lokasi';
  const showPemilikSection = activeCategory === 'semua' || activeCategory === 'pemilik';
  const showBagiHasilSection = activeCategory === 'semua' || activeCategory === 'bagihasil';

  const lolosTotalCount = projects.filter((p) => p.integrityStatus === 'lolos').length;
  const pengawasanTotalCount = projects.filter((p) => p.integrityStatus === 'pengawasan').length;

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 flex flex-col justify-between">
      {/* =================================================================== */}
      {/* TOP WHITE NAVIGATION BAR (Matching OpenPublikScreen & 213511)       */}
      {/* =================================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-10 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Left Brand Logo */}
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border border-slate-200/90 shadow-2xs shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0D3B1E] to-[#1EB854] flex items-center justify-center text-white">
              <TreePine className="w-4 h-4" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[#146C38] block leading-none">
                EcoTrace
              </span>
              <span className="text-[10px] font-medium text-slate-500">
                Carbon Integrity Portal · Dapur Teknisi &amp; Verifikator
              </span>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav
            aria-label="Navigasi Operasional"
            className="flex items-center flex-wrap gap-1.5 bg-slate-100 rounded-full p-1"
          >
            <button
              type="button"
              onClick={() => {
                setActiveTopTab('pembuatan');
                setActiveCategory('semua');
              }}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                activeTopTab === 'pembuatan'
                  ? 'bg-[#0D3B1E] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#146C38]'
              }`}
            >
              Pembuatan Dasbor
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTopTab('unggah');
                setActiveCategory('semua');
              }}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                activeTopTab === 'unggah'
                  ? 'bg-[#0D3B1E] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#146C38]'
              }`}
            >
              Unggah Dokumen
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTopTab('integritas');
                setActiveCategory('pemilik');
              }}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                activeTopTab === 'integritas'
                  ? 'bg-[#0D3B1E] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#146C38]'
              }`}
            >
              Uji Integritas
            </button>
            <button
              type="button"
              onClick={() => setActiveTopTab('daftar')}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                activeTopTab === 'daftar'
                  ? 'bg-[#0D3B1E] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#146C38]'
              }`}
            >
              Daftar Terbit ({projects.length})
            </button>
          </nav>

          {/* Right Operator Info & Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden xl:flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-[#1EB854]" />
              <span className="truncate max-w-[150px]">{operatorName}</span>
            </div>

            <button
              type="button"
              onClick={() => onSwitchToOpenPublik(draftProject.id)}
              className="px-4 py-2 rounded-xl bg-[#1EB854] hover:bg-[#169C44] text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs transition cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Buka Open Publik</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Keluar ke Halaman Login"
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* MAIN CONTENT CONTAINER (Inspired by 213526 White & Emerald Layout)  */}
      {/* =================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {/* TOP KPI OVERVIEW ROW inspired by 213526: Left Dark-Green Card + Right 3 Top-Bordered White Cards */}
        <section
          aria-label="Ringkasan Metrik Operasional Karbon"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 items-stretch"
        >
          {/* Left Dark-Green & Emerald Sidebar Card Stack matching 213526 */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            {/* Dark Forest Pill Header */}
            <div className="relative rounded-2xl bg-[#0D3B1E] text-white px-5 py-4 shadow-sm overflow-hidden flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider">
                DAPUR TRANSPARANSI ECOTRACE
              </span>
              <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center text-xs font-bold">
                i
              </span>
            </div>

            {/* Total Projects Dark Forest Card */}
            <div className="relative rounded-2xl bg-[#0F4724] text-white px-5 py-4 shadow-sm overflow-hidden">
              <div className="text-[11px] uppercase tracking-wider text-emerald-200 font-semibold">
                TOTAL DASBOR TERBIT
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tabular-nums">{projects.length}</span>
                <span className="text-xs text-emerald-100">Proyek Desa Aktif</span>
              </div>
            </div>

            {/* Emerald Green Stacked Status Panel matching 213526 left green column */}
            <div className="flex-1 rounded-2xl bg-[#257A45] text-white p-3.5 space-y-2.5 shadow-sm">
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-emerald-200" />
                  <span className="text-xs font-semibold">Lolos Uji Integritas</span>
                </div>
                <span className="text-lg font-extrabold tabular-nums">{lolosTotalCount}</span>
              </div>

              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ClipboardCheck className="w-4 h-4 text-emerald-200" />
                  <span className="text-xs font-semibold">Dalam Pengawasan</span>
                </div>
                <span className="text-lg font-extrabold tabular-nums">{pengawasanTotalCount}</span>
              </div>

              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-emerald-200" />
                  <span className="text-xs font-semibold">Akurasi Verifikasi Draft</span>
                </div>
                <span className="text-lg font-extrabold tabular-nums">{verificationAccPct}%</span>
              </div>
            </div>
          </div>

          {/* Right White Master Container with 3 Top-Accent-Bordered Metric Cards matching 213526 */}
          <div className="lg:col-span-9 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  KALKULASI LANGSUNG DRAF PROYEK KARBON &amp; BAGI HASIL WARGA
                </span>
                <button
                  type="button"
                  onClick={() => handleApplySimulatedPreset(0)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1F7A3E] hover:bg-[#155E2E] text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Isi Contoh Simulasi</span>
                </button>
              </div>

              <div className="flex flex-wrap items-baseline gap-2.5 mb-5">
                <span className="text-2xl sm:text-4xl font-extrabold text-[#146C38] tabular-nums">
                  {formatRupiah(draftProject.totalCarbonValueIDR)}
                </span>
                <span className="text-xs text-slate-500">
                  ({formatRupiah(draftProject.totalCarbonValueIDR, true)} · Luas{' '}
                  {formatNumberID(draftProject.forestAreaHa)} Hektare)
                </span>
              </div>
            </div>

            {/* 3 Cards with Distinct Top Accent Borders matching 213526 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Sub-card 1: Green Top Border — Alokasi Dana Masyarakat Desa */}
              <div className="rounded-xl border border-slate-200 border-t-4 border-t-[#1EB854] bg-white p-4 shadow-2xs">
                <div className="text-xs font-semibold text-slate-700">
                  Hak Masyarakat &amp; Desa ({draftProject.shareCommunityPct}%)
                </div>
                <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-2">
                  {formatRupiah(breakdown.communityIDR, true)}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                  {formatRupiah(breakdown.communityIDR)}
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Sudah Cair</span>
                    <span className="font-bold text-[#146C38] tabular-nums">
                      {draftProject.disbursementProgressPct}%
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Patroli Hutan</span>
                    <span className="font-bold text-slate-700 tabular-nums">
                      {draftProject.sharePatrolPct}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-card 2: Amber Top Border — Pemilik Manfaat & Integritas */}
              <div className="rounded-xl border border-slate-200 border-t-4 border-t-[#CA8A04] bg-white p-4 shadow-2xs">
                <div className="text-xs font-semibold text-slate-700">
                  Pemilik Manfaat (Beneficial Owner)
                </div>
                <div className="text-sm font-extrabold text-slate-900 mt-2 truncate">
                  {draftProject.beneficialOwnerName}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                  {draftProject.companyName}
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Porsi Kendali</span>
                    <span className="font-bold text-slate-800 tabular-nums">
                      {draftProject.controlPercentage}%
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Status Hukum</span>
                    <span
                      className={`font-bold ${
                        draftProject.integrityStatus === 'lolos'
                          ? 'text-[#146C38]'
                          : 'text-rose-600'
                      }`}
                    >
                      {draftProject.integrityStatus === 'lolos' ? 'Lolos Uji' : 'Pengawasan'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-card 3: Brown Top Border — Verifikasi Anti-Greenwashing */}
              <div className="rounded-xl border border-slate-200 border-t-4 border-t-[#78350F] bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Audit Anti-Greenwashing
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                    Ton CO2e
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Klaim Perusahaan:{' '}
                  <strong className="text-slate-800 tabular-nums">
                    {formatNumberID(claimedTon)} tCO2e
                  </strong>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Verifikasi Independen:{' '}
                  <strong className="text-[#146C38] tabular-nums">
                    {formatNumberID(verifiedTon)} tCO2e
                  </strong>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">Rasio Keaslian Klaim</span>
                  <span className="font-extrabold text-slate-900 tabular-nums">
                    {verificationAccPct}% Terverifikasi
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HORIZONTAL CATEGORY FILTER PILLS & SIMULATOR BUTTONS */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div
            className="flex items-center flex-wrap gap-2"
            role="tablist"
            aria-label="Kategori Input Dasbor"
          >
            {(
              [
                { id: 'semua', label: 'Semua Input' },
                { id: 'lokasi', label: 'Lokasi Hutan' },
                { id: 'pemilik', label: 'Pemilik Manfaat' },
                { id: 'bagihasil', label: 'Bagi Hasil Warga' },
              ] as { id: CategoryFilter; label: string }[]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setActiveTopTab('pembuatan');
                }}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                  activeCategory === cat.id
                    ? 'bg-[#0D3B1E] text-white shadow-2xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#146C38] hover:text-[#146C38]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleApplySimulatedPreset(0)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#146C38]" />
              <span>Muat Contoh Hutan Lindung</span>
            </button>
            <button
              type="button"
              onClick={() => handleApplySimulatedPreset(1)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>Muat Contoh Lahan Gambut</span>
            </button>
          </div>
        </div>

        {/* OPTIONAL SUB-TAB PANEL: DAFTAR TERBIT */}
        {activeTopTab === 'daftar' && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Daftar Dasbor yang Telah Terbit di Open Publik
                </h2>
                <p className="text-xs text-slate-500">
                  Pilih salah satu proyek di bawah untuk menyunting datanya di formulir atau lihat langsung di portal warga.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopTab('pembuatan')}
                className="px-4 py-2 rounded-xl bg-[#0D3B1E] text-white text-xs font-semibold cursor-pointer"
              >
                Kembali ke Formulir Utama
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {projects.map((proj) => {
                const pBreak = calculateBenefitBreakdown(proj);
                return (
                  <div
                    key={proj.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1">
                        <span className="font-semibold text-slate-700">{proj.companyName}</span>
                        <span
                          className={
                            proj.integrityStatus === 'lolos'
                              ? 'text-[#146C38] font-bold'
                              : 'text-rose-600 font-bold'
                          }
                        >
                          {proj.integrityStatus === 'lolos' ? '✓ Lolos Uji' : '! Dalam Pengawasan'}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 mb-1">{proj.projectName}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{proj.newsHeadline}</p>
                    </div>
                    <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs">
                      <span className="text-[#146C38] font-bold tabular-nums">
                        Hak Warga: {formatRupiah(pBreak.communityIDR, true)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProjectToEdit(proj);
                            setActiveTopTab('pembuatan');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
                        >
                          Sunting
                        </button>
                        <button
                          type="button"
                          onClick={() => onSwitchToOpenPublik(proj.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#1EB854] text-white font-semibold text-xs cursor-pointer"
                        >
                          Lihat Publik
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* MAIN WORKSPACE SPLIT: LEFT BUILDER FORM (8 COL) + RIGHT PREVIEW   */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT BUILDER FORM (White Rounded Card with Green Top Accent Border) */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 border-t-4 border-t-[#146C38] bg-white p-6 sm:p-8 shadow-xs space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#146C38] flex items-center justify-center">
                  <TreePine className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
                    Ruang Pembuatan &amp; Pengolahan Dasbor Warga
                  </h1>
                  <p className="text-xs text-slate-500">
                    Unggah laporan mentah atau masukkan parameter keterbukaan proyek karbon untuk diterbitkan ke warga
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#146C38] bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Sinkronisasi Langsung</span>
              </span>
            </div>

            {/* FILE DROPZONE (UI SIMULATOR) */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingFile(false);
                handleApplySimulatedPreset(0);
              }}
              className={`rounded-2xl border-2 border-dashed p-5 transition-all ${
                isDraggingFile
                  ? 'border-[#1EB854] bg-emerald-50/70'
                  : 'border-slate-300 bg-slate-50/70 hover:border-[#146C38]'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100/80 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                    <Upload className="w-5 h-5 text-[#146C38]" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Simulator Ekstraksi Laporan Perusahaan (PDF / CSV)
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Tarik berkas laporan tahunan ke sini atau klik tombol simulasi untuk mengisi formulir otomatis.
                    </p>
                    {uploadedFileName && (
                      <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#146C38] font-semibold">
                        <FileText className="w-3.5 h-3.5" />
                        <span>Berkas aktif: {uploadedFileName}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="px-4 py-2 rounded-xl bg-[#0D3B1E] hover:bg-[#14532D] text-white font-semibold text-xs cursor-pointer transition">
                    <span>Pilih Berkas PDF/CSV</span>
                    <input
                      type="file"
                      accept=".pdf,.csv,.txt"
                      onChange={handleFileInputChange}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleApplySimulatedPreset(0)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[#146C38] font-semibold text-xs transition cursor-pointer"
                  >
                    Simulasi Ekstrak PDF
                  </button>
                </div>
              </div>
            </div>

            {/* 1. IDENTITAS PROYEK, KODE REFERENSI & HUTAN */}
            {showLokasiSection && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-4 h-4 text-[#146C38]" />
                  <h2 className="text-sm font-bold text-slate-900">
                    1. Identitas Proyek, Kode Referensi &amp; Kawasan Hutan
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="input-project-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Nama Proyek Karbon
                    </label>
                    <input
                      id="input-project-name"
                      type="text"
                      value={draftProject.projectName}
                      onChange={(e) => updateField('projectName', e.target.value)}
                      placeholder="Contoh: Proyek Restorasi Hutan Wilayah A"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#146C38]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="input-company-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Nama Badan Usaha / Pelaksana (PT / Koperasi)
                    </label>
                    <input
                      id="input-company-name"
                      type="text"
                      value={draftProject.companyName}
                      onChange={(e) => updateField('companyName', e.target.value)}
                      placeholder="Contoh: PT Hutan Lestari Bersama"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#146C38]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="input-ref-code"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Kode Referensi Proyek
                    </label>
                    <input
                      id="input-ref-code"
                      type="text"
                      value={draftProject.referenceCode || 'ET-REG-2026-WLA-001'}
                      onChange={(e) => updateField('referenceCode', e.target.value)}
                      placeholder="Contoh: ET-REG-2026-WLA-001"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:border-[#146C38]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="input-category"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Kategori Ekosistem Proyek
                    </label>
                    <select
                      id="input-category"
                      value={draftProject.category || 'Hutan & Gambut'}
                      onChange={(e) =>
                        updateField('category', e.target.value as ProjectCategory)
                      }
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#146C38]"
                    >
                      <option value="Hutan & Gambut">Hutan &amp; Gambut</option>
                      <option value="Energi Bersih">Energi Bersih</option>
                      <option value="Mangrove & Pesisir">Mangrove &amp; Pesisir</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="input-village-location"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Lokasi Wilayah / Desa Terdampak
                    </label>
                    <input
                      id="input-village-location"
                      type="text"
                      value={draftProject.villageLocation}
                      onChange={(e) => updateField('villageLocation', e.target.value)}
                      placeholder="Contoh: Desa Bukit Damai & Desa Rimba Asri, Wilayah A"
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#146C38]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="input-forest-area"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Luas Area Hutan (Hektare)
                    </label>
                    <input
                      id="input-forest-area"
                      type="number"
                      min={1}
                      step={100}
                      value={draftProject.forestAreaHa}
                      onChange={(e) =>
                        updateField('forestAreaHa', Math.max(1, Number(e.target.value) || 0))
                      }
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#146C38]"
                    />
                    <span className="text-[11px] text-slate-500 mt-1 block">
                      Setara ±{formatNumberID(breakdown.footballFieldsEquivalent)} lapangan sepak bola
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="input-carbon-value"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Total Nilai Penjualan Karbon (Rupiah)
                    </label>
                    <input
                      id="input-carbon-value"
                      type="number"
                      min={1000000}
                      step={500000000}
                      value={draftProject.totalCarbonValueIDR}
                      onChange={(e) =>
                        updateField('totalCarbonValueIDR', Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#146C38]"
                    />
                    <span className="text-[11px] text-[#146C38] font-semibold mt-1 block tabular-nums">
                      Terbaca: {formatRupiah(draftProject.totalCarbonValueIDR, true)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 2. DATA PEMILIK MANFAAT (BENEFICIAL OWNER) & VERIFIKASI ANTI-GREENWASHING */}
            {showPemilikSection && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#146C38]" />
                      <h2 className="text-sm font-bold text-slate-900">
                        2. Data Pemilik Manfaat (Beneficial Owner) &amp; Uji Integritas
                      </h2>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Keterbukaan Pengendali Korporasi
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-8">
                      <label
                        htmlFor="input-bo-name"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Nama Individu Pengendali Utama
                      </label>
                      <input
                        id="input-bo-name"
                        type="text"
                        value={draftProject.beneficialOwnerName}
                        onChange={(e) => updateField('beneficialOwnerName', e.target.value)}
                        placeholder="Nama lengkap pemilik manfaat sebenarnya"
                        className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#146C38]"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label
                        htmlFor="input-bo-control"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Persentase Kendali (%)
                      </label>
                      <input
                        id="input-bo-control"
                        type="number"
                        min={1}
                        max={100}
                        value={draftProject.controlPercentage}
                        onChange={(e) =>
                          updateField(
                            'controlPercentage',
                            Math.min(100, Math.max(1, Number(e.target.value) || 0))
                          )
                        }
                        className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#146C38]"
                      />
                    </div>

                    <div className="sm:col-span-12">
                      <label
                        htmlFor="input-bo-affiliates"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Daftar Perusahaan Terafiliasi (Pisahkan dengan koma)
                      </label>
                      <input
                        id="input-bo-affiliates"
                        type="text"
                        value={draftProject.affiliatedCompanies}
                        onChange={(e) => updateField('affiliatedCompanies', e.target.value)}
                        placeholder="Contoh: PT Hijau Nusantara Sejahtera, Koperasi Hutan Warga"
                        className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#146C38]"
                      />
                    </div>

                    {/* Interactive Toggle for Status Uji Integritas */}
                    <div className="sm:col-span-12 pt-1">
                      <span className="block text-xs font-semibold text-slate-700 mb-2">
                        Status Uji Integritas &amp; Kepatuhan Hukum
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => updateField('integrityStatus', 'lolos')}
                          className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                            draftProject.integrityStatus === 'lolos'
                              ? 'bg-emerald-50 border-[#1EB854] text-emerald-950 shadow-2xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-5 h-5 shrink-0 ${
                              draftProject.integrityStatus === 'lolos'
                                ? 'text-[#146C38]'
                                : 'text-slate-400'
                            }`}
                          />
                          <div>
                            <div className="text-xs font-bold">
                              Lolos Uji Integritas — Hijau
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Bebas sengketa lahan adat &amp; pajak patuh
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => updateField('integrityStatus', 'pengawasan')}
                          className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                            draftProject.integrityStatus === 'pengawasan'
                              ? 'bg-rose-50 border-rose-400 text-rose-950 shadow-2xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <AlertTriangle
                            className={`w-5 h-5 shrink-0 ${
                              draftProject.integrityStatus === 'pengawasan'
                                ? 'text-rose-600'
                                : 'text-slate-400'
                            }`}
                          />
                          <div>
                            <div className="text-xs font-bold">
                              Dalam Pengawasan Hukum — Merah
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Terdapat catatan audit / pengawasan warga
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Anti-Greenwashing Inputs: Klaim Perusahaan vs Hasil Verifikasi Independen */}
                <div className="pt-4 border-t border-slate-200">
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 className="w-4 h-4 text-[#0EA594]" />
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                      Data Grafik Anti-Greenwashing (Klaim vs. Verifikasi Lapangan)
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="input-claimed-ton"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Klaim Pengurangan Emisi Perusahaan (ton CO2e)
                      </label>
                      <input
                        id="input-claimed-ton"
                        type="number"
                        min={1000}
                        step={5000}
                        value={claimedTon}
                        onChange={(e) =>
                          updateField(
                            'claimedReductionTon',
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#0EA594]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="input-verified-ton"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Hasil Verifikasi Independen (ton CO2e)
                      </label>
                      <input
                        id="input-verified-ton"
                        type="number"
                        min={1000}
                        step={5000}
                        value={verifiedTon}
                        onChange={(e) =>
                          updateField(
                            'verifiedReductionTon',
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. ALOKASI BAGI HASIL (BENEFIT SHARING) */}
            {showBagiHasilSection && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-[#146C38]" />
                    <h2 className="text-sm font-bold text-slate-900">
                      3. Alokasi Bagi Hasil (Total Wajib 100%)
                    </h2>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoBalance100}
                      onChange={(e) => setAutoBalance100(e.target.checked)}
                      className="rounded border-slate-300 text-[#146C38]"
                    />
                    <span>Seimbangkan Otomatis 100%</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  {/* Slider 1: Masyarakat Lokal & Desa */}
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-comm" className="font-bold text-[#146C38]">
                        Masyarakat Lokal &amp; Desa Penjaga Hutan (%)
                      </label>
                      <span className="font-extrabold tabular-nums text-sm text-[#146C38]">
                        {draftProject.shareCommunityPct}%
                      </span>
                    </div>
                    <input
                      id="slider-comm"
                      type="range"
                      min={0}
                      max={100}
                      value={draftProject.shareCommunityPct}
                      onChange={(e) =>
                        handleAllocationChange('shareCommunityPct', Number(e.target.value))
                      }
                      className="w-full cursor-pointer"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                      <span>Nilai Hak Warga:</span>
                      <span className="font-bold text-slate-900">
                        {formatRupiah(breakdown.communityIDR)}
                      </span>
                    </div>
                  </div>

                  {/* Slider 2: Biaya Perawatan & Patroli Hutan */}
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-patrol" className="font-bold text-blue-700">
                        Biaya Perawatan &amp; Patroli Hutan (%)
                      </label>
                      <span className="font-extrabold tabular-nums text-sm text-blue-700">
                        {draftProject.sharePatrolPct}%
                      </span>
                    </div>
                    <input
                      id="slider-patrol"
                      type="range"
                      min={0}
                      max={100}
                      value={draftProject.sharePatrolPct}
                      onChange={(e) =>
                        handleAllocationChange('sharePatrolPct', Number(e.target.value))
                      }
                      className="w-full cursor-pointer"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                      <span>Dana Operasional Hutan:</span>
                      <span className="font-bold text-slate-900">
                        {formatRupiah(breakdown.patrolIDR)}
                      </span>
                    </div>
                  </div>

                  {/* Slider 3: Setoran Negara / PNBP */}
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-state" className="font-bold text-amber-700">
                        Setoran Negara / PNBP (%)
                      </label>
                      <span className="font-extrabold tabular-nums text-sm text-amber-700">
                        {draftProject.shareStatePct}%
                      </span>
                    </div>
                    <input
                      id="slider-state"
                      type="range"
                      min={0}
                      max={100}
                      value={draftProject.shareStatePct}
                      onChange={(e) =>
                        handleAllocationChange('shareStatePct', Number(e.target.value))
                      }
                      className="w-full cursor-pointer"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                      <span>Kas Negara / Daerah:</span>
                      <span className="font-bold text-slate-900">
                        {formatRupiah(breakdown.stateIDR)}
                      </span>
                    </div>
                  </div>

                  {/* Slider 4: Keuntungan Perusahaan */}
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-company" className="font-bold text-purple-700">
                        Keuntungan Perusahaan (%)
                      </label>
                      <span className="font-extrabold tabular-nums text-sm text-purple-700">
                        {draftProject.shareCompanyPct}%
                      </span>
                    </div>
                    <input
                      id="slider-company"
                      type="range"
                      min={0}
                      max={100}
                      value={draftProject.shareCompanyPct}
                      onChange={(e) =>
                        handleAllocationChange('shareCompanyPct', Number(e.target.value))
                      }
                      className="w-full cursor-pointer"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                      <span>Porsi Badan Usaha:</span>
                      <span className="font-bold text-slate-900">
                        {formatRupiah(breakdown.companyIDR)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progres Pencairan Dana ke Kas Desa Slider */}
                <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="slider-disbursement"
                      className="text-xs font-bold text-[#146C38]"
                    >
                      Progres Pencairan Dana ke Kas Desa (%)
                    </label>
                    <span className="text-sm font-extrabold tabular-nums text-[#146C38]">
                      {draftProject.disbursementProgressPct}% Cair (
                      {formatRupiah(breakdown.disbursedCommunityIDR)})
                    </span>
                  </div>
                  <input
                    id="slider-disbursement"
                    type="range"
                    min={0}
                    max={100}
                    value={draftProject.disbursementProgressPct}
                    onChange={(e) =>
                      updateField('disbursementProgressPct', Number(e.target.value))
                    }
                    className="w-full cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-600 mt-1 tabular-nums">
                    <span>
                      Telah diterima Kas Desa: {formatRupiah(breakdown.disbursedCommunityIDR)}
                    </span>
                    <span>Sisa proses salur: {formatRupiah(breakdown.pendingCommunityIDR)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 4. KONTEN BERITA RAMAH WARGA */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#146C38]" />
                  <h2 className="text-sm font-bold text-slate-900">
                    4. Konten Berita Ramah Warga (Portal Open Publik)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleAutoGenerateNews}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[#146C38] text-xs font-semibold transition cursor-pointer"
                >
                  Susun Ringkasan Otomatis dari Angka
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="input-news-headline"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Judul Berita Utama
                  </label>
                  <input
                    id="input-news-headline"
                    type="text"
                    value={draftProject.newsHeadline}
                    onChange={(e) => updateField('newsHeadline', e.target.value)}
                    placeholder="Judul berita yang mudah dipahami warga desa"
                    className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#146C38]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="input-news-summary"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Ringkasan Singkat 30 Detik
                  </label>
                  <textarea
                    id="input-news-summary"
                    rows={3}
                    value={draftProject.newsSummary30s}
                    onChange={(e) => updateField('newsSummary30s', e.target.value)}
                    placeholder="Intisari berita dalam 2-3 kalimat sederhana..."
                    className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#146C38]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PREVIEW & PUBLICATION COLUMN (4 COL) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Top Card: Pengaturan Tampilan Modul Publik */}
            <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#1EB854] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#146C38]">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-sm text-slate-900 leading-tight">
                    Pengaturan Tampilan Publik
                  </h2>
                  <span className="text-xs text-slate-500">
                    Sakelar Modul Transparansi Warga
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {/* Toggle 1 */}
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Tampilkan Peta Batas Hutan
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Pin desa &amp; perbandingan lapangan bola
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draftProject.showForestMap}
                    aria-label="Tampilkan Peta Batas Hutan"
                    onClick={() => updateField('showForestMap', !draftProject.showForestMap)}
                    className={`w-13 h-7 rounded-full p-0.5 flex items-center transition-colors cursor-pointer shrink-0 ${
                      draftProject.showForestMap
                        ? 'bg-[#1EB854] justify-end'
                        : 'bg-slate-300 justify-start'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-[10px] font-bold text-slate-800">
                      {draftProject.showForestMap ? '✓' : '✕'}
                    </span>
                  </button>
                </div>

                {/* Toggle 2 */}
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Buka Identitas Pemilik Manfaat
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Nama pengendali, afiliasi &amp; status hukum
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draftProject.showBeneficialOwner}
                    aria-label="Buka Identitas Pemilik Manfaat"
                    onClick={() =>
                      updateField('showBeneficialOwner', !draftProject.showBeneficialOwner)
                    }
                    className={`w-13 h-7 rounded-full p-0.5 flex items-center transition-colors cursor-pointer shrink-0 ${
                      draftProject.showBeneficialOwner
                        ? 'bg-[#1EB854] justify-end'
                        : 'bg-slate-300 justify-start'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-[10px] font-bold text-slate-800">
                      {draftProject.showBeneficialOwner ? '✓' : '✕'}
                    </span>
                  </button>
                </div>

                {/* Toggle 3 */}
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Tampilkan Rincian Dana Warga
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Grafik donat Rupiah &amp; pencairan Kas Desa
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draftProject.showCommunityFunds}
                    aria-label="Tampilkan Rincian Dana Warga"
                    onClick={() =>
                      updateField('showCommunityFunds', !draftProject.showCommunityFunds)
                    }
                    className={`w-13 h-7 rounded-full p-0.5 flex items-center transition-colors cursor-pointer shrink-0 ${
                      draftProject.showCommunityFunds
                        ? 'bg-[#1EB854] justify-end'
                        : 'bg-slate-300 justify-start'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-[10px] font-bold text-slate-800">
                      {draftProject.showCommunityFunds ? '✓' : '✕'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Card: Pratinjau Rincian Rupiah & Tombol Terbitkan */}
            <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs overflow-hidden">
              <div className="pointer-events-none absolute -top-3 -right-3">
                <HoneycombWatermark className="w-24 h-24" color="#16A34A" />
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#146C38]">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-sm text-slate-900 leading-tight">
                    Pratinjau Rincian Rupiah
                  </h2>
                  <span className="text-xs text-slate-500">
                    Kalkulasi Langsung ke Portal Warga
                  </span>
                </div>
              </div>

              <div className="my-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">
                  Hak Masyarakat Lokal &amp; Desa ({draftProject.shareCommunityPct}%)
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#146C38] tabular-nums mt-0.5">
                  {formatRupiah(breakdown.communityIDR, true)}
                </div>
                <div className="text-[11px] text-slate-600 font-medium tabular-nums mt-0.5">
                  {formatRupiah(breakdown.communityIDR)}
                </div>

                <div className="mt-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between tabular-nums">
                    <span className="text-slate-600">
                      Patroli &amp; Rawat Hutan ({draftProject.sharePatrolPct}%)
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatRupiah(breakdown.patrolIDR, true)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between tabular-nums">
                    <span className="text-slate-600">
                      Setoran Negara / PNBP ({draftProject.shareStatePct}%)
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatRupiah(breakdown.stateIDR, true)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between tabular-nums">
                    <span className="text-slate-600">
                      Porsi Badan Usaha ({draftProject.shareCompanyPct}%)
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatRupiah(breakdown.companyIDR, true)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1">
                    <span>Progres Salur Kas Desa</span>
                    <span className="tabular-nums text-[#146C38]">
                      {draftProject.disbursementProgressPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-[#1EB854] rounded-full transition-all"
                      style={{ width: `${draftProject.disbursementProgressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Primary Action Button: Terbitkan ke Portal Open Publik */}
              <button
                type="button"
                onClick={handlePublish}
                className="w-full py-3.5 px-5 rounded-xl bg-[#146C38] hover:bg-[#0D3B1E] text-white font-bold text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Terbitkan ke Portal Open Publik</span>
              </button>

              {justPublishedId ? (
                <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950">
                  <div className="text-xs font-bold mb-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#146C38] shrink-0" />
                    <span>Dasbor &amp; Berita Berhasil Diterbitkan!</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSwitchToOpenPublik(justPublishedId)}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#1EB854] hover:bg-[#169C44] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <span>Lihat Hasil di Open Publik →</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onSwitchToOpenPublik(draftProject.id)}
                  className="mt-2.5 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <span>Lihat Hasil di Open Publik →</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Deep Forest-Green Footer matching OpenPublikScreen & 213603 */}
      <footer className="bg-[#0D3B1E] text-white px-6 sm:px-10 py-6 mt-10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-emerald-100/85">
          <div className="flex items-center gap-2.5">
            <span className="font-extrabold text-white text-sm">EcoTrace</span>
            <span aria-hidden="true">·</span>
            <span>Ruang Teknisi &amp; Verifikator Keterbukaan Karbon Warga</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onSwitchToOpenPublik(draftProject.id)}
              className="text-emerald-300 hover:text-white font-semibold cursor-pointer"
            >
              Portal Open Publik
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="text-emerald-300 hover:text-white font-semibold cursor-pointer"
            >
              Ganti Peran / Keluar
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
