export interface ForestZonePin {
  id: string;
  name: string;
  ha: number;
  x: number; // percentage 0-100 on SVG map
  y: number; // percentage 0-100 on SVG map
  description: string;
}

export type ProjectCategory = 'Hutan & Gambut' | 'Energi Bersih' | 'Mangrove & Pesisir';

export interface CarbonProject {
  id: string;
  referenceCode?: string;
  category?: ProjectCategory;
  projectName: string;
  companyName: string;
  villageLocation: string;
  forestAreaHa: number;
  totalCarbonValueIDR: number;
  beneficialOwnerName: string;
  controlPercentage: number;
  affiliatedCompanies: string;
  integrityStatus: 'lolos' | 'pengawasan';
  shareCommunityPct: number;
  sharePatrolPct: number;
  shareStatePct: number;
  shareCompanyPct: number;
  disbursementProgressPct: number;
  claimedReductionTon?: number;
  verifiedReductionTon?: number;
  projectPeriod?: string;
  newsHeadline: string;
  newsSummary30s: string;
  showForestMap: boolean;
  showBeneficialOwner: boolean;
  showCommunityFunds: boolean;
  publishedAt: string;
  heroImage: string;
  zones: ForestZonePin[];
}

export interface BenefitBreakdown {
  communityIDR: number;
  patrolIDR: number;
  stateIDR: number;
  companyIDR: number;
  disbursedCommunityIDR: number;
  pendingCommunityIDR: number;
  totalPct: number;
  isExact100: boolean;
  footballFieldsEquivalent: number;
}

export function calculateBenefitBreakdown(project: Pick<
  CarbonProject,
  | 'totalCarbonValueIDR'
  | 'forestAreaHa'
  | 'shareCommunityPct'
  | 'sharePatrolPct'
  | 'shareStatePct'
  | 'shareCompanyPct'
  | 'disbursementProgressPct'
>): BenefitBreakdown {
  const totalVal = Math.max(0, Number(project.totalCarbonValueIDR) || 0);
  const commPct = Math.max(0, Number(project.shareCommunityPct) || 0);
  const patrolPct = Math.max(0, Number(project.sharePatrolPct) || 0);
  const statePct = Math.max(0, Number(project.shareStatePct) || 0);
  const compPct = Math.max(0, Number(project.shareCompanyPct) || 0);
  const disbursePct = Math.min(100, Math.max(0, Number(project.disbursementProgressPct) || 0));

  const communityIDR = Math.round((totalVal * commPct) / 100);
  const patrolIDR = Math.round((totalVal * patrolPct) / 100);
  const stateIDR = Math.round((totalVal * statePct) / 100);
  const companyIDR = Math.round((totalVal * compPct) / 100);

  const disbursedCommunityIDR = Math.round((communityIDR * disbursePct) / 100);
  const pendingCommunityIDR = Math.max(0, communityIDR - disbursedCommunityIDR);

  const totalPct = Math.round((commPct + patrolPct + statePct + compPct) * 10) / 10;
  const isExact100 = Math.abs(totalPct - 100) < 0.01;

  // 1 Hektare is approximately 1.4 standard football fields
  const footballFieldsEquivalent = Math.max(1, Math.round((Number(project.forestAreaHa) || 0) * 1.4));

  return {
    communityIDR,
    patrolIDR,
    stateIDR,
    companyIDR,
    disbursedCommunityIDR,
    pendingCommunityIDR,
    totalPct,
    isExact100,
    footballFieldsEquivalent,
  };
}

export type AllocationKey =
  | 'shareCommunityPct'
  | 'sharePatrolPct'
  | 'shareStatePct'
  | 'shareCompanyPct';

/**
 * Rebalances the 4 benefit-sharing percentages so they always sum to 100%.
 */
export function rebalanceAllocations(
  current: Record<AllocationKey, number>,
  changedKey: AllocationKey,
  rawNewValue: number
): Record<AllocationKey, number> {
  const clampedNew = Math.min(100, Math.max(0, Math.round(rawNewValue)));
  const keys: AllocationKey[] = [
    'shareCommunityPct',
    'sharePatrolPct',
    'shareStatePct',
    'shareCompanyPct',
  ];
  const otherKeys = keys.filter((k) => k !== changedKey);
  const remainingTarget = 100 - clampedNew;
  const currentOtherSum = otherKeys.reduce((acc, k) => acc + (current[k] || 0), 0);

  const next: Record<AllocationKey, number> = {
    ...current,
    [changedKey]: clampedNew,
  };

  if (currentOtherSum === 0) {
    // Distribute evenly among other keys
    const base = Math.floor(remainingTarget / otherKeys.length);
    let leftover = remainingTarget - base * otherKeys.length;
    for (const k of otherKeys) {
      next[k] = base + (leftover > 0 ? 1 : 0);
      if (leftover > 0) leftover--;
    }
  } else {
    // Proportionally scale other keys, prioritizing company share for rounding delta
    let allocated = 0;
    for (let i = 0; i < otherKeys.length; i++) {
      const k = otherKeys[i];
      if (i === otherKeys.length - 1) {
        next[k] = Math.max(0, remainingTarget - allocated);
      } else {
        const share = Math.round(((current[k] || 0) / currentOtherSum) * remainingTarget);
        const bounded = Math.min(remainingTarget - allocated, Math.max(0, share));
        next[k] = bounded;
        allocated += bounded;
      }
    }
  }

  return next;
}

export function formatRupiah(amount: number, compact = false): string {
  const safe = Math.round(Number(amount) || 0);
  if (compact) {
    if (safe >= 1_000_000_000_000) {
      const val = (safe / 1_000_000_000_000).toFixed(2).replace('.', ',');
      return `Rp ${val} Triliun`;
    }
    if (safe >= 1_000_000_000) {
      const val = (safe / 1_000_000_000).toFixed(2).replace(/,00$/, '').replace('.', ',');
      return `Rp ${val} Miliar`;
    }
    if (safe >= 1_000_000) {
      const val = (safe / 1_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',');
      return `Rp ${val} Juta`;
    }
  }
  return 'Rp ' + safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatNumberID(num: number): string {
  const safe = Math.round(Number(num) || 0);
  return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function generateCitizenArticleParagraphs(project: CarbonProject): string[] {
  const breakdown = calculateBenefitBreakdown(project);
  const statusText =
    project.integrityStatus === 'lolos'
      ? 'telah dinyatakan Lolos Uji Integritas tanpa catatan pelanggaran hukum maupun sengketa lahan warga'
      : 'saat ini berstatus Dalam Pengawasan Hukum sehingga masyarakat dan aparat desa diimbau aktif mengawasi jalannya pencairan dana';

  return [
    `Masyarakat di wilayah ${project.villageLocation} kini dapat memantau secara terbuka pengelolaan ${project.projectName} yang dikelola oleh ${project.companyName}. Kawasan hutan seluas ${formatNumberID(project.forestAreaHa)} hektare (setara kurang lebih ${formatNumberID(breakdown.footballFieldsEquivalent)} lapangan sepak bola) ini menjaga cadangan karbon alami sekaligus menjadi sumber pendapatan hijau bagi warga sekitar.`,
    `Dari total nilai penjualan kredit karbon sebesar ${formatRupiah(project.totalCarbonValueIDR)} (${formatRupiah(project.totalCarbonValueIDR, true)}), sebesar ${project.shareCommunityPct}% atau senilai ${formatRupiah(breakdown.communityIDR)} dialokasikan langsung untuk Masyarakat Lokal & Desa Penjaga Hutan. Selain itu, ${project.sharePatrolPct}% (${formatRupiah(breakdown.patrolIDR)}) digunakan untuk Biaya Perawatan & Patroli Hutan agar kawasan tetap aman dari pembalakan maupun kebakaran.`,
    `Berdasarkan penelusuran kepemilikan manfaat (Beneficial Ownership), pengendali utama badan usaha ini adalah ${project.beneficialOwnerName} dengan porsi kendali ${project.controlPercentage}% serta terafiliasi dengan ${project.affiliatedCompanies || 'unit usaha lokal terkait'}. Entitas ini ${statusText}. Hingga laporan terakhir, progres pencairan dana bagi hasil langsung ke Kas Desa telah mencapai ${project.disbursementProgressPct}% (${formatRupiah(breakdown.disbursedCommunityIDR)} telah diterima warga).`,
  ];
}

export function generateWhatsAppShareText(project: CarbonProject): string {
  const breakdown = calculateBenefitBreakdown(project);
  const statusBadge =
    project.integrityStatus === 'lolos'
      ? '✅ LOLOS UJI INTEGRITAS'
      : '⚠️ DALAM PENGAWASAN HUKUM';

  return [
    `*KABAR KETERBUKAAN KARBON WARGA — ECOTRACE*`,
    `🌲 *${project.newsHeadline}*`,
    ``,
    `📍 *Wilayah / Desa:* ${project.villageLocation}`,
    `🏢 *Pelaksana:* ${project.companyName}`,
    `🌳 *Luas Hutan:* ${formatNumberID(project.forestAreaHa)} Ha (~${formatNumberID(breakdown.footballFieldsEquivalent)} lapangan bola)`,
    `💰 *Total Nilai Karbon:* ${formatRupiah(project.totalCarbonValueIDR, true)}`,
    ``,
    `*RINCIAN HAK & BAGI HASIL WARGA:*`,
    `• Dana Masyarakat & Desa (${project.shareCommunityPct}%): *${formatRupiah(breakdown.communityIDR)}*`,
    `• Patroli & Perawatan Hutan (${project.sharePatrolPct}%): *${formatRupiah(breakdown.patrolIDR)}*`,
    `• Setoran Negara / PNBP (${project.shareStatePct}%): *${formatRupiah(breakdown.stateIDR)}*`,
    `• Pencairan ke Kas Desa: *${project.disbursementProgressPct}% (${formatRupiah(breakdown.disbursedCommunityIDR)})*`,
    ``,
    `👤 *Pemilik Manfaat Utama:* ${project.beneficialOwnerName} (Kendali ${project.controlPercentage}%)`,
    `🛡️ *Status Integritas:* ${statusBadge}`,
    ``,
    `_Ringkasan 30 Detik:_ "${project.newsSummary30s}"`,
    `Mari kawal bersama penggunaan dana karbon desa kita di Portal EcoTrace!`,
  ].join('\n');
}

export interface SimulatedReportPreset {
  id: string;
  fileName: string;
  fileSize: string;
  label: string;
  data: Omit<CarbonProject, 'id' | 'publishedAt' | 'heroImage'>;
}

export const SIMULATED_REPORT_PRESETS: SimulatedReportPreset[] = [
  {
    id: 'preset-hutan-adat',
    fileName: 'Laporan_Keterbukaan_Karbon_Wilayah_C_2026.pdf',
    fileSize: '2,4 MB · PDF Terverifikasi',
    label: 'Simulasi Laporan PDF — Proyek Hutan Lindung Desa Lembah Hijau (Lolos Uji)',
    data: {
      projectName: 'Proyek Perlindungan Hutan Lindung Wilayah C',
      companyName: 'PT Rimba Lestari Nusantara (Template)',
      villageLocation: 'Desa Lembah Hijau & Desa Sungai Jernih, Wilayah C',
      forestAreaHa: 14500,
      totalCarbonValueIDR: 48000000000,
      beneficialOwnerName: 'Dr. Hendra Wijaya Kusuma (Contoh Pengendali)',
      controlPercentage: 62,
      affiliatedCompanies: 'PT Agro Hijau Mandiri, Koperasi Rimba Sejahtera, Yayasan Ekosistem Nusantara',
      integrityStatus: 'lolos',
      shareCommunityPct: 40,
      sharePatrolPct: 25,
      shareStatePct: 15,
      shareCompanyPct: 20,
      disbursementProgressPct: 85,
      newsHeadline: 'Warga Desa Lembah Hijau Terima Rp 19,2 Miliar dari Penjualan Karbon Hutan Lindung',
      newsSummary30s:
        'Sebanyak 40% hasil karbon hutan seluas 14.500 hektare langsung masuk ke kas desa untuk beasiswa anak, puskesmas desa, dan upah warga penjaga hutan. Pencairan tahap ini sudah mencapai 85%.',
      showForestMap: true,
      showBeneficialOwner: true,
      showCommunityFunds: true,
      referenceCode: 'ET-REG-2026-WLC-014',
      category: 'Hutan & Gambut',
      claimedReductionTon: 580000,
      verifiedReductionTon: 572000,
      projectPeriod: 'Jan 2025 - Des 2031',
      zones: [
        {
          id: 'z1',
          name: 'Blok Hutan Hulu Sungai Jernih',
          ha: 6200,
          x: 34,
          y: 38,
          description: 'Kawasan tangkapan air utama & pos patroli masyarakat adat.',
        },
        {
          id: 'z2',
          name: 'Koridor Satwa Lembah Hijau',
          ha: 5100,
          x: 62,
          y: 48,
          description: 'Zona rehabilitasi pohon endemik yang dikelola kelompok tani desa.',
        },
        {
          id: 'z3',
          name: 'Sabuk Penyangga Agroforestri Warga',
          ha: 3200,
          x: 48,
          y: 68,
          description: 'Kebun kopi ramah hutan & pembibitan pohon milik BUMDes.',
        },
      ],
    },
  },
  {
    id: 'preset-gambut-pengawasan',
    fileName: 'Audit_Bagi_Hasil_Restorasi_Gambut_Wilayah_D.csv',
    fileSize: '840 KB · CSV Data Mentah',
    label: 'Simulasi Data CSV — Proyek Lahan Gambut Wilayah D (Dalam Pengawasan)',
    data: {
      projectName: 'Proyek Rehabilitasi Lahan Gambut Wilayah D',
      companyName: 'PT Karbon Tropis Mandiri (Template)',
      villageLocation: 'Desa Rawa Makmur, Kecamatan Pesisir Timur, Wilayah D',
      forestAreaHa: 9200,
      totalCarbonValueIDR: 32000000000,
      beneficialOwnerName: 'Bambang Suryanto Putra (Contoh Pengendali)',
      controlPercentage: 78,
      affiliatedCompanies: 'PT Mitra Lahan Nusantara, CV Sawit Terpadu (Catatan Audit)',
      integrityStatus: 'pengawasan',
      shareCommunityPct: 25,
      sharePatrolPct: 20,
      shareStatePct: 15,
      shareCompanyPct: 40,
      disbursementProgressPct: 45,
      newsHeadline: 'Keterbukaan Dana Karbon Gambut Desa Rawa Makmur: Warga Kawal Pencairan Tahap Kedua',
      newsSummary30s:
        'Proyek restorasi gambut seluas 9.200 hektare menghasilkan Rp 32 Miliar. Hak warga desa sebesar 25% (Rp 8 Miliar) baru cair 45% dan badan usaha saat ini berada dalam pengawasan kepatuhan.',
      showForestMap: true,
      showBeneficialOwner: true,
      showCommunityFunds: true,
      referenceCode: 'ET-REG-2026-WLD-029',
      category: 'Hutan & Gambut',
      claimedReductionTon: 520000,
      verifiedReductionTon: 340000,
      projectPeriod: 'Mar 2025 - Des 2030',
      zones: [
        {
          id: 'z1',
          name: 'Kubah Gambut Dalam Rawa Makmur',
          ha: 5400,
          x: 40,
          y: 35,
          description: 'Titik sekat kanal basah dan sumur bor pantau kebakaran.',
        },
        {
          id: 'z2',
          name: 'Sempadan Kanal Pesisir Timur',
          ha: 3800,
          x: 64,
          y: 62,
          description: 'Area penanaman kembali jelutung rawa bersama pemuda desa.',
        },
      ],
    },
  },
];

export const INITIAL_GENERIC_PROJECTS: CarbonProject[] = [
  {
    id: 'proj-wilayah-a',
    projectName: 'Proyek Restorasi Hutan Wilayah A',
    companyName: 'PT Hutan Lestari Bersama (Template)',
    villageLocation: 'Desa Bukit Damai & Desa Rimba Asri, Wilayah A',
    forestAreaHa: 12000,
    totalCarbonValueIDR: 40000000000,
    beneficialOwnerName: 'Ir. Surya Darmawan (Contoh Pengendali)',
    controlPercentage: 55,
    affiliatedCompanies: 'PT Hijau Nusantara Sejahtera, Koperasi Hutan Warga Wilayah A',
    integrityStatus: 'lolos',
    shareCommunityPct: 35,
    sharePatrolPct: 25,
    shareStatePct: 15,
    shareCompanyPct: 25,
    disbursementProgressPct: 75,
    newsHeadline: 'Dana Bagi Hasil Karbon Rp 14 Miliar Mulai Bangun Air Bersih & Sekolah di Desa Bukit Damai',
    newsSummary30s:
      'Dari total Rp 40 Miliar penjualan karbon di Hutan Wilayah A (12.000 Ha), sebesar 35% (Rp 14 Miliar) adalah hak warga desa. Saat ini 75% dana sudah masuk ke Kas Desa dan lolos uji integritas.',
    showForestMap: true,
    showBeneficialOwner: true,
    showCommunityFunds: true,
    publishedAt: 'Dipublikasikan Hari Ini · Terverifikasi Publik',
    heroImage: '/assets/aistudio/download__2__da9190be.jpg',
    referenceCode: 'ET-REG-2026-WLA-001',
    category: 'Hutan & Gambut',
    claimedReductionTon: 510000,
    verifiedReductionTon: 505000,
    projectPeriod: 'Jan 2025 - Des 2031',
    zones: [
      {
        id: 'za-1',
        name: 'Blok Inti Hutan Lindung Bukit Damai',
        ha: 6500,
        x: 32,
        y: 42,
        description: 'Zona hutan primer bebas tebang yang dijaga 45 anggota patroli warga desa.',
      },
      {
        id: 'za-2',
        name: 'Hutan Kemasyarakatan Rimba Asri',
        ha: 3500,
        x: 60,
        y: 36,
        description: 'Area hasil hutan bukan kayu (madu hutan, rotan, dan getah damar) milik warga.',
      },
      {
        id: 'za-3',
        name: 'Sabuk Hijau Mata Air Desa',
        ha: 2000,
        x: 48,
        y: 68,
        description: 'Kawasan pemulihan pohon beringin dan bambu pelindung sumber air bersih 3 dusun.',
      },
    ],
  },
  {
    id: 'proj-wilayah-b',
    projectName: 'Proyek Konservasi Mangrove & Gambut Wilayah B',
    companyName: 'PT Ekosistem Pesisir Mandiri (Template)',
    villageLocation: 'Desa Muara Bakau, Pesisir Selatan, Wilayah B',
    forestAreaHa: 8500,
    totalCarbonValueIDR: 26000000000,
    beneficialOwnerName: 'Dewi Kartika Sari (Contoh Pengendali)',
    controlPercentage: 68,
    affiliatedCompanies: 'PT Bahari Karbon Lestari, Yayasan Pesisir Hijau',
    integrityStatus: 'pengawasan',
    shareCommunityPct: 30,
    sharePatrolPct: 22,
    shareStatePct: 18,
    shareCompanyPct: 30,
    disbursementProgressPct: 50,
    newsHeadline: 'Pantauan Warga Desa Muara Bakau: Hak Dana Karbon Mangrove Rp 7,8 Miliar Cair Tahap Pertama',
    newsSummary30s:
      'Proyek karbon mangrove seluas 8.500 hektare mencatatkan nilai Rp 26 Miliar. Warga Desa Muara Bakau berhak atas 30% (Rp 7,8 Miliar) dengan pencairan 50%, sementara audit kepemilikan sedang diawasi publik.',
    showForestMap: true,
    showBeneficialOwner: true,
    showCommunityFunds: true,
    publishedAt: 'Dipublikasikan Kemarin · Pemantauan Warga',
    heroImage: '/assets/aistudio/download__2__da9190be.jpg',
    referenceCode: 'ET-REG-2026-WLB-002',
    category: 'Mangrove & Pesisir',
    claimedReductionTon: 430000,
    verifiedReductionTon: 315000,
    projectPeriod: 'Sep 2024 - Des 2029',
    zones: [
      {
        id: 'zb-1',
        name: 'Sabuk Mangrove Muara Bakau',
        ha: 4900,
        x: 36,
        y: 52,
        description: 'Kawasan penahan abrasi dan habitat kepiting bakau kelompok nelayan.',
      },
      {
        id: 'zb-2',
        name: 'Rawa Gambut Belakang Pesisir',
        ha: 3600,
        x: 66,
        y: 44,
        description: 'Lahan basah penyimpan karbon tinggi dengan menara pantau warga.',
      },
    ],
  },
  {
    id: 'proj-wilayah-e',
    projectName: 'Proyek Energi Bersih Mikrohidro & Hutan Desa Wilayah E',
    companyName: 'Koperasi Energi Hijau Warga (Template)',
    villageLocation: 'Desa Air Terjun & Desa Lereng Hijau, Wilayah E',
    forestAreaHa: 6400,
    totalCarbonValueIDR: 18000000000,
    beneficialOwnerName: 'Ir.Ahmad Fauzi & Koperasi Warga Desa (Contoh Pengendali)',
    controlPercentage: 51,
    affiliatedCompanies: 'BUMDes Lereng Hijau Mandiri, Yayasan Terang Nusantara',
    integrityStatus: 'lolos',
    shareCommunityPct: 45,
    sharePatrolPct: 20,
    shareStatePct: 15,
    shareCompanyPct: 20,
    disbursementProgressPct: 90,
    newsHeadline: 'Listrik Bersih & Dana Karbon Rp 8,1 Miliar Terangi 4 Dusun di Desa Air Terjun',
    newsSummary30s:
      'Kolaborasi mikrohidro sungai desa dan penjagaan hutan hulu 6.400 Ha menghasilkan Rp 18 Miliar kredit karbon. Sebesar 45% (Rp 8,1 Miliar) kembali ke warga desa dengan pencairan mencapai 90%.',
    showForestMap: true,
    showBeneficialOwner: true,
    showCommunityFunds: true,
    publishedAt: 'Dipublikasikan 3 Hari Lalu · Terverifikasi Publik',
    heroImage: '/assets/aistudio/download__2__da9190be.jpg',
    referenceCode: 'ET-REG-2026-WLE-003',
    category: 'Energi Bersih',
    claimedReductionTon: 380000,
    verifiedReductionTon: 375000,
    projectPeriod: 'Feb 2025 - Des 2032',
    zones: [
      {
        id: 'ze-1',
        name: 'Hutan Lindung Daerah Aliran Sungai (DAS)',
        ha: 4200,
        x: 38,
        y: 40,
        description: 'Penjaga debit air turbin mikrohidro desa sepanjang tahun.',
      },
      {
        id: 'ze-2',
        name: 'Zona Agroforestri & Pembangkit Warga',
        ha: 2200,
        x: 62,
        y: 60,
        description: 'Instalasi mikrohidro ramah lingkungan yang dikelola teknisi pemuda desa.',
      },
    ],
  },
];
