import React, { useEffect, useState } from 'react';

interface MiniDvViewfinderProps {
  elapsedSec: number;
  shiftBelowObjective?: boolean;
}

export const MiniDvViewfinder: React.FC<MiniDvViewfinderProps> = React.memo(
  ({ elapsedSec, shiftBelowObjective = false }) => {
    const [frame, setFrame] = useState(0);

    useEffect(() => {
      const id = window.setInterval(() => {
        setFrame((f) => (f + 2) % 24);
      }, 83);
      return () => window.clearInterval(id);
    }, []);

    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    const tc = `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frame).padStart(2, '0')}`;
    const recDotOn = frame < 14;

    return (
      <div className="pointer-events-none fixed inset-0 z-10 select-none">
        {/* Outer MiniDV Viewfinder Corner Guides */}
        <div className="absolute inset-2.5 sm:inset-4">
          <span className="absolute top-0 left-0 h-3.5 w-3.5 border-t border-l border-white/30" />
          <span className="absolute top-0 right-0 h-3.5 w-3.5 border-t border-r border-white/30" />
          <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l border-white/30" />
          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r border-white/30" />
        </div>

        {/* Subtle Autofocus Center Frame Ticks */}
        <div className="absolute top-1/2 left-1/2 h-16 w-24 -translate-x-1/2 -translate-y-1/2 opacity-30">
          <span className="absolute top-0 left-0 h-2 w-2 border-t border-l border-white" />
          <span className="absolute top-0 right-0 h-2 w-2 border-t border-r border-white" />
          <span className="absolute bottom-0 left-0 h-2 w-2 border-b border-l border-white" />
          <span className="absolute bottom-0 right-0 h-2 w-2 border-b border-r border-white" />
        </div>

        {/* Live Camcorder REC & Frame Timecode Readout */}
        <div
          className={`absolute right-3 flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#f4f4f0]/90 tabular-nums transition-[top] duration-150 sm:top-4 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 sm:text-xs ${
            shiftBelowObjective ? 'top-24' : 'top-[54px]'
          }`}
          style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.92)' }}
        >
          <span className="flex items-center gap-1.5 text-white">
            <span
              className={`h-2 w-2 rounded-full bg-[#ff3b30] transition-opacity duration-100 ${
                recDotOn ? 'opacity-100' : 'opacity-25'
              }`}
            />
            REC
          </span>
          <span className="text-white/35" aria-hidden="true">·</span>
          <span className="hidden sm:inline text-white/75">SP · MINIDV</span>
          <span className="hidden sm:inline text-white/35" aria-hidden="true">·</span>
          <span className="text-white/95">{tc}</span>
        </div>
      </div>
    );
  },
);
