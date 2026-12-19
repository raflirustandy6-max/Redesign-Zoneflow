import React from "react";
import { motion } from "motion/react";
import { Info, LogOut, Check } from "lucide-react";
import { AircraftLayoutConfig } from "../simulation/engine";
import { Brand } from "../site/Brand";
import { NavUnderline } from "../site/NavUnderline";

export type NavTab = "aircraft" | "simulation" | "results";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  selectedLayout: AircraftLayoutConfig;
  passengerCountInput?: string;
  baggageCountInput?: string;
  hasSimulationResult: boolean;
  operatorName?: string;
  onOpenInfoModal?: () => void;
  onExitDemo?: () => void;
}

const MENU: Array<{ id: NavTab; label: string; step: string }> = [
  { id: "aircraft", label: "Pesawat", step: "01" },
  { id: "simulation", label: "Simulasi", step: "02" },
  { id: "results", label: "Hasil", step: "03" },
];

/** Header panel teknisi: gaya sama dengan landing (logo krom berkilap, menu kapsul beranimasi). */
export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  hasSimulationResult,
  operatorName,
  onOpenInfoModal,
  onExitDemo,
}) => {
  const initials = (operatorName || "Teknisi")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 h-[84px] flex items-center justify-between">
        <Brand subtitle="Panel Teknisi" />
        <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-11 text-[15px]">
          <NavLinks activeTab={activeTab} onSelectTab={onSelectTab} hasSimulationResult={hasSimulationResult} />
        </nav>
        <div className="flex items-center gap-2.5">
          <HeaderActions initials={initials} operatorName={operatorName} onOpenInfoModal={onOpenInfoModal} onExitDemo={onExitDemo} />
        </div>
      </div>
      <nav aria-label="Navigasi Utama (ponsel)" className="lg:hidden flex items-center justify-center gap-9 text-[15px] pb-4">
        <NavLinks activeTab={activeTab} onSelectTab={onSelectTab} hasSimulationResult={hasSimulationResult} mobile />
      </nav>
    </motion.header>
  );
};

/** Tautan menu bergaya sama dengan navbar landing: teks + titik penanda di bawah menu aktif. */
const NavLinks: React.FC<{
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  hasSimulationResult: boolean;
  mobile?: boolean;
}> = ({ activeTab, onSelectTab, hasSimulationResult, mobile }) => {
  const [hover, setHover] = React.useState<NavTab | null>(null);
  return (
  <>
    {MENU.map((item) => {
      const isActive = activeTab === item.id;
      const done = item.id === "results" && hasSimulationResult;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelectTab(item.id)}
          onMouseEnter={() => setHover(item.id)}
          onMouseLeave={() => setHover(null)}
          onFocus={() => setHover(item.id)}
          onBlur={() => setHover(null)}
          aria-current={isActive ? "page" : undefined}
          className={`relative inline-flex items-center gap-2 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 rounded ${
            isActive ? "text-ink font-medium" : "text-muted hover:text-ink"
          }`}
        >
          <span className="text-[11px] tabular-nums text-brand-500/80">{item.step}</span>
          {item.label}
          {done && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-4 h-4 rounded-full inline-flex items-center justify-center bg-emerald-500 text-white"
            >
              <Check className="w-3 h-3" />
            </motion.span>
          )}
          {hover === item.id && <NavUnderline layoutId={mobile ? "tech-line-m" : "tech-line"} />}
          {isActive && hover === null && (
            <motion.span
              layoutId={mobile ? "tech-dots-m" : "tech-dots"}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute left-1/2 -translate-x-1/2 -bottom-3 flex gap-[3px]"
            >
              {[0, 1, 2, 3].map((d) => (
                <i key={d} className="w-[3px] h-[3px] rounded-full bg-ink inline-block" />
              ))}
            </motion.span>
          )}
        </button>
      );
    })}
  </>
  );
};

const HeaderActions: React.FC<{
  initials: string;
  operatorName?: string;
  onOpenInfoModal?: () => void;
  onExitDemo?: () => void;
}> = ({ initials, operatorName, onOpenInfoModal, onExitDemo }) => (
  <>
    <span className="hidden xl:inline-flex items-center gap-2.5 h-11 pl-1 pr-4 rounded-full border border-cloud text-sm">
      <span className="w-8 h-8 rounded-full bg-brand-500 text-white text-xs font-semibold inline-flex items-center justify-center">{initials}</span>
      <span className="text-ink/80">{operatorName || "Teknisi"}</span>
    </span>
    {onOpenInfoModal && (
      <button
        type="button"
        onClick={onOpenInfoModal}
        className="w-11 h-11 rounded-full border border-cloud hover:bg-brand-50 text-brand-600 inline-flex items-center justify-center transition-colors cursor-pointer"
        title="Informasi model & batasan simulasi"
        aria-label="Informasi model & batasan simulasi"
      >
        <Info className="w-4 h-4" />
      </button>
    )}
    {onExitDemo && (
      <button
        type="button"
        onClick={onExitDemo}
        className="h-11 px-4 sm:px-7 rounded-full bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer shadow-[0_8px_20px_-8px_rgba(68,88,186,0.7)]"
        title="Keluar"
        aria-label="Keluar"
      >
        <LogOut className="w-4 h-4" />
        <span className="hidden sm:inline">Keluar</span>
      </button>
    )}
  </>
);
