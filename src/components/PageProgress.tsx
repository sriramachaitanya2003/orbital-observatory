import React from 'react';
import { PAGE_IDS } from '../data/observatoryData';

interface PageProgressProps {
  activeIndex: number;
  dark?: boolean;
  onSelect: (id: string) => void;
}

export const PageProgress: React.FC<PageProgressProps> = ({
  activeIndex,
  dark = false,
  onSelect,
}) => {
  return (
    <div className="inline-flex items-center gap-2 z-20" role="tablist" aria-label="Page progression">
      {PAGE_IDS.map((pid, idx) => {
        const active = idx === activeIndex;
        return (
          <button
            key={pid}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={`Jump to section 0${idx + 1}`}
            onClick={() => onSelect(pid)}
            className={`h-[5px] rounded-full transition-all duration-300 ease-orbital focus:outline-none ${
              active
                ? 'w-7 bg-[#D9FF00]'
                : dark
                ? 'w-6 bg-white/30 hover:bg-white/60'
                : 'w-6 bg-[#0C0D10]/20 hover:bg-[#0C0D10]/45'
            }`}
          />
        );
      })}
    </div>
  );
};
