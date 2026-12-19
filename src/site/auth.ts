/**
 * Akun teknisi untuk prototipe. Situs ini statis (GitHub Pages), jadi pemeriksaan
 * dilakukan di browser. Ganti dengan autentikasi backend sebelum dipakai di produksi.
 */
export const DEMO_ACCOUNT = {
  username: "teknisi",
  password: "zoneflow2026",
  displayName: "Teknisi ZoneFlow",
  role: "Teknisi & Evaluasi Operasional",
} as const;

export function verifyTechnician(username: string, password: string): boolean {
  return (
    username.trim().toLowerCase() === DEMO_ACCOUNT.username &&
    password === DEMO_ACCOUNT.password
  );
}
