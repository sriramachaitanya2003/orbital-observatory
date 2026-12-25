import React, { Suspense, lazy, useRef, useState } from 'react';
import { BarChart3, Database, Share2, Telescope } from 'lucide-react';
import { SCIENCE_STEPS } from '../data/observatoryData';
import { useNearViewport } from '../hooks/useNearViewport';
import { PageProgress } from './PageProgress';

const Page03Discs3D = lazy(() =>
  import('./Page03Discs3D').then((m) => ({ default: m.Page03Discs3D }))
);

interface Page03ScienceProps {
  onNavigate: (id: string) => void;
}

const STEP_ICONS = [Telescope, Database, BarChart3, Share2];

export const Page03Science: React.FC<Page03ScienceProps> = ({ onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const near = useNearViewport(sectionRef, '420px 0px');
  const [activeDisc, setActiveDisc] = useState<number>(-1);
  const mouseRef = useRef({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouseRef.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouseRef.current.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  };

  return (
    <section
      id="page-03"
      ref={sectionRef}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        mouseRef.current = { x: 0, y: 0 };
        setActiveDisc(-1);
      }}
      className="relative min-h-[100svh] w-full bg-[#FAF6F0] text-[#0C0D10] overflow-hidden flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-24 pb-8"
    >
      <div className="relative z-20 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-center my-auto">
        {/* Left editorial typography */}
        <div className="lg:col-span-4 xl:col-span-4 z-20">
          <p className="font-sans text-[13px] font-bold tracking-[0.06em] mb-4">03 / 05</p>
          <h2
            className="font-sans font-extrabold uppercase leading-[0.94] tracking-[-0.035em]"
            style={{ fontSize: 'clamp(2.85rem, 5.1vw, 4.75rem)' }}
          >
            The
            <br />
            Science
            <br />
            Behind
            <br />
            Discovery
          </h2>

          <svg viewBox="0 0 360 20" className="w-64 sm:w-80 h-5 mt-2 -ml-1" fill="none" aria-hidden="true">
            <path d="M4 13 Q175 2 356 12" stroke="#D9FF00" strokeWidth="7" strokeLinecap="round" />
          </svg>

          <p className="font-serif italic text-[19px] sm:text-[21px] text-[#0C0D10]/85 leading-[1.35] max-w-sm mt-3">
            From distant signals to deeper insights, we turn data into discovery.
          </p>

          <div className="mt-4 min-h-[20px]">
            {activeDisc >= 0 && (
              <p className="font-sans text-[11px] font-bold uppercase tracking-[0.12em] text-[#0C0D10]/60 transition-opacity duration-300">
                Inspecting Plate: <span className="text-[#0C0D10]">{SCIENCE_STEPS[activeDisc].discLabel}</span>
              </p>
            )}
          </div>
        </div>

        {/* Right REAL Interactive Three.js Slanted Orbital Lens Discs */}
        <div className="lg:col-span-8 xl:col-span-8 relative lg:-mr-6">
          {near ? (
            <Suspense
              fallback={<div className="w-full h-[290px] sm:h-[490px] lg:h-[600px]" />}
            >
              <Page03Discs3D
                activeDisc={activeDisc}
                onSelectDisc={setActiveDisc}
                mouseRef={mouseRef}
              />
            </Suspense>
          ) : (
            <div className="w-full h-[290px] sm:h-[490px] lg:h-[600px]" />
          )}
        </div>
      </div>

      {/* Bottom 4-step pipeline connected by crisp editorial dashes synced with the 3D discs */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto space-y-6 pt-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-2">
          {SCIENCE_STEPS.map((step, idx) => {
            const Icon = STEP_ICONS[idx];
            const isActive = idx === activeDisc;
            return (
              <React.Fragment key={step.number}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveDisc(idx)}
                  onFocus={() => setActiveDisc(idx)}
                  onMouseLeave={() => setActiveDisc(-1)}
                  onClick={() => setActiveDisc(isActive ? -1 : idx)}
                  className="flex items-start gap-4 text-left group focus:outline-none transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isActive
                        ? 'bg-[#D9FF00] text-[#0C0D10] shadow-[0_6px_18px_rgba(217,255,0,0.45)]'
                        : 'text-[#0C0D10] group-hover:bg-[#0C0D10]/10'
                    }`}
                  >
                    <Icon className="w-7 h-7 stroke-[1.5]" />
                  </span>
                  <div>
                    <p className="font-sans text-[12px] font-bold tracking-[0.06em] opacity-85">
                      {step.number}
                    </p>
                    <p className="font-sans text-[15px] font-extrabold uppercase tracking-[0.02em]">
                      {step.title}
                    </p>
                    <p className="font-serif italic text-[14px] text-[#0C0D10]/78 leading-snug mt-0.5 max-w-[190px]">
                      {step.description}
                    </p>
                  </div>
                </button>
                {idx < SCIENCE_STEPS.length - 1 && (
                  <span
                    className="hidden lg:block w-10 xl:w-14 h-[1.5px] bg-[#0C0D10]/55 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <PageProgress activeIndex={2} onSelect={onNavigate} />
      </div>
    </section>
  );
};
