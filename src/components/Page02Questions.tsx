import React, { Suspense, lazy, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useNearViewport } from '../hooks/useNearViewport';
import { PageProgress } from './PageProgress';

const Page02Galaxy3D = lazy(() =>
  import('./Page02Galaxy3D').then((m) => ({ default: m.Page02Galaxy3D }))
);

interface Page02QuestionsProps {
  onNavigate: (id: string) => void;
}

export const Page02Questions: React.FC<Page02QuestionsProps> = ({ onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const near = useNearViewport(sectionRef, '420px 0px');
  const mouseRef = useRef({ x: 0, y: 0 });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    mouseRef.current.x = nx;
    mouseRef.current.y = ny;
    setParallax({ x: nx, y: ny });
  };

  return (
    <section
      id="page-02"
      ref={sectionRef}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        mouseRef.current = { x: 0, y: 0 };
        setParallax({ x: 0, y: 0 });
      }}
      className="relative min-h-[100svh] w-full bg-[#04050A] text-[#FBFBFB] overflow-hidden flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-28 pb-9"
    >
      {/* Razor-sharp cinema deep-space vista: spiral galaxy + glowing sapphire Earth horizon with live 3D parallax */}
      <div
        className="absolute inset-[-3.5%] pointer-events-none transition-transform duration-700 ease-orbital will-change-transform"
        style={{
          transform: `translate3d(${parallax.x * -18}px, ${parallax.y * -12}px, 0) scale(1.04)`,
        }}
        aria-hidden="true"
      >
        <img
          src="/assets/page02-galaxy.webp"
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-[72%_center] select-none"
        />
      </div>

      {/* Subtle atmospheric glow bridging Earth horizon into pitch-black deep space */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 74% 38%, rgba(72,118,220,0.14) 0%, rgba(4,5,10,0) 52%)',
        }}
        aria-hidden="true"
      />

      {/* Live 3D parallax twinkling starfield + breathing galaxy dust + drifting orbital lime beacon */}
      {near && (
        <Suspense fallback={null}>
          <Page02Galaxy3D mouseRef={mouseRef} />
        </Suspense>
      )}

      {/* Smooth left editorial vignette protecting headline legibility while keeping the galaxy & Earth luminous */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(4,5,10,0.88) 0%, rgba(4,5,10,0.48) 36%, rgba(4,5,10,0) 64%)',
        }}
        aria-hidden="true"
      />

      <div className="h-4" />

      <div className="relative z-20 max-w-[1440px] w-full mx-auto my-auto">
        <div className="max-w-xl">
          <p className="font-sans text-[13px] font-bold tracking-[0.06em] text-white/90 mb-5">
            02 / 05
          </p>

          <h2
            className="relative font-sans font-extrabold uppercase leading-[0.94] tracking-[-0.035em] text-[#FBFBFB]"
            style={{ fontSize: 'clamp(2.55rem, 6.2vw, 5.5rem)' }}
          >
            <span className="block">A Universe</span>
            <span className="relative inline-block">
              OF
              {/* Signature sweeping lime star orbit arcing cleanly beside OF toward QUESTIONS */}
              <svg
                viewBox="0 0 280 116"
                className="pointer-events-none absolute left-[104%] -top-[12%] sm:-top-[14%] w-[150px] sm:w-[270px] h-[64px] sm:h-[112px] overflow-visible"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M22 48 C96 14, 232 4, 250 28 C268 52, 164 102, 14 108 C-2 108, -14 104, -4 96"
                  stroke="#D9FF00"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M158 0 L165 20 L186 27 L165 34 L158 54 L151 34 L130 27 L151 20 Z"
                  fill="#D9FF00"
                />
              </svg>
            </span>
            <span className="block">Questions</span>
          </h2>

          <p className="font-serif italic text-[19px] sm:text-[22px] text-white/85 leading-[1.35] max-w-md mt-6">
            We explore the unknown, challenge what we know, and search for what&apos;s next.
          </p>

          <button
            type="button"
            onClick={() => onNavigate('page-03')}
            className="group mt-8 inline-flex items-center gap-3.5 focus:outline-none"
          >
            <span className="w-11 h-11 rounded-full border-2 border-[#D9FF00] text-[#D9FF00] flex items-center justify-center transition-all duration-300 group-hover:bg-[#D9FF00] group-hover:text-[#0C0D10]">
              <ArrowRight className="w-4 h-4 stroke-[2.4]" />
            </span>
            <span className="font-sans text-[12px] font-extrabold uppercase tracking-[0.14em] text-white group-hover:text-[#D9FF00] transition-colors">
              Our Approach
            </span>
          </button>
        </div>
      </div>

      <div className="relative z-20 max-w-[1440px] w-full mx-auto pt-6">
        <PageProgress activeIndex={1} dark onSelect={onNavigate} />
      </div>
    </section>
  );
};
