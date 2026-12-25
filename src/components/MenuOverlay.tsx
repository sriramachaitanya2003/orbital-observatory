import React, { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  activePage: number;
  infiniteLoop: boolean;
  onToggleLoop: () => void;
  onNavigate: (id: string) => void;
}

const ITEMS = [
  { id: 'page-01', num: '01', title: 'A Window Into The Universe', sub: 'Glowing 3D Worlds & Observatory' },
  { id: 'page-02', num: '02', title: 'A Universe Of Questions', sub: 'Approach & Deep Sky' },
  { id: 'page-03', num: '03', title: 'The Science Behind Discovery', sub: 'Observe · Collect · Analyse · Understand' },
  { id: 'page-04', num: '04', title: 'Our Missions', sub: '5 Active Space Explorations' },
  { id: 'page-05', num: '05', title: 'Beyond The Known', sub: 'Horizon & Infinite Loop' },
];

export const MenuOverlay: React.FC<MenuOverlayProps> = ({
  open,
  onClose,
  activePage,
  infiniteLoop,
  onToggleLoop,
  onNavigate,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      id="orbital-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Observatory index menu"
      aria-hidden={!open}
      className={`fixed inset-0 z-[65] bg-[#050609]/[0.97] backdrop-blur-xl text-[#FBFBFB] transition-all duration-300 ease-orbital flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-28 pb-10 overflow-y-auto ${
        open ? 'opacity-100 visible pointer-events-auto' : 'opacity-0 invisible pointer-events-none'
      }`}
    >
      <nav className="max-w-[1320px] w-full mx-auto flex flex-col border-t border-white/15 my-auto">
        {ITEMS.map((item, idx) => {
          const isCurrent = idx === activePage;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onClose();
                onNavigate(item.id);
              }}
              className="group flex items-center justify-between gap-6 py-5 sm:py-6 border-b border-white/15 text-left transition-all hover:pl-3 focus:outline-none"
            >
              <div className="flex items-baseline gap-5 sm:gap-8">
                <span
                  className={`font-sans text-xs font-bold tracking-[0.14em] ${
                    isCurrent ? 'text-[#D9FF00]' : 'text-white/45'
                  }`}
                >
                  {item.num} / 05
                </span>
                <div>
                  <p
                    className={`font-sans font-extrabold uppercase tracking-[-0.03em] leading-none transition-colors ${
                      isCurrent ? 'text-[#D9FF00]' : 'text-[#FBFBFB] group-hover:text-[#D9FF00]'
                    }`}
                    style={{ fontSize: 'clamp(1.6rem, 4.2vw, 3.6rem)' }}
                  >
                    {item.title}
                  </p>
                  <p className="font-serif italic text-sm sm:text-base text-white/55 mt-1.5">
                    {item.sub}
                  </p>
                </div>
              </div>
              <span className="w-11 h-11 rounded-full border border-white/25 group-hover:border-[#D9FF00] group-hover:bg-[#D9FF00] group-hover:text-[#0C0D10] flex items-center justify-center shrink-0 transition-all">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </button>
          );
        })}
      </nav>

      <div className="max-w-[1320px] w-full mx-auto pt-6 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.12em] text-white/60">
        <span>Atacama High Plateau · 5,058 m</span>
        <button
          type="button"
          onClick={onToggleLoop}
          className={`px-4 py-2 rounded-full border transition-colors ${
            infiniteLoop
              ? 'border-[#D9FF00] text-[#D9FF00] bg-[#D9FF00]/10'
              : 'border-white/25 text-white/65 hover:text-white'
          }`}
        >
          Infinite Scroll Loop: {infiniteLoop ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>
  );
};
