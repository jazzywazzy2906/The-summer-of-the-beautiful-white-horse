import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { STATIONS, TOTAL_STATIONS } from '../data/stations';

interface ChapterScrubberProps {
  hudRef: React.RefObject<HTMLDivElement | null>;
  activeStation: number;
  depthReadout: number;
  progressRatio: number;
  isTwilight: boolean;
  hasScrolled: boolean;
  onSelectStation: (index: number) => void;
}

export const ChapterScrubber: React.FC<ChapterScrubberProps> = ({
  hudRef,
  activeStation,
  depthReadout,
  progressRatio,
  isTwilight,
  hasScrolled,
  onSelectStation,
}) => {
  const current = STATIONS[activeStation] || STATIONS[0];

  return (
    <div
      ref={hudRef}
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-4 py-3.5 sm:px-8 sm:py-6"
      style={{ color: '#1E1B18' }}
    >
      {/* Top Minimal Curatorial Masthead */}
      <header className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectStation(0)}
          className="pointer-events-auto font-editorial whitespace-nowrap shrink-0 text-base font-semibold tracking-tight transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C88A36] sm:text-lg"
        >
          William Saroyan · San Joaquin Valley
        </button>

        <div className="flex items-center gap-2.5 whitespace-nowrap text-xs tracking-wide opacity-75">
          <span className="hidden sm:inline">Scroll or ↑ ↓</span>
          <span className="hidden opacity-45 sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="tabular-nums font-medium">
            {depthReadout === 0 ? 'Depth 0px' : `Depth ${depthReadout}px`}
          </span>
        </div>
      </header>

      {/* Bottom Minimal Chapter Scrubber */}
      <nav
        aria-label="Story depth chapters"
        className="pointer-events-auto mx-auto flex max-w-full flex-col items-center gap-1.5"
      >
        <div
          className={`relative flex items-center gap-1 rounded-full border px-2.5 py-1.5 backdrop-blur-md transition-colors duration-300 sm:gap-2 sm:px-4 sm:py-2 ${
            isTwilight
              ? 'border-[#C88A36]/35 bg-[#181A1F]/86 text-[#F5EFE6]'
              : 'border-[#C88A36]/30 bg-[#F7F2EA]/86 text-[#1E1B18]'
          }`}
        >
          {/* Step Back Button */}
          <button
            type="button"
            onClick={() => onSelectStation(activeStation - 1)}
            disabled={activeStation === 0}
            aria-label="Previous depth station"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[#C88A36]/15 focus-visible:outline-2 focus-visible:outline-[#C88A36] disabled:opacity-30"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>

          {/* Clickable Chapter Stops */}
          <div className="relative flex items-center gap-1 sm:gap-1.5">
            {/* Subtle Continuous Progress Track */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-2 top-1/2 h-[1px] -translate-y-1/2 bg-current opacity-15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-2 top-1/2 h-[1.5px] -translate-y-1/2 bg-[#C88A36] transition-transform duration-150"
              style={{
                width: `calc((100% - 16px) * ${Math.max(0, Math.min(1, progressRatio))})`,
              }}
            />

            {STATIONS.map((station) => {
              const isActive = activeStation === station.index;
              return (
                <button
                  key={station.index}
                  type="button"
                  onClick={() => onSelectStation(station.index)}
                  title={`${String(station.index + 1).padStart(2, '0')} · ${station.chapter}`}
                  aria-label={`Jump to station ${station.index + 1}: ${station.chapter}`}
                  aria-current={isActive ? 'step' : undefined}
                  className="group relative flex h-7 w-5 items-center justify-center focus-visible:outline-2 focus-visible:outline-[#C88A36] sm:w-6"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      isActive
                        ? 'h-2.5 w-5 bg-[#C88A36]'
                        : 'h-1.5 w-1.5 bg-current opacity-35 group-hover:scale-125 group-hover:opacity-85'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Step Forward Button */}
          <button
            type="button"
            onClick={() => onSelectStation(activeStation + 1)}
            disabled={activeStation === TOTAL_STATIONS - 1}
            aria-label="Next depth station"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[#C88A36]/15 focus-visible:outline-2 focus-visible:outline-[#C88A36] disabled:opacity-30"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {/* Current Chapter Readout */}
          <div className="hidden items-center gap-2 border-l border-current/15 pl-3 pr-1 text-xs whitespace-nowrap sm:flex">
            <span className="tabular-nums font-semibold text-[#B27727]">
              {String(activeStation + 1).padStart(2, '0')}/{TOTAL_STATIONS}
            </span>
            <span className="font-medium opacity-85">{current.chapter}</span>
          </div>
        </div>

        {!hasScrolled && (
          <span className="text-[11px] tracking-wide opacity-60 sm:hidden">
            Swipe up to step into the valley
          </span>
        )}
      </nav>
    </div>
  );
};
