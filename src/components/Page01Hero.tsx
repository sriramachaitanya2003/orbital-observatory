import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PLANET_INFO, type PlanetHoverInfo } from '../data/observatoryData';
import { PageProgress } from './PageProgress';

const HeroOrbital3D = lazy(() =>
  import('./HeroOrbital3D').then((m) => ({ default: m.HeroOrbital3D }))
);

interface Page01HeroProps {
  id?: string;
  isClone?: boolean;
  onNavigate: (id: string) => void;
  scrollProgress: React.MutableRefObject<number>;
  hoveredPlanet?: PlanetHoverInfo['id'] | null;
  onHoverPlanet?: (id: PlanetHoverInfo['id'] | null) => void;
}

export const Page01Hero: React.FC<Page01HeroProps> = ({
  id = 'page-01',
  isClone = false,
  onNavigate,
  scrollProgress,
  hoveredPlanet = null,
  onHoverPlanet,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const twinProgressRef = useRef(0);
  const propEnter = isClone ? '' : 'hero-enter-prop';

  // Continuously scrub the Return Twin's planets 1:1 with scroll position (stop scrolling = planets freeze in place!)
  useEffect(() => {
    if (!isClone) return;
    const sync = () => {
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // 0 when top edge just enters bottom of viewport (after Page 05), 1 when Return Twin fills viewport
      const p = Math.min(1, Math.max(0, (vh - r.top) / vh));
      twinProgressRef.current = p;
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [isClone]);

  const info = hoveredPlanet ? PLANET_INFO[hoveredPlanet] : null;
  const darkTint = Boolean(info);

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setParallax({
      x: (e.clientX - r.left) / r.width - 0.5,
      y: (e.clientY - r.top) / r.height - 0.5,
    });
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-hidden={isClone || undefined}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setParallax({ x: 0, y: 0 });
        onHoverPlanet?.(null);
      }}
      className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-28 pb-9 transition-colors duration-500 ease-orbital"
      style={{ backgroundColor: info ? info.tint : '#FAF6F0' }}
    >
      {/* Live interactive Three.js 3D glowing shiny planets — kept permanently mounted so infinite loop handoff has ZERO reload or flash */}
      <Suspense fallback={null}>
        <HeroOrbital3D
          hoveredPlanet={isClone ? null : hoveredPlanet}
          onHoverPlanet={(p) => !isClone && onHoverPlanet?.(p)}
          scrollProgress={scrollProgress}
          isScrollScrubbed={isClone}
          scrubProgress={isClone ? twinProgressRef : undefined}
        />
      </Suspense>

      {/* Grounding floor seam so both the Armillary base & rocky Telescope sit solidly on Screen 1 */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#0C0D10]/12 z-20 pointer-events-none"
        aria-hidden="true"
      />

      {/* Precision cinema-rendered transparent cutouts scaled cleanly with viewport (no cramped caps on wide screens) */}
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden" aria-hidden="true">
        {/* Metallic Satellite upper-left of Earth bridging Jupiter & Earth */}
        <img
          src="/assets/satellite-cut.webp"
          alt=""
          className={`hidden sm:block absolute float-slow ${propEnter} drop-shadow-[0_22px_36px_rgba(12,13,16,0.22)] transition-transform duration-700 ease-orbital`}
          style={{
            left: '43%',
            top: '11%',
            width: 'clamp(170px, 16.5vw, 310px)',
            animationDelay: '0.45s',
            transform: `translate3d(${parallax.x * -24}px, ${parallax.y * -18}px, 0) rotate(-6deg)`,
          }}
        />

        {/* Grounded contact shadow ellipse right under the large Armillary pedestal */}
        <div
          className={`hidden sm:block absolute rounded-full pointer-events-none ${propEnter}`}
          style={{
            left: '38%',
            bottom: '-8px',
            width: 'clamp(190px, 18.5vw, 340px)',
            height: '28px',
            animationDelay: '0.55s',
            background: 'radial-gradient(ellipse at center, rgba(12,13,16,0.34) 0%, rgba(12,13,16,0) 72%)',
            transform: `translate3d(${parallax.x * 8}px, 0, 0)`,
          }}
        />

        {/* BIG Polished Chrome Armillary Gyroscope firmly grounded on the bottom edge of Screen 1 */}
        <img
          src="/assets/armillary-cut.webp"
          alt=""
          className={`hidden sm:block absolute ${propEnter} drop-shadow-[0_18px_32px_rgba(12,13,16,0.2)] transition-transform duration-700 ease-orbital`}
          style={{
            left: '37%',
            bottom: '-4px',
            width: 'clamp(220px, 20vw, 390px)',
            animationDelay: '0.5s',
            transform: `translate3d(${parallax.x * 8}px, 0, 0)`,
          }}
        />

        {/* Asteroid cluster lower-right matching reference */}
        <img
          src="/assets/asteroid-cut.webp"
          alt=""
          className={`hidden md:block absolute float-slow ${propEnter} drop-shadow-[0_18px_28px_rgba(12,13,16,0.26)] transition-transform duration-700 ease-orbital`}
          style={{
            right: '2.5%',
            bottom: '22%',
            width: 'clamp(72px, 6.8vw, 130px)',
            animationDelay: '0.68s',
            transform: `translate3d(${parallax.x * 34}px, ${parallax.y * -14}px, 0) rotate(12deg)`,
          }}
        />
        <img
          src="/assets/asteroid-cut.webp"
          alt=""
          className={`hidden md:block absolute float-hero ${propEnter} drop-shadow-[0_14px_20px_rgba(12,13,16,0.24)] transition-transform duration-700 ease-orbital`}
          style={{
            right: '11.5%',
            bottom: '15%',
            width: 'clamp(42px, 3.8vw, 76px)',
            animationDelay: '0.74s',
            transform: `translate3d(${parallax.x * 22}px, ${parallax.y * -10}px, 0) rotate(-38deg)`,
          }}
        />
        <img
          src="/assets/asteroid-cut.webp"
          alt=""
          className={`hidden md:block absolute float-slow ${propEnter} drop-shadow-[0_10px_14px_rgba(12,13,16,0.22)]`}
          style={{
            right: '6.5%',
            bottom: '14%',
            width: 'clamp(26px, 2.2vw, 44px)',
            animationDelay: '0.8s',
            transform: `translate3d(${parallax.x * 16}px, ${parallax.y * -8}px, 0) rotate(68deg)`,
          }}
        />

        {/* Brushed-Titanium Refracting Telescope on Jagged Cliff anchoring bottom-right */}
        <img
          src="/assets/telescope-rock-cut.webp"
          alt=""
          className={`absolute ${propEnter} drop-shadow-[0_24px_40px_rgba(12,13,16,0.26)] transition-transform duration-700 ease-orbital`}
          style={{
            right: '1%',
            bottom: '-3px',
            width: 'clamp(220px, 38vw, 740px)',
            animationDelay: '0.4s',
            transform: `translate3d(${parallax.x * -10}px, 0, 0)`,
          }}
        />
      </div>

      <div className="h-4" />

      {/* Left editorial hero column (on mobile, sits cleanly below the upper Solar System cluster with zero overlap!) */}
      <div className="relative z-30 max-w-[1440px] w-full mx-auto mt-auto pb-28 sm:my-auto sm:pb-0 pointer-events-none">
        <div className={`max-w-xl pointer-events-none ${isClone ? '' : 'hero-enter-up'}`}>
          <p
            className={`font-sans text-[13px] font-bold tracking-[0.06em] mb-4 sm:mb-5 transition-colors duration-500 ${
              darkTint ? 'text-white/90' : 'text-[#0C0D10]'
            }`}
          >
            01 / 05
          </p>

          {isClone ? (
            <p
              className={`font-sans font-extrabold uppercase leading-[0.94] tracking-[-0.035em] transition-colors duration-500 ${
                darkTint ? 'text-[#FBFBFB]' : 'text-[#0C0D10]'
              }`}
              style={{ fontSize: 'clamp(2.65rem, 6.2vw, 5.5rem)' }}
            >
              A Window
              <br />
              Into The
              <br />
              Universe
            </p>
          ) : (
            <h1
              className={`font-sans font-extrabold uppercase leading-[0.94] tracking-[-0.035em] transition-colors duration-500 ${
                darkTint ? 'text-[#FBFBFB]' : 'text-[#0C0D10]'
              }`}
              style={{ fontSize: 'clamp(2.65rem, 6.2vw, 5.5rem)' }}
            >
              A Window
              <br />
              Into The
              <br />
              Universe
            </h1>
          )}

          <p
            className={`font-serif italic text-[17px] sm:text-[22px] mt-4 sm:mt-5 transition-colors duration-500 ${
              darkTint ? 'text-white/85' : 'text-[#0C0D10]/85'
            }`}
          >
            A science observatory for a more curious world.
          </p>

          <button
            type="button"
            tabIndex={isClone ? -1 : 0}
            onClick={() => onNavigate('page-02')}
            className="lime-cta pointer-events-auto mt-8 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-sans text-[12px] sm:text-[13px] font-extrabold uppercase tracking-[0.04em]"
          >
            <span>Explore The Observatory</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          <div className="mt-5 min-h-[34px]">
            {info && (
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0C0D10] text-[#FBFBFB] text-[11px] font-bold uppercase tracking-[0.06em] shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: info.dot }} />
                <span>{info.name}</span>
                <span className="opacity-45">·</span>
                <span className="text-[#D9FF00]">{info.meta}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-30 max-w-[1440px] w-full mx-auto pt-4">
        <PageProgress activeIndex={0} dark={darkTint} onSelect={onNavigate} />
      </div>
    </section>
  );
};
