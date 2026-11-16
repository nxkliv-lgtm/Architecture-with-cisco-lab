export type FloorId = 'basement' | 'ground' | 'first' | 'second';

export interface RoomInfo {
  id: string; // e.g., 'room-01'
  name: string; // 'Room 01'
  floor: FloorId;
  floorLabel: string; // 'Ground Floor'
  title: string; // e.g., 'Executive Reception & Client Desk'
  category: 'office' | 'conference' | 'executive' | 'server';
  areaSqM: number;
  workstations: number;
  desks: number;
  networkDrops: number;
  connectedSwitch: string;
  vlan: string;
  ipSubnet: string;
  description: string;
  position3D: [number, number, number];
}

export interface EquipmentInfo {
  id: string;
  name: string;
  category: 'mdf' | 'idf' | 'core_switch' | 'firewall' | 'server_rack' | 'ups' | 'crac' | 'elevator';
  floor: FloorId;
  floorLabel: string;
  specs: Record<string, string>;
  status: 'ONLINE' | 'ACTIVE' | 'NORMAL' | 'STANDBY';
  telemetry: {
    temp: string;
    power: string;
    load: string;
    throughput?: string;
  };
  position3D: [number, number, number];
  description: string;
}

export type ViewPreset =
  | 'isometric'
  | 'front'
  | 'basement_mdf'
  | 'ground_floor'
  | 'first_floor'
  | 'second_floor'
  | 'top_down';

export type CutawayStyle = 'cutaway' | 'transparent_glass' | 'exterior_solid';

export interface SceneControlState {
  explodedSeparation: number; // 0 to 1
  cutawayStyle: CutawayStyle;
  isolatedFloor: FloorId | 'all';
  showLabels: boolean;
  showNetworkBackbone: boolean;
  showEthernetDrops: boolean;
  showTrafficAnimation: boolean;
  activeViewPreset: ViewPreset;
  currentElevatorFloor: FloorId;
  isElevatorMoving: boolean;
  selectedEntity: RoomInfo | EquipmentInfo | null;
}

// -------------------------------------------------------------
// CISCO PACKET TRACER NETWORKING LAB TYPES
// -------------------------------------------------------------

export type CiscoDeviceType =
  | 'router'
  | 'core_switch'
  | 'switch'
  | 'firewall'
  | 'server'
  | 'pc'
  | 'laptop'
  | 'printer'
  | 'ap'
  | 'cloud';

export type CableType = 'copper_straight' | 'copper_crossover' | 'fiber_om4';

export interface VlanConfig {
  id: number;
  name: string;
  network: string; // e.g. '192.168.10.0/24'
  subnetMask: string; // '255.255.255.0'
  gateway: string; // '192.168.10.1'
  dhcpPool?: {
    name: string;
    startIp: string;
    endIp: string;
    dnsServer: string;
  };
  description: string;
}

export interface DeviceInterface {
  id: string; // e.g. 'Gi0/1', 'Fa0/1'
  name: string; // e.g. 'GigabitEthernet0/1'
  ipAddress?: string;
  subnetMask?: string;
  macAddress: string;
  status: 'up' | 'down';
  mode: 'access' | 'trunk' | 'routed';
  vlanId?: number; // for access port or SVI
  nativeVlan?: number; // for trunk
  allowedVlans?: number[]; // for trunk, e.g. [10, 20, 30, 40, 50, 60, 99]
  duplex?: 'auto' | 'full' | 'half';
  speed?: '10' | '100' | '1000' | '10000';
  description?: string;
}

export interface CiscoDevice {
  id: string; // e.g. 'CORE-L3-SW01', 'EDGE-ROUTER-01'
  name: string;
  hostname: string;
  type: CiscoDeviceType;
  model: string; // e.g. 'Cisco Catalyst 3850-24T', 'Cisco ISR 4331', 'Cisco ASA 5516-X'
  floor: FloorId | 'wan';
  floorLabel: string;
  roomId?: string; // Links to 3D RoomInfo.id e.g. 'room-01'
  equipmentId?: string; // Links to 3D EquipmentInfo.id e.g. 'core-switch-01'
  canvasX: number;
  canvasY: number;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  ipAddress?: string;
  defaultGateway?: string;
  dnsServer?: string;
  interfaces: DeviceInterface[];
  vlans?: number[]; // Supported/configured VLANs on this switch/router
  ipRoutingEnabled?: boolean;
  runningConfig: string;
  isConfigurable: boolean; // Routers, Switches, Firewalls have CLI
  notes?: string;
}

export interface NetworkConnection {
  id: string;
  fromDeviceId: string;
  fromInterfaceId: string;
  toDeviceId: string;
  toInterfaceId: string;
  cableType: CableType;
  status: 'active' | 'degraded' | 'down';
  bandwidthMbps: number;
}

export type SimulationProtocol = 'ICMP' | 'ARP' | 'DHCP' | 'DNS' | 'HTTP';

export interface PacketSimulationHop {
  deviceId: string;
  interfaceId: string;
  timestampMs: number;
  x: number;
  y: number;
  action: 'transmit' | 'receive' | 'route' | 'drop' | 'respond';
  description: string;
}

export interface PacketSimulationEvent {
  id: string;
  protocol: SimulationProtocol;
  sourceDeviceId: string;
  sourceIp: string;
  destinationDeviceId: string;
  destinationIp: string;
  vlanSource?: number;
  vlanDestination?: number;
  isSuccessful: boolean;
  hops: PacketSimulationHop[];
  details: string;
  failureReason?: string;
}

export interface PracticeExercise {
  id: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  objective: string;
  topologySummary: string;
  steps: string[];
  cliCommands: string[];
  expectedResult: string;
  verificationCommands: string[];
  hint: string;
  verifyFnName: string;
}
