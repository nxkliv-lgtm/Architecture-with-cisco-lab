import {
  Activity,
  AlertTriangle,
  ArrowDownUp,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
  Globe,
  HardDrive,
  Layers,
  Network,
  Radio,
  Server,
  Shield,
  Wifi,
} from 'lucide-react';
import React, { useState } from 'react';
import { ENTERPRISE_VLANS } from '../../data/ciscoNetworkData';
import { CiscoDevice, NetworkConnection } from '../../types';
import { exportVlanSubnetMatrixCsv, exportVlanSubnetMatrixExcel } from '../../utils/excelExport';

interface MonitoringDashboardProps {
  devices: CiscoDevice[];
  connections: NetworkConnection[];
  onSelectDevice: (deviceId: string) => void;
  onOpenCli: (device: CiscoDevice) => void;
}

export const MonitoringDashboard: React.FC<MonitoringDashboardProps> = ({
  devices,
  connections,
  onSelectDevice,
  onOpenCli,
}) => {
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const onlineCount = devices.filter((d) => d.status === 'ONLINE').length;
  const offlineCount = devices.filter((d) => d.status === 'OFFLINE').length;
  const activeLinksCount = connections.filter((c) => c.status === 'active').length;
  const totalBwMbps = connections.reduce((acc, c) => acc + c.bandwidthMbps, 0);

  const servers = devices.filter((d) => d.type === 'server');
  const switches = devices.filter((d) => d.type === 'switch' || d.type === 'core_switch');
  const routers = devices.filter((d) => d.type === 'router' || d.type === 'firewall');

  const handleExportExcel = () => {
    const filename = exportVlanSubnetMatrixExcel(ENTERPRISE_VLANS, devices, connections);
    setExportStatus(`Exported ${filename}`);
    setTimeout(() => setExportStatus(null), 3000);
  };

  const handleExportCsv = () => {
    const filename = exportVlanSubnetMatrixCsv(ENTERPRISE_VLANS);
    setExportStatus(`Exported ${filename}`);
    setTimeout(() => setExportStatus(null), 3000);
  };

  return (
    <div className="w-full h-full overflow-y-auto bg-slate-950 p-6 space-y-6 font-sans text-slate-100">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Enterprise Network Operations Center (NOC)
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Real-time Cisco Infrastructure Telemetry · 3-Story Headquarters & Underground MDF
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <div className="px-2.5 py-1 bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 rounded-lg flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>All Systems Nominal</span>
          </div>
          <div className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg">
            Polling: 1s
          </div>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 font-mono">
        <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">Total Devices</div>
          <div className="text-2xl font-bold text-white tabular-nums">{devices.length}</div>
          <div className="text-[10px] text-slate-500">Cisco Enterprise Stack</div>
        </div>

        <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">Online Nodes</div>
          <div className="text-2xl font-bold text-emerald-400 tabular-nums">{onlineCount}</div>
          <div className="text-[10px] text-emerald-500/80">100% Up Uptime</div>
        </div>

        <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">Active Links</div>
          <div className="text-2xl font-bold text-sky-400 tabular-nums">{activeLinksCount}</div>
          <div className="text-[10px] text-sky-500/80">Fiber + Cat6A Trunks</div>
        </div>

        <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">VLAN Count</div>
          <div className="text-2xl font-bold text-indigo-400 tabular-nums">{ENTERPRISE_VLANS.length}</div>
          <div className="text-[10px] text-indigo-500/80">Segmented 802.1Q</div>
        </div>

        <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">MDF Servers</div>
          <div className="text-2xl font-bold text-emerald-400 tabular-nums">{servers.length}</div>
          <div className="text-[10px] text-emerald-500/80">DHCP / DNS / Web / NAS</div>
        </div>

        <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">Core Capacity</div>
          <div className="text-2xl font-bold text-amber-400 tabular-nums">40 Gbps</div>
          <div className="text-[10px] text-amber-500/80">Optical Riser Trunks</div>
        </div>

        <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">Active Alerts</div>
          <div className="text-2xl font-bold text-slate-300 tabular-nums">0</div>
          <div className="text-[10px] text-slate-500">Zero Critical Faults</div>
        </div>
      </div>

      {/* Main 2-Column Split: VLANs Allocation & Server Farm Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* VLAN Configuration & IP Addressing Table */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <h2 className="font-bold text-white text-sm">VLAN Structure & Subnet Matrix</h2>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                · 802.1Q Trunked
              </span>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs">
              <button
                onClick={handleExportExcel}
                className="px-2.5 py-1 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-sm"
                title="Export VLAN Structure, Subnet Matrix, Device IPs & Wiring Matrix to Microsoft Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Export Excel (.xlsx)</span>
              </button>
              <button
                onClick={handleExportCsv}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                title="Export VLAN Structure & Subnet Matrix as CSV"
              >
                <Download className="w-3 h-3" />
                <span>.csv</span>
              </button>
            </div>
          </div>

          {exportStatus && (
            <div className="px-3 py-1.5 bg-emerald-950/80 border border-emerald-800 rounded-lg text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{exportStatus}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                  <th className="pb-2">VLAN</th>
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Subnet</th>
                  <th className="pb-2">Gateway (SVI)</th>
                  <th className="pb-2">DHCP Pool</th>
                  <th className="pb-2">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {ENTERPRISE_VLANS.map((vlan) => (
                  <tr key={vlan.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2 text-sky-400 font-bold whitespace-nowrap">VLAN {vlan.id}</td>
                    <td className="py-2 text-slate-200 font-semibold whitespace-nowrap">{vlan.name}</td>
                    <td className="py-2 text-slate-300 whitespace-nowrap">{vlan.network}</td>
                    <td className="py-2 text-slate-300 whitespace-nowrap">{vlan.gateway}</td>
                    <td className="py-2 text-slate-400 text-[11px] whitespace-nowrap">
                      {vlan.dhcpPool ? `${vlan.dhcpPool.startIp} – ${vlan.dhcpPool.endIp.split('.').pop()}` : 'Static'}
                    </td>
                    <td className="py-2 text-slate-400 text-[11px] max-w-[160px] truncate">
                      {vlan.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Server Farm & Services Status */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              <h2 className="font-bold text-white text-sm">Basement MDF Server Status</h2>
            </div>
            <span className="text-[11px] font-mono text-emerald-400">VLAN 50 Dedicated</span>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            {servers.map((srv) => (
              <div
                key={srv.id}
                onClick={() => onSelectDevice(srv.id)}
                className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg flex items-center justify-between hover:border-slate-700 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-emerald-400">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white">{srv.name}</div>
                    <div className="text-[11px] text-slate-400">
                      IP: {srv.ipAddress} · Gateway: {srv.defaultGateway}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                    ONLINE
                  </span>
                  <div className="text-[10px] text-slate-500 mt-1">{srv.model}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Switch & Routing Infrastructure Status */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-indigo-400" />
            <h2 className="font-bold text-white text-sm">Cisco Switching & Routing Topology Health</h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Click device to open CLI</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
          {[...routers, ...switches].map((dev) => (
            <div
              key={dev.id}
              onClick={() => onOpenCli(dev)}
              className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg hover:border-sky-500/60 cursor-pointer transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sky-400 group-hover:text-sky-300">
                  {dev.hostname}
                </span>
                <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {dev.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-300">{dev.model}</div>
              <div className="text-[10px] text-slate-400">
                Location: <strong className="text-slate-200">{dev.floorLabel}</strong>
              </div>
              <div className="text-[10px] text-slate-400">
                Ports: <strong className="text-slate-200">{dev.interfaces.length} interfaces</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
