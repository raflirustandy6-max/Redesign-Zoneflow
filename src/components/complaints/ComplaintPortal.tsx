import React, { useState } from 'react';
import { BarChart3, FilePlus2, Landmark, Search, ShieldCheck } from 'lucide-react';
import type { CarbonProject } from '../../utils/carbonCalc';
import { OFFICIAL_CHANNELS, type ComplaintInput } from '../../../shared/complaints';
import { ComplaintForm, type SubmitResult } from './ComplaintForm';
import { ComplaintReceipt } from './ComplaintReceipt';
import { ComplaintStats } from './ComplaintStats';
import { ComplaintTracker } from './ComplaintTracker';
import { ExternalChannelButton, NotOfficialBanner, PrototypeNotice } from './ui';

type PortalTab = 'ajukan' | 'lacak' | 'statistik';

/** Modul 8 — Complaint & Audit (tampilan publik). */
export const ComplaintPortal: React.FC<{ projects: CarbonProject[]; initialProjectId?: string | null }> = ({ projects, initialProjectId }) => {
  const [tab, setTab] = useState<PortalTab>('ajukan');
  const [submitted, setSubmitted] = useState<{ result: SubmitResult; input: ComplaintInput } | null>(null);
  const [trackCreds, setTrackCreds] = useState<{ ticket: string; code: string } | null>(null);
  const [formKey, setFormKey] = useState(0);

  const tabs: { id: PortalTab; label: string; icon: React.ElementType }[] = [
    { id: 'ajukan', label: 'Ajukan Pengaduan', icon: FilePlus2 },
    { id: 'lacak', label: 'Lacak Pengaduan', icon: Search },
    { id: 'statistik', label: 'Transparansi Pengaduan', icon: BarChart3 },
  ];

  return (
    <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 pt-10 pb-16">
      <section className="text-center max-w-3xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#146C38] uppercase tracking-wide">
          <ShieldCheck className="w-3.5 h-3.5" /> Modul 8 · Complaint &amp; Audit
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#146C38] tracking-tight" style={{ textWrap: 'balance' }}>
          Pengaduan &amp; Audit Integritas Proyek Karbon
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-500 leading-relaxed">
          Laporkan dugaan penyimpangan sepanjang siklus offset: perencanaan, validasi, verifikasi, penerbitan unit, transaksi, hingga pembagian manfaat. Identitas Anda dilindungi.
        </p>
        <div className="w-16 h-1 bg-[#146C38] rounded-full mx-auto mt-5" />
      </section>

      <div className="mb-6 space-y-2">
        <NotOfficialBanner compact />
        <PrototypeNotice />
      </div>

      <div role="tablist" aria-label="Menu pengaduan" className="flex flex-wrap justify-center gap-2 mb-8">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition cursor-pointer ${
              tab === t.id ? 'bg-[#146C38] border-[#146C38] text-white' : 'bg-white border-slate-300 text-slate-700 hover:border-[#146C38]'
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'ajukan' &&
        (submitted ? (
          <ComplaintReceipt
            result={submitted.result}
            input={submitted.input}
            onTrack={(ticket, code) => {
              setTrackCreds({ ticket, code });
              setTab('lacak');
            }}
            onNew={() => {
              setSubmitted(null);
              setFormKey((k) => k + 1);
            }}
          />
        ) : (
          <ComplaintForm
            key={formKey}
            projects={projects}
            initialProjectId={initialProjectId}
            onSubmitted={(result, input) => {
              setSubmitted({ result, input });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ))}
      {tab === 'lacak' && <ComplaintTracker initialTicket={trackCreds?.ticket} initialCode={trackCreds?.code} />}
      {tab === 'statistik' && <ComplaintStats />}

      <section className="mt-12 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Landmark className="w-4 h-4 text-[#146C38]" /> Kanal pengaduan resmi pemerintah
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Portal ini belum terintegrasi dengan sistem KLH/BPLH. Anda dapat langsung melapor melalui kanal resmi berikut.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[OFFICIAL_CHANNELS.egakkum, OFFICIAL_CHANNELS.sp4n_lapor].map((ch) => (
            <div key={ch.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-sm font-bold text-slate-800">{ch.name}</div>
              <p className="mt-1 text-xs text-slate-600">{ch.scope}</p>
              <div className="mt-3">
                <ExternalChannelButton name={ch.name.split(' (')[0]} url={ch.url!} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-slate-500">
          Persoalan transaksi melalui bursa karbon berada dalam pengawasan OJK; persoalan sektoral ditangani kementerian sektoral atau pemerintah daerah. Petugas portal akan membantu merujuk.
        </p>
      </section>
    </main>
  );
};
