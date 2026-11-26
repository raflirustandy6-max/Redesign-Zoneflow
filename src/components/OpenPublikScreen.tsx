import React, { useState, useMemo, useEffect } from 'react';
import { ComplaintPortal } from './complaints/ComplaintPortal';
import {
  Search,
  TreePine,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  Share2,
  Check,
  Copy,
  Users,
  Building2,
  Clock,
  Eye,
  ChevronDown,
  ExternalLink,
  X,
  Mail,
  Phone,
  Globe,
  SlidersHorizontal,
  MessageSquareWarning,
} from 'lucide-react';
import {
  CarbonProject,
  ProjectCategory,
  calculateBenefitBreakdown,
  formatRupiah,
  formatNumberID,
  generateCitizenArticleParagraphs,
  generateWhatsAppShareText,
} from '../utils/carbonCalc';

interface OpenPublikScreenProps {
  projects: CarbonProject[];
  selectedProjectId: string | null;
  onSelectProject: (projectId: string | null) => void;
  onSwitchToLogin: () => void;
  onSwitchToOperasional: (projectToEdit?: CarbonProject) => void;
}

type PublikNavTab = 'beranda' | 'peta' | 'kabar' | 'faq' | 'pengaduan';
type CategoryFilterPill = 'Semua Proyek' | ProjectCategory;

interface CitizenFaqItem {
  id: string;
  question: string;
  answer: string;
}

const CITIZEN_FAQ_LIST: CitizenFaqItem[] = [
  {
    id: 'faq-1',
    question: 'Apa itu Pemilik Manfaat (Beneficial Owner) dan mengapa warga desa perlu tahu?',
    answer:
      'Pemilik Manfaat adalah individu manusia sebenarnya yang mengendalikan dan menikmati keuntungan dari perusahaan pengelola proyek karbon. Dengan membuka nama pengendali utama beserta perusahaan afiliasinya, masyarakat desa dapat memastikan tidak ada perusahaan cangkang atau pihak bermasalah hukum yang mengelola hutan adat dan hutan desa.',
  },
  {
    id: 'faq-2',
    question: 'Bagaimana cara warga mengecek apakah klaim karbon perusahaan itu benar (Anti-Greenwashing)?',
    answer:
      'Pada grafik "Klaim Perusahaan vs. Hasil Verifikasi Lapangan" di portal EcoTrace, warga dapat membandingkan langsung angka ton CO2e yang diklaim perusahaan (batang hijau toska) dengan hasil pemeriksaan auditor independen (batang biru). Jika selisihnya jauh lebih rendah, proyek tersebut akan diberi penanda pengawasan agar masyarakat waspada terhadap potensi greenwashing.',
  },
  {
    id: 'faq-3',
    question: 'Berapa persen dana penjualan karbon yang menjadi hak masyarakat lokal & desa penjaga hutan?',
    answer:
      'Besaran alokasi bagi hasil warga ditetapkan secara terbuka di dalam perjanjian proyek karbon desa (rata-rata 30% hingga 45% dari nilai penjualan bersih), di luar biaya operasional patroli dan perawatan hutan. Seluruh nilai Rupiah dan persentase pencairannya ke Kas Desa ditampilkan secara langsung pada Kartu Bagi Hasil Warga.',
  },
  {
    id: 'faq-4',
    question: 'Apa arti status "Lolos Uji Integritas (Hijau)" dan "Dalam Pengawasan Hukum (Merah)"?',
    answer:
      'Status "Lolos Uji Integritas" menandakan badan usaha dan pemilik manfaatnya bebas dari catatan sengketa lahan warga, patuh kewajiban negara (PNBP), serta penyaluran dana desanya berjalan sesuai jadwal. Status "Dalam Pengawasan Hukum" menandakan adanya catatan audit, keterlambatan salur dana desa, atau verifikasi lapangan yang sedang ditinjau bersama masyarakat.',
  },
  {
    id: 'faq-5',
    question: 'Bagaimana cara menyebarkan laporan bagi hasil karbon ini ke grup WhatsApp warga atau Balai Desa?',
    answer:
      'Klik tombol hijau "Lihat Detail" pada proyek desa Anda, lalu tekan tombol "Bagikan Kabar ke WhatsApp Warga" di bagian bawah dasbor. Sistem otomatis merangkum luas hutan, nama pemilik manfaat, status integritas, dan jumlah Rupiah hak warga ke dalam format pesan singkat yang siap disalin atau dikirim ke WhatsApp.',
  },
];

/** Subtle SVG Honeycomb Pattern inspired by 213807 / 213658 / 213736 */
export const HoneycombWatermark: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-32 h-32',
  color = '#16A34A',
}) => (
  <svg
    viewBox="0 0 140 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <g stroke={color} strokeWidth="1.8" opacity="0.22">
      <polygon points="30,10 45,18 45,35 30,43 15,35 15,18" fill={color} fillOpacity="0.08" />
      <polygon points="62,10 77,18 77,35 62,43 47,35 47,18" fill={color} fillOpacity="0.14" />
      <polygon points="94,10 109,18 109,35 94,43 79,35 79,18" fill={color} fillOpacity="0.06" />
      <polygon points="46,38 61,46 61,63 46,71 31,63 31,46" fill={color} fillOpacity="0.12" />
      <polygon points="78,38 93,46 93,63 78,71 63,63 63,46" fill={color} fillOpacity="0.18" />
      <polygon points="110,38 125,46 125,63 110,71 95,63 95,46" fill={color} fillOpacity="0.09" />
      <polygon points="62,66 77,74 77,91 62,99 47,91 47,74" fill={color} fillOpacity="0.07" />
      <polygon points="94,66 109,74 109,91 94,99 79,91 79,74" fill={color} fillOpacity="0.15" />
    </g>
  </svg>
);

export const OpenPublikScreen: React.FC<OpenPublikScreenProps> = ({
  projects,
  selectedProjectId,
  onSelectProject,
  onSwitchToLogin,
  onSwitchToOperasional,
}) => {
  const [activeNavTab, setActiveNavTab] = useState<PublikNavTab>('beranda');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryPill, setActiveCategoryPill] =
    useState<CategoryFilterPill>('Semua Proyek');
  const [tableStatusTab, setTableStatusTab] = useState<'semua' | 'lolos' | 'pengawasan'>('semua');
  const [tableSearch, setTableSearch] = useState('');
  const [faqSearch, setFaqSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [copiedWA, setCopiedWA] = useState(false);
  // Modul 8 — Complaint & Audit
  const [complaintProjectId, setComplaintProjectId] = useState<string | null>(null);
  const [complaintSummary, setComplaintSummary] = useState<Record<string, { total: number; inProgress: number; resolved: number }>>({});
  useEffect(() => {
    fetch('/api/complaints/by-project')
      .then((r) => (r.ok ? r.json() : {}))
      .then(setComplaintSummary)
      .catch(() => setComplaintSummary({}));
  }, [selectedProjectId, activeNavTab]);
  const openComplaintPortal = (projectId: string | null) => {
    setComplaintProjectId(projectId);
    onSelectProject(null);
    setActiveNavTab('pengaduan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  // Filter projects by top hero search + category pills
  const categoryFilteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((proj) => {
      const cat = proj.category || 'Hutan & Gambut';
      const matchesCat =
        activeCategoryPill === 'Semua Proyek' ? true : cat === activeCategoryPill;
      if (!q) return matchesCat;
      const haystack =
        `${proj.projectName} ${proj.companyName} ${proj.villageLocation} ${proj.newsHeadline} ${proj.beneficialOwnerName} ${proj.referenceCode || ''}`.toLowerCase();
      return matchesCat && haystack.includes(q);
    });
  }, [projects, searchQuery, activeCategoryPill]);

  // Further filter for the Structured Project & News List table
  const tableFilteredProjects = useMemo(() => {
    const tq = tableSearch.trim().toLowerCase();
    return categoryFilteredProjects.filter((proj) => {
      const matchesTab =
        tableStatusTab === 'semua' ? true : proj.integrityStatus === tableStatusTab;
      if (!tq) return matchesTab;
      const haystack =
        `${proj.projectName} ${proj.companyName} ${proj.villageLocation} ${proj.newsHeadline} ${proj.beneficialOwnerName} ${proj.referenceCode || ''}`.toLowerCase();
      return matchesTab && haystack.includes(tq);
    });
  }, [categoryFilteredProjects, tableStatusTab, tableSearch]);

  // Aggregate KPI metrics dynamically from active projects
  const aggregateKPIs = useMemo(() => {
    const list = categoryFilteredProjects.length > 0 ? categoryFilteredProjects : projects;
    let totalCarbonIDR = 0;
    let totalDisbursedVillageIDR = 0;
    let totalAllocatedVillageIDR = 0;
    let sumCommunityPct = 0;
    let sumPatrolPct = 0;
    let sumStatePct = 0;
    let sumCompanyPct = 0;
    let lolosCount = 0;
    let pengawasanCount = 0;

    list.forEach((p) => {
      const b = calculateBenefitBreakdown(p);
      totalCarbonIDR += p.totalCarbonValueIDR;
      totalDisbursedVillageIDR += b.disbursedCommunityIDR;
      totalAllocatedVillageIDR += b.communityIDR;
      sumCommunityPct += p.shareCommunityPct;
      sumPatrolPct += p.sharePatrolPct;
      sumStatePct += p.shareStatePct;
      sumCompanyPct += p.shareCompanyPct;
      if (p.integrityStatus === 'lolos') lolosCount++;
      else pengawasanCount++;
    });

    const count = Math.max(1, list.length);
    return {
      totalCarbonIDR,
      totalDisbursedVillageIDR,
      totalAllocatedVillageIDR,
      avgCommunityPct: Math.round((sumCommunityPct / count) * 10) / 10,
      avgPatrolPct: Math.round((sumPatrolPct / count) * 10) / 10,
      avgStatePct: Math.round((sumStatePct / count) * 10) / 10,
      avgCompanyPct: Math.round((sumCompanyPct / count) * 10) / 10,
      lolosCount,
      pengawasanCount,
      totalProjects: list.length,
    };
  }, [categoryFilteredProjects, projects]);

  const filteredFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    if (!q) return CITIZEN_FAQ_LIST;
    return CITIZEN_FAQ_LIST.filter(
      (item) =>
        item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
    );
  }, [faqSearch]);

  const handleOpenDetail = (projectId: string) => {
    onSelectProject(projectId);
    const target = projects.find((p) => p.id === projectId);
    if (target && target.zones.length > 0) {
      setActiveZoneId(target.zones[0].id);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyWhatsApp = (project: CarbonProject) => {
    const text = generateWhatsAppShareText(project);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedWA(true);
    setTimeout(() => setCopiedWA(false), 2500);
  };

  // Multi-bar data for Grouped Bar Chart (Anti-Greenwashing: Claimed vs Verified)
  // Combines historical village monitoring stages + every live project from state
  const antiGreenwashingSeries = useMemo(() => {
    const activeList = categoryFilteredProjects.length > 0 ? categoryFilteredProjects : projects;
    const projectBars = activeList.map((p, idx) => ({
      label: p.villageLocation.split(',')[0].replace(/^Desa\s+/i, 'Desa '),
      fullTitle: p.projectName,
      claimed: p.claimedReductionTon || Math.round(p.forestAreaHa * 42),
      verified:
        p.verifiedReductionTon ||
        Math.round(
          p.forestAreaHa * (p.integrityStatus === 'lolos' ? 41 : 28)
        ),
      status: p.integrityStatus,
      id: p.id || `p-${idx}`,
    }));

    return [
      {
        label: 'Tahap I (2022)',
        fullTitle: 'Rekapitulasi Awal Hutan Desa 2022',
        claimed: 210000,
        verified: 205000,
        status: 'lolos' as const,
        id: 'hist-1',
      },
      {
        label: 'Tahap II (2023)',
        fullTitle: 'Rekapitulasi Hutan Desa 2023',
        claimed: 340000,
        verified: 332000,
        status: 'lolos' as const,
        id: 'hist-2',
      },
      ...projectBars,
    ];
  }, [categoryFilteredProjects, projects]);

  // Combo Bar + Line data: Realisasi Pencairan Dana Desa (Juta Rp) vs Target Komitmen Bagi Hasil
  const disbursementComboSeries = useMemo(() => {
    const activeList = categoryFilteredProjects.length > 0 ? categoryFilteredProjects : projects;
    const projectItems = activeList.map((p) => {
      const b = calculateBenefitBreakdown(p);
      return {
        label: p.villageLocation.split(',')[0].replace(/^Desa\s+/i, 'Desa '),
        disbursedJuta: Math.round(b.disbursedCommunityIDR / 1_000_000),
        targetJuta: Math.round(b.communityIDR / 1_000_000),
        pct: p.disbursementProgressPct,
      };
    });

    return [
      { label: 'TW 1', disbursedJuta: 4200, targetJuta: 4500, pct: 93 },
      { label: 'TW 2', disbursedJuta: 6800, targetJuta: 7200, pct: 94 },
      ...projectItems,
    ];
  }, [categoryFilteredProjects, projects]);

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 flex flex-col justify-between relative overflow-x-hidden">
      {/* Subtle Top-Right Hexagonal Honeycomb Background Watermark matching 213658 / 213736 / 213807 */}
      <div className="pointer-events-none absolute top-16 right-0 z-0 opacity-75">
        <HoneycombWatermark className="w-64 h-64 sm:w-80 sm:h-80" color="#16A34A" />
      </div>

      {/* ===================================================================== */}
      {/* A. CLEAN TOP NAVIGATION BAR (Inspired by 213511)                      */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-10 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: EcoTrace Emerald Leaf Logo inside clean white rounded pill frame */}
          <button
            type="button"
            onClick={() => {
              onSelectProject(null);
              setActiveNavTab('beranda');
            }}
            className="flex items-center gap-2.5 px-2.5 sm:px-4 py-2 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-emerald-600/40 transition cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#146C38] to-[#1EB854] flex items-center justify-center text-white shadow-xs">
              <TreePine className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="text-lg font-extrabold tracking-tight text-[#146C38] block leading-none">
                EcoTrace
              </span>
              <span className="text-[10px] font-medium text-slate-500">
                Carbon Integrity Portal
              </span>
            </div>
          </button>

          {/* Center Navigation Links: Beranda, Peta Hutan, Kabar Karbon, Tanya Jawab (FAQ) */}
          <nav
            aria-label="Navigasi Utama Portal Open Publik"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-semibold text-slate-700"
          >
            <button
              type="button"
              onClick={() => {
                onSelectProject(null);
                setActiveNavTab('beranda');
              }}
              className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
                !selectedProject && activeNavTab === 'beranda'
                  ? 'text-[#146C38] font-bold'
                  : 'hover:text-[#146C38]'
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectProject(null);
                setActiveNavTab('peta');
              }}
              className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
                !selectedProject && activeNavTab === 'peta'
                  ? 'text-[#146C38] font-bold'
                  : 'hover:text-[#146C38]'
              }`}
            >
              Peta Hutan
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectProject(null);
                setActiveNavTab('kabar');
                const el = document.getElementById('daftar-kabar-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
                !selectedProject && activeNavTab === 'kabar'
                  ? 'text-[#146C38] font-bold'
                  : 'hover:text-[#146C38]'
              }`}
            >
              Kabar Karbon
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectProject(null);
                setActiveNavTab('faq');
              }}
              className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
                !selectedProject && activeNavTab === 'faq'
                  ? 'text-[#146C38] font-bold'
                  : 'hover:text-[#146C38]'
              }`}
            >
              Tanya Jawab (FAQ)
            </button>
            <button
              type="button"
              onClick={() => openComplaintPortal(null)}
              className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
                !selectedProject && activeNavTab === 'pengaduan'
                  ? 'text-[#146C38] font-bold'
                  : 'hover:text-[#146C38]'
              }`}
            >
              Pengaduan
            </button>
          </nav>

          {/* Right: Active Mode Badge + Dapur Operasional Link + Outlined Ganti Peran / Keluar Button */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden 2xl:flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
              <span className="w-2.5 h-2 rounded-xs bg-[#146C38]" />
              <span>Mode Open Publik</span>
            </div>

            <button
              type="button"
              onClick={() => onSwitchToOperasional(selectedProject || projects[0])}
              className="px-3 sm:px-4 py-2 rounded-xl bg-[#0D2316] hover:bg-[#163824] text-white text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap"
            >
              <span className="hidden sm:inline">Ruang </span>Teknisi
            </button>

            <button
              type="button"
              onClick={onSwitchToLogin}
              aria-label="Ganti Peran / Keluar"
              className="px-3 sm:px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap"
            >
              <span className="hidden sm:inline">Ganti Peran / </span>Keluar
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="flex lg:hidden flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-3 mt-2 border-t border-slate-100 text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => {
              onSelectProject(null);
              setActiveNavTab('beranda');
            }}
            className={!selectedProject && activeNavTab === 'beranda' ? 'text-[#146C38] font-bold' : ''}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectProject(null);
              setActiveNavTab('peta');
            }}
            className={!selectedProject && activeNavTab === 'peta' ? 'text-[#146C38] font-bold' : ''}
          >
            Peta Hutan
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectProject(null);
              setActiveNavTab('kabar');
            }}
            className={!selectedProject && activeNavTab === 'kabar' ? 'text-[#146C38] font-bold' : ''}
          >
            Kabar Karbon
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectProject(null);
              setActiveNavTab('faq');
            }}
            className={!selectedProject && activeNavTab === 'faq' ? 'text-[#146C38] font-bold' : ''}
          >
            Tanya Jawab (FAQ)
          </button>
          <button
            type="button"
            onClick={() => openComplaintPortal(null)}
            className={!selectedProject && activeNavTab === 'pengaduan' ? 'text-[#146C38] font-bold' : ''}
          >
            Pengaduan
          </button>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* H. CITIZEN FAQ VIEW — TANYA JAWAB WARGA (FAQ) (Inspired by 213736)    */}
      {/* ===================================================================== */}
      {!selectedProject && activeNavTab === 'pengaduan' ? (
        <ComplaintPortal key={complaintProjectId ?? 'none'} projects={projects} initialProjectId={complaintProjectId} />
      ) : !selectedProject && activeNavTab === 'faq' ? (
        <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="text-center mb-10">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-700 tracking-tight">
              Tanya Jawab Warga (FAQ)
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-500 max-w-xl mx-auto">
              Pahami hak masyarakat dan cara kerja keterbukaan proyek karbon di EcoTrace
            </p>
            <div className="w-16 h-1 bg-[#1EB854] rounded-full mx-auto mt-5" />
          </div>

          {/* Live Search Input matching 213736 */}
          <div className="mb-8">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
              <label htmlFor="faq-search-input" className="sr-only">
                Cari pertanyaan seputar hak warga, pemilik manfaat, atau bagi hasil
              </label>
              <input
                id="faq-search-input"
                type="text"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder="Cari pertanyaan seputar hak warga, pemilik manfaat, atau bagi hasil..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-800 placeholder-slate-400 shadow-2xs focus:outline-none focus:border-[#146C38]"
              />
            </div>
          </div>

          {/* Expandable Rounded Accordion Cards matching 213736 */}
          <div className="space-y-3.5">
            {filteredFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden transition"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-medium text-slate-700">
                      {item.question}
                    </span>
                    <span className="w-7 h-7 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center shrink-0">
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#146C38]' : ''
                        }`}
                      />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setActiveNavTab('beranda')}
              className="px-6 py-2.5 rounded-full bg-[#146C38] hover:bg-[#0D3B1E] text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              ← Kembali ke Beranda Analitik &amp; Berita
            </button>
          </div>
        </main>
      ) : !selectedProject ? (
        /* ===================================================================== */
        /* MAIN PUBLIC PORTAL VIEW (BERANDA / PETA / KABAR KARBON)               */
        /* ===================================================================== */
        <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-10 pb-16">
          {/* B. CENTERED HERO, SEARCH & CATEGORY PILLS (Inspired by 213511 & 213807) */}
          <section className="text-center max-w-3xl mx-auto mb-10">
            <h1
              className="text-3xl sm:text-5xl font-extrabold text-[#146C38] tracking-tight leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              Portal Keterbukaan Karbon &amp; Hutan Warga
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-500 leading-relaxed max-w-2xl mx-auto">
              Pantau siapa pemilik asli proyek karbon, cek batas wilayah hutan desa, dan kawal pembagian dananya secara terbuka.
            </p>
            <div className="w-16 h-1 bg-[#146C38] rounded-full mx-auto mt-5" />

            {/* Centered Soft-Gray Rounded Search Bar matching 213511 */}
            <div className="mt-7 max-w-xl mx-auto">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                <label htmlFor="hero-publik-search" className="sr-only">
                  Cari nama desa, kabupaten, atau proyek karbon
                </label>
                <input
                  id="hero-publik-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama desa, kabupaten, atau proyek karbon..."
                  className="w-full rounded-2xl bg-[#F3F5F8] border border-transparent focus:border-[#146C38]/40 focus:bg-white pl-11 pr-9 py-3.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 transition focus:outline-none shadow-2xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-3.5 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Horizontal Category Pill Filters matching 213807 */}
            <div
              role="tablist"
              aria-label="Filter Kategori Ekosistem Karbon"
              className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
            >
              {(
                [
                  'Semua Proyek',
                  'Hutan & Gambut',
                  'Energi Bersih',
                  'Mangrove & Pesisir',
                ] as CategoryFilterPill[]
              ).map((pill) => {
                const isActive = activeCategoryPill === pill;
                return (
                  <button
                    key={pill}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategoryPill(pill)}
                    className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#0D3B1E] text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-[#146C38] hover:text-[#146C38]'
                    }`}
                  >
                    {pill}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Interactive Peta Hutan Section when user clicks "Peta Hutan" in Top Navbar */}
          {activeNavTab === 'peta' && (
            <section
              aria-label="Peta Sebaran Hutan Karbon Desa"
              className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800">
                    Peta Interaktif Sebaran Kawasan Hutan &amp; Proyek Karbon Warga
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Klik salah satu kawasan desa untuk melihat peta blok konsesi, pemilik manfaat, dan rincian dana bagi hasil.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('beranda')}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Tutup Peta Sebaran
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categoryFilteredProjects.map((proj) => {
                  const b = calculateBenefitBreakdown(proj);
                  return (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-slate-200 p-4 bg-slate-50/60 hover:bg-white hover:shadow-sm transition flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-[#146C38] font-semibold mb-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {proj.category || 'Hutan & Gambut'}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500">
                            {proj.referenceCode || 'ET-REG-2026'}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">{proj.projectName}</h3>
                        <p className="text-xs text-slate-600 mt-1">{proj.villageLocation}</p>
                        <div className="mt-2 text-xs text-slate-700 tabular-nums">
                          Luas: <strong>{formatNumberID(proj.forestAreaHa)} Ha</strong> (Setara ±
                          {formatNumberID(b.footballFieldsEquivalent)} lapangan bola)
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(proj.id)}
                        className="w-full py-2 px-3 rounded-lg bg-[#1EB854] hover:bg-[#179A45] text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Lihat Detail &amp; Peta Blok</span>
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ================================================================= */}
          {/* C. 3-COLUMN HEXAGONAL KPI SUMMARY STRIP (Inspired by 213807)      */}
          {/* ================================================================= */}
          <section
            aria-label="Ringkasan Nilai Karbon & Dana Desa"
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          >
            {/* Card 1: Left White Card with Hexagonal Honeycomb Pattern */}
            <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs overflow-hidden flex flex-col justify-between">
              <div className="pointer-events-none absolute -top-3 -right-3">
                <HoneycombWatermark className="w-28 h-28" color="#16A34A" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-800">
                  Total Nilai Karbon Terjual
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Akumulasi Nilai Ekonomi Karbon Terbuka ({aggregateKPIs.totalProjects} Proyek)
                </p>
              </div>
              <div className="mt-6">
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-800 tabular-nums tracking-tight">
                  {formatRupiah(aggregateKPIs.totalCarbonIDR, true)}
                </div>
                <div className="text-xs text-slate-500 tabular-nums mt-1.5">
                  Nilai Penuh: {formatRupiah(aggregateKPIs.totalCarbonIDR)}
                </div>
              </div>
            </div>

            {/* Card 2: Middle White Card with Hexagonal Honeycomb Pattern */}
            <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs overflow-hidden flex flex-col justify-between">
              <div className="pointer-events-none absolute -top-3 -right-3">
                <HoneycombWatermark className="w-28 h-28" color="#16A34A" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-800">
                  Dana Tersalurkan ke Kas Desa
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Total Hak Warga: {formatRupiah(aggregateKPIs.totalAllocatedVillageIDR, true)}
                </p>
              </div>
              <div className="mt-6">
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-800 tabular-nums tracking-tight">
                  {formatRupiah(aggregateKPIs.totalDisbursedVillageIDR, true)}
                </div>
                <div className="text-xs text-[#146C38] font-semibold tabular-nums mt-1.5">
                  Tersalurkan nyata: {formatRupiah(aggregateKPIs.totalDisbursedVillageIDR)}
                </div>
              </div>
            </div>

            {/* Card 3: Right Solid Forest-Green Card (bg-[#1B6535] text-white) */}
            <div className="relative rounded-2xl bg-[#1B6535] text-white p-6 shadow-md overflow-hidden flex flex-col justify-between">
              <div className="pointer-events-none absolute -top-3 -right-3">
                <HoneycombWatermark className="w-32 h-32" color="#A7F3D0" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  Rata-Rata Porsi Bagi Hasil Warga
                </h2>
                <p className="text-xs text-emerald-100/90 mt-1">
                  Alokasi langsung untuk masyarakat penjaga hutan
                </p>
              </div>
              <div className="mt-6">
                <div className="text-4xl sm:text-5xl font-extrabold text-white tabular-nums tracking-tight">
                  {aggregateKPIs.avgCommunityPct.toFixed(1).replace('.', ',')}%
                </div>
                <div className="text-xs text-emerald-100/90 mt-1.5">
                  Di luar dana patroli &amp; perawatan hutan ({aggregateKPIs.avgPatrolPct}%)
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* D. 2-COLUMN THICK DONUT CHARTS (Inspired by 213535)               */}
          {/* ================================================================= */}
          <section
            aria-label="Grafik Donat Alokasi Dana dan Status Integritas"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
          >
            {/* Left Donut Card: ALOKASI RATA-RATA DANA KARBON */}
            {(() => {
              const r = 60;
              const C = 2 * Math.PI * r;
              const s1 = (aggregateKPIs.avgCommunityPct / 100) * C;
              const s2 = (aggregateKPIs.avgPatrolPct / 100) * C;
              const s3 = (aggregateKPIs.avgStatePct / 100) * C;
              const s4 = (aggregateKPIs.avgCompanyPct / 100) * C;

              return (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-5">
                    ALOKASI RATA-RATA DANA KARBON
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                    <div className="sm:col-span-5 flex justify-center">
                      <div className="relative w-44 h-44 flex items-center justify-center">
                        <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
                          <circle
                            cx="80"
                            cy="80"
                            r={r}
                            fill="transparent"
                            stroke="#F1F5F9"
                            strokeWidth="22"
                          />
                          <circle
                            cx="80"
                            cy="80"
                            r={r}
                            fill="transparent"
                            stroke="#10B981"
                            strokeWidth="22"
                            strokeDasharray={`${s1} ${C - s1}`}
                            strokeDashoffset={0}
                          />
                          <circle
                            cx="80"
                            cy="80"
                            r={r}
                            fill="transparent"
                            stroke="#3B82F6"
                            strokeWidth="22"
                            strokeDasharray={`${s2} ${C - s2}`}
                            strokeDashoffset={-s1}
                          />
                          <circle
                            cx="80"
                            cy="80"
                            r={r}
                            fill="transparent"
                            stroke="#F59E0B"
                            strokeWidth="22"
                            strokeDasharray={`${s3} ${C - s3}`}
                            strokeDashoffset={-(s1 + s2)}
                          />
                          <circle
                            cx="80"
                            cy="80"
                            r={r}
                            fill="transparent"
                            stroke="#8B5CF6"
                            strokeWidth="22"
                            strokeDasharray={`${s4} ${C - s4}`}
                            strokeDashoffset={-(s1 + s2 + s3)}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-2xl font-extrabold text-slate-800 tabular-nums">
                            100%
                          </span>
                          <span className="text-[11px] text-slate-500">Total Bagi Hasil</span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-7 space-y-3 text-xs sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 text-slate-600">
                          <span className="w-3.5 h-3.5 rounded-full bg-[#10B981] shrink-0" />
                          <span>Warga Desa Penjaga Hutan:</span>
                        </div>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {aggregateKPIs.avgCommunityPct}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 text-slate-600">
                          <span className="w-3.5 h-3.5 rounded-full bg-[#3B82F6] shrink-0" />
                          <span>Biaya Perawatan &amp; Patroli Hutan:</span>
                        </div>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {aggregateKPIs.avgPatrolPct}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 text-slate-600">
                          <span className="w-3.5 h-3.5 rounded-full bg-[#F59E0B] shrink-0" />
                          <span>Setoran Negara / PNBP:</span>
                        </div>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {aggregateKPIs.avgStatePct}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 text-slate-600">
                          <span className="w-3.5 h-3.5 rounded-full bg-[#8B5CF6] shrink-0" />
                          <span>Bagian Perusahaan Pelaksana:</span>
                        </div>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {aggregateKPIs.avgCompanyPct}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Right Donut Card: STATUS INTEGRITAS PEMILIK MANFAAT */}
            {(() => {
              const r = 60;
              const C = 2 * Math.PI * r;
              const total = Math.max(1, aggregateKPIs.totalProjects);
              const lolosArc = (aggregateKPIs.lolosCount / total) * C;
              const pengawasanArc = (aggregateKPIs.pengawasanCount / total) * C;

              return (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-5">
                    STATUS INTEGRITAS PEMILIK MANFAAT
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                    <div className="sm:col-span-5 flex justify-center">
                      <div className="relative w-44 h-44 flex items-center justify-center">
                        <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
                          <circle
                            cx="80"
                            cy="80"
                            r={r}
                            fill="transparent"
                            stroke="#F1F5F9"
                            strokeWidth="22"
                          />
                          <circle
                            cx="80"
                            cy="80"
                            r={r}
                            fill="transparent"
                            stroke="#14B8A6"
                            strokeWidth="22"
                            strokeDasharray={`${lolosArc} ${C - lolosArc}`}
                            strokeDashoffset={0}
                          />
                          <circle
                            cx="80"
                            cy="80"
                            r={r}
                            fill="transparent"
                            stroke="#F43F5E"
                            strokeWidth="22"
                            strokeDasharray={`${pengawasanArc} ${C - pengawasanArc}`}
                            strokeDashoffset={-lolosArc}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-2xl font-extrabold text-slate-800 tabular-nums">
                            {aggregateKPIs.totalProjects}
                          </span>
                          <span className="text-[11px] text-slate-500">Proyek Desa</span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-7 space-y-3.5 text-xs sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 text-slate-600">
                          <span className="w-3.5 h-3.5 rounded-full bg-[#14B8A6] shrink-0" />
                          <span>Lolos Uji Integritas (Hijau):</span>
                        </div>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {aggregateKPIs.lolosCount} Proyek
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 text-slate-600">
                          <span className="w-3.5 h-3.5 rounded-full bg-[#F43F5E] shrink-0" />
                          <span>Dalam Pengawasan Hukum (Merah):</span>
                        </div>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {aggregateKPIs.pengawasanCount} Proyek
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
                        Setiap proyek diperiksa silang kepemilikan manfaatnya (Beneficial Owner) agar bebas dari sengketa lahan warga dan tunggakan pajak.
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </section>

          {/* ================================================================= */}
          {/* E. 2-COLUMN ANTI-GREENWASHING & COMMITMENT CHARTS                 */}
          {/*    (Inspired by 213822 & 213815)                                  */}
          {/* ================================================================= */}
          <section
            aria-label="Grafik Anti-Greenwashing dan Realisasi Pencairan Dana Desa"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12"
          >
            {/* Chart 1: Grouped Bar Chart — Klaim Perusahaan vs. Hasil Verifikasi Lapangan (213822) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-800">
                  Klaim Perusahaan vs. Hasil Verifikasi Lapangan
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Deteksi Dini Anti-Greenwashing per Wilayah Proyek (Satuan: Ton CO2e)
                </p>

                {/* SVG Grouped Bar Chart styled after 213822 */}
                <div className="mt-6 w-full overflow-x-auto">
                  {(() => {
                    const maxVal = Math.max(
                      700000,
                      ...antiGreenwashingSeries.flatMap((d) => [d.claimed, d.verified])
                    );
                    const chartH = 190;
                    const chartW = 520;
                    const leftPad = 56;
                    const bottomPad = 36;
                    const topPad = 14;
                    const usableW = chartW - leftPad - 16;
                    const slotW = usableW / Math.max(1, antiGreenwashingSeries.length);

                    return (
                      <svg
                        viewBox={`0 0 ${chartW} ${chartH + bottomPad + topPad}`}
                        className="w-full h-auto min-w-[420px]"
                        role="img"
                        aria-label="Grafik batang perbandingan klaim pengurangan emisi perusahaan dengan hasil verifikasi independen"
                      >
                        {/* Horizontal Gridlines & Y-axis ticks */}
                        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                          const y = topPad + chartH - ratio * chartH;
                          const labelVal = Math.round((ratio * maxVal) / 1000);
                          return (
                            <g key={i}>
                              <line
                                x1={leftPad}
                                y1={y}
                                x2={chartW - 12}
                                y2={y}
                                stroke="#E2E8F0"
                                strokeWidth="1"
                              />
                              <text
                                x={leftPad - 8}
                                y={y + 4}
                                textAnchor="end"
                                className="fill-slate-400 text-[10px]"
                              >
                                {labelVal} rb
                              </text>
                            </g>
                          );
                        })}

                        {/* Grouped Bars */}
                        {antiGreenwashingSeries.map((item, idx) => {
                          const groupCenterX = leftPad + idx * slotW + slotW / 2;
                          const barW = Math.min(22, slotW * 0.34);
                          const hClaimed = Math.max(4, (item.claimed / maxVal) * chartH);
                          const hVerified = Math.max(4, (item.verified / maxVal) * chartH);
                          const yClaimed = topPad + chartH - hClaimed;
                          const yVerified = topPad + chartH - hVerified;

                          return (
                            <g key={item.id}>
                              {/* Bar 1: Klaim Perusahaan (Teal #0EA594) */}
                              <rect
                                x={groupCenterX - barW - 2}
                                y={yClaimed}
                                width={barW}
                                height={hClaimed}
                                rx="3"
                                fill="#0EA594"
                              />
                              {/* Bar 2: Hasil Verifikasi Independen (Royal Blue #3B82F6) */}
                              <rect
                                x={groupCenterX + 2}
                                y={yVerified}
                                width={barW}
                                height={hVerified}
                                rx="3"
                                fill="#3B82F6"
                              />
                              {/* X-axis label */}
                              <text
                                x={groupCenterX}
                                y={topPad + chartH + 18}
                                textAnchor="middle"
                                className="fill-slate-500 text-[10px] font-medium"
                              >
                                {item.label.length > 13
                                  ? item.label.slice(0, 12) + '…'
                                  : item.label}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    );
                  })()}
                </div>
              </div>

              {/* Bottom Legend matching 213822 */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#0EA594]" />
                  <span>Klaim Pengurangan Emisi Perusahaan</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#3B82F6]" />
                  <span>Hasil Audit &amp; Verifikasi Independen</span>
                </div>
              </div>
            </div>

            {/* Chart 2: Combo Bar + Line Chart — Realisasi Pencairan Dana Desa vs. Target Komitmen (213815) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-800">
                  Realisasi Pencairan Dana Desa vs. Target Komitmen
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Pantauan Kas Desa Masyarakat Penjaga Hutan (Satuan: Juta Rupiah)
                </p>

                {/* SVG Combo Bar + Line Chart styled after 213815 */}
                <div className="mt-6 w-full overflow-x-auto">
                  {(() => {
                    const maxVal = Math.max(
                      20000,
                      ...disbursementComboSeries.flatMap((d) => [d.disbursedJuta, d.targetJuta])
                    );
                    const chartH = 190;
                    const chartW = 520;
                    const leftPad = 58;
                    const bottomPad = 36;
                    const topPad = 14;
                    const usableW = chartW - leftPad - 16;
                    const slotW = usableW / Math.max(1, disbursementComboSeries.length);

                    const linePoints = disbursementComboSeries.map((item, idx) => {
                      const cx = leftPad + idx * slotW + slotW / 2;
                      const cy =
                        topPad + chartH - Math.max(4, (item.targetJuta / maxVal) * chartH);
                      return { cx, cy, val: item.targetJuta };
                    });

                    const polylineStr = linePoints.map((pt) => `${pt.cx},${pt.cy}`).join(' ');

                    return (
                      <svg
                        viewBox={`0 0 ${chartW} ${chartH + bottomPad + topPad}`}
                        className="w-full h-auto min-w-[420px]"
                        role="img"
                        aria-label="Grafik kombinasi batang realisasi pencairan dana desa dan garis target komitmen bagi hasil"
                      >
                        {/* Horizontal Gridlines & Y-axis ticks */}
                        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                          const y = topPad + chartH - ratio * chartH;
                          const labelVal = Math.round((ratio * maxVal) / 1000);
                          return (
                            <g key={i}>
                              <line
                                x1={leftPad}
                                y1={y}
                                x2={chartW - 12}
                                y2={y}
                                stroke="#E2E8F0"
                                strokeWidth="1"
                              />
                              <text
                                x={leftPad - 8}
                                y={y + 4}
                                textAnchor="end"
                                className="fill-slate-400 text-[10px]"
                              >
                                {labelVal} M
                              </text>
                            </g>
                          );
                        })}

                        {/* Vertical Teal Bars for Disbursed Funds (#0EA594) */}
                        {disbursementComboSeries.map((item, idx) => {
                          const cx = leftPad + idx * slotW + slotW / 2;
                          const barW = Math.min(34, slotW * 0.48);
                          const hBar = Math.max(4, (item.disbursedJuta / maxVal) * chartH);
                          const yBar = topPad + chartH - hBar;

                          return (
                            <g key={idx}>
                              <rect
                                x={cx - barW / 2}
                                y={yBar}
                                width={barW}
                                height={hBar}
                                rx="3"
                                fill="#0EA594"
                              />
                              <text
                                x={cx}
                                y={topPad + chartH + 18}
                                textAnchor="middle"
                                className="fill-slate-500 text-[10px] font-medium"
                              >
                                {item.label.length > 13
                                  ? item.label.slice(0, 12) + '…'
                                  : item.label}
                              </text>
                            </g>
                          );
                        })}

                        {/* Amber-Orange Trend Line (#F59E0B) with Circular Markers */}
                        <polyline
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="2.5"
                          points={polylineStr}
                        />
                        {linePoints.map((pt, i) => (
                          <circle
                            key={i}
                            cx={pt.cx}
                            cy={pt.cy}
                            r="4.5"
                            fill="#F59E0B"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                        ))}
                      </svg>
                    );
                  })()}
                </div>
              </div>

              {/* Bottom Legend matching 213815 */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#0EA594]" />
                  <span>Dana Cair ke Kas Desa (Juta Rp)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#F59E0B]" />
                  <span>Target Komitmen Bagi Hasil</span>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* F. STRUCTURED PROJECT & NEWS LIST (Inspired by 213545 & 213554)   */}
          {/* ================================================================= */}
          <section id="daftar-kabar-section" aria-label="Daftar Proyek dan Berita Karbon Warga">
            {/* Underline Filter Tabs matching 213545 */}
            <div className="flex flex-wrap items-center gap-7 border-b border-slate-200 pb-2 mb-5">
              {(
                [
                  { id: 'semua', label: `Semua Kabar (${categoryFilteredProjects.length})` },
                  {
                    id: 'lolos',
                    label: `Lolos Uji Integritas (${
                      categoryFilteredProjects.filter((p) => p.integrityStatus === 'lolos').length
                    })`,
                  },
                  {
                    id: 'pengawasan',
                    label: `Dalam Pengawasan (${
                      categoryFilteredProjects.filter((p) => p.integrityStatus === 'pengawasan')
                        .length
                    })`,
                  },
                ] as { id: 'semua' | 'lolos' | 'pengawasan'; label: string }[]
              ).map((tab) => {
                const isActive = tableStatusTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTableStatusTab(tab.id)}
                    className={`pb-2.5 text-xs sm:text-sm font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-[#1EB854] text-[#1EB854]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Table Search & Filter Row matching 213545 */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-5">
              <div className="relative max-w-md w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <label htmlFor="table-search-input" className="sr-only">
                  Cari data di tabel proyek karbon
                </label>
                <input
                  id="table-search-input"
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Cari nama pelaksana, judul berita desa, atau pemilik manfaat..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#146C38]"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-700">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                  <span>Semua Tahun Periode</span>
                </div>
              </div>
            </div>

            {/* Clean Structured Table matching 213545 & 213554 */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-4 px-5">PELAKSANA</th>
                      <th className="py-4 px-5">NAMA PROYEK &amp; KABAR DESA</th>
                      <th className="py-4 px-5">PEMILIK MANFAAT &amp; INTEGRITAS</th>
                      <th className="py-4 px-5">PORSI DANA WARGA</th>
                      <th className="py-4 px-5">KODE REFERENSI</th>
                      <th className="py-4 px-5 text-right">DETAIL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 text-xs sm:text-sm">
                    {tableFilteredProjects.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 px-6 text-center text-slate-500">
                          Tidak ada proyek karbon yang sesuai dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      tableFilteredProjects.map((proj) => {
                        const b = calculateBenefitBreakdown(proj);
                        return (
                          <tr
                            key={proj.id}
                            className="hover:bg-slate-50/80 transition-colors align-middle"
                          >
                            {/* Column 1: Pelaksana */}
                            <td className="py-4 px-5 font-semibold text-slate-800 max-w-[180px]">
                              <div>{proj.companyName}</div>
                              <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                                {proj.category || 'Hutan & Gambut'}
                              </div>
                            </td>

                            {/* Column 2: Nama Proyek & Kabar Desa */}
                            <td className="py-4 px-5 max-w-md">
                              <div className="font-bold text-slate-800 leading-snug">
                                {proj.newsHeadline}
                              </div>
                              <div className="text-xs text-slate-500 mt-1">
                                {proj.projectName} · <strong>{proj.villageLocation}</strong> (
                                {formatNumberID(proj.forestAreaHa)} Ha)
                              </div>
                            </td>

                            {/* Column 3: Pemilik Manfaat & Lencana Integritas */}
                            <td className="py-4 px-5">
                              <div className="font-semibold text-slate-800">
                                {proj.beneficialOwnerName}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                Kendali {proj.controlPercentage}% ·{' '}
                                <span
                                  className={
                                    proj.integrityStatus === 'lolos'
                                      ? 'text-[#146C38] font-bold'
                                      : 'text-rose-600 font-bold'
                                  }
                                >
                                  {proj.integrityStatus === 'lolos'
                                    ? '✓ Lolos Uji Integritas'
                                    : '! Dalam Pengawasan'}
                                </span>
                              </div>
                            </td>

                            {/* Column 4: Porsi Dana Warga */}
                            <td className="py-4 px-5 tabular-nums">
                              <div className="font-extrabold text-[#146C38]">
                                {formatRupiah(b.communityIDR, true)} ({proj.shareCommunityPct}%)
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Cair ke Desa: {proj.disbursementProgressPct}%
                              </div>
                            </td>

                            {/* Column 5: Kode Referensi & Periode */}
                            <td className="py-4 px-5 text-xs text-slate-600 font-mono">
                              <div>{proj.referenceCode || 'ET-REG-2026-01'}</div>
                              <div className="text-[11px] font-sans text-slate-400 mt-0.5">
                                {proj.projectPeriod || 'Jan 2025 - Des 2030'}
                              </div>
                            </td>

                            {/* Column 6: Signature Bright Green Pill Button "Lihat Detail 👁" matching 213554 */}
                            <td className="py-4 px-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleOpenDetail(proj.id)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1EB854] hover:bg-[#169C44] text-white font-semibold text-xs shadow-2xs transition cursor-pointer"
                              >
                                <span>Lihat Detail</span>
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Clean Pagination Bar matching 213603 */}
            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <span className="px-2 py-1 text-slate-400">&lt;</span>
              <span className="w-8 h-8 rounded-lg bg-[#1EB854] text-white font-bold flex items-center justify-center shadow-2xs">
                1
              </span>
              <span className="px-2 py-1 text-slate-400">&gt;</span>
            </div>
          </section>
        </main>
      ) : (
        /* ===================================================================== */
        /* G. ARTICLE DETAIL + EMBEDDED 3-CARD CITIZEN DASHBOARD                 */
        /*    (Inspired by 213658 & 213720)                                      */
        /* ===================================================================== */
        <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-8 pb-16">
          {(() => {
            const breakdown = calculateBenefitBreakdown(selectedProject);
            const paragraphs = generateCitizenArticleParagraphs(selectedProject);
            const affiliatesList = selectedProject.affiliatedCompanies
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            const currentZone =
              selectedProject.zones.find((z) => z.id === activeZoneId) ||
              selectedProject.zones[0];

            const claimedTon =
              selectedProject.claimedReductionTon ||
              Math.round(selectedProject.forestAreaHa * 42);
            const verifiedTon =
              selectedProject.verifiedReductionTon ||
              Math.round(
                selectedProject.forestAreaHa *
                  (selectedProject.integrityStatus === 'lolos' ? 41 : 28)
              );
            const verificationRatio = Math.round((verifiedTon / Math.max(1, claimedTon)) * 100);

            // SVG Donut math for Kartu 3
            const r = 52;
            const C = 2 * Math.PI * r;
            const seg1 = (selectedProject.shareCommunityPct / 100) * C;
            const seg2 = (selectedProject.sharePatrolPct / 100) * C;
            const seg3 = (selectedProject.shareStatePct / 100) * C;
            const seg4 = (selectedProject.shareCompanyPct / 100) * C;

            return (
              <div>
                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <button
                    type="button"
                    onClick={() => onSelectProject(null)}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#146C38] hover:text-[#0D3B1E] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali ke Daftar Proyek &amp; Kabar Karbon</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openComplaintPortal(selectedProject.id)}
                      className="px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <MessageSquareWarning className="w-3.5 h-3.5" />
                      <span>
                        Laporkan Dugaan Penyimpangan
                        {complaintSummary[selectedProject.id]
                          ? ` · ${complaintSummary[selectedProject.id].total} laporan (${complaintSummary[selectedProject.id].inProgress} diproses)`
                          : ''}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchToOperasional(selectedProject)}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
                    >
                      Sunting Data di Operasional
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWhatsAppModal(true)}
                      className="px-4 py-2 rounded-xl bg-[#1EB854] hover:bg-[#169C44] text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Pratinjau Ringkasan WhatsApp</span>
                    </button>
                  </div>
                </div>

                {/* Editorial Story Header inspired by 213658 */}
                <div className="text-center max-w-4xl mx-auto mb-10">
                  <div className="text-xs font-semibold text-[#146C38] mb-2">
                    {selectedProject.projectName} · {selectedProject.villageLocation} ·{' '}
                    {selectedProject.referenceCode || 'ET-REG-2026'}
                  </div>
                  <h1
                    className="text-2xl sm:text-4xl font-extrabold text-slate-700 tracking-tight leading-snug"
                    style={{ textWrap: 'balance' }}
                  >
                    {selectedProject.newsHeadline}
                  </h1>
                  <div className="w-16 h-1 bg-[#146C38] rounded-full mx-auto mt-4" />
                </div>

                {/* 2-Column Editorial Split matching 213658 & 213708 */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
                  {/* Left: Rounded Aerial Forest Photo with Frosted Bottom Half & EcoTrace Badge */}
                  <div className="lg:col-span-6">
                    <div className="relative h-80 sm:h-96 w-full rounded-3xl overflow-hidden shadow-md border border-slate-200">
                      <img
                        src={selectedProject.heroImage}
                        alt={selectedProject.projectName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {/* Frosted bottom overlay matching 213708 */}
                      <div className="absolute inset-x-0 bottom-0 h-1/2 backdrop-blur-md bg-gradient-to-t from-[#243823]/90 via-[#3A5236]/75 to-transparent p-6 flex flex-col justify-end text-white">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center">
                              <TreePine className="w-5 h-5 text-emerald-300" />
                            </div>
                            <div>
                              <span className="font-extrabold text-lg tracking-tight block leading-none">
                                EcoTrace
                              </span>
                              <span className="text-[11px] text-emerald-200">
                                Kawasan Terverifikasi · {formatNumberID(selectedProject.forestAreaHa)} Ha
                              </span>
                            </div>
                          </div>
                          <div className="text-right tabular-nums">
                            <div className="text-[11px] text-white/80">Hak Warga Desa</div>
                            <div className="text-base font-extrabold text-emerald-300">
                              {formatRupiah(breakdown.communityIDR, true)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Plain-Language Citizen News Summary & Article Paragraphs */}
                  <div className="lg:col-span-6 flex flex-col justify-between space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {/* Ringkasan 30 Detik Box */}
                    <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 text-slate-800">
                      <div className="flex items-center justify-between text-xs font-bold text-[#146C38] mb-1">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          Ringkasan Singkat 30 Detik untuk Warga
                        </span>
                        <span className="tabular-nums">
                          Total Nilai: {formatRupiah(selectedProject.totalCarbonValueIDR, true)}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-medium leading-relaxed">
                        {selectedProject.newsSummary30s}
                      </p>
                    </div>

                    {paragraphs.map((para, idx) => (
                      <p key={idx} className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {para}
                      </p>
                    ))}
                  </div>
                </section>

                {/* Key Community Takeaways Section with Emerald Triangle Bullets ▲ matching 213720 */}
                <section className="py-8 px-6 sm:px-8 mb-12 rounded-2xl border border-slate-200 bg-slate-50/60 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5">
                    <h2 className="text-lg sm:text-xl font-bold text-[#146C38] leading-snug">
                      Catatan Penting Keterbukaan &amp; Verifikasi Anti-Greenwashing Warga
                    </h2>
                    <p className="text-xs text-slate-500 mt-1.5">
                      Ringkasan pemeriksaan lapangan agar masyarakat desa mengetahui hak dan keaslian capaian karbon proyek ini.
                    </p>
                  </div>

                  <div className="lg:col-span-7 space-y-3.5 text-xs sm:text-sm text-slate-600">
                    <div className="flex items-start gap-3">
                      <span className="text-[#146C38] font-bold text-sm leading-5 select-none">
                        ▲
                      </span>
                      <p>
                        <strong className="text-slate-800">Uji Klaim vs. Verifikasi Lapangan:</strong>{' '}
                        Perusahaan mengklaim pengurangan emisi sebesar{' '}
                        <strong className="tabular-nums">{formatNumberID(claimedTon)} ton CO2e</strong>, dan hasil audit independen mengesahkan{' '}
                        <strong className="tabular-nums">{formatNumberID(verifiedTon)} ton CO2e</strong> ({verificationRatio}% terverifikasi nyata di lapangan).
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-[#146C38] font-bold text-sm leading-5 select-none">
                        ▲
                      </span>
                      <p>
                        <strong className="text-slate-800">Kepastian Hak Kas Desa:</strong> Dari total nilai karbon{' '}
                        <strong className="tabular-nums">{formatRupiah(selectedProject.totalCarbonValueIDR)}</strong>, warga di{' '}
                        <strong>{selectedProject.villageLocation}</strong> menerima porsi langsung{' '}
                        <strong>{selectedProject.shareCommunityPct}% ({formatRupiah(breakdown.communityIDR)})</strong> dengan realisasi pencairan saat ini{' '}
                        <strong>{selectedProject.disbursementProgressPct}%</strong>.
                      </p>
                    </div>
                  </div>
                </section>

                {/* ============================================================= */}
                {/* 3-CARD INTERACTIVE CITIZEN DASHBOARD                          */}
                {/* ============================================================= */}
                <section aria-label="Dasbor 3 Kartu Keterbukaan Warga">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800">
                        Dasbor Interaktif Keterbukaan Warga
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500">
                        Pantau peta batas hutan desa, siapa pemilik manfaat sebenarnya, dan rincian Rupiah bagi hasil karbon.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* KARTU 1 — PETA LOKASI HUTAN */}
                    {selectedProject.showForestMap && (
                      <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#146C38]">
                              <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">
                                Kartu 1 — Peta Lokasi Hutan
                              </h3>
                              <span className="text-[11px] text-slate-500">
                                Klik pin blok hutan untuk melihat rincian
                              </span>
                            </div>
                          </div>

                          {/* Interactive Visual Boundary Map */}
                          <div className="relative w-full h-52 rounded-2xl bg-[#16291B] border border-slate-200 overflow-hidden mb-4">
                            <svg
                              viewBox="0 0 320 200"
                              className="w-full h-full"
                              aria-label={`Peta batas hutan ${selectedProject.villageLocation}`}
                            >
                              <defs>
                                <pattern
                                  id="topo-grid-white"
                                  width="24"
                                  height="24"
                                  patternUnits="userSpaceOnUse"
                                >
                                  <path
                                    d="M 24 0 L 0 0 0 24"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.07)"
                                    strokeWidth="1"
                                  />
                                </pattern>
                              </defs>
                              <rect width="320" height="200" fill="url(#topo-grid-white)" />
                              <path
                                d="M 10 155 Q 95 130 165 100 T 310 45"
                                fill="none"
                                stroke="rgba(56, 189, 248, 0.4)"
                                strokeWidth="5"
                                strokeLinecap="round"
                              />
                              <polygon
                                points="45,42 135,22 252,38 278,108 228,172 102,168 38,118"
                                fill="rgba(30, 184, 84, 0.24)"
                                stroke="#4ADE80"
                                strokeWidth="2.5"
                                strokeDasharray="6 3"
                              />
                              <polygon
                                points="78,62 152,48 220,66 232,118 182,146 98,140"
                                fill="rgba(74, 222, 128, 0.18)"
                                stroke="rgba(163, 230, 53, 0.5)"
                                strokeWidth="1.2"
                              />
                            </svg>

                            {selectedProject.zones.map((zone, idx) => {
                              const isSelected = currentZone?.id === zone.id;
                              return (
                                <button
                                  key={zone.id}
                                  type="button"
                                  onClick={() => setActiveZoneId(zone.id)}
                                  style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-md ${
                                    isSelected
                                      ? 'bg-[#1EB854] text-white scale-110 ring-4 ring-white/40'
                                      : 'bg-white/95 text-slate-900 hover:bg-emerald-100'
                                  }`}
                                >
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  <span>Blok {idx + 1}</span>
                                </button>
                              );
                            })}

                            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] text-white/90 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-lg">
                              <span>━━ Batas Wilayah Hutan Desa</span>
                              <span className="tabular-nums font-bold text-emerald-300">
                                {formatNumberID(selectedProject.forestAreaHa)} Ha
                              </span>
                            </div>
                          </div>

                          {currentZone && (
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 mb-3">
                              <div className="flex items-center justify-between text-xs font-bold text-[#146C38]">
                                <span>{currentZone.name}</span>
                                <span className="tabular-nums">
                                  {formatNumberID(currentZone.ha)} Ha
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                {currentZone.description}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3.5">
                          <div className="text-[11px] text-slate-600">
                            Perbandingan Luas ({selectedProject.villageLocation})
                          </div>
                          <div className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                            {formatNumberID(selectedProject.forestAreaHa)} Ha ·{' '}
                            <span className="text-[#146C38]">
                              Setara ±{formatNumberID(breakdown.footballFieldsEquivalent)} lapangan sepak bola
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* KARTU 2 — PEMILIK MANFAAT (BENEFICIAL OWNER) */}
                    {selectedProject.showBeneficialOwner && (
                      <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#146C38]">
                              <Building2 className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">
                                Kartu 2 — Pemilik Manfaat
                              </h3>
                              <span className="text-[11px] text-slate-500">
                                Beneficial Owner &amp; Uji Integritas
                              </span>
                            </div>
                          </div>

                          {/* Prominent Green / Red Integrity Status Box */}
                          <div
                            className={`mb-4 rounded-xl p-3.5 border flex items-center gap-3 ${
                              selectedProject.integrityStatus === 'lolos'
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                : 'bg-rose-50 border-rose-300 text-rose-950'
                            }`}
                          >
                            {selectedProject.integrityStatus === 'lolos' ? (
                              <ShieldCheck className="w-6 h-6 text-[#146C38] shrink-0" />
                            ) : (
                              <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
                            )}
                            <div>
                              <div className="text-xs font-extrabold">
                                {selectedProject.integrityStatus === 'lolos'
                                  ? '✓ Lolos Uji Integritas (Hijau)'
                                  : '! Dalam Pengawasan Hukum (Merah)'}
                              </div>
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                {selectedProject.integrityStatus === 'lolos'
                                  ? 'Bebas tunggakan pajak & tidak ada konflik lahan warga'
                                  : 'Sedang dalam peninjauan kepatuhan hukum & audit warga'}
                              </div>
                            </div>
                          </div>

                          {/* Controlling Individual Profile */}
                          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 mb-4">
                            <div className="text-[11px] text-slate-500">
                              Individu Pengendali Utama (Beneficial Owner)
                            </div>
                            <div className="text-base font-extrabold text-slate-900 mt-0.5">
                              {selectedProject.beneficialOwnerName}
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              Badan Usaha: <strong>{selectedProject.companyName}</strong>
                            </div>

                            <div className="mt-3.5">
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="text-slate-600">Porsi Kendali &amp; Hak Suara</span>
                                <span className="font-extrabold tabular-nums text-[#146C38]">
                                  {selectedProject.controlPercentage}%
                                </span>
                              </div>
                              <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                                <div
                                  className="h-full bg-[#1EB854] rounded-full transition-all"
                                  style={{ width: `${selectedProject.controlPercentage}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Affiliated Entities */}
                          <div>
                            <div className="text-xs font-bold text-slate-700 mb-2">
                              Daftar Perusahaan &amp; Entitas Terafiliasi:
                            </div>
                            <div className="space-y-2">
                              {affiliatesList.map((entity, i) => (
                                <div
                                  key={i}
                                  className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs text-slate-800 flex items-center justify-between"
                                >
                                  <span className="font-medium">{entity}</span>
                                  <span className="text-[10px] text-slate-500">Terafiliasi</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                          Keterbukaan pemilik manfaat melindungi masyarakat desa dari praktik perusahaan cangkang.
                        </div>
                      </div>
                    )}

                    {/* KARTU 3 — BAGI HASIL WARGA (BENEFIT SHARING) */}
                    {selectedProject.showCommunityFunds && (
                      <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#146C38]">
                              <Users className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">
                                Kartu 3 — Bagi Hasil Warga
                              </h3>
                              <span className="text-[11px] text-slate-500">
                                Rincian Dana &amp; Pencairan Kas Desa
                              </span>
                            </div>
                          </div>

                          {/* Thick Donut Chart + Center Highlight */}
                          <div className="flex items-center gap-4 my-3 bg-slate-50 rounded-xl p-3.5 border border-slate-200/80">
                            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 128 128">
                                <circle
                                  cx="64"
                                  cy="64"
                                  r={r}
                                  fill="transparent"
                                  stroke="#E2E8F0"
                                  strokeWidth="15"
                                />
                                <circle
                                  cx="64"
                                  cy="64"
                                  r={r}
                                  fill="transparent"
                                  stroke="#10B981"
                                  strokeWidth="15"
                                  strokeDasharray={`${seg1} ${C - seg1}`}
                                  strokeDashoffset={0}
                                />
                                <circle
                                  cx="64"
                                  cy="64"
                                  r={r}
                                  fill="transparent"
                                  stroke="#3B82F6"
                                  strokeWidth="15"
                                  strokeDasharray={`${seg2} ${C - seg2}`}
                                  strokeDashoffset={-seg1}
                                />
                                <circle
                                  cx="64"
                                  cy="64"
                                  r={r}
                                  fill="transparent"
                                  stroke="#F59E0B"
                                  strokeWidth="15"
                                  strokeDasharray={`${seg3} ${C - seg3}`}
                                  strokeDashoffset={-(seg1 + seg2)}
                                />
                                <circle
                                  cx="64"
                                  cy="64"
                                  r={r}
                                  fill="transparent"
                                  stroke="#8B5CF6"
                                  strokeWidth="15"
                                  strokeDasharray={`${seg4} ${C - seg4}`}
                                  strokeDashoffset={-(seg1 + seg2 + seg3)}
                                />
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-base font-extrabold tabular-nums text-[#146C38]">
                                  {selectedProject.shareCommunityPct}%
                                </span>
                                <span className="text-[9px] text-slate-500 leading-tight">
                                  Warga Desa
                                </span>
                              </div>
                            </div>

                            <div className="text-xs space-y-1 flex-1">
                              <div className="text-[11px] text-slate-500">
                                Total Penjualan Karbon:
                              </div>
                              <div className="text-base font-extrabold tabular-nums text-slate-900">
                                {formatRupiah(selectedProject.totalCarbonValueIDR, true)}
                              </div>
                              <div className="text-xs text-[#146C38] font-bold tabular-nums">
                                Hak Warga: {formatRupiah(breakdown.communityIDR, true)}
                              </div>
                            </div>
                          </div>

                          {/* Horizontal Progress Bars */}
                          <div className="space-y-2.5 text-xs mb-4">
                            <div>
                              <div className="flex justify-between items-baseline gap-2 tabular-nums mb-1">
                                <span className="text-slate-700 font-semibold">
                                  Warga Desa ({selectedProject.shareCommunityPct}%)
                                </span>
                                <span className="font-bold text-[#146C38] whitespace-nowrap shrink-0">
                                  {formatRupiah(breakdown.communityIDR)}
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full bg-[#10B981] rounded-full"
                                  style={{ width: `${selectedProject.shareCommunityPct}%` }}
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between items-baseline gap-2 tabular-nums mb-1">
                                <span className="text-slate-600">
                                  Patroli Hutan ({selectedProject.sharePatrolPct}%)
                                </span>
                                <span className="font-semibold text-slate-800 whitespace-nowrap shrink-0">
                                  {formatRupiah(breakdown.patrolIDR)}
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full bg-[#3B82F6] rounded-full"
                                  style={{ width: `${selectedProject.sharePatrolPct}%` }}
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between items-baseline gap-2 tabular-nums mb-1">
                                <span className="text-slate-600">
                                  Setoran Negara / PNBP ({selectedProject.shareStatePct}%)
                                </span>
                                <span className="font-semibold text-slate-800 whitespace-nowrap shrink-0">
                                  {formatRupiah(breakdown.stateIDR)}
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full bg-[#F59E0B] rounded-full"
                                  style={{ width: `${selectedProject.shareStatePct}%` }}
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between items-baseline gap-2 tabular-nums mb-1">
                                <span className="text-slate-600">
                                  Bagian Perusahaan ({selectedProject.shareCompanyPct}%)
                                </span>
                                <span className="font-semibold text-slate-800 whitespace-nowrap shrink-0">
                                  {formatRupiah(breakdown.companyIDR)}
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full bg-[#8B5CF6] rounded-full"
                                  style={{ width: `${selectedProject.shareCompanyPct}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          {/* Progres Pencairan Dana ke Kas Desa Bar */}
                          <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3.5 mb-3">
                            <div className="flex items-center justify-between text-xs font-bold text-[#146C38] mb-1.5">
                              <span>Progres Pencairan Dana ke Kas Desa</span>
                              <span className="tabular-nums">
                                {selectedProject.disbursementProgressPct}%
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-emerald-200/70 overflow-hidden">
                              <div
                                className="h-full bg-[#1EB854] rounded-full transition-all"
                                style={{ width: `${selectedProject.disbursementProgressPct}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-600 mt-1.5 tabular-nums">
                              <span>
                                Cair: {formatRupiah(breakdown.disbursedCommunityIDR, true)}
                              </span>
                              <span>
                                Sisa: {formatRupiah(breakdown.pendingCommunityIDR, true)}
                              </span>
                            </div>
                          </div>

                          {/* Citizen Action Button: Bagikan Kabar ke WhatsApp Warga */}
                          <button
                            type="button"
                            onClick={() => setShowWhatsAppModal(true)}
                            className="w-full py-3 px-4 rounded-xl bg-[#1EB854] hover:bg-[#169C44] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                          >
                            <Share2 className="w-4 h-4" />
                            <span>Bagikan Kabar ke WhatsApp Warga</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            );
          })()}
        </main>
      )}

      {/* ===================================================================== */}
      {/* I. DEEP FOREST-GREEN FOOTER (Inspired by 213603)                      */}
      {/* ===================================================================== */}
      <footer className="relative bg-[#0D3B1E] text-white overflow-hidden mt-12">
        {/* Subtle Oversized Watermark Graphic on the Right matching 213603 */}
        <div
          className="pointer-events-none select-none absolute -right-6 -bottom-10 text-[130px] font-black tracking-tighter text-white/[0.04] leading-none"
          aria-hidden="true"
        >
          EcoTrace
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Column: EcoTrace White Logo & Tagline */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-emerald-300">
                <TreePine className="w-5 h-5" />
              </div>
              <div>
                <span className="text-2xl font-extrabold tracking-tight text-white block leading-none">
                  EcoTrace
                </span>
                <span className="text-[11px] text-emerald-200/85">
                  Carbon Integrity Portal · Sistem Keterbukaan Karbon &amp; Hutan Warga
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed max-w-sm">
              Portal Transparansi Pemilik Manfaat (Beneficial Ownership), Verifikasi Anti-Greenwashing, dan Pengawalan Dana Bagi Hasil Karbon Masyarakat Desa.
            </p>
          </div>

          {/* Middle Column: Contact Channels matching 213603 */}
          <div className="md:col-span-4 space-y-3 text-xs sm:text-sm text-emerald-100/90">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-emerald-300" />
              </div>
              <span>pengaduan.warga@ecotrace-karbon.id <span className="text-emerald-300/70">(kontak contoh prototype)</span></span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-emerald-300" />
              </div>
              <span className="tabular-nums">+62 (21) 5730-8899 <span className="text-emerald-300/70">(nomor contoh prototype)</span></span>
            </div>
          </div>

          {/* Right Column: Quick Links & Info */}
          <div className="md:col-span-3 md:text-right space-y-1.5 text-xs text-emerald-100/85">
            <div className="font-bold text-white text-sm">
              Sekretariat Keterbukaan Karbon Warga
            </div>
            <div>Jaringan Pemantau Hutan &amp; Kas Desa Nusantara</div>
            <div className="pt-2 flex md:justify-end gap-4 text-emerald-300 font-semibold">
              <button
                type="button"
                onClick={() => {
                  onSelectProject(null);
                  setActiveNavTab('faq');
                }}
                className="hover:text-white cursor-pointer"
              >
                Tanya Jawab (FAQ)
              </button>
              <button
                type="button"
                onClick={() => onSwitchToOperasional(selectedProject || projects[0])}
                className="hover:text-white cursor-pointer"
              >
                Ruang Teknisi
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* ===================================================================== */}
      {/* WHATSAPP CITIZEN SUMMARY SHARE MODAL                                  */}
      {/* ===================================================================== */}
      {showWhatsAppModal && (selectedProject || projects[0]) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          {(() => {
            const targetProj = selectedProject || projects[0];
            const waBreakdown = calculateBenefitBreakdown(targetProj);
            const waText = generateWhatsAppShareText(targetProj);
            const waUrl = `https://wa.me/?text=${encodeURIComponent(waText)}`;

            return (
              <div className="w-full max-w-md rounded-3xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden">
                <div className="bg-[#0D3B1E] text-white px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Share2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h3 id="wa-modal-title" className="text-sm font-bold">
                        Kartu Ringkasan WhatsApp Warga
                      </h3>
                      <span className="text-[11px] text-emerald-200">
                        Siap dibagikan ke Grup WhatsApp Desa &amp; Kelompok Tani
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowWhatsAppModal(false)}
                    aria-label="Tutup pratinjau WhatsApp"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 bg-[#ECE5DD]">
                  <div className="rounded-2xl bg-[#DCF8C6] text-slate-900 p-4 shadow-xs border border-emerald-200 text-xs space-y-2">
                    <div className="font-extrabold text-emerald-950 text-sm">
                      🌲 {targetProj.newsHeadline}
                    </div>
                    <div className="text-slate-700">
                      📍 <strong>Wilayah:</strong> {targetProj.villageLocation}
                      <br />
                      🏢 <strong>Pelaksana:</strong> {targetProj.companyName}
                      <br />
                      🌳 <strong>Luas Hutan:</strong> {formatNumberID(targetProj.forestAreaHa)} Ha (±
                      {formatNumberID(waBreakdown.footballFieldsEquivalent)} lapangan bola)
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/85 border border-emerald-300/80 space-y-1 tabular-nums">
                      <div className="font-bold text-emerald-900">
                        💰 Hak Masyarakat &amp; Desa ({targetProj.shareCommunityPct}%):{' '}
                        {formatRupiah(waBreakdown.communityIDR)}
                      </div>
                      <div>
                        🛡️ Patroli Hutan ({targetProj.sharePatrolPct}%):{' '}
                        {formatRupiah(waBreakdown.patrolIDR, true)}
                      </div>
                      <div>
                        🏦 Setoran Negara ({targetProj.shareStatePct}%):{' '}
                        {formatRupiah(waBreakdown.stateIDR, true)}
                      </div>
                      <div className="font-bold text-[#146C38]">
                        ✅ Pencairan ke Kas Desa: {targetProj.disbursementProgressPct}% (
                        {formatRupiah(waBreakdown.disbursedCommunityIDR, true)})
                      </div>
                    </div>
                    <div>
                      👤 <strong>Pemilik Manfaat:</strong> {targetProj.beneficialOwnerName} (Kendali{' '}
                      {targetProj.controlPercentage}%)
                      <br />
                      🛡️ <strong>Status Uji Integritas:</strong>{' '}
                      <span
                        className={
                          targetProj.integrityStatus === 'lolos'
                            ? 'text-emerald-800 font-bold'
                            : 'text-rose-700 font-bold'
                        }
                      >
                        {targetProj.integrityStatus === 'lolos'
                          ? '✓ LOLOS UJI INTEGRITAS'
                          : '! DALAM PENGAWASAN HUKUM'}
                      </span>
                    </div>
                    <p className="italic text-slate-700 pt-1 border-t border-emerald-300/60">
                      &ldquo;{targetProj.newsSummary30s}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="p-5 bg-white flex flex-col sm:flex-row items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopyWhatsApp(targetProj)}
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    {copiedWA ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>Teks Berhasil Disalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin Pesan Ringkasan</span>
                      </>
                    )}
                  </button>

                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-[#1EB854] hover:bg-[#169C44] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Kirim via WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
