import {
  Activity,
  ArrowRight,
  Building,
  Check,
  ChevronDown,
  Layers,
  Network,
  Power,
  Server,
  Terminal,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { CiscoDevice, DeviceInterface, FloorId } from '../../types';
import { CiscoDeviceIcon } from './CiscoDeviceIcon';

interface DeviceConfigDrawerProps {
  device: CiscoDevice | null;
  onClose: () => void;
  onUpdateDevice: (updated: CiscoDevice) => void;
  onOpenCli: (device: CiscoDevice) => void;
  onFocusIn3D?: (floor: FloorId, roomId?: string) => void;
}

export const DeviceConfigDrawer: React.FC<DeviceConfigDrawerProps> = ({
  device,
  onClose,
  onUpdateDevice,
  onOpenCli,
  onFocusIn3D,
}) => {
  if (!device) return null;

  const [hostname, setHostname] = useState(device.hostname);
  const [ipAddress, setIpAddress] = useState(device.ipAddress || '');
  const [defaultGateway, setDefaultGateway] = useState(device.defaultGateway || '');
  const [dnsServer, setDnsServer] = useState(device.dnsServer || '');
  const [selectedVlan, setSelectedVlan] = useState(device.interfaces[0]?.vlanId || 30);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    const updated: CiscoDevice = {
      ...device,
      hostname,
      ipAddress: ipAddress || undefined,
      defaultGateway: defaultGateway || undefined,
      dnsServer: dnsServer || undefined,
      interfaces: device.interfaces.map((intf, idx) => {
        if (idx === 0) {
          return {
            ...intf,
            ipAddress: ipAddress || intf.ipAddress,
            vlanId: selectedVlan,
          };
        }
        return intf;
      }),
    };
    onUpdateDevice(updated);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleTogglePower = () => {
    const nextStatus = device.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    onUpdateDevice({
      ...device,
      status: nextStatus,
    });
  };

  return (
    <div className="fixed top-0 right-0 z-40 w-full sm:w-[460px] h-full bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col font-sans text-slate-100 overflow-hidden backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/80">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-900 rounded-lg border border-slate-800">
            <CiscoDeviceIcon type={device.type} size={32} status={device.status} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">{device.hostname}</h2>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                  device.status === 'ONLINE'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'bg-rose-950 text-rose-300 border border-rose-800'
                }`}
              >
                {device.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">{device.model}</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Quick Actions (CLI & 3D Focus) */}
        <div className="grid grid-cols-2 gap-2">
          {device.isConfigurable ? (
            <button
              onClick={() => onOpenCli(device)}
              className="px-3 py-2 bg-sky-950/80 hover:bg-sky-900 text-sky-300 border border-sky-800 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Terminal className="w-4 h-4 text-sky-400" />
              <span>Open Cisco CLI</span>
            </button>
          ) : (
            <div className="px-3 py-2 bg-slate-800/40 text-slate-500 border border-slate-800 rounded-lg text-xs font-mono text-center flex items-center justify-center">
              No CLI (Endpoint)
            </div>
          )}

          {device.floor !== 'wan' && onFocusIn3D ? (
            <button
              onClick={() => onFocusIn3D(device.floor as FloorId, device.roomId)}
              className="px-3 py-2 bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Building className="w-4 h-4 text-indigo-400" />
              <span>Focus in 3D BIM</span>
            </button>
          ) : (
            <button
              onClick={handleTogglePower}
              className={`px-3 py-2 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                device.status === 'ONLINE'
                  ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800'
                  : 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{device.status === 'ONLINE' ? 'Power Down' : 'Power On'}</span>
            </button>
          )}
        </div>

        {/* Physical 3D Building Association */}
        <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
          <div className="text-[11px] font-mono text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <Building className="w-3.5 h-3.5 text-sky-400" />
            <span>Physical Location in Building</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div>
              <span className="text-slate-500">Floor Level:</span>
              <div className="text-slate-200 font-semibold">{device.floorLabel}</div>
            </div>
            <div>
              <span className="text-slate-500">Room / Zone:</span>
              <div className="text-slate-200 font-semibold">{device.roomId || device.equipmentId || 'WAN'}</div>
            </div>
          </div>
        </div>

        {/* Network Identity & IP Configuration */}
        <div className="space-y-3">
          <div className="text-[11px] font-mono text-slate-400 uppercase font-bold flex items-center gap-1.5">
            <Network className="w-3.5 h-3.5 text-cyan-400" />
            <span>Network IP Settings</span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div>
              <label className="block text-slate-400 mb-1">Hostname:</label>
              <input
                type="text"
                value={hostname}
                onChange={(e) => setHostname(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">IP Address:</label>
              <input
                type="text"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Default Gateway:</label>
              <input
                type="text"
                value={defaultGateway}
                onChange={(e) => setDefaultGateway(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">DNS Server:</label>
              <input
                type="text"
                value={dnsServer}
                onChange={(e) => setDnsServer(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Access VLAN Assignment:</label>
              <select
                value={selectedVlan}
                onChange={(e) => setSelectedVlan(parseInt(e.target.value, 10))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-sky-500 cursor-pointer"
              >
                <option value={10}>VLAN 10 - MANAGEMENT (192.168.10.0/24)</option>
                <option value={20}>VLAN 20 - ADMIN (192.168.20.0/24)</option>
                <option value={30}>VLAN 30 - STAFF (192.168.30.0/24)</option>
                <option value={40}>VLAN 40 - IT_DEPARTMENT (192.168.40.0/24)</option>
                <option value={50}>VLAN 50 - SERVERS (192.168.50.0/24)</option>
                <option value={60}>VLAN 60 - GUEST_WIFI (192.168.60.0/24)</option>
                <option value={99}>VLAN 99 - NATIVE_MGMT (192.168.99.0/24)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Hardware Interfaces Matrix */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-slate-400 uppercase font-bold flex items-center justify-between">
            <span>Hardware Interfaces ({device.interfaces.length})</span>
            <span className="text-[10px] text-slate-500">Auto-Negotiation 1G/10G</span>
          </div>

          <div className="space-y-1.5">
            {device.interfaces.map((intf) => (
              <div
                key={intf.id}
                className="p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-lg text-xs font-mono space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sky-300 font-bold">{intf.name}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      intf.status === 'up'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {intf.status.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-400">
                  <div>Mode: <span className="text-slate-200">{intf.mode}</span></div>
                  <div>VLAN: <span className="text-slate-200">{intf.vlanId || (intf.mode === 'trunk' ? 'All (802.1Q)' : 'None')}</span></div>
                  <div className="truncate col-span-2">MAC: <span className="text-slate-300">{intf.macAddress}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Save Button */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
        <button
          onClick={handleTogglePower}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono flex items-center gap-1.5 cursor-pointer"
        >
          <Power className="w-3.5 h-3.5 text-slate-400" />
          <span>{device.status === 'ONLINE' ? 'Turn Off' : 'Turn On'}</span>
        </button>

        <button
          onClick={handleSave}
          className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 cursor-pointer shadow-lg transition-colors"
        >
          {isSaved ? <Check className="w-3.5 h-3.5" /> : null}
          <span>{isSaved ? 'Saved!' : 'Save Configuration'}</span>
        </button>
      </div>
    </div>
  );
};
