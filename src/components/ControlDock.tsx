import React from 'react';
import { ChevronDown, ChevronUp, Volume2, VolumeX, Flashlight, Smartphone, X, Radar, Radio, Film, Maximize2, Minimize2, Skull, Monitor, Map } from 'lucide-react';
import { EngineSettings, GraphicsMode } from '../game/SanatoriumEngine';

interface ControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  settings: EngineSettings;
  onUpdateSettings: (partial: Partial<EngineSettings>) => void;
  flashlightOn: boolean;
  onToggleFlashlight: () => void;
  cameraOn: boolean;
  onToggleCamera: () => void;
  radioOn: boolean;
  onToggleRadio: () => void;
  showTouchOverride: boolean;
  onToggleTouchOverride: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenEditor: () => void;
  mobileLayout?: boolean;
}

export const ControlDock: React.FC<ControlDockProps> = React.memo(({
  collapsed,
  onToggleCollapse,
  settings,
  onUpdateSettings,
  flashlightOn,
  onToggleFlashlight,
  cameraOn,
  onToggleCamera,
  radioOn,
  onToggleRadio,
  showTouchOverride,
  onToggleTouchOverride,
  isFullscreen,
  onToggleFullscreen,
  onOpenEditor,
  mobileLayout = false,
}) => {
  const pixelScales = [
    { scale: 1, label: 'Nativa' },
    { scale: 2, label: '2×' },
    { scale: 3, label: '3×' },
  ];

  const graphicModes: { id: GraphicsMode; label: string }[] = [
    { id: 'foundfootage', label: 'Found Footage' },
    { id: 'modern', label: 'Padrão' },
    { id: 'ps1', label: 'PS1' },
    { id: 'ps2', label: 'PS2' },
  ];

  const controlsContent = (
    <div className="flex flex-col gap-2">
      {/* Row 1: Graphic Style (Modern / PS1 / PS2), Sharpness, Film Grain & Enemy Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[11px] text-white/65 whitespace-nowrap">
              <Monitor className="h-3.5 w-3.5" />
              Estilo
            </span>
            <div className="flex border border-white/25 bg-black">
              {graphicModes.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onUpdateSettings({ graphicsMode: mode.id })}
                  className={`min-h-[32px] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    settings.graphicsMode === mode.id
                      ? 'bg-[#f4f4f0] text-[#050506]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-white/65 whitespace-nowrap">Nitidez</span>
            <div className="flex border border-white/25 bg-black">
              {pixelScales.map((item) => (
                <button
                  key={item.scale}
                  type="button"
                  onClick={() => onUpdateSettings({ pixelScale: item.scale })}
                  className={`min-h-[32px] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    settings.pixelScale === item.scale
                      ? 'bg-[#f4f4f0] text-[#050506]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ enemyEnabled: !settings.enemyEnabled })}
            className={`flex min-h-[32px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              settings.enemyEnabled
                ? 'border-[#ff4a40] bg-[#ff4a40] text-[#050506]'
                : 'border-white/30 bg-black text-white/75'
            }`}
          >
            <Skull className="h-3.5 w-3.5" />
            <span>{settings.enemyEnabled ? 'Inimigo On' : 'Inimigo Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ filmGrain: !settings.filmGrain })}
            className={`flex min-h-[32px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              settings.filmGrain
                ? 'border-white bg-[#f4f4f0] text-[#050506]'
                : 'border-white/30 bg-black text-white/75'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>{settings.filmGrain ? 'Grão On' : 'Grão Off'}</span>
          </button>
        </div>
      </div>

      {/* Row 2: Gear Toggles, Light, Audio & Fullscreen */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleCamera}
            className={`flex min-h-[32px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              cameraOn
                ? 'border-[#5ef2ff] bg-[#5ef2ff] text-[#041418]'
                : 'border-white/30 bg-black text-white/80'
            }`}
          >
            <Radar className="h-3.5 w-3.5" />
            <span>{cameraOn ? 'Lente Sonar On' : 'Lente Sonar Off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleRadio}
            className={`flex min-h-[32px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              radioOn
                ? 'border-[#f3b644] bg-[#f3b644] text-[#050506]'
                : 'border-white/30 bg-black text-white/80'
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            <span>{radioOn ? 'Rádio AM On' : 'Rádio AM Off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFlashlight}
            className={`flex min-h-[32px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              flashlightOn
                ? 'border-white bg-[#f4f4f0] text-[#050506]'
                : 'border-white/30 bg-black text-white/80'
            }`}
          >
            <Flashlight className="h-3.5 w-3.5" />
            <span>{flashlightOn ? 'Lanterna On' : 'Lanterna Off'}</span>
          </button>

          <input
            type="range"
            min="0.6"
            max="1.6"
            step="0.1"
            value={settings.lightBoost}
            aria-label="Intensidade da iluminação"
            onChange={(e) => onUpdateSettings({ lightBoost: parseFloat(e.target.value) })}
            className="h-6 w-24 accent-[#f4f4f0]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ spatialAudio: !settings.spatialAudio })}
            className={`flex min-h-[32px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              settings.spatialAudio
                ? 'border-white bg-[#f4f4f0] text-[#050506]'
                : 'border-white/30 bg-black text-white/75'
            }`}
          >
            {settings.spatialAudio ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>Áudio 3D</span>
          </button>

          <button
            type="button"
            onClick={onToggleTouchOverride}
            className={`flex min-h-[32px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              showTouchOverride
                ? 'border-white bg-[#f4f4f0] text-[#050506]'
                : 'border-white/30 bg-black text-white/75'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Touch</span>
          </button>

          <button
            type="button"
            onClick={onOpenEditor}
            className="flex min-h-[32px] items-center gap-1.5 border border-white/30 bg-black px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white/75 transition-colors hover:border-white hover:text-white"
          >
            <Map className="h-3.5 w-3.5" />
            <span>Editor 2D</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className={`flex min-h-[32px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              isFullscreen
                ? 'border-white bg-[#f4f4f0] text-[#050506]'
                : 'border-white/30 bg-black text-white/75'
            }`}
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span>{isFullscreen ? 'Sair Tela Cheia' : 'Tela Cheia'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (mobileLayout) {
    if (collapsed) return null;
    return (
      <div
        className="pointer-events-auto fixed top-16 left-1/2 z-30 max-h-[78vh] w-[min(450px,94vw)] -translate-x-1/2 overflow-y-auto border border-white/45 bg-[#070709]/95 p-3.5 text-xs text-white shadow-2xl"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="mb-2.5 flex items-center justify-between border-b border-white/15 pb-2">
          <span className="text-[11px] font-bold tracking-wider text-white">AJUSTES VISUAIS & EQUIPAMENTO</span>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex min-h-[32px] items-center gap-1 border border-white/30 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white hover:text-black"
            aria-label="Fechar ajustes"
          >
            <X className="h-3.5 w-3.5" />
            <span>Fechar</span>
          </button>
        </div>
        {controlsContent}
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none fixed bottom-3 left-1/2 w-[min(920px,95vw)] -translate-x-1/2 transition-transform duration-200 ease-out ${
        collapsed ? 'z-30' : 'z-50'
      }`}
      style={{
        transform: collapsed ? 'translate(-50%, calc(100% - 34px))' : 'translate(-50%, 0)',
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="pointer-events-auto flex items-center gap-1.5 border border-b-0 border-white/35 bg-[#070709]/92 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-white/90 hover:bg-white hover:text-black"
        >
          {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span className="whitespace-nowrap">
            {collapsed ? 'Ajustes (H)' : 'Ocultar Ajustes (H)'}
          </span>
        </button>
      </div>

      <div className="pointer-events-auto border border-white/35 bg-[#070709]/92 px-3.5 py-2.5 text-xs text-white shadow-2xl">
        {controlsContent}
      </div>
    </div>
  );
});
