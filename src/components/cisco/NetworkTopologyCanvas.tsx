import {
  Maximize2,
  Minimize2,
  Move,
  Plus,
  RefreshCw,
  Trash2,
  Unlink,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { CableType, CiscoDevice, NetworkConnection, PacketSimulationEvent } from '../../types';
import { CiscoDeviceIcon } from './CiscoDeviceIcon';

interface NetworkTopologyCanvasProps {
  devices: CiscoDevice[];
  connections: NetworkConnection[];
  selectedDeviceId: string | null;
  onSelectDevice: (deviceId: string) => void;
  onOpenDeviceConfig: (device: CiscoDevice) => void;
  onOpenCli: (device: CiscoDevice) => void;
  onUpdateDevicePosition: (deviceId: string, x: number, y: number) => void;
  onAddConnection: (fromId: string, toId: string, cableType: CableType) => void;
  onDeleteDevice: (deviceId: string) => void;
  onDeleteConnection: (connectionId: string) => void;
  activeSimulation: PacketSimulationEvent | null;
  simulationStepIndex: number;
  highlightedFloor?: string;
  highlightedRoomId?: string;
}

export const NetworkTopologyCanvas: React.FC<NetworkTopologyCanvasProps> = ({
  devices,
  connections,
  selectedDeviceId,
  onSelectDevice,
  onOpenDeviceConfig,
  onOpenCli,
  onUpdateDevicePosition,
  onAddConnection,
  onDeleteDevice,
  onDeleteConnection,
  activeSimulation,
  simulationStepIndex,
  highlightedFloor,
  highlightedRoomId,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Pan & Zoom state
  const [zoom, setZoom] = useState<number>(0.85);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 40, y: 30 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Device Dragging state
  const [draggingDeviceId, setDraggingDeviceId] = useState<string | null>(null);
  const [deviceDragOffset, setDeviceDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Cable Connection Tool state
  const [cableToolActive, setCableToolActive] = useState<boolean>(false);
  const [selectedCableType, setSelectedCableType] = useState<CableType>('copper_straight');
  const [cableSourceDeviceId, setCableSourceDeviceId] = useState<string | null>(null);

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
    setZoom((prev) => Math.min(Math.max(prev * zoomFactor, 0.4), 2.2));
  };

  // Mouse pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === containerRef.current || (e.target as HTMLElement).tagName === 'svg') {
      setIsPanning(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    } else if (draggingDeviceId) {
      // Calculate new position in canvas coordinates
      const canvasX = (e.clientX - pan.x) / zoom - deviceDragOffset.x;
      const canvasY = (e.clientY - pan.y) / zoom - deviceDragOffset.y;
      onUpdateDevicePosition(draggingDeviceId, Math.round(canvasX), Math.round(canvasY));
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggingDeviceId(null);
  };

  // Device interaction
  const handleDeviceMouseDown = (e: React.MouseEvent, device: CiscoDevice) => {
    e.stopPropagation();

    // If cable tool is active
    if (cableToolActive) {
      if (!cableSourceDeviceId) {
        setCableSourceDeviceId(device.id);
      } else if (cableSourceDeviceId !== device.id) {
        onAddConnection(cableSourceDeviceId, device.id, selectedCableType);
        setCableSourceDeviceId(null);
        setCableToolActive(false);
      }
      return;
    }

    onSelectDevice(device.id);
    setDraggingDeviceId(device.id);
    const mouseCanvasX = (e.clientX - pan.x) / zoom;
    const mouseCanvasY = (e.clientY - pan.y) / zoom;
    setDeviceDragOffset({
      x: mouseCanvasX - device.canvasX,
      y: mouseCanvasY - device.canvasY,
    });
  };

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="relative w-full h-full overflow-hidden bg-slate-950 select-none cursor-grab active:cursor-grabbing font-sans"
      style={{
        backgroundImage: `radial-gradient(circle, rgba(56, 189, 248, 0.08) 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
      }}
    >
      {/* Top Floating Control Dock for Canvas Tools */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-lg p-1.5 shadow-xl backdrop-blur-md">
        {/* Cable Connect Tool */}
        <div className="flex items-center gap-1 border-r border-slate-800 pr-2">
          <button
            onClick={() => {
              setCableToolActive((prev) => !prev);
              setCableSourceDeviceId(null);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              cableToolActive
                ? 'bg-sky-500 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{cableToolActive ? 'Cancel Wire' : 'Connect Cable'}</span>
          </button>

          {cableToolActive && (
            <select
              value={selectedCableType}
              onChange={(e) => setSelectedCableType(e.target.value as CableType)}
              className="bg-slate-800 text-slate-200 text-xs font-mono rounded px-2 py-1.5 border border-slate-700 focus:outline-none"
            >
              <option value="copper_straight">Copper Straight-Through (Cat6A)</option>
              <option value="copper_crossover">Copper Crossover (Cat6)</option>
              <option value="fiber_om4">10G OM4 Fiber Optic (LC)</option>
            </select>
          )}
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.min(z * 1.15, 2.2))}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(z * 0.85, 0.4))}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              setZoom(0.85);
              setPan({ x: 40, y: 30 });
            }}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer transition-colors"
            title="Reset View"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono text-slate-400 px-1.5">
            {Math.round(zoom * 100)}%
          </span>
        </div>

        {/* Selected device quick delete */}
        {selectedDevice && (
          <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
            <button
              onClick={() => onDeleteDevice(selectedDevice.id)}
              className="p-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded cursor-pointer transition-colors"
              title={`Delete ${selectedDevice.hostname}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Cable Tool Helper Toast */}
      {cableToolActive && (
        <div className="absolute top-16 left-4 z-20 bg-sky-950/90 border border-sky-500/80 text-sky-200 px-3 py-1.5 rounded-lg text-xs font-mono shadow-xl backdrop-blur-md animate-pulse">
          {cableSourceDeviceId ? (
            <span>Click destination device to complete cable connection</span>
          ) : (
            <span>Click first device to attach cable</span>
          )}
        </div>
      )}

      {/* Main Canvas World Container (Pan & Zoom Transformed) */}
      <div
        className="absolute inset-0 origin-top-left pointer-events-none"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        {/* Background Zone Enclosures (WAN, MDF, GF, 1F, 2F) */}
        <div className="absolute inset-0 pointer-events-none">
          {/* WAN Cloud Zone */}
          <div
            className="absolute rounded-xl border border-sky-900/30 bg-sky-950/10 p-3"
            style={{ left: 560, top: 20, width: 340, height: 180 }}
          >
            <div className="text-[10px] font-mono font-bold text-sky-500 uppercase tracking-widest">
              WAN / Tier-1 Service Provider
            </div>
          </div>

          {/* Basement MDF Zone */}
          <div
            className={`absolute rounded-xl border p-3 transition-colors ${
              highlightedFloor === 'basement'
                ? 'border-sky-400 bg-sky-950/30 shadow-[0_0_30px_rgba(56,189,248,0.2)]'
                : 'border-indigo-900/40 bg-indigo-950/15'
            }`}
            style={{ left: 560, top: 220, width: 560, height: 460 }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">
                Underground Basement – MDF & Server Farm (VLAN 10, 50)
              </span>
              <span className="text-[9px] font-mono text-indigo-300">Level -1 (B)</span>
            </div>
          </div>

          {/* Ground Floor Zone */}
          <div
            className={`absolute rounded-xl border p-3 transition-colors ${
              highlightedFloor === 'ground'
                ? 'border-sky-400 bg-sky-950/30 shadow-[0_0_30px_rgba(56,189,248,0.2)]'
                : 'border-slate-800/60 bg-slate-900/20'
            }`}
            style={{ left: 160, top: 710, width: 450, height: 260 }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
                Ground Floor – IDF-GF & Rooms 01–03 (VLAN 20, 30, 60)
              </span>
              <span className="text-[9px] font-mono text-slate-400">Level 0</span>
            </div>
          </div>

          {/* First Floor Zone */}
          <div
            className={`absolute rounded-xl border p-3 transition-colors ${
              highlightedFloor === 'first'
                ? 'border-sky-400 bg-sky-950/30 shadow-[0_0_30px_rgba(56,189,248,0.2)]'
                : 'border-slate-800/60 bg-slate-900/20'
            }`}
            style={{ left: 660, top: 710, width: 500, height: 260 }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
                First Floor – IDF-1F & Rooms 04–06 (VLAN 30, 40)
              </span>
              <span className="text-[9px] font-mono text-slate-400">Level 1</span>
            </div>
          </div>

          {/* Second Floor Zone */}
          <div
            className={`absolute rounded-xl border p-3 transition-colors ${
              highlightedFloor === 'second'
                ? 'border-sky-400 bg-sky-950/30 shadow-[0_0_30px_rgba(56,189,248,0.2)]'
                : 'border-slate-800/60 bg-slate-900/20'
            }`}
            style={{ left: 1200, top: 710, width: 500, height: 260 }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
                Second Floor – IDF-2F & Rooms 07–09 (VLAN 20, 40)
              </span>
              <span className="text-[9px] font-mono text-slate-400">Level 2</span>
            </div>
          </div>
        </div>

        {/* SVG Cable Connections Layer */}
        <svg
          className="absolute inset-0 w-[2400px] h-[1600px] overflow-visible pointer-events-auto"
          style={{ pointerEvents: 'none' }}
        >
          <defs>
            {/* Filter for luminous glow */}
            <filter id="fiberGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {connections.map((conn) => {
            const devFrom = devices.find((d) => d.id === conn.fromDeviceId);
            const devTo = devices.find((d) => d.id === conn.toDeviceId);
            if (!devFrom || !devTo) return null;

            const x1 = devFrom.canvasX + 24;
            const y1 = devFrom.canvasY + 24;
            const x2 = devTo.canvasX + 24;
            const y2 = devTo.canvasY + 24;

            const isFiber = conn.cableType === 'fiber_om4';
            const isCrossover = conn.cableType === 'copper_crossover';

            return (
              <g key={conn.id} className="group cursor-pointer pointer-events-auto">
                {/* Clickable hit area */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="transparent"
                  strokeWidth="14"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Disconnect cable ${conn.fromDeviceId} <-> ${conn.toDeviceId}?`)) {
                      onDeleteConnection(conn.id);
                    }
                  }}
                />

                {/* Cable line */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isFiber ? '#f97316' : isCrossover ? '#f59e0b' : '#38bdf8'}
                  strokeWidth={isFiber ? '3' : '2'}
                  strokeDasharray={isCrossover ? '6,4' : undefined}
                  filter={isFiber ? 'url(#fiberGlow)' : undefined}
                  className="opacity-80 group-hover:opacity-100 transition-opacity"
                />

                {/* Cable mid badge */}
                <circle
                  cx={(x1 + x2) / 2}
                  cy={(y1 + y2) / 2}
                  r="3.5"
                  fill={isFiber ? '#ea580c' : '#0284c7'}
                  stroke="#020617"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}

          {/* Animated Packet Dots during Simulation */}
          {activeSimulation && activeSimulation.hops.length > 0 && (
            <g>
              {activeSimulation.hops.slice(0, simulationStepIndex + 1).map((hop, idx) => (
                <circle
                  key={`sim-hop-${idx}`}
                  cx={hop.x + 24}
                  cy={hop.y + 24}
                  r={idx === simulationStepIndex ? '7' : '4'}
                  fill={
                    hop.action === 'drop'
                      ? '#ef4444'
                      : hop.action === 'respond'
                      ? '#10b981'
                      : '#38bdf8'
                  }
                  stroke="#ffffff"
                  strokeWidth="2"
                  className={idx === simulationStepIndex ? 'animate-ping' : ''}
                />
              ))}
            </g>
          )}
        </svg>

        {/* Cisco Network Devices (Draggable DOM nodes) */}
        <div className="absolute inset-0 pointer-events-none">
          {devices.map((device) => {
            const isSelected = selectedDeviceId === device.id;
            const isCableSource = cableSourceDeviceId === device.id;
            const isHighlightedBy3D =
              (highlightedFloor && device.floor === highlightedFloor) ||
              (highlightedRoomId && device.roomId === highlightedRoomId);

            return (
              <div
                key={device.id}
                onMouseDown={(e) => handleDeviceMouseDown(e, device)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (device.isConfigurable) {
                    onOpenCli(device);
                  } else {
                    onOpenDeviceConfig(device);
                  }
                }}
                className={`absolute pointer-events-auto cursor-pointer flex flex-col items-center group transition-shadow ${
                  isSelected ? 'z-30' : 'z-10'
                }`}
                style={{
                  left: device.canvasX,
                  top: device.canvasY,
                }}
              >
                {/* Device Icon Chassis */}
                <div
                  className={`p-1.5 rounded-xl transition-all duration-200 ${
                    isSelected
                      ? 'ring-2 ring-sky-400 bg-sky-950/80 shadow-[0_0_20px_rgba(56,189,248,0.5)]'
                      : isCableSource
                      ? 'ring-2 ring-amber-400 bg-amber-950/80 animate-pulse'
                      : isHighlightedBy3D
                      ? 'ring-2 ring-cyan-400 bg-cyan-950/60 shadow-[0_0_25px_rgba(6,182,212,0.6)]'
                      : 'hover:bg-slate-900/80 hover:ring-1 hover:ring-slate-700'
                  }`}
                >
                  <CiscoDeviceIcon
                    type={device.type}
                    size={46}
                    status={device.status}
                  />
                </div>

                {/* Device Label Box */}
                <div className="mt-1 flex flex-col items-center max-w-[130px] text-center">
                  <div className="text-[11px] font-mono font-bold text-slate-100 truncate w-full group-hover:text-sky-300">
                    {device.hostname}
                  </div>
                  {device.ipAddress && (
                    <div className="text-[9px] font-mono text-sky-400 tracking-tight">
                      {device.ipAddress}
                    </div>
                  )}
                  {device.interfaces[0]?.vlanId && (
                    <div className="text-[8px] font-mono text-slate-400">
                      VLAN {device.interfaces[0].vlanId}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Canvas Status Bar */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-1.5 shadow-xl text-xs font-mono backdrop-blur-md">
        <span className="text-slate-400">Devices:</span>
        <span className="text-sky-400 font-bold">{devices.length}</span>
        <span className="text-slate-600">·</span>
        <span className="text-slate-400">Links:</span>
        <span className="text-emerald-400 font-bold">{connections.length}</span>
        <span className="text-slate-600">·</span>
        <span className="text-slate-400">Tip:</span>
        <span className="text-slate-300">Double-click device for Cisco CLI / Config</span>
      </div>
    </div>
  );
};
