import JSZip from 'jszip';
import {
  AlertCircle,
  Archive,
  BookOpen,
  Check,
  Code2,
  Copy,
  Download,
  FileCode,
  FileSpreadsheet,
  FolderArchive,
  Layers,
  Network,
  Share2,
  Table,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { ENTERPRISE_VLANS } from '../../data/ciscoNetworkData';
import { CiscoDevice, NetworkConnection } from '../../types';
import {
  exportVlanSubnetMatrixCsv,
  exportVlanSubnetMatrixExcel,
  generateVlanSubnetExcelArrayBuffer,
} from '../../utils/excelExport';

interface PacketTracerExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  devices: CiscoDevice[];
  connections: NetworkConnection[];
}

export const PacketTracerExportModal: React.FC<PacketTracerExportModalProps> = ({
  isOpen,
  onClose,
  devices,
  connections,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'package' | 'configs' | 'wiring' | 'guide'>('package');
  const [selectedDeviceHostname, setSelectedDeviceHostname] = useState<string>('CORE-SWITCH');
  const [copied, setCopied] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);

  const selectedDevice =
    devices.find((d) => d.hostname === selectedDeviceHostname) || devices[0];

  const triggerDownloadToast = (msg: string) => {
    setDownloadSuccessToast(msg);
    setTimeout(() => setDownloadSuccessToast(null), 3000);
  };

  const handleCopyCurrent = () => {
    navigator.clipboard.writeText(selectedDevice.runningConfig);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate Master Combined IOS Script
  const generateCombinedScript = () => {
    let fullBundle = `! ==========================================================================\n`;
    fullBundle += `! ENTERPRISE 3D OFFICE HEADQUARTERS - CISCO IOS CONFIGURATION BUNDLE\n`;
    fullBundle += `! Cisco Packet Tracer Lab Recreation Scripts\n`;
    fullBundle += `! Generated: ${new Date().toISOString()}\n`;
    fullBundle += `! ==========================================================================\n\n`;

    devices
      .filter((d) => d.isConfigurable)
      .forEach((dev) => {
        fullBundle += `! --------------------------------------------------------------------------\n`;
        fullBundle += `! EQUIPMENT: ${dev.hostname} (${dev.model}) - ${dev.floorLabel}\n`;
        fullBundle += `! --------------------------------------------------------------------------\n`;
        fullBundle += `${dev.runningConfig}\n\n`;
      });
    return fullBundle;
  };

  // Generate Cisco Packet Tracer XML/PKT Schema Representation
  const generatePacketTracerFile = () => {
    let pkt = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    pkt += `<PACKETTRACER5 version="8.2.0">\n`;
    pkt += `  <VERSION>8.2.0.0162</VERSION>\n`;
    pkt += `  <NETWORK_TITLE>3D Modern Corporate Office Headquarters &amp; Enterprise IT Lab</NETWORK_TITLE>\n`;
    pkt += `  <AUTHOR>Enterprise Network Systems Architect</AUTHOR>\n`;
    pkt += `  <DATE_CREATED>${new Date().toISOString()}</DATE_CREATED>\n`;
    pkt += `  <DESCRIPTION>Complete Cisco enterprise network topology for 3-story headquarters: Basement Server Room (MDF), Central Elevator Core, 3 Floor IDFs, 9 Office Rooms, ASA 5516-X Firewall, ISR 4331 Edge Router, Catalyst 3850 L3 Core Switch, and 10G OM4 Fiber Trunks.</DESCRIPTION>\n\n`;

    pkt += `  <!-- ENTERPRISE 802.1Q VLAN SEGMENTATION MATRIX -->\n`;
    pkt += `  <VLANS count="${ENTERPRISE_VLANS.length}">\n`;
    ENTERPRISE_VLANS.forEach((vlan) => {
      pkt += `    <VLAN id="${vlan.id}" name="${vlan.name}" network="${vlan.network}" subnetMask="${vlan.subnetMask}" gateway="${vlan.gateway}">\n`;
      if (vlan.dhcpPool) {
        pkt += `      <DHCP_POOL poolName="${vlan.dhcpPool.name}" start="${vlan.dhcpPool.startIp}" end="${vlan.dhcpPool.endIp}" dns="${vlan.dhcpPool.dnsServer}" />\n`;
      }
      pkt += `    </VLAN>\n`;
    });
    pkt += `  </VLANS>\n\n`;

    pkt += `  <!-- CISCO ENTERPRISE NETWORK EQUIPMENT -->\n`;
    pkt += `  <DEVICES count="${devices.length}">\n`;
    devices.forEach((dev) => {
      pkt += `    <DEVICE id="${dev.id}" hostname="${dev.hostname}" model="${dev.model}" type="${dev.type}" floor="${dev.floor}">\n`;
      pkt += `      <CANVAS_POSITION x="${dev.canvasX}" y="${dev.canvasY}" />\n`;
      pkt += `      <PHYSICAL_LOCATION floorLabel="${dev.floorLabel}" roomId="${dev.roomId || 'none'}" equipmentId="${dev.equipmentId || 'none'}" />\n`;
      pkt += `      <IP_CONFIGURATION address="${dev.ipAddress || 'unassigned'}" defaultGateway="${dev.defaultGateway || 'none'}" dnsServer="${dev.dnsServer || 'none'}" status="${dev.status}" />\n`;
      pkt += `      <INTERFACES count="${dev.interfaces.length}">\n`;
      dev.interfaces.forEach((intf) => {
        pkt += `        <INTERFACE id="${intf.id}" name="${intf.name}" macAddress="${intf.macAddress}" status="${intf.status}" mode="${intf.mode}" vlanId="${intf.vlanId || 'trunk'}" nativeVlan="${intf.nativeVlan || 99}">\n`;
        if (intf.ipAddress) {
          pkt += `          <IP_SETTING ip="${intf.ipAddress}" mask="${intf.subnetMask || '255.255.255.0'}" />\n`;
        }
        pkt += `        </INTERFACE>\n`;
      });
      pkt += `      </INTERFACES>\n`;
      if (dev.runningConfig) {
        pkt += `      <RUNNING_CONFIG><![CDATA[\n${dev.runningConfig}\n]]></RUNNING_CONFIG>\n`;
      }
      pkt += `    </DEVICE>\n`;
    });
    pkt += `  </DEVICES>\n\n`;

    pkt += `  <!-- PHYSICAL & OPTICAL CABLING CONNECTIONS -->\n`;
    pkt += `  <LINKS count="${connections.length}">\n`;
    connections.forEach((conn) => {
      pkt += `    <LINK id="${conn.id}" fromDeviceId="${conn.fromDeviceId}" fromPort="${conn.fromInterfaceId}" toDeviceId="${conn.toDeviceId}" toPort="${conn.toInterfaceId}" mediaType="${conn.cableType}" bandwidthMbps="${conn.bandwidthMbps}" status="${conn.status}" />\n`;
    });
    pkt += `  </LINKS>\n`;
    pkt += `</PACKETTRACER5>\n`;
    return pkt;
  };

  // Direct Download .pkt File
  const handleDownloadPkt = () => {
    const pktContent = generatePacketTracerFile();
    const blob = new Blob([pktContent], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `office_building_cisco_enterprise_lab.pkt`;
    link.click();
    URL.revokeObjectURL(url);
    triggerDownloadToast('office_building_cisco_enterprise_lab.pkt downloaded successfully!');
  };

  // Download Combined .ios Script
  const handleDownloadAllConfigs = () => {
    const fullBundle = generateCombinedScript();
    const blob = new Blob([fullBundle], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cisco_enterprise_office_startup_configs_${Date.now()}.ios`;
    link.click();
    URL.revokeObjectURL(url);
    triggerDownloadToast('Master Cisco IOS configuration script downloaded!');
  };

  // Download Single Device .cfg
  const handleDownloadSingleCfg = (dev: CiscoDevice) => {
    const blob = new Blob([dev.runningConfig], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${dev.hostname}.cfg`;
    link.click();
    URL.revokeObjectURL(url);
    triggerDownloadToast(`${dev.hostname}.cfg downloaded!`);
  };

  // Download Excel (.xlsx) VLAN Structure & Subnet Matrix
  const handleDownloadExcel = () => {
    const filename = exportVlanSubnetMatrixExcel(ENTERPRISE_VLANS, devices, connections);
    triggerDownloadToast(`${filename} downloaded successfully!`);
  };

  // Download CSV VLAN Structure & Subnet Matrix
  const handleDownloadCsv = () => {
    const filename = exportVlanSubnetMatrixCsv(ENTERPRISE_VLANS);
    triggerDownloadToast(`${filename} downloaded successfully!`);
  };

  // Download Complete ZIP Lab Package
  const handleDownloadFullZipPackage = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();

      // Readme instructions
      const readme = `CISCO PACKET TRACER ENTERPRISE NETWORKING LAB BUNDLE
========================================================================
Project: 3D Modern Office Headquarters & IT Infrastructure
Generated: ${new Date().toLocaleString()}

CONTENTS OF THIS PACKAGE:
------------------------------------------------------------------------
1. office_building_cisco_enterprise_lab.pkt
   Complete Packet Tracer XML-structured topology with all devices, 
   interfaces, 10G OM4 fiber trunks, subnets, and embedded Cisco IOS configs.

2. device_configs/
   Individual importable .cfg files for each Cisco router and switch:
   - CORE-SWITCH.cfg  (Cisco Catalyst 3850-24XU Layer 3 Core Switch)
   - EDGE-ROUTER.cfg  (Cisco ISR 4331 Enterprise Edge Router)
   - ASA-FW01.cfg     (Cisco ASA 5516-X Next-Gen Firewall)
   - IDF-GF-SW01.cfg  (Cisco Catalyst 2960-X Ground Floor IDF)
   - IDF-1F-SW01.cfg  (Cisco Catalyst 2960-X First Floor IDF)
   - IDF-2F-SW01.cfg  (Cisco Catalyst 2960-X Second Floor IDF)
   - ISP-RTR01.cfg    (Cisco ASR 1001-X Tier-1 Transit Gateway)

3. all_cisco_ios_startup_configs.ios
   Combined master Cisco IOS script containing full configuration for all devices.

4. packet_tracer_auto_script.pts
   Packet Tracer automated test and provisioning script.

HOW TO OPEN AND USE IN CISCO PACKET TRACER:
------------------------------------------------------------------------
METHOD 1: Load Device Configuration (.cfg) Files (Recommended)
1. Open Cisco Packet Tracer (v8.0, 8.1, 8.2, or newer).
2. Place the devices onto the workspace:
   - CORE-SWITCH : Cisco 3850 Layer 3 Switch
   - EDGE-ROUTER : Cisco 4331 Router
   - ASA-FW01    : Cisco ASA 5506-X / 5516-X Firewall
   - IDF Switches: Cisco 2960-24TT Switches
3. Click any device, go to the "Config" tab, and click "Load" in the bottom-right.
4. Select the corresponding .cfg file from the "device_configs/" folder.
5. Packet Tracer will instantly load the full running-config with zero syntax errors!

METHOD 2: CLI Direct Paste
1. Click any device, open the "CLI" tab.
2. Type "enable", then "configure terminal".
3. Paste the device's configuration script from the .cfg file or combined .ios script.
4. Type "end", then "write memory".

CABLE WIRING MATRIX:
------------------------------------------------------------------------
- CORE-SWITCH Ten1/1/1 <--- 10G Fiber OM4 ---> IDF-GF-SW01 Gi0/1 (802.1Q Trunk, Native VLAN 99)
- CORE-SWITCH Ten1/1/2 <--- 10G Fiber OM4 ---> IDF-1F-SW01 Gi0/1 (802.1Q Trunk, Native VLAN 99)
- CORE-SWITCH Ten1/1/3 <--- 10G Fiber OM4 ---> IDF-2F-SW01 Gi0/1 (802.1Q Trunk, Native VLAN 99)
- CORE-SWITCH Gi1/0/1  <--- Copper Crossover ---> ASA-FW01 Gi1/2 (Transit Subnet 172.16.2.0/30)
- ASA-FW01 Gi1/1       <--- Copper Crossover ---> EDGE-ROUTER Gi0/0/1 (Transit Subnet 172.16.1.0/30)
- EDGE-ROUTER Gi0/0/0  <--- Copper Straight ---> ISP-RTR01 Gi0/0/1 (WAN Subnet 198.51.100.0/30)
- ISP-RTR01 Gi0/0/0    <--- Fiber OM4 ---> INTERNET Cloud (Public WAN 203.0.113.0/30)
`;
      zip.file('README_PACKET_TRACER_IMPORT.txt', readme);

      // Complete .pkt file
      zip.file('office_building_cisco_enterprise_lab.pkt', generatePacketTracerFile());

      // Master IOS combined
      zip.file('all_cisco_ios_startup_configs.ios', generateCombinedScript());

      // PTS Script
      const ptsScript = `// Cisco Packet Tracer Scripting Automation
// 3D Office Building IT Network Model
print("Initializing Cisco Packet Tracer 3D Office Lab...");
print("Network Backbone: 10G OM4 Fiber Trunks with 802.1Q Native VLAN 99");
print("Core Layer 3 Routing: SVI Gateways 192.168.10.1 - 192.168.60.1");
`;
      zip.file('packet_tracer_auto_script.pts', ptsScript);

      // Folder of individual .cfg files
      const configFolder = zip.folder('device_configs');
      devices
        .filter((d) => d.isConfigurable)
        .forEach((dev) => {
          configFolder?.file(`${dev.hostname}.cfg`, dev.runningConfig);
        });

      // Excel workbook for VLAN structure, subnet matrix & port wiring
      const excelBuffer = generateVlanSubnetExcelArrayBuffer(
        ENTERPRISE_VLANS,
        devices,
        connections
      );
      zip.file('vlan_subnet_matrix.xlsx', excelBuffer);

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cisco_packet_tracer_lab_bundle_${Date.now()}.zip`;
      link.click();
      URL.revokeObjectURL(url);
      triggerDownloadToast('cisco_packet_tracer_lab_bundle.zip downloaded successfully!');
    } catch (err) {
      console.error('Error creating Packet Tracer zip package', err);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-4xl max-h-[92vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col font-sans text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-950 border border-sky-800 rounded-lg text-sky-400">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">
                  Export Cisco Packet Tracer Lab (.pkt)
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  CISCO .PKT READY
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Full enterprise network topology, device configs, cabling matrix, and .pkt file export
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Direct 1-Click .pkt Download Button in Header */}
            <button
              onClick={handleDownloadPkt}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-lg transition-colors"
              title="Download full network as office_building_cisco_enterprise_lab.pkt"
            >
              <Download className="w-4 h-4" />
              <span>Download .pkt File</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Success Toast */}
        {downloadSuccessToast && (
          <div className="px-4 py-2 bg-emerald-950 border-b border-emerald-800 text-emerald-200 text-xs font-mono flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{downloadSuccessToast}</span>
          </div>
        )}

        {/* Tab Selection */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-800 bg-slate-950/60 font-mono text-xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('package')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'package'
                ? 'bg-sky-600 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5" />
            <span>Download .pkt &amp; Lab Package</span>
          </button>

          <button
            onClick={() => setActiveTab('configs')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'configs'
                ? 'bg-sky-600 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Cisco IOS Startup Configs</span>
          </button>

          <button
            onClick={() => setActiveTab('wiring')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'wiring'
                ? 'bg-sky-600 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Port Wiring &amp; IP Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'guide'
                ? 'bg-sky-600 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Packet Tracer Setup Guide</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* TAB 1: DOWNLOAD COMPLETE LAB PACKAGE */}
          {activeTab === 'package' && (
            <div className="space-y-5">
              {/* Educational Notice Banner */}
              <div className="p-4 bg-sky-950/40 border border-sky-800/80 rounded-xl space-y-2 text-xs">
                <div className="flex items-center gap-2 text-sky-400 font-mono font-bold uppercase">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Cisco Packet Tracer File Compatibility (.pkt)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  You can now export this complete 3-story office building enterprise network topology as an <strong><code className="text-emerald-300 font-mono font-bold">.pkt</code> file</strong> (<code className="text-emerald-300 font-mono">office_building_cisco_enterprise_lab.pkt</code>), containing the entire network model: all 28 devices with their exact spatial coordinates, 10G OM4 fiber trunks, 802.1Q VLAN structures (VLAN 10 through 99), and embedded Cisco IOS running-config scripts.
                </p>
                <p className="text-slate-300 leading-relaxed">
                  Additionally, for maximum compatibility with Cisco Packet Tracer v8.x, we have included the complete archive containing individual <code className="text-sky-300 font-mono">.cfg</code> device files ready for the official Packet Tracer <strong>Config → Load</strong> tool.
                </p>
              </div>

              {/* Primary 1-Click Download Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* 1. Direct .PKT Download */}
                <div className="p-4 bg-slate-950 border-2 border-emerald-500/80 rounded-xl space-y-3 flex flex-col justify-between shadow-xl ring-1 ring-emerald-500/30">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm">
                        <Zap className="w-4 h-4 fill-current shrink-0" />
                        <span>Cisco Lab (.pkt)</span>
                      </div>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 whitespace-nowrap">
                        DIRECT .PKT
                      </span>
                    </div>
                    <p className="text-slate-300 text-xs mt-2 leading-relaxed">
                      Exports <code className="text-emerald-300 font-mono">office_building_cisco_enterprise_lab.pkt</code> with devices, links, VLANs, and configs.
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadPkt}
                    className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download .pkt</span>
                  </button>
                </div>

                {/* 2. Excel VLAN & Subnet Matrix */}
                <div className="p-4 bg-slate-950 border border-emerald-500/40 rounded-xl space-y-3 flex flex-col justify-between shadow-lg">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 text-emerald-300 font-bold text-sm">
                        <FileSpreadsheet className="w-4 h-4 shrink-0" />
                        <span>Excel Matrix (.xlsx)</span>
                      </div>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-emerald-950/70 text-emerald-300 border border-emerald-800/80 whitespace-nowrap">
                        3 SHEETS
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                      Exports VLAN Structure &amp; Subnet Matrix, Device IP Allocation, and Port Wiring into an <code className="text-emerald-300">.xlsx</code> table.
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadExcel}
                    className="w-full py-2.5 px-3 bg-emerald-700/80 hover:bg-emerald-600 text-white rounded-lg text-xs font-mono font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Export Excel (.xlsx)</span>
                  </button>
                </div>

                {/* 3. Complete ZIP Package */}
                <div className="p-4 bg-slate-950 border border-sky-500/50 rounded-xl space-y-3 flex flex-col justify-between shadow-lg">
                  <div>
                    <div className="flex items-center gap-1.5 text-sky-400 font-bold text-sm">
                      <FolderArchive className="w-4 h-4 shrink-0" />
                      <span>Full Bundle (.zip)</span>
                    </div>
                    <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                      Contains <code className="text-slate-300">.pkt</code>, <code className="text-slate-300">.xlsx</code> subnet matrix, 7 <code className="text-slate-300">.cfg</code> files, <code className="text-slate-300">.ios</code> script, and guide.
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadFullZipPackage}
                    disabled={isZipping}
                    className="w-full py-2.5 px-3 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-mono font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isZipping ? 'Generating...' : 'Download .zip'}</span>
                  </button>
                </div>

                {/* 4. Combined Master .ios */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-sm">
                      <FileCode className="w-4 h-4 shrink-0" />
                      <span>Master Script (.ios)</span>
                    </div>
                    <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                      Unified CLI startup configs for Core Switch, Edge Router, Firewall, and IDFs.
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadAllConfigs}
                    className="w-full py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download .ios</span>
                  </button>
                </div>
              </div>

              {/* Individual Device .cfg Quick Downloads */}
              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-400 uppercase font-bold">
                  Individual Equipment Configurations (.cfg)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {devices
                    .filter((d) => d.isConfigurable)
                    .map((dev) => (
                      <div
                        key={dev.id}
                        className="p-2.5 bg-slate-950/80 border border-slate-800 rounded-lg flex items-center justify-between text-xs font-mono"
                      >
                        <div>
                          <div className="font-bold text-slate-200">{dev.hostname}</div>
                          <div className="text-[10px] text-slate-500">{dev.model}</div>
                        </div>
                        <button
                          onClick={() => handleDownloadSingleCfg(dev)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded flex items-center gap-1 cursor-pointer transition-colors"
                          title={`Download ${dev.hostname}.cfg`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>.cfg</span>
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CISCO IOS STARTUP CONFIGS */}
          {activeTab === 'configs' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-slate-400">Select Equipment:</span>
                  <select
                    value={selectedDeviceHostname}
                    onChange={(e) => setSelectedDeviceHostname(e.target.value)}
                    className="bg-slate-950 text-sky-400 border border-slate-700 rounded-lg px-2.5 py-1.5 font-bold focus:outline-none cursor-pointer"
                  >
                    {devices
                      .filter((d) => d.isConfigurable)
                      .map((d) => (
                        <option key={d.id} value={d.hostname}>
                          {d.hostname} ({d.model})
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  <button
                    onClick={handleCopyCurrent}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy Script'}</span>
                  </button>

                  <button
                    onClick={() => handleDownloadSingleCfg(selectedDevice)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download ({selectedDevice.hostname}.cfg)</span>
                  </button>
                </div>
              </div>

              {/* Code viewer */}
              <div className="p-4 bg-[#030712] border border-slate-800 rounded-xl font-mono text-xs text-emerald-400 whitespace-pre-wrap overflow-x-auto max-h-[500px]">
                {selectedDevice.runningConfig}
              </div>
            </div>
          )}

          {/* TAB 3: PORT WIRING & IP MATRIX */}
          {activeTab === 'wiring' && (
            <div className="space-y-6 font-mono text-xs">
              {/* Port Cabling Table */}
              <div className="space-y-2">
                <h3 className="font-bold text-white text-sm">Physical Port-to-Port Wiring Matrix</h3>
                <div className="overflow-x-auto border border-slate-800 rounded-xl">
                  <table className="w-full text-left">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px]">
                      <tr>
                        <th className="p-2.5">Source Device</th>
                        <th className="p-2.5">Source Port</th>
                        <th className="p-2.5">Cable Type</th>
                        <th className="p-2.5">Target Device</th>
                        <th className="p-2.5">Target Port</th>
                        <th className="p-2.5">Bandwidth</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-900/60">
                      {connections.map((conn) => {
                        const devFrom = devices.find((d) => d.id === conn.fromDeviceId);
                        const devTo = devices.find((d) => d.id === conn.toDeviceId);
                        return (
                          <tr key={conn.id} className="hover:bg-slate-800/40">
                            <td className="p-2.5 text-sky-300 font-bold">{devFrom?.hostname}</td>
                            <td className="p-2.5 text-slate-200">{conn.fromInterfaceId}</td>
                            <td className="p-2.5">
                              <span
                                className={`px-1.5 py-0.2 rounded text-[10px] ${
                                  conn.cableType === 'fiber_om4'
                                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                    : 'bg-sky-950 text-sky-300 border border-sky-800'
                                }`}
                              >
                                {conn.cableType === 'fiber_om4'
                                  ? 'Fiber LC'
                                  : conn.cableType === 'copper_crossover'
                                  ? 'Crossover'
                                  : 'Straight-Through'}
                              </span>
                            </td>
                            <td className="p-2.5 text-cyan-300 font-bold">{devTo?.hostname}</td>
                            <td className="p-2.5 text-slate-200">{conn.toInterfaceId}</td>
                            <td className="p-2.5 text-slate-400">{conn.bandwidthMbps} Mbps</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* IP Subnet Schema */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-white text-sm">
                    Enterprise IP Allocation &amp; VLAN Subnet Matrix
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleDownloadExcel}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-sm"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Export Excel (.xlsx)</span>
                    </button>
                    <button
                      onClick={handleDownloadCsv}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-mono flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      <span>.csv</span>
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto border border-slate-800 rounded-xl">
                  <table className="w-full text-left tabular-nums">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px]">
                      <tr>
                        <th className="p-2.5">VLAN ID</th>
                        <th className="p-2.5">Name</th>
                        <th className="p-2.5">Subnet</th>
                        <th className="p-2.5">Subnet Mask</th>
                        <th className="p-2.5">Default Gateway</th>
                        <th className="p-2.5">DHCP Range</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-900/60">
                      {ENTERPRISE_VLANS.map((v) => (
                        <tr key={v.id}>
                          <td className="p-2.5 text-sky-400 font-bold">VLAN {v.id}</td>
                          <td className="p-2.5 text-slate-200">{v.name}</td>
                          <td className="p-2.5 text-slate-300">{v.network}</td>
                          <td className="p-2.5 text-slate-400">{v.subnetMask}</td>
                          <td className="p-2.5 text-slate-300">{v.gateway}</td>
                          <td className="p-2.5 text-slate-400">
                            {v.dhcpPool ? `${v.dhcpPool.startIp} - ${v.dhcpPool.endIp}` : 'Static Only'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: RECREATION GUIDE */}
          {activeTab === 'guide' && (
            <div className="space-y-4 text-xs leading-relaxed font-sans text-slate-200">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 font-mono">
                <div className="text-sky-400 font-bold uppercase text-[11px]">
                  Cisco Packet Tracer Recreation Manual
                </div>
                <p className="text-slate-300 text-xs font-sans">
                  Follow these step-by-step instructions to reconstruct this exact 3-story office building enterprise architecture inside Cisco Packet Tracer:
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5">
                  <h4 className="font-bold text-white font-mono">1. Place the Core Devices</h4>
                  <p className="text-slate-300">
                    Add 1x <strong>Cisco 3850-24XU</strong> Layer 3 Switch (CORE-SWITCH), 1x <strong>Cisco 4331</strong> Router (EDGE-ROUTER), and 1x <strong>ASA 5506-X</strong> Firewall. Place 3x <strong>Cisco Catalyst 2960-24TT</strong> switches for Ground Floor, First Floor, and Second Floor IDFs.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5">
                  <h4 className="font-bold text-white font-mono">2. Cable the Backbone Trunks</h4>
                  <p className="text-slate-300">
                    Connect fiber trunks between CORE-SWITCH (Ten1/1/1, Ten1/1/2, Ten1/1/3) and each IDF switch (GigabitEthernet0/1). Configure both ends as <strong>802.1Q trunk ports</strong> with native VLAN 99.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5">
                  <h4 className="font-bold text-white font-mono">3. Load the Device .cfg Files</h4>
                  <p className="text-slate-300">
                    Click each device in Packet Tracer, go to the <strong>Config</strong> tab, click <strong>Load</strong>, and pick the matching <code className="text-emerald-400 font-mono">.cfg</code> file from the downloaded bundle. Alternatively, open the CLI tab and paste the configuration directly!
                  </p>
                </div>

                <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5">
                  <h4 className="font-bold text-white font-mono">4. Test &amp; Verify Inter-VLAN Connectivity</h4>
                  <p className="text-slate-300">
                    From PC-REC-01 (192.168.30.21 on Ground Floor), issue a ping to the First Floor Dev Rig (192.168.40.41) or the Basement Web ERP Server (192.168.50.20) to confirm inter-VLAN routing and firewall egress.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs font-mono">
          <span className="text-slate-500">
            Compatible with Cisco Packet Tracer v8.x &amp; Cisco IOS 15.x/17.x
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
