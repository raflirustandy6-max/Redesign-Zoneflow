<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/6662be5f-4952-4d1d-a0f1-f71598424300

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

---

## Modul 8 — Complaint & Audit

Aplikasi kini berjalan sebagai **full-stack** (Express + Vite) agar pengaduan tersimpan di server.

> **Status: prototype demonstrasi untuk Integrity Policy Brief Competition ID FEST 2026.** Penyimpanan berkas JSON,
> akun demo, dan notifikasi simulasi belum layak untuk menerima pengaduan masyarakat sesungguhnya, dan portal ini
> belum terintegrasi dengan sistem KLH/BPLH, OJK, maupun instansi lain.

Identitas: **Carbon Integrity Portal** (identitas utama), dengan **EcoTrace** sebagai nama aplikasi.

```bash
npm install --legacy-peer-deps   # .npmrc sudah menyetel legacy-peer-deps=true, jadi `npm install` biasa juga jalan
cp .env.example .env.local       # isi COMPLAINT_ENCRYPTION_KEY & SESSION_SECRET untuk production
npm run dev                      # http://localhost:3000  (server + frontend)
npm test                         # 29 test: logika pengaduan, API & keamanan, carbonCalc
npm run lint                     # tsc --noEmit
npm run build && npm start       # production
```

- Publik: menu **Pengaduan** di Open Publik (ajukan, lacak dengan tiket + kode akses, statistik transparansi).
- Petugas: di halaman login pilih **Petugas Pengaduan / Komite / Regulator** atau buka `/?mode=pengaduan-admin`.
  Mode dev menampilkan akun demo; di production akun diambil dari `COMPLAINT_USERS`.
- Integrasi KLH (e-GAKKUM LH, SP4N-LAPOR!) **belum ada**: sistem hanya mengarahkan ke kanal resmi (link-out)
  dan menyediakan ringkasan pengaduan untuk disalin/diunduh. Lihat `server/integrations.ts`.
- Folder `data/` berisi data pribadi terenkripsi dan sudah diabaikan oleh git.

- Test lama fitur "Registri Publik SRN" (iterasi AI Studio terdahulu yang sudah tidak ada di kode/UI) diarsipkan di
  `docs/legacy-tests/carbonCalc.srn-legacy.test.ts.txt`. `src/utils/carbonCalc.test.ts` kini menguji fungsi yang benar-benar dipakai.
- Deploy ke AI Studio/Cloud Run: disk tidak permanen, data pengaduan hilang saat instance berganti. Isi
  `COMPLAINT_ENCRYPTION_KEY`, `SESSION_SECRET`, dan `COMPLAINT_USERS` sebagai secret; tanpa `NODE_ENV=production`
  akun demo aktif dan kata sandinya tampil di halaman login petugas.
