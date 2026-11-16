import { Download, ExternalLink, Info, X, ZoomIn } from 'lucide-react';
import React from 'react';
import renderImageSrc from '../assets/images/office_cutaway_3d_1794469491921.jpg';

interface RenderComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RenderComparisonModal: React.FC<RenderComparisonModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-none">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/40 uppercase">
                ARCHITECTURAL 3D CUTAWAY
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Corporate Headquarters & IT Data Center
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              3D Architectural Isometric Cutaway Visualization
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={renderImageSrc}
              download="office_building_3d_isometric_cutaway.jpg"
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded text-xs font-mono font-medium flex items-center gap-1.5 shadow transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Image</span>
            </a>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Image Preview & Details */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex justify-center items-center group">
            <img
              src={renderImageSrc}
              alt="3D Architectural Isometric Cutaway Visualization"
              className="w-full h-auto max-h-[62vh] object-contain rounded-lg"
            />
          </div>

          {/* Architecture & Infrastructure Spec Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-slate-400 font-mono text-[11px] font-semibold text-sky-400">
                1. BUILDING STRUCTURE
              </div>
              <ul className="text-slate-300 space-y-1 text-[11px]">
                <li>• 3 Floors above ground</li>
                <li>• 1 Dedicated underground basement</li>
                <li>• Glass curtain wall & concrete slabs</li>
                <li>• Isometric cutaway perspective</li>
              </ul>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-slate-400 font-mono text-[11px] font-semibold text-emerald-400">
                2. 9 OFFICE ROOMS
              </div>
              <ul className="text-slate-300 space-y-1 text-[11px]">
                <li>• Ground Floor: Room 01, 02, 03</li>
                <li>• First Floor: Room 04, 05, 06</li>
                <li>• Second Floor: Room 07, 08, 09</li>
                <li>• Desks, computers, chairs, glass doors</li>
              </ul>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-slate-400 font-mono text-[11px] font-semibold text-indigo-400">
                3. CENTRAL ELEVATOR
              </div>
              <ul className="text-slate-300 space-y-1 text-[11px]">
                <li>• Exactly 1 elevator at building center</li>
                <li>• Connects Basement & all 3 floors</li>
                <li>• Glass observation shaft & doors</li>
                <li>• Central architectural circulation</li>
              </ul>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-slate-400 font-mono text-[11px] font-semibold text-cyan-400">
                4. UNDERGROUND MDF & FIBER
              </div>
              <ul className="text-slate-300 space-y-1 text-[11px]">
                <li>• MDF, Server Racks, Core Switches</li>
                <li>• Firewalls, UPS systems & CRAC HVAC</li>
                <li>• Glowing cyan fiber optic backbone</li>
                <li>• Cat6 Ethernet drops to all 9 rooms</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
