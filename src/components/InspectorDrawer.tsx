import {
  Activity,
  ArrowRight,
  Cpu,
  HardDrive,
  Info,
  Layers,
  Network,
  Server,
  Thermometer,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import React from 'react';
import { EquipmentInfo, RoomInfo } from '../types';

interface InspectorDrawerProps {
  entity: RoomInfo | EquipmentInfo | null;
  onClose: () => void;
  onSelectFloor?: (floor: string) => void;
  onOpenInCiscoLab?: (entityId: string) => void;
}

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  entity,
  onClose,
  onOpenInCiscoLab,
}) => {
  if (!entity) return null;

  const isRoom = 'workstations' in entity;
  const room = isRoom ? (entity as RoomInfo) : null;
  const equip = !isRoom ? (entity as EquipmentInfo) : null;

  return (
    <div className="fixed top-18 right-4 z-50 w-full max-w-md bg-slate-900/95 border border-slate-700/80 rounded-xl shadow-2xl p-5 text-slate-200 backdrop-blur-none transition-all">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${
                isRoom
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
              }`}
            >
              {isRoom ? 'OFFICE ROOM BIM DATA' : 'IT INFRASTRUCTURE SPEC'}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {entity.floorLabel}
            </span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            {entity.name}
          </h2>
          {room && (
            <p className="text-xs text-slate-300 leading-snug">{room.title}</p>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Description */}
      <p className="text-xs text-slate-300 leading-relaxed mb-4 bg-slate-950/60 p-2.5 rounded border border-slate-800">
        {entity.description}
      </p>

      {/* ROOM SPECIFICATIONS */}
      {room && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-800/60 p-2 rounded border border-slate-700/60 flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">
                  FLOOR AREA
                </span>
                <span className="font-semibold text-white">
                  {room.areaSqM} m²
                </span>
              </div>
            </div>

            <div className="bg-slate-800/60 p-2 rounded border border-slate-700/60 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">
                  WORKSTATIONS
                </span>
                <span className="font-semibold text-white">
                  {room.workstations} Dual-Screen
                </span>
              </div>
            </div>

            <div className="bg-slate-800/60 p-2 rounded border border-slate-700/60 flex items-center gap-2">
              <Network className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">
                  CAT6A DROPS
                </span>
                <span className="font-semibold text-white">
                  {room.networkDrops} RJ45 Ports
                </span>
              </div>
            </div>

            <div className="bg-slate-800/60 p-2 rounded border border-slate-700/60 flex items-center gap-2">
              <Wifi className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">
                  IP SUBNET
                </span>
                <span className="font-mono text-xs text-indigo-300">
                  {room.ipSubnet}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded border border-slate-800 space-y-2 text-xs">
            <div className="font-mono text-slate-400 text-[11px] flex items-center gap-1.5 border-b border-slate-800 pb-1">
              <Network className="w-3.5 h-3.5 text-cyan-400" />
              <span>IDF CABLING & SWITCH UPLINK</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Connected Switch:</span>
              <span className="font-mono text-cyan-300">
                {room.connectedSwitch}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Assigned VLAN:</span>
              <span className="font-mono text-amber-300">{room.vlan}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Backbone Link:</span>
              <span className="font-mono text-emerald-400">
                100GbE Optical OM4 Riser
              </span>
            </div>
          </div>
        </div>
      )}

      {/* HARDWARE / EQUIPMENT SPECIFICATIONS */}
      {equip && (
        <div className="space-y-3">
          {/* Telemetry Row */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="bg-slate-800/60 p-2 rounded border border-slate-700/60 text-center">
              <Thermometer className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block font-mono">
                TEMPERATURE
              </span>
              <span className="font-mono font-semibold text-white">
                {equip.telemetry.temp}
              </span>
            </div>

            <div className="bg-slate-800/60 p-2 rounded border border-slate-700/60 text-center">
              <Zap className="w-4 h-4 text-yellow-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block font-mono">
                POWER DRAW
              </span>
              <span className="font-mono font-semibold text-white">
                {equip.telemetry.power}
              </span>
            </div>

            <div className="bg-slate-800/60 p-2 rounded border border-slate-700/60 text-center">
              <Activity className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block font-mono">
                OPERATIONAL LOAD
              </span>
              <span className="font-mono font-semibold text-emerald-300">
                {equip.telemetry.load}
              </span>
            </div>
          </div>

          {equip.telemetry.throughput && (
            <div className="bg-cyan-950/40 p-2.5 rounded border border-cyan-800/60 flex items-center justify-between text-xs font-mono">
              <span className="text-cyan-300 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5" />
                <span>AGGREGATE THROUGHPUT</span>
              </span>
              <span className="text-white font-bold">
                {equip.telemetry.throughput}
              </span>
            </div>
          )}

          {/* Detailed Hardware Specs Key-Value Table */}
          <div className="bg-slate-950/80 p-3 rounded border border-slate-800 space-y-1.5 text-xs font-mono">
            <div className="text-slate-400 text-[11px] pb-1 border-b border-slate-800 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-sky-400" />
              <span>HARDWARE SPECIFICATIONS</span>
            </div>
            {Object.entries(equip.specs).map(([key, val]) => (
              <div
                key={key}
                className="flex items-start justify-between py-1 border-b border-slate-900 last:border-0"
              >
                <span className="text-slate-400 pr-2">{key}:</span>
                <span className="text-slate-200 text-right font-medium">
                  {val}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action to Jump to Cisco Packet Tracer Lab */}
      {onOpenInCiscoLab && (
        <button
          onClick={() => onOpenInCiscoLab(entity.id)}
          className="w-full mt-3 py-2 px-3 bg-sky-950/90 hover:bg-sky-900/90 text-sky-300 border border-sky-700/80 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-colors"
        >
          <Network className="w-4 h-4 text-sky-400" />
          <span>View in Cisco Packet Tracer Lab</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Footer Info */}
      <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span className="flex items-center gap-1 text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>STATUS: ONLINE / NOMINAL</span>
        </span>
        <span>ID: {entity.id}</span>
      </div>
    </div>
  );
};
