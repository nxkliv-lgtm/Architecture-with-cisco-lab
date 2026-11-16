/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Box,
  Check,
  Code,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Printer,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { generateOpenSCADCode, OpenSCADExportOptions } from '../utils/openscadGenerator';

interface OpenSCADExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCutaway: boolean;
  defaultExploded: number;
}

export const OpenSCADExportModal: React.FC<OpenSCADExportModalProps> = ({
  isOpen,
  onClose,
  defaultCutaway,
  defaultExploded,
}) => {
  const [options, setOptions] = useState<OpenSCADExportOptions>({
    includeBasement: true,
    includeGround: true,
    includeFirst: true,
    includeSecond: true,
    includeRoof: true,
    includeSite: true,
    includeElevator: true,
    includeFurniture: true,
    includeITRacks: true,
    includeNetwork: true,
    cutawayMode: defaultCutaway,
    scaleMode: 'meters',
    explodedSeparation: defaultExploded * 4.0,
  });

  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'config' | 'preview'>('config');

  const scadCode = useMemo(() => {
    return generateOpenSCADCode(options);
  }, [options]);

  if (!isOpen) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(scadCode);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy to clipboard', e);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([scadCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `office_building_cutaway_${options.scaleMode}_${Date.now()}.scad`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-none">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase">
                OpenSCAD CAD EXPORTER
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Constructive Solid Geometry (.scad)
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Export 3D Model to OpenSCAD
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-mono font-medium flex items-center gap-1.5 shadow transition-colors cursor-pointer"
              title="Download runnable .scad script file"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .SCAD</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-4 px-6 pt-3 pb-2 border-b border-slate-800/80 bg-slate-900 text-xs font-mono">
          <button
            onClick={() => setActiveTab('config')}
            className={`pb-1 border-b-2 font-medium transition-colors cursor-pointer ${
              activeTab === 'config'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Export Options & Parameters
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`pb-1 border-b-2 font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'preview'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>OpenSCAD Code Preview</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {activeTab === 'config' ? (
            <div className="space-y-6">
              {/* Scale & Units Selector */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-slate-200 flex items-center gap-2">
                    <Printer className="w-4 h-4 text-emerald-400" />
                    <span>SCALE & UNITS TARGET</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    3D Printing / Architectural Scale
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    {
                      id: 'meters',
                      title: 'Architectural (1:1 Meters)',
                      desc: 'Full-scale CAD measurements (32m × 20m × 18m)',
                    },
                    {
                      id: 'mm_1_100',
                      title: '3D Print 1:100 (Millimeters)',
                      desc: 'Standard architectural tabletop scale (320mm × 200mm)',
                    },
                    {
                      id: 'mm_1_200',
                      title: '3D Print 1:200 (Millimeters)',
                      desc: 'Compact desktop scale (160mm × 100mm)',
                    },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() =>
                        setOptions((prev) => ({
                          ...prev,
                          scaleMode: mode.id as OpenSCADExportOptions['scaleMode'],
                        }))
                      }
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        options.scaleMode === mode.id
                          ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200 shadow'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-mono font-bold text-white">
                        {mode.title}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {mode.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cutaway & Floor Explosion */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Cutaway style */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Box className="w-4 h-4 text-sky-400" />
                      <span>CUTAWAY CSG BOOLEAN</span>
                    </span>
                    <span className="text-[10px] text-sky-300 font-mono">
                      {options.cutawayMode ? 'Cutaway Active' : 'Solid Building'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Subtract front-right quadrant with CSG difference() to expose interior offices, MDF server room, and elevator shaft.
                  </p>
                  <button
                    onClick={() =>
                      setOptions((prev) => ({
                        ...prev,
                        cutawayMode: !prev.cutawayMode,
                      }))
                    }
                    className={`w-full py-2 px-3 rounded text-xs font-mono font-medium border transition-colors cursor-pointer ${
                      options.cutawayMode
                        ? 'bg-sky-950/60 text-sky-200 border-sky-500/50'
                        : 'bg-slate-800/80 text-slate-300 border-slate-700'
                    }`}
                  >
                    {options.cutawayMode
                      ? '✓ Architectural Cutaway Enabled'
                      : 'Enclosed Solid Exterior'}
                  </button>
                </div>

                {/* Exploded floors distance */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-emerald-400" />
                      <span>EXPLODED ELEVATION OFFSET</span>
                    </span>
                    <span className="text-emerald-300 font-mono">
                      {options.explodedSeparation.toFixed(1)}m
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Vertical spacing offset between floor slabs for assembly inspection and multi-part 3D printing.
                  </p>
                  <input
                    type="range"
                    min="0"
                    max="8"
                    step="0.5"
                    value={options.explodedSeparation}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        explodedSeparation: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full accent-emerald-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Component Toggles */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="text-xs font-mono font-semibold text-slate-200 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-400" />
                    <span>INCLUDED BUILDING LEVELS & SYSTEMS</span>
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                    <button
                      onClick={() =>
                        setOptions((prev) => ({
                          ...prev,
                          includeBasement: true,
                          includeGround: true,
                          includeFirst: true,
                          includeSecond: true,
                          includeRoof: true,
                          includeSite: true,
                          includeElevator: true,
                          includeFurniture: true,
                          includeITRacks: true,
                          includeNetwork: true,
                        }))
                      }
                      className="hover:text-emerald-300 underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span>·</span>
                    <button
                      onClick={() =>
                        setOptions((prev) => ({
                          ...prev,
                          includeFurniture: false,
                          includeNetwork: false,
                          includeSite: false,
                        }))
                      }
                      className="hover:text-amber-300 underline cursor-pointer"
                    >
                      Structure Only
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
                  {[
                    { key: 'includeBasement', label: 'Basement Server Room (MDF)' },
                    { key: 'includeGround', label: 'Ground Floor (Rooms 01-03)' },
                    { key: 'includeFirst', label: 'First Floor (Rooms 04-06)' },
                    { key: 'includeSecond', label: 'Second Floor (Rooms 07-09)' },
                    { key: 'includeRoof', label: 'Roof, Parapet & HVAC' },
                    { key: 'includeElevator', label: 'Central Elevator & Stairs' },
                    { key: 'includeITRacks', label: 'Server Racks, CRAC, UPS' },
                    { key: 'includeFurniture', label: 'Office Desks & Chairs' },
                    { key: 'includeNetwork', label: 'Fiber & Cat6 Conduits' },
                    { key: 'includeSite', label: 'Urban Plaza & Trees' },
                  ].map((item) => {
                    const isChecked = options[item.key as keyof OpenSCADExportOptions] as boolean;
                    return (
                      <label
                        key={item.key}
                        className={`flex items-center gap-2.5 p-2 rounded-lg border transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-slate-900 border-emerald-500/40 text-slate-200'
                            : 'bg-slate-950/60 border-slate-800 text-slate-500 hover:text-slate-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) =>
                            setOptions((prev) => ({
                              ...prev,
                              [item.key]: e.target.checked,
                            }))
                          }
                          className="accent-emerald-400 rounded cursor-pointer"
                        />
                        <span className="text-[11px] leading-tight truncate">
                          {item.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Quick instructions */}
              <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-400 space-y-2">
                <div className="font-mono text-emerald-400 font-semibold text-[11px] uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>How to Use in OpenSCAD</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                  <div>
                    <span className="text-white font-medium">1. Open File:</span>
                    <p className="text-slate-400 mt-0.5">
                      Launch OpenSCAD and open the saved <code className="text-emerald-300">.scad</code> file.
                    </p>
                  </div>
                  <div>
                    <span className="text-white font-medium">2. Preview & Render:</span>
                    <p className="text-slate-400 mt-0.5">
                      Press <kbd className="px-1 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-200">F5</kbd> for quick preview or <kbd className="px-1 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-200">F6</kbd> for full CSG compilation.
                    </p>
                  </div>
                  <div>
                    <span className="text-white font-medium">3. 3D Print Export:</span>
                    <p className="text-slate-400 mt-0.5">
                      Press <kbd className="px-1 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-200">F7</kbd> to export standard STL or 3MF meshes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">
                  Parametric OpenSCAD Code ({scadCode.split('\n').length} lines)
                </span>
                <button
                  onClick={handleCopyCode}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-sky-400" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-4 max-h-[55vh] overflow-y-auto">
                <pre className="text-[11px] font-mono text-emerald-300/90 leading-relaxed whitespace-pre font-light select-text">
                  {scadCode}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/80">
          <div className="text-xs text-slate-400 font-mono">
            {options.scaleMode === 'meters'
              ? 'Units: Meters (1:1 full architectural scale)'
              : options.scaleMode === 'mm_1_100'
              ? 'Units: Millimeters (1:100 3D printing scale)'
              : 'Units: Millimeters (1:200 miniature scale)'}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyCode}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-medium flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy OpenSCAD Code</span>
                </>
              )}
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-mono font-medium flex items-center gap-1.5 shadow transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .SCAD File</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
