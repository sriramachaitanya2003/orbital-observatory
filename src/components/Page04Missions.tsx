import React, { Suspense, lazy, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { MISSIONS, type MissionCard } from '../data/observatoryData';
import { useNearViewport } from '../hooks/useNearViewport';

const Page04Backdrop3D = lazy(() =>
  import('./Page04Backdrop3D').then((m) => ({ default: m.Page04Backdrop3D }))
);

interface Page04MissionsProps {
  onSelectMission: (mission: MissionCard) => void;
}

export const Page04Missions: React.FC<Page04MissionsProps> = ({ onSelectMission }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const near = useNearViewport(sectionRef, '420px 0px');
  const [activeIdx, setActiveIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: ((e.clientX - r.left) / r.width - 0.5) * 10,
      y: ((e.clientY - r.top) / r.height - 0.5) * -8,
    });
  };

  // Keep active card always leading cleanly in front, followed sequentially by the other 4 in a tight slanted fanned deck
  const ordered = Array.from({ length: MISSIONS.length }, (_, step) => {
    const idx = (activeIdx + step) % MISSIONS.length;
    return { mission: MISSIONS[idx], idx, step };
  });

  return (
    <section
      id="page-04"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full bg-[#040509] text-[#FBFBFB] overflow-hidden flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-24 pb-8"
    >
      {/* Distant cosmic nebula sweeping softly across top-right corner matching reference */}
      <div
        className="absolute -top-6 -right-8 w-[58vw] h-[44vh] opacity-45 pointer-events-none"
        style={{
          maskImage: 'radial-gradient(ellipse at 78% 18%, black 0%, rgba(0,0,0,0.45) 45%, transparent 74%)',
          WebkitMaskImage:
            'radial-gradient(ellipse at 78% 18%, black 0%, rgba(0,0,0,0.45) 45%, transparent 74%)',
        }}
        aria-hidden="true"
      >
        <img src="/assets/mission-deepspace.webp" alt="" loading="lazy" decoding="async" className="w-full h-full object-cover object-center" />
      </div>

      {/* Clean live twinkling 3D deep-space starfield */}
      {near && (
        <Suspense fallback={null}>
          <Page04Backdrop3D activeIdx={activeIdx} />
        </Suspense>
      )}

      <div className="h-2" />

      <div className="relative z-20 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto">
        {/* Left editorial column */}
        <div className="lg:col-span-3 xl:col-span-3 space-y-5 z-30 pr-2">
          <p className="font-sans text-[13px] font-bold tracking-[0.06em] text-white/90">
            04 / 05
          </p>
          <h2
            className="font-sans font-extrabold uppercase leading-[0.94] tracking-[-0.035em]"
            style={{ fontSize: 'clamp(2.55rem, 4.15vw, 3.85rem)' }}
          >
            Our
            <br />
            Missions
          </h2>
          <p className="font-serif italic text-[19px] sm:text-[21px] text-white/82 leading-[1.35] max-w-[260px]">
            Focused explorations across our solar system and beyond.
          </p>
          <button
            type="button"
            onClick={() => onSelectMission(MISSIONS[activeIdx])}
            className="group pt-2 inline-flex items-center gap-3.5 focus:outline-none"
          >
            <span className="w-11 h-11 rounded-full border-2 border-[#D9FF00] text-[#D9FF00] flex items-center justify-center transition-all duration-300 group-hover:bg-[#D9FF00] group-hover:text-[#0C0D10]">
              <ArrowRight className="w-4 h-4 stroke-[2.4]" />
            </span>
            <span className="font-sans text-[12px] font-extrabold uppercase tracking-[0.14em] group-hover:text-[#D9FF00] transition-colors">
              View All Missions
            </span>
          </button>
        </div>

        {/* Right dramatic tightly overlapped slanted 3D fanned mission deck matching reference */}
        <div className="lg:col-span-9 xl:col-span-9 flex items-center justify-start lg:justify-end overflow-x-auto snap-x snap-mandatory lg:overflow-visible pb-4 pt-3 px-4 sm:px-2 lg:pl-8">
          <div className="relative flex items-center missions-perspective lg:-mr-6">
            {ordered.map(({ mission: m, idx, step }) => {
              const isActive = step === 0;
              // Continuous dramatic right-leaning slant matching reference's sleek deck sweep
              const skew = isActive ? -8 + tilt.x * 0.25 : -9;
              const overlap = step === 0 ? 0 : -22;
              const scaleY = isActive ? 1.0 : Math.max(0.87, 0.96 - (step - 1) * 0.03);
              const shiftY = isActive ? 0 : step * 4;

              return (
                <div
                  key={m.id}
                  role="button"
                  tabIndex={0}
                  onMouseMove={isActive ? handleCardMove : undefined}
                  onMouseLeave={isActive ? () => setTilt({ x: 0, y: 0 }) : undefined}
                  onClick={() => (isActive ? onSelectMission(m) : setActiveIdx(idx))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isActive) onSelectMission(m);
                      else setActiveIdx(idx);
                    }
                  }}
                  style={{
                    marginLeft: `${overlap}px`,
                    zIndex: 40 - step * 5,
                    transform: `translateY(${shiftY}px) skewX(${skew}deg) ${
                      isActive
                        ? `rotateX(${tilt.y * 0.6}deg) rotateY(${tilt.x * 0.6}deg)`
                        : `scaleY(${scaleY})`
                    }`,
                  }}
                  className={`group relative shrink-0 snap-center rounded-[26px] overflow-hidden cursor-pointer transition-all duration-500 ease-orbital flex flex-col justify-between ${
                    isActive
                      ? 'w-[248px] sm:w-[300px] xl:w-[318px] h-[388px] sm:h-[488px] xl:h-[510px] border-2 border-[#D9FF00] shadow-[0_28px_72px_rgba(217,255,0,0.2)]'
                      : 'w-[156px] sm:w-[190px] xl:w-[202px] h-[368px] sm:h-[462px] xl:h-[482px] border border-white/50 hover:border-[#D9FF00] hover:-translate-y-2'
                  }`}
                >
                  {/* Generously oversized counter-skewed photo so zero seam ever appears inside the slanted corners */}
                  <img
                    src={m.image}
                    alt={m.title}
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-[-20%] w-[140%] h-[140%] max-w-none object-cover transition-transform duration-700 ${
                      isActive ? 'object-bottom' : 'object-center group-hover:scale-105'
                    }`}
                    style={{ transform: `skewX(${-skew * 0.55}deg)` }}
                  />

                  {/* Signature neon-lime header wash on the active card, sleek moody top gradient on secondary cards */}
                  {isActive ? (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(176deg, #D9FF00 0%, #D9FF00 41%, rgba(217,255,0,0.88) 49%, rgba(217,255,0,0.0) 64%)',
                      }}
                    />
                  ) : (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(6,8,14,0.78) 0%, rgba(6,8,14,0.44) 32%, rgba(6,8,14,0.04) 60%, rgba(6,8,14,0.68) 100%)',
                      }}
                    />
                  )}

                  {/* Interactive soft specular highlight on active card */}
                  {isActive && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at ${50 + tilt.x * 3}% ${
                          45 - tilt.y * 3
                        }%, rgba(255,255,255,0.28) 0%, transparent 52%)`,
                      }}
                    />
                  )}

                  {/* Top card copy (clean clear padding past overlap so EVERY card number & title is 100% readable) */}
                  <div
                    className={`relative z-10 ${
                      isActive ? 'p-6 sm:p-7 text-[#0C0D10]' : 'pl-10 pr-4 pt-9 text-[#FBFBFB]'
                    }`}
                    style={{ transform: `skewX(${-skew * 0.5}deg)` }}
                  >
                    <div className="flex items-start justify-between">
                      <span className={`font-sans font-bold tracking-[0.04em] ${isActive ? 'text-[14px]' : 'text-[13px] opacity-90'}`}>
                        {m.number}
                      </span>
                      {isActive && (
                        <span className="w-8 h-8 rounded-full border border-[#0C0D10]/70 flex items-center justify-center">
                          <span className="w-2.5 h-[1.5px] bg-[#0C0D10]" />
                        </span>
                      )}
                    </div>

                    <h3
                      className={`font-sans font-extrabold italic uppercase leading-[0.98] tracking-[-0.025em] mt-3 ${
                        isActive
                          ? 'text-[24px] sm:text-[27px] flex items-end gap-2'
                          : 'text-[15px] sm:text-[16.5px]'
                      }`}
                    >
                      <span>
                        {m.shortTitle.map((line, i) => (
                          <span key={i} className="block">
                            {line}
                          </span>
                        ))}
                      </span>
                      {isActive && <ArrowUpRight className="w-6 h-6 stroke-[2.2] shrink-0 mb-0.5" />}
                    </h3>

                    {isActive && (
                      <p className="font-serif italic text-[17px] leading-[1.3] mt-3.5 max-w-[235px] text-[#0C0D10]/90">
                        {m.tagline}
                      </p>
                    )}
                  </div>

                  {/* Bottom circular action button matching reference */}
                  <div
                    className="relative z-10 p-5 sm:p-6 flex justify-end"
                    style={{ transform: `skewX(${-skew * 0.5}deg)` }}
                  >
                    <span className="w-10 h-10 rounded-full border border-white/80 bg-black/35 text-white flex items-center justify-center transition-colors group-hover:bg-[#D9FF00] group-hover:border-[#D9FF00] group-hover:text-[#0C0D10]">
                      <ArrowRight className="w-4 h-4 stroke-[2]" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom 5-node connected timeline */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto pt-6">
        <div className="relative flex items-center justify-between">
          <div className="absolute left-0 right-0 h-[1.5px] bg-white/60" aria-hidden="true" />
          {MISSIONS.map((m, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Focus mission ${m.number}: ${m.title}`}
                className={`relative z-10 rounded-full transition-all duration-300 focus:outline-none ${
                  active
                    ? 'w-5 h-5 bg-[#D9FF00] ring-4 ring-[#D9FF00]/30 border-2 border-white'
                    : 'w-3.5 h-3.5 bg-[#040509] border-2 border-white hover:border-[#D9FF00]'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
