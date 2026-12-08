import React, { useRef, useState } from 'react';
import { Flashlight, Radar, Hand, Eye, Lock, Unlock, Wind, Zap, Radio } from 'lucide-react';

interface MobileControlsProps {
  enemyEnabled: boolean;
  flashlightOn: boolean;
  cameraOn: boolean;
  crouching: boolean;
  isHiding: boolean;
  holdingBreath: boolean;
  bottles: number;
  traps: number;
  flashCharges: number;
  maxFlashCharges: number;
  flashCooldownFrac: number;
  radioOn: boolean;
  radioSignal: number;
  canPeekDoor: boolean;
  canLockDoor: boolean;
  doorLocked: boolean;
  staminaExhausted: boolean;
  interactPrompt: string | null;
  onMove: (x: number, y: number, sprint: boolean) => void;
  onToggleFlashlight: () => void;
  onToggleCamera: () => void;
  onToggleCrouch: () => void;
  onTriggerFlash: () => void;
  onToggleRadio: () => void;
  onInteract: () => void;
  onPeekChange: (active: boolean) => void;
  onLockDoor: () => void;
  onThrowBottle: () => void;
  onPlaceTrap: () => void;
  onHoldBreathChange: (active: boolean) => void;
}

export const MobileControls: React.FC<MobileControlsProps> = React.memo(({
  enemyEnabled,
  flashlightOn,
  cameraOn,
  crouching,
  isHiding,
  holdingBreath,
  bottles,
  traps,
  flashCharges,
  flashCooldownFrac,
  radioOn,
  radioSignal,
  canPeekDoor,
  canLockDoor,
  doorLocked,
  staminaExhausted,
  interactPrompt,
  onMove,
  onToggleFlashlight,
  onToggleCamera,
  onToggleCrouch,
  onTriggerFlash,
  onToggleRadio,
  onInteract,
  onPeekChange,
  onLockDoor,
  onThrowBottle,
  onPlaceTrap,
  onHoldBreathChange,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const stickNormRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [sprintLock, setSprintLock] = useState(false);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnob({ x: dx, y: dy });
    const nx = dx / maxR;
    const ny = -dy / maxR;
    stickNormRef.current = { x: nx, y: ny };
    onMove(nx, ny, sprintLock);
  };

  const resetStick = () => {
    activePointerId.current = null;
    stickNormRef.current = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
    onMove(0, 0, sprintLock);
  };

  const showItemsRow = !isHiding && (bottles > 0 || (enemyEnabled && traps > 0));

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {/* Left Virtual Analog Joystick + Compact Sprint/Crouch Toggles */}
      <div className="pointer-events-auto absolute bottom-4 left-4 flex flex-col items-start gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              const next = !sprintLock;
              setSprintLock(next);
              onMove(stickNormRef.current.x, stickNormRef.current.y, next);
            }}
            className={`min-h-[42px] border px-3 py-1.5 text-[10px] font-semibold tracking-wider transition-colors ${
              staminaExhausted
                ? 'border-[#ff3b30] bg-[#ff3b30]/80 text-white'
                : sprintLock
                ? 'border-white bg-[#f4f4f0] text-[#050506]'
                : 'border-white/35 bg-[#060608]/55 text-white/85'
            }`}
          >
            {staminaExhausted ? 'Exausto' : sprintLock ? 'Correr: On' : 'Correr'}
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onToggleCrouch();
            }}
            className={`min-h-[42px] border px-3 py-1.5 text-[10px] font-semibold tracking-wider transition-colors ${
              crouching
                ? 'border-[#f3b644] bg-[#f3b644] text-[#050506]'
                : 'border-white/35 bg-[#060608]/55 text-white/85'
            }`}
          >
            {crouching ? 'Agachado' : 'Agachar'}
          </button>
        </div>

        <div
          ref={padRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            activePointerId.current = e.pointerId;
            updateStick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (activePointerId.current === e.pointerId) {
              updateStick(e.clientX, e.clientY);
            }
          }}
          onPointerUp={(e) => {
            if (activePointerId.current === e.pointerId) {
              resetStick();
            }
          }}
          onPointerCancel={resetStick}
          className="relative flex h-[108px] w-[108px] touch-none items-center justify-center rounded-full border border-white/35 bg-[#060608]/50"
          aria-label="Controle analógico de movimento"
        >
          <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-white/20" />
          <div
            style={{
              transform: `translate(${knob.x}px, ${knob.y}px)`,
            }}
            className="pointer-events-none h-9 w-9 rounded-full border border-white/85 bg-[#f4f4f0]/80"
          />
        </div>
      </div>

      {/* Right Thumb Gear & Contextual Interaction Cluster */}
      <div className="pointer-events-auto absolute bottom-4 right-4 flex flex-col items-end gap-1.5">
        {isHiding && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              onHoldBreathChange(true);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              onHoldBreathChange(false);
            }}
            onPointerCancel={() => onHoldBreathChange(false)}
            className={`flex min-h-[42px] items-center gap-2 border px-3.5 py-2 text-xs font-bold tracking-wider transition-colors ${
              holdingBreath
                ? 'border-[#80ff72] bg-[#80ff72] text-[#050506]'
                : 'border-white/60 bg-[#060608]/75 text-white'
            }`}
          >
            <Wind className="h-4 w-4" />
            <span>Prender Ar</span>
          </button>
        )}

        {!isHiding && (canPeekDoor || canLockDoor) && (
          <div className="flex items-center gap-1.5">
            {canPeekDoor && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  onPeekChange(true);
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  onPeekChange(false);
                }}
                onPointerCancel={() => onPeekChange(false)}
                className="flex min-h-[38px] items-center gap-1.5 border border-white/45 bg-[#060608]/70 px-2.5 py-1 text-[11px] font-semibold text-white active:bg-white active:text-black"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Espiar</span>
              </button>
            )}
            {canLockDoor && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onLockDoor();
                }}
                className={`flex min-h-[38px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  doorLocked
                    ? 'border-[#f3b644] bg-[#f3b644] text-[#050506]'
                    : 'border-white/45 bg-[#060608]/70 text-white'
                }`}
              >
                {doorLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>{doorLocked ? 'Destrancar' : 'Trancar'}</span>
              </button>
            )}
          </div>
        )}

        {interactPrompt && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onInteract();
            }}
            aria-label={interactPrompt}
            className="flex min-h-[42px] items-center gap-2 border border-white bg-[#f4f4f0] px-3.5 py-2 text-xs font-bold tracking-wider text-[#050506] active:scale-95"
          >
            <Hand className="h-4 w-4" />
            <span>{interactPrompt}</span>
          </button>
        )}

        {showItemsRow && (
          <div className="flex items-center gap-1.5">
            {bottles > 0 && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onThrowBottle();
                }}
                className="min-h-[42px] border border-white/45 bg-[#060608]/65 px-3 py-1.5 text-[10px] font-semibold text-white active:bg-white active:text-black"
              >
                Frasco ({bottles})
              </button>
            )}
            {enemyEnabled && traps > 0 && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onPlaceTrap();
                }}
                className="min-h-[42px] border border-white/45 bg-[#060608]/65 px-3 py-1.5 text-[10px] font-semibold text-white active:bg-white active:text-black"
              >
                Armadilha ({traps})
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-1.5">
          {enemyEnabled && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onToggleRadio();
              }}
              aria-label="Alternar rádio tático"
              className={`flex h-11 w-11 flex-col items-center justify-center gap-0.5 border transition-colors ${
                radioOn
                  ? radioSignal > 40
                    ? 'border-[#ff4a40] bg-[#ff4a40]/90 text-white'
                    : 'border-[#f3b644]/85 bg-[#f3b644]/90 text-[#050506]'
                  : 'border-white/35 bg-[#060608]/60 text-white/60'
              }`}
            >
              <Radio className="h-4 w-4" />
              <span className="text-[8px] font-bold leading-none tabular-nums">
                {radioOn ? `${radioSignal}%` : 'OFF'}
              </span>
            </button>
          )}

          {enemyEnabled && !isHiding && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onTriggerFlash();
              }}
              aria-label="Disparar flash estroboscópico"
              className={`flex h-11 w-11 flex-col items-center justify-center gap-0.5 border transition-colors ${
                flashCharges > 0 && flashCooldownFrac <= 0
                  ? 'border-[#ffe066]/90 bg-[#ffe066]/90 text-[#050506] active:scale-95'
                  : 'border-white/25 bg-[#060608]/55 text-white/40'
              }`}
            >
              <Zap className="h-4 w-4" />
              <span className="text-[8px] font-bold leading-none tabular-nums">
                {flashCooldownFrac > 0 ? '...' : flashCharges}
              </span>
            </button>
          )}

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onToggleCamera();
            }}
            aria-label="Alternar lente sonar"
            className={`flex h-11 w-11 flex-col items-center justify-center gap-0.5 border transition-colors ${
              cameraOn
                ? 'border-[#5ef2ff] bg-[#5ef2ff] text-[#031317]'
                : 'border-white/35 bg-[#060608]/60 text-white'
            }`}
          >
            <Radar className="h-4 w-4" />
            <span className="text-[8px] font-bold leading-none">SONAR</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onToggleFlashlight();
            }}
            aria-label="Alternar lanterna"
            className={`flex h-11 w-11 flex-col items-center justify-center gap-0.5 border transition-colors ${
              flashlightOn
                ? 'border-white bg-[#f4f4f0] text-[#050506]'
                : 'border-white/35 bg-[#060608]/60 text-white'
            }`}
          >
            <Flashlight className="h-4 w-4" />
            <span className="text-[8px] font-bold leading-none">LUZ</span>
          </button>
        </div>
      </div>
    </div>
  );
});
