import React, { useState, useRef, useEffect } from 'react';
import { User, Briefcase, Globe, ChevronDown, Check, ShieldCheck } from 'lucide-react';

interface LoginScreenProps {
  onLoginOperasional: (username: string) => void;
  onOpenPublik: () => void;
  onOpenComplaintAdmin?: () => void;
}

type RoleMode = 'operasional' | 'publik' | 'pengaduan';

interface RoleOption {
  id: RoleMode;
  title: string;
  subtitle: string;
  defaultUsername: string;
  ctaLabel: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'operasional',
    title: 'Pembuat & Verifikator Dasbor',
    subtitle: 'Mode Operasional — Input & Pengolahan Data Karbon',
    defaultUsername: 'Teknisi Operasional Karbon',
    ctaLabel: 'MASUK KE OPERASIONAL',
  },
  {
    id: 'publik',
    title: 'Pengunjung / Masyarakat Umum',
    subtitle: 'Mode Open Publik — Akses Berita & Dasbor Warga',
    defaultUsername: 'Pengunjung Publik / Warga Lokal',
    ctaLabel: 'MASUK KE OPEN PUBLIK',
  },
  {
    id: 'pengaduan',
    title: 'Petugas Pengaduan / Komite / Regulator',
    subtitle: 'Dasbor Complaint & Audit — perlu kata sandi',
    defaultUsername: 'Petugas Pengaduan',
    ctaLabel: 'MASUK KE DASBOR PENGADUAN',
  },
];

const EcoTraceCanopyLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="ecotrace-leaf-grad-1" x1="6" y1="8" x2="42" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34D399" />
        <stop offset="55%" stopColor="#14B8A6" />
        <stop offset="100%" stopColor="#0F766E" />
      </linearGradient>
      <linearGradient id="ecotrace-leaf-grad-2" x1="12" y1="18" x2="38" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A7F3D0" />
        <stop offset="100%" stopColor="#10B981" />
      </linearGradient>
    </defs>
    {/* Outer sweeping canopy wing */}
    <path
      d="M8 12C17 13 25 18 29 27C32 19 37 15 43 15C38 22 35 32 25 38C15 43 8 36 12 28C15 22 12 16 8 12Z"
      fill="url(#ecotrace-leaf-grad-1)"
      stroke="#6EE7B7"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Inner layered leaf crest */}
    <path
      d="M11 19C18 20 23 24 26 31C23 34 17 35 14 31C17 28 15 22 11 19Z"
      fill="url(#ecotrace-leaf-grad-2)"
      opacity="0.9"
    />
    {/* Subtle stem highlight */}
    <path
      d="M16 36C23 36 30 30 35 20"
      stroke="#A7F3D0"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.75"
    />
  </svg>
);

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginOperasional,
  onOpenPublik,
  onOpenComplaintAdmin,
}) => {
  const [selectedRole, setSelectedRole] = useState<RoleMode>('operasional');
  const [username, setUsername] = useState(ROLE_OPTIONS[0].defaultUsername);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentRoleOption =
    ROLE_OPTIONS.find((opt) => opt.id === selectedRole) || ROLE_OPTIONS[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectRole = (option: RoleOption) => {
    setSelectedRole(option.id);
    setUsername(option.defaultUsername);
    setIsDropdownOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'publik') {
      onOpenPublik();
    } else if (selectedRole === 'pengaduan') {
      onOpenComplaintAdmin?.();
    } else {
      const cleanUser = username.trim() || 'Teknisi Operasional Karbon';
      onLoginOperasional(cleanUser);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Full-screen Pine Forest & Mountain Lake Background */}
      <img
        src="/assets/aistudio/download__2__da9190be.jpg"
        alt="Latar belakang pegunungan dan hutan pinus tercermin di danau tenang"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Deep Moody Dark Emerald-Slate Gradient Overlay */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#071412]/80 via-[#0a1d19]/75 to-[#050e0c]/90"
        aria-hidden="true"
      />

      {/* Top-Left Brand Header mirroring ZoneFlow placement */}
      <header className="absolute top-7 left-8 z-10 flex items-center gap-3">
        <EcoTraceCanopyLogo className="w-10 h-10 drop-shadow-md" />
        <span className="flex flex-col leading-none">
          <span className="text-2xl font-extrabold tracking-tight text-white">EcoTrace</span>
          <span className="mt-1 text-[11px] font-medium text-emerald-200/85">Carbon Integrity Portal</span>
        </span>
      </header>

      {/* Centered Dark Frosted-Glass Login Card */}
      <main className="relative z-10 w-full max-w-[420px] rounded-3xl bg-[#0d1d1a]/80 backdrop-blur-xl border border-white/15 px-8 py-10 shadow-2xl">
        {/* Card Header: Centered Canopy Icon + "Login" */}
        <div className="flex flex-col items-center">
          <EcoTraceCanopyLogo className="w-14 h-14 drop-shadow-lg" />
          <h1 className="text-2xl font-bold text-white tracking-tight text-center mt-3 mb-7">
            Login
          </h1>
        </div>

        {/* Stacked Pill Input Fields */}
        <form onSubmit={handleSubmit}>
          {/* Field 1: Nama Pengguna / Instansi */}
          <div>
            <label
              htmlFor="login-username-input"
              className="block text-xs font-medium text-slate-300 mb-2 pl-1"
            >
              Nama Pengguna / Instansi
            </label>
            <div className="w-full rounded-full bg-[#081210]/90 border border-white/20 px-5 py-3 text-sm text-white flex items-center justify-between focus-within:border-emerald-400 transition-colors">
              <input
                id="login-username-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan nama pengguna atau instansi"
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none pr-3"
              />
              <User className="w-4 h-4 text-white/80 shrink-0" />
            </div>
          </div>

          {/* Field 2: Unit / Peran Operasional (Interactive Custom Pill Dropdown) */}
          <div className="relative" ref={dropdownRef}>
            <label
              id="login-unit-role-label"
              className="block text-xs font-medium text-slate-300 mt-4 mb-2 pl-1"
            >
              Unit / Peran Operasional
            </label>
            <button
              type="button"
              aria-labelledby="login-unit-role-label"
              aria-haspopup="listbox"
              aria-expanded={isDropdownOpen}
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="w-full rounded-full bg-[#081210]/90 border border-white/20 px-5 py-3 text-sm text-white flex items-center justify-between cursor-pointer hover:border-emerald-400/70 focus:outline-none focus:border-emerald-400 transition"
            >
              <span className="truncate pr-3 text-left">{currentRoleOption.title}</span>
              <ChevronDown
                className={`w-4 h-4 text-white/80 shrink-0 transition-transform duration-200 ${
                  isDropdownOpen ? 'rotate-180 text-emerald-300' : ''
                }`}
              />
            </button>

            {/* Floating Dark Frosted-Glass Dropdown Menu */}
            {isDropdownOpen && (
              <div
                role="listbox"
                aria-labelledby="login-unit-role-label"
                className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#0c1c19]/95 backdrop-blur-xl border border-emerald-400/25 shadow-2xl overflow-hidden z-30 divide-y divide-white/10"
              >
                {ROLE_OPTIONS.map((option) => {
                  const isSelected = option.id === selectedRole;
                  const IconComponent = option.id === 'operasional' ? Briefcase : option.id === 'pengaduan' ? ShieldCheck : Globe;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelectRole(option)}
                      className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500/15 text-emerald-200'
                          : 'text-white hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                            isSelected
                              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                              : 'bg-white/5 border-white/10 text-slate-300'
                          }`}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold leading-snug truncate">
                            {option.title}
                          </div>
                          <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                            {option.subtitle}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="w-4 h-4 text-emerald-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Single Unified Gradient Pill CTA Button */}
          <button
            type="submit"
            className="w-full mt-7 rounded-full py-3.5 bg-gradient-to-r from-[#136f63] to-[#27a376] hover:from-[#168072] hover:to-[#2eb885] text-white text-xs font-bold uppercase tracking-widest shadow-lg transition cursor-pointer"
          >
            {currentRoleOption.ctaLabel}
          </button>
        </form>
      </main>
    </div>
  );
};


