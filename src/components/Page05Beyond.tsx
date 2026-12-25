import React, { Suspense, lazy, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useNearViewport } from '../hooks/useNearViewport';
import { PageProgress } from './PageProgress';

const Page05Atmosphere3D = lazy(() =>
  import('./Page05Atmosphere3D').then((m) => ({ default: m.Page05Atmosphere3D }))
);

interface Page05BeyondProps {
  onNavigate: (id: string) => void;
}

export const Page05Beyond: React.FC<Page05BeyondProps> = ({ onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const near = useNearViewport(sectionRef, '420px 0px');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setParallax({
      x: ((e.clientX - r.left) / r.width - 0.5) * 18,
      y: ((e.clientY - r.top) / r.height - 0.5) * 10,
    });
  };

  return (
    <section
      id="page-05"
      ref={sectionRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative min-h-[100svh] w-full bg-[#C9B8F5] text-[#0C0D10] overflow-hidden flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-28 pb-9"
    >
      <div
        className="absolute inset-0 scale-105 transition-transform duration-700 ease-orbital pointer-events-none"
        style={{
          transform: `translate3d(${parallax.x * -1}px, ${parallax.y * -1}px, 0) scale(1.05)`,
        }}
        aria-hidden="true"
      >
        <img
          src="/assets/page05-vista.webp"
          alt="Astronaut gazing at ringed gas giant behind domed observatory"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-[50%_center] lg:object-center"
        />
      </div>

      {/* Live interactive Three.js 3D asteroids, cosmic motes & sweeping electric-lime orbit */}
      {near && (
        <Suspense fallback={null}>
          <Page05Atmosphere3D />
        </Suspense>
      )}

      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(ellipse at 16% 42%, rgba(212,199,250,0.52) 0%, rgba(212,199,250,0.22) 28%, rgba(212,199,250,0) 54%)',
        }}
        aria-hidden="true"
      />

      <div className="h-4" />

      <div className="relative z-20 max-w-[1440px] w-full mx-auto my-auto">
        <div className="max-w-lg">
          <p className="font-sans text-[13px] font-bold tracking-[0.06em] mb-4">05 / 05</p>
          <h2
            className="font-sans font-extrabold uppercase leading-[0.94] tracking-[-0.035em]"
            style={{ fontSize: 'clamp(2.45rem, 5.8vw, 5.1rem)' }}
          >
            Beyond
            <br />
            The Known
          </h2>
          <p className="font-serif italic text-[20px] sm:text-[23px] text-[#0C0D10]/85 leading-[1.32] mt-5">
            New questions. Deeper discoveries.
            <br />A larger universe.
          </p>

          <button
            type="button"
            onClick={() => onNavigate('page-01')}
            className="lime-cta mt-8 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-sans text-[12px] sm:text-[13px] font-extrabold uppercase tracking-[0.04em]"
          >
            <span>Continue Exploring</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      <div className="relative z-20 max-w-[1440px] w-full mx-auto pt-6">
        <PageProgress activeIndex={4} dark onSelect={onNavigate} />
      </div>
    </section>
  );
};
