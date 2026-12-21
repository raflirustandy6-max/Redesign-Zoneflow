/**
 * Data tipe pesawat ZoneFlow, seed dasar, dan hitungan bagasi.
 * Dipisah dari engine.ts agar beranda dan login tetap ringan; engine.ts mengekspor ulang semuanya.
 */

export const BASE_SEED = 20261021;

export interface SeatInfo {
  seat_id: string;
  row: number;
  seat: "A" | "B" | "C" | "D" | "E" | "F";
  seat_index: number; // 1 to N seats per row
  seat_priority: number; // 0 for window, 1 for middle, 2 for aisle
  side: "left" | "right";
  blocking_seat_ids: string[];
}

export interface AircraftLayoutConfig {
  id: string;
  name: string;
  variant: string;
  manufacturer: string;
  category: string;
  seatConfiguration: "2-2" | "2-3" | "3-3";
  seatsPerRow: number;
  leftSeats: Array<"A" | "B" | "C" | "D" | "E" | "F">;
  rightSeats: Array<"A" | "B" | "C" | "D" | "E" | "F">;
  nRows: number;
  aisleCount: number;
  capacity: number;
  seatPriorityMap: Record<string, number>;
  blockersMap: Record<string, string[]>;
  verificationStatus: string;
  sourceCitation: string;
  schematicLabel: string;
  notes: string;
  isBaseline180: boolean;
}

export const AIRCRAFT_LAYOUTS: AircraftLayoutConfig[] = [
  {
    id: "b737-800-180",
    name: "Boeing 737-800 / Airbus A320-200",
    variant: "Single-Class High-Density 3-3 (180 Kursi)",
    manufacturer: "Boeing / Airbus",
    category: "Narrow-Body Jet Lorong Tunggal",
    seatConfiguration: "3-3",
    seatsPerRow: 6,
    leftSeats: ["A", "B", "C"],
    rightSeats: ["D", "E", "F"],
    nRows: 30,
    aisleCount: 1,
    capacity: 180,
    seatPriorityMap: { A: 0, B: 1, C: 2, D: 2, E: 1, F: 0 },
    blockersMap: {
      A: ["B", "C"],
      B: ["C"],
      C: [],
      D: [],
      E: ["D"],
      F: ["D", "E"],
    },
    verificationStatus: "Terverifikasi — Konfigurasi Utama Simulator ZoneFlow (Parameter P014 & SRC01)",
    sourceCitation: "Parameter P014; SRC01 (Possamai Viertel et al., 2025);SRC03 (Moreira et al., 2023)",
    schematicLabel: "Ilustrasi skematis",
    notes:
      "Kabin lorong tunggal 30 baris × 6 kursi (A, B, C di kiri; D, E, F di kanan). Digunakan sebagai baseline eksperimen 180 kursi dan optimasi pembagian 3 zona.",
    isBaseline180: true,
  },
  {
    id: "atr72-600-72",
    name: "ATR 72-600",
    variant: "Regional Turboprop Single-Class 2-2 (72 Kursi)",
    manufacturer: "ATR (Avions de Transport Régional)",
    category: "Regional Turboprop Lorong Tunggal",
    seatConfiguration: "2-2",
    seatsPerRow: 4,
    leftSeats: ["A", "B"],
    rightSeats: ["C", "D"],
    nRows: 18,
    aisleCount: 1,
    capacity: 72,
    seatPriorityMap: { A: 0, B: 2, C: 2, D: 0 },
    blockersMap: {
      A: ["B"],
      B: [],
      C: [],
      D: ["C"],
    },
    verificationStatus: "Terverifikasi — Konfigurasi 2-2 Regional (Parameter P001 & P002 / SRC01)",
    sourceCitation: "Parameter P001 & P002; SRC01 (Possamai Viertel et al., 2025)",
    schematicLabel: "Ilustrasi skematis",
    notes:
      "Susunan 2-2 (4 kursi per baris: A/D kursi jendela, B/C kursi lorong) tanpa kursi tengah sesuai Parameter P002 pada studi penerbangan regional (18 baris × 4 kursi = 72 kursi).",
    isBaseline180: false,
  },
  {
    id: "a220-100-125",
    name: "Airbus A220-100",
    variant: "Regional Jet Single-Class Asimetris 2-3 (125 Kursi)",
    manufacturer: "Airbus",
    category: "Regional / Narrow-Body Jet Asimetris",
    seatConfiguration: "2-3",
    seatsPerRow: 5,
    leftSeats: ["A", "B"],
    rightSeats: ["C", "D", "E"],
    nRows: 25,
    aisleCount: 1,
    capacity: 125,
    seatPriorityMap: { A: 0, B: 2, C: 2, D: 1, E: 0 },
    blockersMap: {
      A: ["B"],
      B: [],
      C: [],
      D: ["C"],
      E: ["C", "D"],
    },
    verificationStatus: "Terverifikasi — Tata Letak Asimetris 2-3 (Parameter P001 & P003 / SRC01)",
    sourceCitation: "Parameter P001 & P003; SRC01 (Possamai Viertel et al., 2025)",
    schematicLabel: "Ilustrasi skematis",
    notes:
      "Susunan asimetris 2-3 (5 kursi per baris: sisi kiri A jendela, B lorong; sisi kanan C lorong, D tengah, E jendela) sesuai Parameter P003 (25 baris × 5 kursi = 125 kursi).",
    isBaseline180: false,
  },
  {
    id: "b737-700-144",
    name: "Boeing 737-700",
    variant: "Single-Class 3-3 (144 Kursi)",
    manufacturer: "Boeing",
    category: "Narrow-Body Jet Lorong Tunggal",
    seatConfiguration: "3-3",
    seatsPerRow: 6,
    leftSeats: ["A", "B", "C"],
    rightSeats: ["D", "E", "F"],
    nRows: 24,
    aisleCount: 1,
    capacity: 144,
    seatPriorityMap: { A: 0, B: 1, C: 2, D: 2, E: 1, F: 0 },
    blockersMap: {
      A: ["B", "C"],
      B: ["C"],
      C: [],
      D: [],
      E: ["D"],
      F: ["D", "E"],
    },
    verificationStatus: "Konfigurasi Skematis Keluarga B737 3-3 (24 Baris × 6 Kursi)",
    sourceCitation: "Adaptasi Parameter P014 untuk varian kabin 24 baris (144 kursi)",
    schematicLabel: "Ilustrasi skematis",
    notes:
      "Varian kabin lebih pendek dengan susunan 3-3 identik (24 baris × 6 kursi = 144 kursi) untuk mengevaluasi sensitivitas jumlah baris terhadap strategi pembagian zona.",
    isBaseline180: false,
  },
];

/**
 * Menghitung jumlah penumpang pembawa bagasi secara deterministik sesuai Blueprint AZBO Bagian 3.1:
 * n_b = floor(n * (baggagePercent / 100) + 0.5)
 */
export function computeDeterministicBaggageCount(
  capacity: number,
  baggagePercent: number
): number {
  if (!Number.isFinite(capacity) || capacity <= 0) return 0;
  if (!Number.isFinite(baggagePercent) || baggagePercent < 0 || baggagePercent > 100) {
    return 0;
  }
  const rho = baggagePercent / 100.0;
  return Math.floor(capacity * rho + 0.5);
}

