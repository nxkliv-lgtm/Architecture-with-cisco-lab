import {
  Box,
  Laptop,
  Monitor,
  Network,
  Plus,
  Printer,
  Radio,
  Server,
  Shield,
  Wifi,
  X,
} from 'lucide-react';
import React from 'react';
import { CiscoDevice, CiscoDeviceType, FloorId } from '../../types';
import { CiscoDeviceIcon } from './CiscoDeviceIcon';

interface DevicePaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDevice: (device: Omit<CiscoDevice, 'id' | 'canvasX' | 'canvasY'>) => void;
}

export const DevicePalette: React.FC<DevicePaletteProps> = ({
  isOpen,
  onClose,
  onAddDevice,
}) => {
  if (!isOpen) return null;

  const catalog: {
    type: CiscoDeviceType;
    name: string;
    model: string;
    floor: FloorId | 'wan';
    floorLabel: string;
    isConfigurable: boolean;
    defaultVlan?: number;
    description: string;
  }[] = [
    {
      type: 'router',
      name: 'Branch ISR Router',
      model: 'Cisco ISR 4321/K9',
      floor: 'basement',
      floorLabel: 'UNDERGROUND BASEMENT – MDF',
      isConfigurable: true,
      description: 'Branch WAN edge router with gigabit routing interfaces',
    },
    {
      type: 'core_switch',
      name: 'Layer 3 Distribution Switch',
      model: 'Cisco Catalyst 3850-24T-L',
      floor: 'basement',
      floorLabel: 'UNDERGROUND BASEMENT – MDF',
      isConfigurable: true,
      description: 'High-performance multi-layer switch with SVI routing',
    },
    {
      type: 'switch',
      name: 'Catalyst Access Switch',
      model: 'Cisco Catalyst 2960-X 24TS-L',
      floor: 'ground',
      floorLabel: 'GROUND FLOOR',
      isConfigurable: true,
      description: '24-port Gigabit access switch with 10G SFP+ uplinks',
    },
    {
      type: 'firewall',
      name: 'Next-Gen Firewall',
      model: 'Cisco Firepower 1010',
      floor: 'basement',
      floorLabel: 'UNDERGROUND BASEMENT – MDF',
      isConfigurable: true,
      description: 'Stateful firewall with deep packet inspection',
    },
    {
      type: 'server',
      name: 'Enterprise Application Server',
      model: 'Cisco UCS C220 M5 Rack Server',
      floor: 'basement',
      floorLabel: 'UNDERGROUND BASEMENT – MDF',
      isConfigurable: false,
      defaultVlan: 50,
      description: '1U dual-socket enterprise compute node',
    },
    {
      type: 'ap',
      name: 'Wi-Fi 6 Access Point',
      model: 'Cisco Catalyst 9115AX',
      floor: 'first',
      floorLabel: 'FIRST FLOOR',
      isConfigurable: false,
      defaultVlan: 60,
      description: 'Dual-band Wi-Fi 6 wireless access point',
    },
    {
      type: 'pc',
      name: 'Corporate Desktop PC',
      model: 'Standard Workstation',
      floor: 'ground',
      floorLabel: 'GROUND FLOOR',
      isConfigurable: false,
      defaultVlan: 30,
      description: 'Standard office workstation with Cat6 drop',
    },
    {
      type: 'laptop',
      name: 'Executive Laptop',
      model: 'Ultra-portable Notebook',
      floor: 'second',
      floorLabel: 'SECOND FLOOR',
      isConfigurable: false,
      defaultVlan: 20,
      description: 'Corporate executive mobile computer',
    },
    {
      type: 'printer',
      name: 'Network Workgroup Printer',
      model: 'Cisco EnergyWise Multifunction',
      floor: 'ground',
      floorLabel: 'GROUND FLOOR',
      isConfigurable: false,
      defaultVlan: 30,
      description: 'Network-attached laser office printer',
    },
  ];

  return (
    <div className="absolute top-16 right-4 z-40 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden font-sans text-xs text-slate-100 backdrop-blur-md">
      <div className="flex items-center justify-between p-3 border-b border-slate-800 bg-slate-950">
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4 text-sky-400" />
          <h3 className="font-bold text-white text-xs">Add Cisco Equipment</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-2 space-y-1.5 max-h-[460px] overflow-y-auto">
        {catalog.map((item, idx) => (
          <div
            key={idx}
            onClick={() => {
              const uniqueSuffix = Math.floor(Math.random() * 899 + 100);
              const host = `${item.type.toUpperCase()}-${uniqueSuffix}`;
              onAddDevice({
                name: item.name,
                hostname: host,
                type: item.type,
                model: item.model,
                floor: item.floor,
                floorLabel: item.floorLabel,
                status: 'ONLINE',
                ipAddress: `192.168.${item.defaultVlan || 30}.${Math.floor(Math.random() * 150 + 50)}`,
                defaultGateway: `192.168.${item.defaultVlan || 30}.1`,
                dnsServer: '192.168.50.12',
                interfaces: [
                  {
                    id: item.type === 'switch' || item.type === 'core_switch' ? 'Gi0/1' : 'Fa0',
                    name: item.type === 'switch' ? 'GigabitEthernet0/1' : 'FastEthernet0',
                    macAddress: `00:E0:F7:${Math.floor(Math.random() * 89 + 10)}:${Math.floor(
                      Math.random() * 89 + 10
                    )}:${Math.floor(Math.random() * 89 + 10)}`,
                    status: 'up',
                    mode: item.type === 'switch' ? 'access' : 'routed',
                    vlanId: item.defaultVlan || 30,
                  },
                ],
                runningConfig: `! ${item.model}\nhostname ${host}\ninterface Fa0\n no shutdown\nend`,
                isConfigurable: item.isConfigurable,
                notes: item.description,
              });
              onClose();
            }}
            className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-lg hover:border-sky-500/60 hover:bg-slate-900 cursor-pointer transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-2.5">
              <CiscoDeviceIcon type={item.type} size={28} status="ONLINE" />
              <div>
                <div className="font-bold text-white group-hover:text-sky-300">
                  {item.name}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">{item.model}</div>
              </div>
            </div>

            <Plus className="w-4 h-4 text-slate-400 group-hover:text-sky-400 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
};
