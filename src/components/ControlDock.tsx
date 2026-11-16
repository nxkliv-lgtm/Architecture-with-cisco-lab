import {
  Activity,
  ArrowUpDown,
  Box,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Image as ImageIcon,
  Layers,
  Network,
  RotateCcw,
  Sliders,
  Trees,
} from 'lucide-react';
import React, { useState } from 'react';
import { FLOORS_CONFIG } from '../data/buildingData';
import { CutawayStyle, FloorId, ViewPreset } from '../types';

interface ControlDockProps {
  explodedSeparation: number;
  onExplodedChange: (val: number) => void;
  cutawayStyle: CutawayStyle;
  onCutawayStyleChange: (style: CutawayStyle) => void;
  isolatedFloor: FloorId | 'all';
  onIsolatedFloorChange: (floor: FloorId | 'all') => void;
  currentElevatorFloor: FloorId;
  isElevatorMoving: boolean;
  onCallElevator: (floor: FloorId) => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  showLandscape: boolean;
  onToggleLandscape: () => void;
  showNetwork: boolean;
  onToggleNetwork: () => void;
  activeViewPreset: ViewPreset;
  onSelectViewPreset: (preset: ViewPreset) => void;
  onCapture4K: () => void;
  onOpenRenderModal: () => void;
  onOpenScadModal: () => void;
}

type TabKey = 'structure' | 'elevator' | 'network' | 'camera' | 'render';

export const ControlDock: React.FC<ControlDockProps> = ({
  explodedSeparation,
  onExplodedChange,
  cutawayStyle,
  onCutawayStyleChange,
  isolatedFloor,
  onIsolatedFloorChange,
  currentElevatorFloor,
  isElevatorMoving,
  onCallElevator,
  showLabels,
  onToggleLabels,
  showLandscape,
  onToggleLandscape,
  showNetwork,
  onToggleNetwork,
  activeViewPreset,
  onSelectViewPreset,
  onCapture4K,
  onOpenRenderModal,
  onOpenScadModal,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('structure');

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-4xl px-3 transition-transform duration-300 pointer-events-none">
      <div className="relative pointer-events-auto">
        {/* Collapse / Expand Toggle Button */}
        <div className="flex justify-center -mb-px">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="px-4 py-1 bg-slate-900/90 text-slate-300 hover:text-white border border-slate-700/80 border-b-0 rounded-t-md text-xs font-mono font-medium flex items-center gap-1.5 shadow-lg backdrop-blur-none cursor-pointer transition-colors"
          >
            {isCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-sky-400" />
                <span>Show Controls (Dock)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-sky-400" />
                <span>Hide Controls (Zen Mode)</span>
              </>
            )}
          </button>
        </div>

        {/* Main Dock Container */}
        <div
          className={`bg-slate-900/95 border border-slate-700/80 rounded-b-xl rounded-t-lg shadow-2xl p-3 backdrop-blur-none text-slate-200 transition-all duration-300 overflow-hidden ${
            isCollapsed
              ? 'max-h-0 py-0 border-transparent opacity-0 pointer-events-none'
              : 'max-h-[340px] opacity-100'
          }`}
        >
          {/* Top Tab Bar */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3 gap-2 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('structure')}
                className={`px-3 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'structure'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Structure & Cutaway</span>
              </button>

              <button
                onClick={() => setActiveTab('network')}
                className={`px-3 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'network'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Network Infrastructure</span>
              </button>

              <button
                onClick={() => setActiveTab('elevator')}
                className={`px-3 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'elevator'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>Central Elevator</span>
                {isElevatorMoving && (
                  <span className="text-[10px] text-amber-300 font-sans ml-1">
                    (Moving...)
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('camera')}
                className={`px-3 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'camera'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Views & Cameras</span>
              </button>

              <button
                onClick={() => setActiveTab('render')}
                className={`px-3 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'render'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export & CAD</span>
              </button>
            </div>

            {/* Global quick switches: Landscape & Labels */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800 shrink-0">
              <button
                onClick={onToggleLandscape}
                className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showLandscape
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
                title={
                  isolatedFloor === 'basement'
                    ? 'Landscape is hidden in Underground-only mode; click to toggle landscape preference for full building view'
                    : 'Toggle surrounding landscape, plaza, and trees'
                }
              >
                <Trees className="w-3 h-3" />
                <span>{showLandscape ? 'Landscape ON' : 'Remove Landscape'}</span>
              </button>

              <button
                onClick={onToggleLabels}
                className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showLabels
                    ? 'bg-slate-800 text-sky-300 border-sky-500/40'
                    : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
                }`}
                title="Toggle 3D spatial labels and room pins"
              >
                <Eye className="w-3 h-3" />
                <span>{showLabels ? 'Labels ON' : 'Labels OFF'}</span>
              </button>
            </div>
          </div>

          {/* TAB 1: STRUCTURE & CUTAWAY */}
          {activeTab === 'structure' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {/* Cutaway Facade Style */}
              <div className="space-y-1.5">
                <div className="text-xs font-mono text-slate-400 flex items-center gap-1">
                  <Layers className="w-3 h-3 text-sky-400" />
                  <span>FACADE CUTAWAY STYLE</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'cutaway', label: 'Cutaway' },
                      { id: 'transparent_glass', label: 'Glass X-Ray' },
                      { id: 'exterior_solid', label: 'Solid' },
                    ] as { id: CutawayStyle; label: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => onCutawayStyleChange(m.id)}
                      className={`py-1 px-2 text-xs font-mono rounded border transition-colors ${
                        cutawayStyle === m.id
                          ? 'bg-sky-600/30 text-sky-200 border-sky-400 font-semibold'
                          : 'bg-slate-800/50 text-slate-400 border-slate-700/60 hover:text-slate-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exploded Floor Separation Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span className="flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-sky-400" />
                    <span>EXPLODED FLOORS</span>
                  </span>
                  <span className="text-sky-300">
                    {Math.round(explodedSeparation * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={explodedSeparation}
                    onChange={(e) =>
                      onExplodedChange(parseFloat(e.target.value))
                    }
                    className="w-full accent-sky-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                  {explodedSeparation > 0 && (
                    <button
                      onClick={() => onExplodedChange(0)}
                      className="p-1 text-slate-400 hover:text-slate-200"
                      title="Reset explosion"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Floor Isolator & Landscape Toggle */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>FLOOR ISOLATOR</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    [↑/↓ keys]
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'basement', label: 'Only Underground' },
                      { id: 'all', label: 'All Floors' },
                      { id: 'ground', label: 'Ground' },
                      { id: 'first', label: '1st' },
                      { id: 'second', label: '2nd' },
                    ] as { id: FloorId | 'all'; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => onIsolatedFloorChange(f.id)}
                      className={`py-1 px-2 text-xs font-mono rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isolatedFloor === f.id
                          ? 'bg-sky-600/30 text-sky-200 border-sky-400 font-semibold'
                          : 'bg-slate-800/50 text-slate-400 border-slate-700/60 hover:text-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-mono text-slate-400">
                    SITE LANDSCAPE
                  </span>
                  <button
                    onClick={onToggleLandscape}
                    className={`py-0.5 px-2 text-[11px] font-mono rounded border transition-colors flex items-center gap-1 cursor-pointer ${
                      showLandscape
                        ? 'bg-emerald-600/25 text-emerald-300 border-emerald-500/50'
                        : 'bg-rose-950/60 text-rose-300 border-rose-700/60'
                    }`}
                  >
                    <Trees className="w-3 h-3" />
                    <span>{showLandscape ? 'Landscape: Shown' : 'Landscape: Removed'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: NETWORK INFRASTRUCTURE */}
          {activeTab === 'network' && (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-4 flex-wrap">
                {/* Fiber Backbone Indicator */}
                <div className="flex items-center gap-2 bg-slate-800/60 px-3 py-1.5 rounded border border-cyan-500/30">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm" />
                  <div className="text-xs font-mono">
                    <span className="text-cyan-300 font-semibold">
                      Fiber Optic Backbone
                    </span>
                    <span className="text-slate-400 text-[11px] block">
                      100G Riser: MDF → IDFs (GF, 1F, 2F)
                    </span>
                  </div>
                </div>

                {/* Cat6 Ethernet Indicator */}
                <div className="flex items-center gap-2 bg-slate-800/60 px-3 py-1.5 rounded border border-blue-500/30">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm" />
                  <div className="text-xs font-mono">
                    <span className="text-blue-300 font-semibold">
                      Cat6A Ethernet
                    </span>
                    <span className="text-slate-400 text-[11px] block">
                      IDF → Workstations (Rooms 01-09)
                    </span>
                  </div>
                </div>

                {/* Active Data Pulses */}
                <div className="flex items-center gap-2 bg-slate-800/60 px-3 py-1.5 rounded border border-slate-700">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  <div className="text-xs font-mono">
                    <span className="text-emerald-300 font-semibold">
                      Telemetry Active
                    </span>
                    <span className="text-slate-400 text-[11px] block">
                      Real-time packet flow simulation
                    </span>
                  </div>
                </div>
              </div>

              {/* Toggle switch for network view */}
              <button
                onClick={onToggleNetwork}
                className={`px-3 py-1.5 rounded text-xs font-mono font-medium border flex items-center gap-1.5 shrink-0 ${
                  showNetwork
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <Network className="w-3.5 h-3.5 text-cyan-400" />
                <span>{showNetwork ? 'Cabling Visible' : 'Cabling Hidden'}</span>
              </button>
            </div>
          )}

          {/* TAB 3: CENTRAL ELEVATOR */}
          {activeTab === 'elevator' && (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-1">
              <div className="space-y-1">
                <div className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
                  <span>CENTRAL PASSENGER ELEVATOR CAR DISPATCHER</span>
                </div>
                <div className="text-xs text-slate-400">
                  Current Floor:{' '}
                  <span className="text-emerald-300 font-mono font-semibold">
                    {FLOORS_CONFIG[currentElevatorFloor].label}
                  </span>{' '}
                  {isElevatorMoving ? '· (In Transit...)' : '· (Doors Open)'}
                </div>
              </div>

              {/* Call Buttons */}
              <div className="flex items-center gap-2">
                {(
                  [
                    { id: 'second', label: '2F', desc: 'Second Floor' },
                    { id: 'first', label: '1F', desc: 'First Floor' },
                    { id: 'ground', label: 'GF', desc: 'Ground Floor' },
                    { id: 'basement', label: 'B', desc: 'Basement MDF' },
                  ] as { id: FloorId; label: string; desc: string }[]
                ).map((f) => {
                  const isCurrent = currentElevatorFloor === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => onCallElevator(f.id)}
                      className={`px-3 py-1.5 rounded text-xs font-mono font-bold flex flex-col items-center border transition-all ${
                        isCurrent
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 ring-1 ring-emerald-500/40'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
                      }`}
                      title={`Call Elevator to ${f.desc}`}
                    >
                      <span>{f.label}</span>
                      <span className="text-[9px] font-normal text-slate-400">
                        {f.id === 'basement' ? 'MDF' : f.id.toUpperCase()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: CAMERAS & VIEWS */}
          {activeTab === 'camera' && (
            <div className="space-y-1.5 pt-1">
              <div className="text-xs font-mono text-slate-400">
                ARCHITECTURAL CAMERA PRESETS
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'isometric', label: 'Isometric Cutaway (Hero)' },
                    { id: 'front', label: 'Front Section' },
                    { id: 'basement_mdf', label: 'Basement Server Room (MDF)' },
                    { id: 'ground_floor', label: 'Ground Floor (R01-03)' },
                    { id: 'first_floor', label: 'First Floor (R04-06)' },
                    { id: 'second_floor', label: 'Second Floor (R07-09)' },
                    { id: 'top_down', label: 'Top-Down Floorplan' },
                  ] as { id: ViewPreset; label: string }[]
                ).map((v) => (
                  <button
                    key={v.id}
                    onClick={() => onSelectViewPreset(v.id)}
                    className={`py-1.5 px-2.5 text-xs font-mono rounded border transition-colors ${
                      activeViewPreset === v.id
                        ? 'bg-sky-600/30 text-sky-200 border-sky-400 font-semibold'
                        : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-700/60'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: ARCHITECTURAL EXPORTS & OPENSCAD CAD */}
          {activeTab === 'render' && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
              <div className="space-y-0.5">
                <div className="text-xs font-mono text-slate-300 font-semibold">
                  ARCHITECTURAL EXPORTS & SOLID CAD MODELS
                </div>
                <div className="text-[11px] text-slate-400">
                  Export parametric OpenSCAD (.scad) models for 3D printing/CAD or instantaneous 4K cutaway snapshots.
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  onClick={onOpenScadModal}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-mono font-medium flex items-center gap-1.5 shadow transition-colors cursor-pointer"
                  title="Export 3D building to parametric OpenSCAD (.scad) file"
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>Export OpenSCAD (.scad)</span>
                </button>

                <button
                  onClick={onCapture4K}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded text-xs font-mono font-medium flex items-center gap-1.5 shadow transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download 4K Snapshot</span>
                </button>

                <button
                  onClick={onOpenRenderModal}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-medium flex items-center gap-1.5 border border-slate-600 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                  <span>View 4K Concept Image</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
