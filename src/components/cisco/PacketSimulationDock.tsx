import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Send,
  SkipForward,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { simulatePacketTransmission } from '../../simulation/packetEngine';
import { CiscoDevice, NetworkConnection, PacketSimulationEvent, SimulationProtocol } from '../../types';

interface PacketSimulationDockProps {
  devices: CiscoDevice[];
  connections: NetworkConnection[];
  activeSimulation: PacketSimulationEvent | null;
  onSetSimulation: (sim: PacketSimulationEvent | null) => void;
  simulationStepIndex: number;
  onSetStepIndex: (stepIndex: number) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const PacketSimulationDock: React.FC<PacketSimulationDockProps> = ({
  devices,
  connections,
  activeSimulation,
  onSetSimulation,
  simulationStepIndex,
  onSetStepIndex,
  isOpen,
  onClose,
}) => {
  const [sourceId, setSourceId] = useState<string>('PC-RM01-01');
  const [destId, setDestId] = useState<string>('PC-RM04-01');
  const [protocol, setProtocol] = useState<SimulationProtocol>('ICMP');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(800);

  // Playback timer
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isPlaying && activeSimulation) {
      timer = setInterval(() => {
        onSetStepIndex(
          simulationStepIndex < activeSimulation.hops.length - 1
            ? simulationStepIndex + 1
            : activeSimulation.hops.length - 1
        );
        if (simulationStepIndex >= activeSimulation.hops.length - 1) {
          setIsPlaying(false);
        }
      }, speedMs);
    }
    return () => clearInterval(timer);
  }, [isPlaying, activeSimulation, simulationStepIndex, speedMs, onSetStepIndex]);

  if (!isOpen) return null;

  const handleStartSimulation = () => {
    const sim = simulatePacketTransmission(sourceId, destId, protocol, devices, connections);
    onSetSimulation(sim);
    onSetStepIndex(0);
    setIsPlaying(true);
  };

  const handleStepForward = () => {
    if (!activeSimulation) {
      handleStartSimulation();
      setIsPlaying(false);
      return;
    }
    if (simulationStepIndex < activeSimulation.hops.length - 1) {
      onSetStepIndex(simulationStepIndex + 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    onSetStepIndex(0);
    onSetSimulation(null);
  };

  const currentHop = activeSimulation?.hops[simulationStepIndex];

  return (
    <div className="absolute bottom-4 left-4 right-4 z-30 bg-slate-900/95 border border-slate-800 rounded-xl shadow-2xl p-4 font-sans text-xs text-slate-200 backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-sky-400" />
          <h3 className="font-bold text-white text-sm">Interactive Network Packet Simulator</h3>
          <span className="text-[10px] font-mono text-slate-400">
            (Layer 2 Frame & Layer 3 Packet Movement Engine)
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Control Setup Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        {/* Source Picker */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">Source Host:</label>
          <select
            value={sourceId}
            onChange={(e) => setSourceId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.hostname} ({d.ipAddress || d.floorLabel})
              </option>
            ))}
          </select>
        </div>

        {/* Destination Picker */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">Destination Host:</label>
          <select
            value={destId}
            onChange={(e) => setDestId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.hostname} ({d.ipAddress || d.floorLabel})
              </option>
            ))}
          </select>
        </div>

        {/* Protocol Selector */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">Packet Protocol:</label>
          <select
            value={protocol}
            onChange={(e) => setProtocol(e.target.value as SimulationProtocol)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-sky-400 font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="ICMP">ICMP Echo (Ping)</option>
            <option value="ARP">ARP (Address Resolution)</option>
            <option value="DHCP">DHCP (IP Lease Request)</option>
            <option value="DNS">DNS Query (Name Resolution)</option>
            <option value="HTTP">HTTP (ERP Portal Fetch)</option>
          </select>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          {!isPlaying ? (
            <button
              onClick={handleStartSimulation}
              className="flex-1 py-1.5 px-3 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-mono font-medium flex items-center justify-center gap-1.5 cursor-pointer shadow-lg transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Simulate</span>
            </button>
          ) : (
            <button
              onClick={() => setIsPlaying(false)}
              className="flex-1 py-1.5 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-mono font-medium flex items-center justify-center gap-1.5 cursor-pointer shadow-lg transition-colors"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause</span>
            </button>
          )}

          <button
            onClick={handleStepForward}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 cursor-pointer"
            title="Step Forward One Hop"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            onClick={handleReset}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 cursor-pointer"
            title="Reset Simulation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setSpeedMs((prev) => (prev === 800 ? 400 : prev === 400 ? 200 : 800))}
            className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 font-mono text-[10px] cursor-pointer"
            title="Toggle playback speed"
          >
            {speedMs === 800 ? '1x' : speedMs === 400 ? '2x' : '4x'}
          </button>
        </div>
      </div>

      {/* Step Inspector & Packet Event Details */}
      {activeSimulation && (
        <div className="mt-3 pt-3 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  activeSimulation.isSuccessful
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'bg-rose-950 text-rose-300 border border-rose-800'
                }`}
              >
                {activeSimulation.isSuccessful ? 'SUCCESS' : 'PACKET DROPPED'}
              </span>
              <span className="font-mono text-slate-300 font-semibold">
                {activeSimulation.sourceIp} → {activeSimulation.destinationIp}
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono text-sky-400 font-bold">{activeSimulation.protocol}</span>
            </div>

            <div className="text-[11px] font-mono text-slate-400">
              Hop {simulationStepIndex + 1} of {activeSimulation.hops.length}
            </div>
          </div>

          {/* Current Hop Live Explanation Box */}
          {currentHop && (
            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg font-mono text-xs flex items-start gap-2.5">
              <div className="p-1 rounded bg-sky-950 border border-sky-800 text-sky-400 shrink-0 mt-0.5">
                <Send className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between text-slate-400 text-[10px]">
                  <span>At Node: <strong className="text-sky-300">{currentHop.deviceId}</strong></span>
                  <span>Port: <strong className="text-slate-200">{currentHop.interfaceId}</strong></span>
                  <span>Action: <strong className="uppercase text-emerald-400">{currentHop.action}</strong></span>
                </div>
                <p className="mt-1 text-slate-200">{currentHop.description}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
