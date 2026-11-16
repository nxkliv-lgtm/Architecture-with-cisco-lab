import * as XLSX from 'xlsx';
import { CiscoDevice, NetworkConnection, VlanConfig } from '../types';

/**
 * Builds a multi-sheet Excel workbook containing the Enterprise VLAN Structure & Subnet Matrix,
 * Device IP Allocation table, and Physical Port-to-Port Wiring Matrix.
 */
export function buildVlanSubnetWorkbook(
  vlans: VlanConfig[],
  devices: CiscoDevice[] = [],
  connections: NetworkConnection[] = []
): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  // Sheet 1: VLAN Structure & Subnet Matrix
  const vlanRows = vlans.map((v) => ({
    'VLAN ID': v.id,
    'VLAN Name': v.name,
    'Network (CIDR)': v.network,
    'Subnet Mask': v.subnetMask,
    'Default Gateway (SVI)': v.gateway,
    'DHCP Pool Name': v.dhcpPool ? v.dhcpPool.name : 'Static Allocation Only',
    'DHCP Range': v.dhcpPool ? `${v.dhcpPool.startIp} - ${v.dhcpPool.endIp}` : 'N/A (Static)',
    'DNS Server': v.dhcpPool ? v.dhcpPool.dnsServer : '192.168.50.12',
    'Purpose / Description': v.description,
  }));

  const wsVlan = XLSX.utils.json_to_sheet(vlanRows);
  wsVlan['!cols'] = [
    { wch: 10 }, // VLAN ID
    { wch: 18 }, // VLAN Name
    { wch: 20 }, // Network (CIDR)
    { wch: 18 }, // Subnet Mask
    { wch: 22 }, // Default Gateway (SVI)
    { wch: 24 }, // DHCP Pool Name
    { wch: 32 }, // DHCP Range
    { wch: 16 }, // DNS Server
    { wch: 58 }, // Purpose / Description
  ];
  XLSX.utils.book_append_sheet(wb, wsVlan, 'VLAN & Subnet Matrix');

  // Sheet 2: Device IP Allocation (if devices provided)
  if (devices.length > 0) {
    const deviceRows = devices.map((d) => {
      const vlanList =
        d.vlans && d.vlans.length > 0
          ? d.vlans.join(', ')
          : d.interfaces
              .map((i) => i.vlanId)
              .filter((v): v is number => v !== undefined)
              .join(', ') || 'Routed';

      return {
        'Device ID': d.id,
        Hostname: d.hostname,
        'Display Name': d.name,
        Type: d.type.toUpperCase(),
        Model: d.model,
        'Floor Location': d.floorLabel,
        'Room / Zone': d.roomId || d.equipmentId || 'Infrastructure',
        'IP Address': d.ipAddress || 'Unassigned',
        'Default Gateway': d.defaultGateway || 'N/A',
        'DNS Server': d.dnsServer || 'N/A',
        'VLAN(s)': vlanList,
        Status: d.status,
      };
    });

    const wsDevices = XLSX.utils.json_to_sheet(deviceRows);
    wsDevices['!cols'] = [
      { wch: 18 },
      { wch: 18 },
      { wch: 32 },
      { wch: 14 },
      { wch: 34 },
      { wch: 28 },
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 24 },
      { wch: 12 },
    ];
    XLSX.utils.book_append_sheet(wb, wsDevices, 'Device IP Allocation');
  }

  // Sheet 3: Physical Port-to-Port Wiring Matrix (if connections provided)
  if (connections.length > 0) {
    const wiringRows = connections.map((c) => {
      const fromDev = devices.find((d) => d.id === c.fromDeviceId);
      const toDev = devices.find((d) => d.id === c.toDeviceId);
      return {
        'Link ID': c.id,
        'Source Device': fromDev ? fromDev.hostname : c.fromDeviceId,
        'Source Port': c.fromInterfaceId,
        'Target Device': toDev ? toDev.hostname : c.toDeviceId,
        'Target Port': c.toInterfaceId,
        'Cable Media':
          c.cableType === 'fiber_om4'
            ? 'OM4 Fiber LC'
            : c.cableType === 'copper_crossover'
            ? 'Copper Crossover'
            : 'Copper Straight-Through',
        'Bandwidth (Mbps)': c.bandwidthMbps,
        Status: c.status.toUpperCase(),
      };
    });

    const wsWiring = XLSX.utils.json_to_sheet(wiringRows);
    wsWiring['!cols'] = [
      { wch: 20 },
      { wch: 18 },
      { wch: 20 },
      { wch: 18 },
      { wch: 18 },
      { wch: 24 },
      { wch: 18 },
      { wch: 12 },
    ];
    XLSX.utils.book_append_sheet(wb, wsWiring, 'Port Wiring Matrix');
  }

  return wb;
}

/**
 * Triggers a browser download of the VLAN Structure & Subnet Matrix as an Excel (.xlsx) file.
 */
export function exportVlanSubnetMatrixExcel(
  vlans: VlanConfig[],
  devices: CiscoDevice[] = [],
  connections: NetworkConnection[] = []
): string {
  const wb = buildVlanSubnetWorkbook(vlans, devices, connections);
  const dateTag = new Date().toISOString().slice(0, 10);
  const filename = `enterprise_vlan_subnet_matrix_${dateTag}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

/**
 * Generates an ArrayBuffer of the .xlsx workbook for embedding into ZIP bundles.
 */
export function generateVlanSubnetExcelArrayBuffer(
  vlans: VlanConfig[],
  devices: CiscoDevice[] = [],
  connections: NetworkConnection[] = []
): ArrayBuffer {
  const wb = buildVlanSubnetWorkbook(vlans, devices, connections);
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
}

/**
 * Triggers a browser download of the VLAN Structure & Subnet Matrix as a UTF-8 CSV file.
 */
export function exportVlanSubnetMatrixCsv(vlans: VlanConfig[]): string {
  const headers = [
    'VLAN ID',
    'VLAN Name',
    'Network (CIDR)',
    'Subnet Mask',
    'Default Gateway (SVI)',
    'DHCP Pool Name',
    'DHCP Range',
    'DNS Server',
    'Purpose / Description',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = vlans.map((v) =>
    [
      v.id,
      v.name,
      v.network,
      v.subnetMask,
      v.gateway,
      v.dhcpPool ? v.dhcpPool.name : 'Static Allocation Only',
      v.dhcpPool ? `${v.dhcpPool.startIp} - ${v.dhcpPool.endIp}` : 'N/A (Static)',
      v.dhcpPool ? v.dhcpPool.dnsServer : '192.168.50.12',
      v.description,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateTag = new Date().toISOString().slice(0, 10);
  const filename = `enterprise_vlan_subnet_matrix_${dateTag}.csv`;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
  return filename;
}
