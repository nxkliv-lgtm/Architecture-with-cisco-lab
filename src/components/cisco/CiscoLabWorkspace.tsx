import {
  Activity,
  Award,
  BookOpen,
  Box,
  Cpu,
  Download,
  GraduationCap,
  Layers,
  Maximize2,
  Network,
  Plus,
  Radio,
  RotateCcw,
  Send,
  Server,
  Share2,
  Split,
  Terminal as TerminalIcon,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import {
  INITIAL_CISCO_DEVICES,
  INITIAL_CONNECTIONS,
} from '../../data/ciscoNetworkData';
import {
  CableType,
  CiscoDevice,
  FloorId,
  NetworkConnection,
  PacketSimulationEvent,
} from '../../types';
import { CiscoCliTerminal } from './CiscoCliTerminal';
import { DeviceConfigDrawer } from './DeviceConfigDrawer';
import { DevicePalette } from './DevicePalette';
import { LearningPracticeLab } from './LearningPracticeLab';
import { MonitoringDashboard } from './MonitoringDashboard';
import { NetworkTopologyCanvas } from './NetworkTopologyCanvas';
import { PacketSimulationDock } from './PacketSimulationDock';
import { PacketTracerExportModal } from './PacketTracerExportModal';

export type CiscoLabSubTab =
  | 'topology'
  | 'cli'
  | 'config'
  | 'simulation'
  | 'monitoring'
  | 'learning';

interface CiscoLabWorkspaceProps {
  onFocusIn3D?: (floor: FloorId, roomId?: string) => void;
  highlightedFloor?: string;
  highlightedRoomId?: string;
  onSelectPhysicalEntity?: (roomOrEquipId: string) => void;
}

export const CiscoLabWorkspace: React.FC<CiscoLabWorkspaceProps> = ({
  onFocusIn3D,
  highlightedFloor,
  highlightedRoomId,
  onSelectPhysicalEntity,
}) => {
  // Network Data State
  const [devices, setDevices] = useState<CiscoDevice[]>(INITIAL_CISCO_DEVICES);
  const [connections, setConnections] = useState<NetworkConnection[]>(INITIAL_CONNECTIONS);

  // Active view
  const [activeSubTab, setActiveSubTab] = useState<CiscoLabSubTab>('topology');

  // Selected device
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('CORE-SWITCH');

  // Drawers and Modals
  const [isConfigDrawerOpen, setIsConfigDrawerOpen] = useState<boolean>(false);
  const [isDevicePaletteOpen, setIsDevicePaletteOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isSimulationDockOpen, setIsSimulationDockOpen] = useState<boolean>(false);

  // Simulation State
  const [activeSimulation, setActiveSimulation] = useState<PacketSimulationEvent | null>(null);
  const [simulationStepIndex, setSimulationStepIndex] = useState<number>(0);

  const selectedDevice =
    devices.find((d) => d.id === selectedDeviceId) || devices[0];

  // Device Position Update (Drag & Drop)
  const handleUpdateDevicePosition = (deviceId: string, x: number, y: number) => {
    setDevices((prev) =>
      prev.map((d) => (d.id === deviceId ? { ...d, canvasX: x, canvasY: y } : d))
    );
  };

  // Add new device
  const handleAddDevice = (newDeviceData: Omit<CiscoDevice, 'id' | 'canvasX' | 'canvasY'>) => {
    const newId = `DEV-${Date.now()}`;
    const newDevice: CiscoDevice = {
      ...newDeviceData,
      id: newId,
      canvasX: 700 + Math.floor(Math.random() * 80 - 40),
      canvasY: 760 + Math.floor(Math.random() * 40 - 20),
    };
    setDevices((prev) => [...prev, newDevice]);
    setSelectedDeviceId(newId);
  };

  // Delete device
  const handleDeleteDevice = (deviceId: string) => {
    if (window.confirm(`Delete device ${deviceId} from network?`)) {
      setDevices((prev) => prev.filter((d) => d.id !== deviceId));
      setConnections((prev) =>
        prev.filter((c) => c.fromDeviceId !== deviceId && c.toDeviceId !== deviceId)
      );
      if (selectedDeviceId === deviceId) {
        setSelectedDeviceId('CORE-SWITCH');
      }
    }
  };

  // Add connection
  const handleAddConnection = (fromId: string, toId: string, cableType: CableType) => {
    const newConn: NetworkConnection = {
      id: `link-${Date.now()}`,
      fromDeviceId: fromId,
      fromInterfaceId: 'Gi0/1',
      toDeviceId: toId,
      toInterfaceId: 'Fa0/1',
      cableType,
      status: 'active',
      bandwidthMbps: cableType === 'fiber_om4' ? 10000 : 1000,
    };
    setConnections((prev) => [...prev, newConn]);
  };

  // Delete connection
  const handleDeleteConnection = (connId: string) => {
    setConnections((prev) => prev.filter((c) => c.id !== connId));
  };

  // Update single device
  const handleUpdateDevice = (updated: CiscoDevice) => {
    setDevices((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  // Reset entire lab
  const handleResetToDefaults = () => {
    if (window.confirm('Reset all network equipment, VLANs, and cables to initial defaults?')) {
      setDevices(INITIAL_CISCO_DEVICES);
      setConnections(INITIAL_CONNECTIONS);
      setActiveSimulation(null);
      setSimulationStepIndex(0);
      setSelectedDeviceId('CORE-SWITCH');
    }
  };

  // Quick select device with bidirectional 3D focus
  const handleSelectDevice = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    const dev = devices.find((d) => d.id === deviceId);
    if (dev) {
      if (dev.roomId && onSelectPhysicalEntity) {
        onSelectPhysicalEntity(dev.roomId);
      } else if (dev.equipmentId && onSelectPhysicalEntity) {
        onSelectPhysicalEntity(dev.equipmentId);
      }
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-950 font-sans text-slate-100 overflow-hidden select-none">
      {/* Cisco Lab Sub-Navigation Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 shrink-0 font-mono text-xs">
        {/* Lab Sub-tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('topology')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeSubTab === 'topology'
                ? 'bg-sky-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Network Topology</span>
          </button>

          <button
            onClick={() => setActiveSubTab('cli')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeSubTab === 'cli'
                ? 'bg-sky-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <TerminalIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cisco CLI Terminal</span>
          </button>

          <button
            onClick={() => {
              setIsConfigDrawerOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Device Config</span>
          </button>

          <button
            onClick={() => {
              setActiveSubTab('topology');
              setIsSimulationDockOpen(true);
            }}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              isSimulationDockOpen
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            <span>Packet Simulation</span>
          </button>

          <button
            onClick={() => setActiveSubTab('monitoring')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeSubTab === 'monitoring'
                ? 'bg-sky-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Server className="w-3.5 h-3.5 text-indigo-400" />
            <span>Monitoring NOC</span>
          </button>

          <button
            onClick={() => setActiveSubTab('learning')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeSubTab === 'learning'
                ? 'bg-sky-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
            <span>CCNA Practice Labs</span>
          </button>
        </div>

        {/* Global Lab Utility Tools */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDevicePaletteOpen((prev) => !prev)}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Add Cisco hardware to canvas"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Device</span>
          </button>

          <button
            onClick={() => setIsExportModalOpen(true)}
            className="px-2.5 py-1.5 bg-emerald-950/90 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/80 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Download Cisco IOS scripts & Packet Tracer guide"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Packet Tracer Export</span>
          </button>

          <button
            onClick={handleResetToDefaults}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg border border-slate-700 cursor-pointer transition-colors"
            title="Reset Lab to Factory State"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Lab Viewport Area */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        {activeSubTab === 'topology' && (
          <NetworkTopologyCanvas
            devices={devices}
            connections={connections}
            selectedDeviceId={selectedDeviceId}
            onSelectDevice={handleSelectDevice}
            onOpenDeviceConfig={(dev) => {
              setSelectedDeviceId(dev.id);
              setIsConfigDrawerOpen(true);
            }}
            onOpenCli={(dev) => {
              setSelectedDeviceId(dev.id);
              setActiveSubTab('cli');
            }}
            onUpdateDevicePosition={handleUpdateDevicePosition}
            onAddConnection={handleAddConnection}
            onDeleteDevice={handleDeleteDevice}
            onDeleteConnection={handleDeleteConnection}
            activeSimulation={activeSimulation}
            simulationStepIndex={simulationStepIndex}
            highlightedFloor={highlightedFloor}
            highlightedRoomId={highlightedRoomId}
          />
        )}

        {activeSubTab === 'cli' && (
          <div className="w-full h-full p-4 bg-slate-950">
            <CiscoCliTerminal
              device={selectedDevice}
              allDevices={devices}
              onUpdateDevice={handleUpdateDevice}
              onSelectOtherDevice={setSelectedDeviceId}
            />
          </div>
        )}

        {activeSubTab === 'monitoring' && (
          <MonitoringDashboard
            devices={devices}
            connections={connections}
            onSelectDevice={handleSelectDevice}
            onOpenCli={(dev) => {
              setSelectedDeviceId(dev.id);
              setActiveSubTab('cli');
            }}
          />
        )}

        {activeSubTab === 'learning' && (
          <LearningPracticeLab
            devices={devices}
            onOpenCliForDevice={(host) => {
              const target = devices.find((d) => d.hostname === host);
              if (target) {
                setSelectedDeviceId(target.id);
                setActiveSubTab('cli');
              }
            }}
            onResetToDefault={handleResetToDefaults}
          />
        )}

        {/* Floating Device Palette */}
        <DevicePalette
          isOpen={isDevicePaletteOpen}
          onClose={() => setIsDevicePaletteOpen(false)}
          onAddDevice={handleAddDevice}
        />

        {/* Floating Packet Simulation Dock */}
        <PacketSimulationDock
          devices={devices}
          connections={connections}
          activeSimulation={activeSimulation}
          onSetSimulation={setActiveSimulation}
          simulationStepIndex={simulationStepIndex}
          onSetStepIndex={setSimulationStepIndex}
          isOpen={isSimulationDockOpen}
          onClose={() => setIsSimulationDockOpen(false)}
        />
      </div>

      {/* Device Config Drawer */}
      {isConfigDrawerOpen && (
        <DeviceConfigDrawer
          device={selectedDevice}
          onClose={() => setIsConfigDrawerOpen(false)}
          onUpdateDevice={handleUpdateDevice}
          onOpenCli={(dev) => {
            setIsConfigDrawerOpen(false);
            setSelectedDeviceId(dev.id);
            setActiveSubTab('cli');
          }}
          onFocusIn3D={onFocusIn3D}
        />
      )}

      {/* Packet Tracer Export Modal */}
      <PacketTracerExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        devices={devices}
        connections={connections}
      />
    </div>
  );
};
