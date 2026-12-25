import React from 'react';
import { NAV_LINKS } from '../data/observatoryData';

interface HeaderProps {
  darkBg: boolean;
  activePage: number;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onNavigate: (id: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  darkBg,
  activePage,
  menuOpen,
  onToggleMenu,
  onNavigate,
}) => {
  const lightInk = darkBg || menuOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[70] px-6 sm:px-10 lg:px-14 pt-6 pb-4 flex items-center justify-between transition-colors duration-300 ${
        lightInk ? 'text-[#FBFBFB]' : 'text-[#0C0D10]'
      }`}
    >
      <button
        type="button"
        onClick={() => onNavigate('page-01')}
        className="relative flex flex-col items-start text-left leading-[0.88] font-extrabold tracking-[-0.03em] uppercase focus:outline-none group"
        aria-label="The Orbital Observatory Home"
      >
        <span className="text-[11px] sm:text-[12px]">THE</span>
        <span className="text-[14px] sm:text-[16px] flex items-center">
          ORBITAL
          <svg
            viewBox="0 0 64 26"
            className="w-11 sm:w-12 h-5 -ml-2 -mt-2 transition-transform duration-500 ease-orbital group-hover:rotate-6"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 22 C24 17, 50 7, 58 3 C61 1.5, 59 10, 44 18"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M52 2 L53.4 5.6 L57 7 L53.4 8.4 L52 12 L50.6 8.4 L47 7 L50.6 5.6 Z"
              fill={lightInk ? '#D9FF00' : '#0C0D10'}
            />
          </svg>
        </span>
        <span className="text-[14px] sm:text-[16px]">OBSERVATORY</span>
      </button>

      <nav className="hidden md:flex items-center gap-8 lg:gap-12" aria-label="Primary">
        {NAV_LINKS.map((link) => {
          const isCurrent =
            (link.id === 'page-01' && activePage === 0) ||
            (link.id === 'page-03' && activePage === 2) ||
            (link.id === 'page-04' && activePage === 3) ||
            (link.id === 'page-05' && activePage === 4);
          return (
            <button
              key={link.label}
              type="button"
              onClick={() => onNavigate(link.id)}
              className="relative font-sans text-[12px] font-bold tracking-[0.12em] uppercase transition-opacity hover:opacity-100 focus:outline-none"
              style={{ opacity: isCurrent ? 1 : 0.78 }}
            >
              {link.label}
              {isCurrent && (
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#D9FF00]" />
              )}
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onToggleMenu}
        aria-expanded={menuOpen}
        aria-controls="orbital-menu"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className="w-10 h-10 flex flex-col items-end justify-center gap-[5px] focus:outline-none"
      >
        <span
          className={`block h-[2.2px] w-7 bg-current rounded-full transition-transform duration-300 ease-orbital ${
            menuOpen ? 'translate-y-[7px] rotate-45' : ''
          }`}
        />
        <span
          className={`block h-[2.2px] w-7 bg-current rounded-full transition-opacity duration-200 ${
            menuOpen ? 'opacity-0' : ''
          }`}
        />
        <span
          className={`block h-[2.2px] w-7 bg-current rounded-full transition-transform duration-300 ease-orbital ${
            menuOpen ? '-translate-y-[7px] -rotate-45' : ''
          }`}
        />
      </button>
    </header>
  );
};
