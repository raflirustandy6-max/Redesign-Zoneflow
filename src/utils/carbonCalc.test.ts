/**
 * Test untuk fungsi carbonCalc.ts yang BENAR-BENAR dipakai aplikasi saat ini.
 *
 * Catatan: versi sebelumnya dari file ini menguji fitur "Registri Publik SRN" dari iterasi AI Studio
 * terdahulu (generateSrnRegistryNumber, getSrnStageStepNumber, calculateNationalSrnSummary, field
 * srnRegistryNumber/carbonUnitsIssued, ekuivalen pohon/mobil). Fitur itu sudah tidak ada di kode maupun
 * UI, sehingga test tersebut dipindahkan apa adanya ke docs/legacy-tests/carbonCalc.srn-legacy.test.ts.txt
 * sebagai acuan bila tim ingin membangun kembali fitur SRN. Tidak ada fitur aplikasi yang dihapus.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBenefitBreakdown,
  rebalanceAllocations,
  formatRupiah,
  formatNumberID,
  generateWhatsAppShareText,
  generateCitizenArticleParagraphs,
  INITIAL_GENERIC_PROJECTS,
  SIMULATED_REPORT_PRESETS,
} from './carbonCalc';

test('calculateBenefitBreakdown menghitung bagian Rupiah dan setara lapangan bola', () => {
  const result = calculateBenefitBreakdown({
    totalCarbonValueIDR: 40_000_000_000,
    forestAreaHa: 10_000,
    shareCommunityPct: 35,
    sharePatrolPct: 25,
    shareStatePct: 15,
    shareCompanyPct: 25,
    disbursementProgressPct: 80,
  });
  assert.equal(result.communityIDR, 14_000_000_000);
  assert.equal(result.patrolIDR, 10_000_000_000);
  assert.equal(result.stateIDR, 6_000_000_000);
  assert.equal(result.companyIDR, 10_000_000_000);
  assert.equal(result.disbursedCommunityIDR, 11_200_000_000);
  assert.equal(result.pendingCommunityIDR, 2_800_000_000);
  assert.equal(result.totalPct, 100);
  assert.equal(result.isExact100, true);
  assert.equal(result.footballFieldsEquivalent, 14000);
});

test('calculateBenefitBreakdown aman terhadap input negatif dan pencairan > 100%', () => {
  const r = calculateBenefitBreakdown({
    totalCarbonValueIDR: -5,
    forestAreaHa: 0,
    shareCommunityPct: 50,
    sharePatrolPct: 50,
    shareStatePct: 0,
    shareCompanyPct: 0,
    disbursementProgressPct: 150,
  });
  assert.equal(r.communityIDR, 0);
  assert.equal(r.pendingCommunityIDR, 0);
  assert.equal(r.footballFieldsEquivalent, 1);
});

test('rebalanceAllocations selalu menjaga total 100%', () => {
  const initial = { shareCommunityPct: 35, sharePatrolPct: 25, shareStatePct: 15, shareCompanyPct: 25 };
  const updated = rebalanceAllocations(initial, 'shareCommunityPct', 50);
  const sum = updated.shareCommunityPct + updated.sharePatrolPct + updated.shareStatePct + updated.shareCompanyPct;
  assert.equal(updated.shareCommunityPct, 50);
  assert.equal(sum, 100);
});

test('formatRupiah dan formatNumberID memakai format Indonesia', () => {
  assert.equal(formatRupiah(14_000_000_000), 'Rp 14.000.000.000');
  assert.equal(formatRupiah(14_500_000_000, true), 'Rp 14,50 Miliar');
  assert.equal(formatNumberID(1234567), '1.234.567');
});

test('generateWhatsAppShareText memuat lokasi, pelaksana, dan status integritas', () => {
  const first = INITIAL_GENERIC_PROJECTS[0];
  const waText = generateWhatsAppShareText(first);
  assert.ok(waText.includes(first.villageLocation));
  assert.ok(waText.includes(first.companyName));
  assert.ok(waText.includes('UJI INTEGRITAS') || waText.includes('PENGAWASAN'));
});

test('generateCitizenArticleParagraphs menghasilkan 3 paragraf berisi nama proyek', () => {
  const p = generateCitizenArticleParagraphs(INITIAL_GENERIC_PROJECTS[0]);
  assert.equal(p.length, 3);
  assert.ok(p[0].includes(INITIAL_GENERIC_PROJECTS[0].projectName));
});

test('data proyek contoh punya id unik dan Project ID (referenceCode) yang dipakai form pengaduan', () => {
  const all = [...INITIAL_GENERIC_PROJECTS, ...SIMULATED_REPORT_PRESETS.map((p) => p.data)];
  const ids = INITIAL_GENERIC_PROJECTS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of all) {
    assert.ok(p.referenceCode && /^[A-Za-z0-9./_-]{3,60}$/.test(p.referenceCode), `referenceCode tidak valid: ${p.referenceCode}`);
  }
});
