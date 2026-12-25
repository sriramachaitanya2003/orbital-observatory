import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { MissionCard } from '../data/observatoryData';

interface MissionModalProps {
  mission: MissionCard | null;
  onClose: () => void;
}

export const MissionModal: React.FC<MissionModalProps> = ({ mission, onClose }) => {
  useEffect(() => {
    if (!mission) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mission, onClose]);

  if (!mission) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mission.title}
      data-lenis-prevent
      onClick={onClose}
      className="fixed inset-0 z-[95] bg-[#050609]/85 backdrop-blur-lg flex items-center justify-center p-4 sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl rounded-[28px] overflow-hidden border border-[#D9FF00]/45 bg-[#0C0E14] text-[#FBFBFB] max-h-[92vh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close mission dossier"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#0C0D10]/80 border border-white/25 text-white hover:bg-[#D9FF00] hover:text-[#0C0D10] hover:border-[#D9FF00] flex items-center justify-center transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="md:col-span-5 relative min-h-[260px] md:min-h-[480px] bg-black">
          <img src={mission.image} alt={mission.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E14]/90 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em]">
            <span className="px-3 py-1 rounded-full bg-[#D9FF00] text-[#0C0D10]">
              {mission.number} · {mission.status}
            </span>
          </div>
        </div>

        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D9FF00]">
              Mission Dossier · {mission.launchYear}
            </p>
            <h3 className="font-sans text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.03em] leading-[0.98]">
              {mission.title}
            </h3>
            <p className="font-serif italic text-lg text-white/80">{mission.tagline}</p>
            <p className="font-sans text-sm text-white/70 leading-relaxed">{mission.summary}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-5 border-y border-white/15 text-xs">
            <div>
              <p className="text-white/45 uppercase tracking-[0.12em] font-semibold mb-1">Range</p>
              <p className="font-bold text-white">{mission.distance}</p>
            </div>
            <div>
              <p className="text-white/45 uppercase tracking-[0.12em] font-semibold mb-1">Primary Instrument</p>
              <p className="font-bold text-[#D9FF00]">{mission.instrument}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">
              Primary Objectives
            </p>
            <ul className="space-y-2 text-sm text-white/85">
              {mission.objectives.map((obj, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="text-[#D9FF00] font-bold shrink-0">0{idx + 1}</span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
