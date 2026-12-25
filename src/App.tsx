import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PAGE_IDS, type MissionCard, type PlanetHoverInfo } from './data/observatoryData';
import { Header } from './components/Header';
import { MenuOverlay } from './components/MenuOverlay';
import { MissionModal } from './components/MissionModal';
import { Page01Hero } from './components/Page01Hero';
import { Page02Questions } from './components/Page02Questions';
import { Page03Science } from './components/Page03Science';
import { Page04Missions } from './components/Page04Missions';
import { Page05Beyond } from './components/Page05Beyond';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activePage, setActivePage] = useState(0);
  const [heroHover, setHeroHover] = useState<PlanetHoverInfo['id'] | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedMission, setSelectedMission] = useState<MissionCard | null>(null);
  const [infiniteLoop, setInfiniteLoop] = useState(true);

  const cycleRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef(0);
  const wrapLockRef = useRef(false);
  const isNavRef = useRef(false);
  const loopRef = useRef(true);
  const menuRef = useRef(false);
  const modalRef = useRef(false);

  useEffect(() => {
    loopRef.current = infiniteLoop;
  }, [infiniteLoop]);

  useEffect(() => {
    menuRef.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    modalRef.current = Boolean(selectedMission);
  }, [selectedMission]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (menuOpen || selectedMission) lenis.stop();
    else lenis.start();
  }, [menuOpen, selectedMission]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    const syncActivePage = () => {
      const mid = window.innerHeight * 0.45;
      let current = 0;
      PAGE_IDS.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          current = idx;
        }
      });
      setActivePage(current);
    };

    const handleScroll = ({ scroll }: { scroll: number }) => {
      ScrollTrigger.update();
      syncActivePage();

      const el = cycleRef.current;
      const cycleH = el ? el.offsetHeight : Math.max(window.innerHeight, 1);
      scrollProgressRef.current = cycleH > 0 ? Math.max(0, Math.min(1, scroll / cycleH)) : 0;

      if (
        loopRef.current &&
        !isNavRef.current &&
        !menuRef.current &&
        !modalRef.current &&
        !wrapLockRef.current &&
        scroll >= cycleH - 2
      ) {
        wrapLockRef.current = true;
        lenis.scrollTo(0, { immediate: true, force: true });
        scrollProgressRef.current = 0;
        setActivePage(0);
        window.setTimeout(() => {
          wrapLockRef.current = false;
        }, 160);
      }
    };

    lenis.on('scroll', handleScroll);
    window.addEventListener('scroll', syncActivePage, { passive: true });
    syncActivePage();

    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', handleScroll);
      window.removeEventListener('scroll', syncActivePage);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((id: string) => {
    const lenis = lenisRef.current;
    isNavRef.current = true;
    const done = () =>
      window.setTimeout(() => {
        isNavRef.current = false;
      }, 280);

    if (id === 'page-01') {
      if (lenis) lenis.scrollTo(0, { duration: 1.0, onComplete: done });
      else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        done();
      }
      return;
    }

    const target = document.getElementById(id);
    if (target && lenis) {
      lenis.scrollTo(target, { duration: 1.05, onComplete: done });
    } else if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      done();
    } else {
      isNavRef.current = false;
    }
  }, []);

  const darkHeader = activePage === 1 || activePage === 3 || (activePage === 0 && Boolean(heroHover));

  return (
    <div className="relative min-h-screen bg-[#FAF6F0] text-[#0C0D10]">
      <Header
        darkBg={darkHeader}
        activePage={activePage}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        onNavigate={handleNavigate}
      />

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        activePage={activePage}
        infiniteLoop={infiniteLoop}
        onToggleLoop={() => setInfiniteLoop((v) => !v)}
        onNavigate={handleNavigate}
      />

      <MissionModal mission={selectedMission} onClose={() => setSelectedMission(null)} />

      <main>
        <div ref={cycleRef}>
          <Page01Hero
            id="page-01"
            onNavigate={handleNavigate}
            scrollProgress={scrollProgressRef}
            hoveredPlanet={heroHover}
            onHoverPlanet={setHeroHover}
          />
          <Page02Questions onNavigate={handleNavigate} />
          <Page03Science onNavigate={handleNavigate} />
          <Page04Missions onSelectMission={setSelectedMission} />
          <Page05Beyond onNavigate={handleNavigate} />
        </div>

        {infiniteLoop && (
          <Page01Hero isClone onNavigate={handleNavigate} scrollProgress={scrollProgressRef} />
        )}
      </main>
    </div>
  );
}
