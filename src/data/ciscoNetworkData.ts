import { CiscoDevice, NetworkConnection, PracticeExercise, VlanConfig } from '../types';

export const ENTERPRISE_VLANS: VlanConfig[] = [
  {
    id: 10,
    name: 'MANAGEMENT',
    network: '192.168.10.0/24',
    subnetMask: '255.255.255.0',
    gateway: '192.168.10.1',
    dhcpPool: {
      name: 'POOL-VLAN10-MGMT',
      startIp: '192.168.10.10',
      endIp: '192.168.10.100',
      dnsServer: '192.168.50.12',
    },
    description: 'Switch and router management interfaces, out-of-band monitoring',
  },
  {
    id: 20,
    name: 'ADMIN',
    network: '192.168.20.0/24',
    subnetMask: '255.255.255.0',
    gateway: '192.168.20.1',
    dhcpPool: {
      name: 'POOL-VLAN20-ADMIN',
      startIp: '192.168.20.10',
      endIp: '192.168.20.150',
      dnsServer: '192.168.50.12',
    },
    description: 'Executive management, HR, Finance, and Administration workstations',
  },
  {
    id: 30,
    name: 'STAFF',
    network: '192.168.30.0/24',
    subnetMask: '255.255.255.0',
    gateway: '192.168.30.1',
    dhcpPool: {
      name: 'POOL-VLAN30-STAFF',
      startIp: '192.168.30.10',
      endIp: '192.168.30.200',
      dnsServer: '192.168.50.12',
    },
    description: 'General corporate staff, collaboration areas, conference terminals',
  },
  {
    id: 40,
    name: 'IT_DEPARTMENT',
    network: '192.168.40.0/24',
    subnetMask: '255.255.255.0',
    gateway: '192.168.40.1',
    dhcpPool: {
      name: 'POOL-VLAN40-IT',
      startIp: '192.168.40.10',
      endIp: '192.168.40.100',
      dnsServer: '192.168.50.12',
    },
    description: 'Software development pods, QA labs, systems engineers, and network admin workstations',
  },
  {
    id: 50,
    name: 'SERVERS',
    network: '192.168.50.0/24',
    subnetMask: '255.255.255.0',
    gateway: '192.168.50.1',
    description: 'Data center server farm: DHCP, DNS, Intranet Web ERP, and File Storage',
  },
  {
    id: 60,
    name: 'GUEST_WIFI',
    network: '192.168.60.0/24',
    subnetMask: '255.255.255.0',
    gateway: '192.168.60.1',
    dhcpPool: {
      name: 'POOL-VLAN60-GUEST',
      startIp: '192.168.60.50',
      endIp: '192.168.60.250',
      dnsServer: '8.8.8.8',
    },
    description: 'Isolated guest wireless access points with internet-only egress',
  },
  {
    id: 99,
    name: 'NATIVE_MGMT',
    network: '192.168.99.0/24',
    subnetMask: '255.255.255.0',
    gateway: '192.168.99.1',
    description: '802.1Q native VLAN for trunk links and untagged control traffic',
  },
];

export const INITIAL_CISCO_DEVICES: CiscoDevice[] = [
  // --- WAN / INTERNET TIER ---
  {
    id: 'INTERNET-CLOUD',
    name: 'Global Internet / WAN',
    hostname: 'INTERNET',
    type: 'cloud',
    model: 'Public Internet Backbone',
    floor: 'wan',
    floorLabel: 'GLOBAL WAN',
    canvasX: 700,
    canvasY: 60,
    status: 'ONLINE',
    ipAddress: '203.0.113.1',
    defaultGateway: '203.0.113.254',
    dnsServer: '8.8.8.8',
    interfaces: [
      {
        id: 'Eth0/0',
        name: 'Ethernet0/0',
        ipAddress: '203.0.113.1',
        subnetMask: '255.255.255.252',
        macAddress: '00:50:56:01:00:01',
        status: 'up',
        mode: 'routed',
        description: 'Uplink to Tier-1 Transit Provider',
      },
    ],
    runningConfig: '! Public WAN Emulation\nhostname INTERNET\ninterface Ethernet0/0\n ip address 203.0.113.1 255.255.255.252\n no shutdown\n!',
    isConfigurable: false,
    notes: 'Simulates upstream ISP Gateway (203.0.113.0/30 public network)',
  },
  {
    id: 'ISP-ROUTER',
    name: 'ISP Gateway Router',
    hostname: 'ISP-RTR01',
    type: 'router',
    model: 'Cisco ASR 1001-X',
    floor: 'wan',
    floorLabel: 'INTERNET SERVICE PROVIDER',
    canvasX: 700,
    canvasY: 150,
    status: 'ONLINE',
    ipAddress: '203.0.113.2',
    defaultGateway: '203.0.113.1',
    dnsServer: '8.8.8.8',
    interfaces: [
      {
        id: 'Gi0/0/0',
        name: 'GigabitEthernet0/0/0',
        ipAddress: '203.0.113.2',
        subnetMask: '255.255.255.252',
        macAddress: '00:1A:A1:02:00:01',
        status: 'up',
        mode: 'routed',
        description: 'WAN connection to Internet Cloud',
      },
      {
        id: 'Gi0/0/1',
        name: 'GigabitEthernet0/0/1',
        ipAddress: '198.51.100.1',
        subnetMask: '255.255.255.252',
        macAddress: '00:1A:A1:02:00:02',
        status: 'up',
        mode: 'routed',
        description: 'Metro-Ethernet link to Customer Edge Router',
      },
    ],
    runningConfig: `! Cisco ASR 1001-X Router
version 17.3
hostname ISP-RTR01
!
interface GigabitEthernet0/0/0
 description WAN to Internet Cloud
 ip address 203.0.113.2 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/0/1
 description Metro-Ethernet to Enterprise Edge
 ip address 198.51.100.1 255.255.255.252
 no shutdown
!
ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 198.51.100.0 255.255.255.0 198.51.100.2
end`,
    isConfigurable: true,
  },
  {
    id: 'EDGE-ROUTER',
    name: 'Enterprise Edge Router',
    hostname: 'EDGE-ROUTER',
    type: 'router',
    model: 'Cisco ISR 4331/K9',
    floor: 'basement',
    floorLabel: 'UNDERGROUND BASEMENT – MDF',
    equipmentId: 'mdf-main',
    canvasX: 700,
    canvasY: 250,
    status: 'ONLINE',
    ipAddress: '198.51.100.2',
    defaultGateway: '198.51.100.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Gi0/0/0',
        name: 'GigabitEthernet0/0/0',
        ipAddress: '198.51.100.2',
        subnetMask: '255.255.255.252',
        macAddress: '00:2A:B2:03:00:01',
        status: 'up',
        mode: 'routed',
        description: 'WAN connection to ISP',
      },
      {
        id: 'Gi0/0/1',
        name: 'GigabitEthernet0/0/1',
        ipAddress: '172.16.1.1',
        subnetMask: '255.255.255.252',
        macAddress: '00:2A:B2:03:00:02',
        status: 'up',
        mode: 'routed',
        description: 'Outside Interface to Cisco ASA Firewall',
      },
    ],
    runningConfig: `! Cisco ISR 4331 Enterprise Edge Router
hostname EDGE-ROUTER
!
ip routing
!
interface GigabitEthernet0/0/0
 description Primary WAN to ISP
 ip address 198.51.100.2 255.255.255.252
 ip nat outside
 no shutdown
!
interface GigabitEthernet0/0/1
 description Transit Link to ASA Firewall Outside
 ip address 172.16.1.1 255.255.255.252
 ip nat inside
 no shutdown
!
ip route 0.0.0.0 0.0.0.0 198.51.100.1
ip route 192.168.0.0 255.255.0.0 172.16.1.2
end`,
    isConfigurable: true,
  },
  {
    id: 'ASA-FIREWALL',
    name: 'Cisco ASA 5516-X Firewall',
    hostname: 'ASA-FW01',
    type: 'firewall',
    model: 'Cisco ASA 5516-X with FirePOWER',
    floor: 'basement',
    floorLabel: 'UNDERGROUND BASEMENT – MDF',
    equipmentId: 'firewall-cluster',
    canvasX: 700,
    canvasY: 350,
    status: 'ONLINE',
    ipAddress: '172.16.1.2',
    defaultGateway: '172.16.1.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Gi1/1',
        name: 'GigabitEthernet1/1',
        ipAddress: '172.16.1.2',
        subnetMask: '255.255.255.252',
        macAddress: '00:3B:C3:04:00:01',
        status: 'up',
        mode: 'routed',
        description: 'Outside (Security-Level 0) to Edge Router',
      },
      {
        id: 'Gi1/2',
        name: 'GigabitEthernet1/2',
        ipAddress: '172.16.2.1',
        subnetMask: '255.255.255.252',
        macAddress: '00:3B:C3:04:00:02',
        status: 'up',
        mode: 'routed',
        description: 'Inside (Security-Level 100) to Core Switch',
      },
    ],
    runningConfig: `! Cisco Adaptive Security Appliance ASA 5516-X
hostname ASA-FW01
!
interface GigabitEthernet1/1
 nameif outside
 security-level 0
 ip address 172.16.1.2 255.255.255.252
 no shutdown
!
interface GigabitEthernet1/2
 nameif inside
 security-level 100
 ip address 172.16.2.1 255.255.255.252
 no shutdown
!
route outside 0.0.0.0 0.0.0.0 172.16.1.1 1
route inside 192.168.0.0 255.255.0.0 172.16.2.2 1
!
access-list OUTSIDE_IN extended permit icmp any any echo-reply
access-group OUTSIDE_IN in interface outside
end`,
    isConfigurable: true,
  },

  // --- CORE LAYER 3 SWITCH (MDF BASEMENT) ---
  {
    id: 'CORE-SWITCH',
    name: 'Cisco Core L3 Switch',
    hostname: 'CORE-SWITCH',
    type: 'core_switch',
    model: 'Cisco Catalyst 3850-24XU-L (Layer 3)',
    floor: 'basement',
    floorLabel: 'UNDERGROUND BASEMENT – MDF',
    equipmentId: 'core-switch-01',
    canvasX: 700,
    canvasY: 480,
    status: 'ONLINE',
    ipAddress: '192.168.10.1',
    defaultGateway: '172.16.2.1',
    dnsServer: '192.168.50.12',
    ipRoutingEnabled: true,
    vlans: [10, 20, 30, 40, 50, 60, 99],
    interfaces: [
      {
        id: 'Gi1/0/1',
        name: 'GigabitEthernet1/0/1',
        ipAddress: '172.16.2.2',
        subnetMask: '255.255.255.252',
        macAddress: '00:4C:D4:05:00:01',
        status: 'up',
        mode: 'routed',
        description: 'Routed uplink to ASA Firewall',
      },
      {
        id: 'Ten1/1/1',
        name: 'TenGigabitEthernet1/1/1',
        macAddress: '00:4C:D4:05:00:02',
        status: 'up',
        mode: 'trunk',
        nativeVlan: 99,
        allowedVlans: [10, 20, 30, 40, 50, 60, 99],
        description: '10G OM4 Fiber Trunk to Ground Floor IDF (IDF-GF-SW01)',
      },
      {
        id: 'Ten1/1/2',
        name: 'TenGigabitEthernet1/1/2',
        macAddress: '00:4C:D4:05:00:03',
        status: 'up',
        mode: 'trunk',
        nativeVlan: 99,
        allowedVlans: [10, 20, 30, 40, 50, 60, 99],
        description: '10G OM4 Fiber Trunk to First Floor IDF (IDF-1F-SW01)',
      },
      {
        id: 'Ten1/1/3',
        name: 'TenGigabitEthernet1/1/3',
        macAddress: '00:4C:D4:05:00:04',
        status: 'up',
        mode: 'trunk',
        nativeVlan: 99,
        allowedVlans: [10, 20, 30, 40, 50, 60, 99],
        description: '10G OM4 Fiber Trunk to Second Floor IDF (IDF-2F-SW01)',
      },
      {
        id: 'Gi1/0/20',
        name: 'GigabitEthernet1/0/20',
        macAddress: '00:4C:D4:05:00:05',
        status: 'up',
        mode: 'access',
        vlanId: 50,
        description: 'Access Port for DHCP Server',
      },
      {
        id: 'Gi1/0/21',
        name: 'GigabitEthernet1/0/21',
        macAddress: '00:4C:D4:05:00:06',
        status: 'up',
        mode: 'access',
        vlanId: 50,
        description: 'Access Port for Enterprise DNS Server',
      },
      {
        id: 'Gi1/0/22',
        name: 'GigabitEthernet1/0/22',
        macAddress: '00:4C:D4:05:00:07',
        status: 'up',
        mode: 'access',
        vlanId: 50,
        description: 'Access Port for Corporate Web ERP Server',
      },
      {
        id: 'Gi1/0/23',
        name: 'GigabitEthernet1/0/23',
        macAddress: '00:4C:D4:05:00:08',
        status: 'up',
        mode: 'access',
        vlanId: 50,
        description: 'Access Port for Enterprise Storage / File Server',
      },
      // SVIs
      {
        id: 'Vlan10',
        name: 'Vlan10',
        ipAddress: '192.168.10.1',
        subnetMask: '255.255.255.0',
        macAddress: '00:4C:D4:05:00:10',
        status: 'up',
        mode: 'routed',
        vlanId: 10,
        description: 'Management Default Gateway',
      },
      {
        id: 'Vlan20',
        name: 'Vlan20',
        ipAddress: '192.168.20.1',
        subnetMask: '255.255.255.0',
        macAddress: '00:4C:D4:05:00:20',
        status: 'up',
        mode: 'routed',
        vlanId: 20,
        description: 'Admin Subnet Gateway',
      },
      {
        id: 'Vlan30',
        name: 'Vlan30',
        ipAddress: '192.168.30.1',
        subnetMask: '255.255.255.0',
        macAddress: '00:4C:D4:05:00:30',
        status: 'up',
        mode: 'routed',
        vlanId: 30,
        description: 'Staff Subnet Gateway',
      },
      {
        id: 'Vlan40',
        name: 'Vlan40',
        ipAddress: '192.168.40.1',
        subnetMask: '255.255.255.0',
        macAddress: '00:4C:D4:05:00:40',
        status: 'up',
        mode: 'routed',
        vlanId: 40,
        description: 'IT Department Gateway',
      },
      {
        id: 'Vlan50',
        name: 'Vlan50',
        ipAddress: '192.168.50.1',
        subnetMask: '255.255.255.0',
        macAddress: '00:4C:D4:05:00:50',
        status: 'up',
        mode: 'routed',
        vlanId: 50,
        description: 'Server Farm Gateway',
      },
      {
        id: 'Vlan60',
        name: 'Vlan60',
        ipAddress: '192.168.60.1',
        subnetMask: '255.255.255.0',
        macAddress: '00:4C:D4:05:00:60',
        status: 'up',
        mode: 'routed',
        vlanId: 60,
        description: 'Guest Wi-Fi Gateway',
      },
    ],
    runningConfig: `! Cisco Catalyst 3850 Layer 3 Core Switch
hostname CORE-SWITCH
!
ip routing
!
vlan 10
 name MANAGEMENT
!
vlan 20
 name ADMIN
!
vlan 30
 name STAFF
!
vlan 40
 name IT_DEPARTMENT
!
vlan 50
 name SERVERS
!
vlan 60
 name GUEST_WIFI
!
vlan 99
 name NATIVE_MGMT
!
interface TenGigabitEthernet1/1/1
 description 10G Trunk to Ground Floor IDF
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,40,50,60,99
 no shutdown
!
interface TenGigabitEthernet1/1/2
 description 10G Trunk to First Floor IDF
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,40,50,60,99
 no shutdown
!
interface TenGigabitEthernet1/1/3
 description 10G Trunk to Second Floor IDF
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,40,50,60,99
 no shutdown
!
interface GigabitEthernet1/0/1
 no switchport
 ip address 172.16.2.2 255.255.255.252
 description Uplink to ASA Firewall
 no shutdown
!
interface GigabitEthernet1/0/20
 switchport mode access
 switchport access vlan 50
 description DHCP Server
 no shutdown
!
interface GigabitEthernet1/0/21
 switchport mode access
 switchport access vlan 50
 description DNS Server
 no shutdown
!
interface GigabitEthernet1/0/22
 switchport mode access
 switchport access vlan 50
 description Web Server
 no shutdown
!
interface GigabitEthernet1/0/23
 switchport mode access
 switchport access vlan 50
 description Storage Server
 no shutdown
!
interface Vlan10
 ip address 192.168.10.1 255.255.255.0
 no shutdown
!
interface Vlan20
 ip address 192.168.20.1 255.255.255.0
 ip helper-address 192.168.50.10
 no shutdown
!
interface Vlan30
 ip address 192.168.30.1 255.255.255.0
 ip helper-address 192.168.50.10
 no shutdown
!
interface Vlan40
 ip address 192.168.40.1 255.255.255.0
 ip helper-address 192.168.50.10
 no shutdown
!
interface Vlan50
 ip address 192.168.50.1 255.255.255.0
 no shutdown
!
interface Vlan60
 ip address 192.168.60.1 255.255.255.0
 ip helper-address 192.168.50.10
 no shutdown
!
ip route 0.0.0.0 0.0.0.0 172.16.2.1
end`,
    isConfigurable: true,
  },

  // --- BASEMENT SERVER FARM (VLAN 50) ---
  {
    id: 'SRV-DHCP',
    name: 'Enterprise DHCP Server',
    hostname: 'SRV-DHCP01',
    type: 'server',
    model: 'Dell PowerEdge R650 1U',
    floor: 'basement',
    floorLabel: 'UNDERGROUND BASEMENT – MDF',
    equipmentId: 'server-racks-array',
    canvasX: 980,
    canvasY: 410,
    status: 'ONLINE',
    ipAddress: '192.168.50.10',
    defaultGateway: '192.168.50.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Eth0',
        name: 'Ethernet0',
        ipAddress: '192.168.50.10',
        subnetMask: '255.255.255.0',
        macAddress: '00:50:56:05:00:10',
        status: 'up',
        mode: 'access',
        vlanId: 50,
        description: 'VLAN 50 Access to Core Switch Port 20',
      },
    ],
    runningConfig: `! Enterprise DHCP Service Daemon
service dhcp
ip dhcp excluded-address 192.168.20.1 192.168.20.9
ip dhcp pool ADMIN_POOL
 network 192.168.20.0 255.255.255.0
 default-router 192.168.20.1
 dns-server 192.168.50.12
!
ip dhcp excluded-address 192.168.30.1 192.168.30.9
ip dhcp pool STAFF_POOL
 network 192.168.30.0 255.255.255.0
 default-router 192.168.30.1
 dns-server 192.168.50.12
!
ip dhcp excluded-address 192.168.40.1 192.168.40.9
ip dhcp pool IT_POOL
 network 192.168.40.0 255.255.255.0
 default-router 192.168.40.1
 dns-server 192.168.50.12`,
    isConfigurable: false,
    notes: 'Assigns dynamic IP addresses across VLANs 20, 30, 40, and 60 via IP Helper',
  },
  {
    id: 'SRV-DNS',
    name: 'Enterprise DNS Server',
    hostname: 'SRV-DNS01',
    type: 'server',
    model: 'Dell PowerEdge R650 1U',
    floor: 'basement',
    floorLabel: 'UNDERGROUND BASEMENT – MDF',
    equipmentId: 'server-racks-array',
    canvasX: 980,
    canvasY: 480,
    status: 'ONLINE',
    ipAddress: '192.168.50.12',
    defaultGateway: '192.168.50.1',
    dnsServer: '127.0.0.1',
    interfaces: [
      {
        id: 'Eth0',
        name: 'Ethernet0',
        ipAddress: '192.168.50.12',
        subnetMask: '255.255.255.0',
        macAddress: '00:50:56:05:00:12',
        status: 'up',
        mode: 'access',
        vlanId: 50,
      },
    ],
    runningConfig: `! Enterprise BIND9 / DNS Daemon
zone "corp.local" {
  erp.corp.local -> 192.168.50.20
  nas.corp.local -> 192.168.50.30
  core-switch.corp.local -> 192.168.10.1
  edge-router.corp.local -> 172.16.1.1
}
forwarders { 8.8.8.8; 1.1.1.1; }`,
    isConfigurable: false,
    notes: 'Resolves corp.local intranet domains and forwards WAN queries',
  },
  {
    id: 'SRV-WEB',
    name: 'Corporate Web / ERP Server',
    hostname: 'SRV-WEB01',
    type: 'server',
    model: 'Dell PowerEdge R750 2U',
    floor: 'basement',
    floorLabel: 'UNDERGROUND BASEMENT – MDF',
    equipmentId: 'server-racks-array',
    canvasX: 980,
    canvasY: 550,
    status: 'ONLINE',
    ipAddress: '192.168.50.20',
    defaultGateway: '192.168.50.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Eth0',
        name: 'Ethernet0',
        ipAddress: '192.168.50.20',
        subnetMask: '255.255.255.0',
        macAddress: '00:50:56:05:00:20',
        status: 'up',
        mode: 'access',
        vlanId: 50,
      },
    ],
    runningConfig: `! HTTP / HTTPS Web Server
port 80 (HTTP)
port 443 (HTTPS)
root /var/www/corp_portal
Document: "Welcome to Acme Corp Enterprise Portal - 3D Headquarters Intranet"`,
    isConfigurable: false,
  },
  {
    id: 'SRV-STORAGE',
    name: 'Enterprise File / NAS Server',
    hostname: 'SRV-NAS01',
    type: 'server',
    model: 'Synology RackStation RS3621RPxs',
    floor: 'basement',
    floorLabel: 'UNDERGROUND BASEMENT – MDF',
    equipmentId: 'server-racks-array',
    canvasX: 980,
    canvasY: 620,
    status: 'ONLINE',
    ipAddress: '192.168.50.30',
    defaultGateway: '192.168.50.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Eth0',
        name: 'Ethernet0',
        ipAddress: '192.168.50.30',
        subnetMask: '255.255.255.0',
        macAddress: '00:50:56:05:00:30',
        status: 'up',
        mode: 'access',
        vlanId: 50,
      },
    ],
    runningConfig: `! NFS / SMB File Storage
shares {
  /shares/projects (VLAN 40)
  /shares/finance (VLAN 20)
  /shares/public (VLAN 30)
}`,
    isConfigurable: false,
  },

  // --- GROUND FLOOR IDF & ENDPOINTS ---
  {
    id: 'SW-IDF-GF',
    name: 'Ground Floor IDF Switch',
    hostname: 'IDF-GF-SW01',
    type: 'switch',
    model: 'Cisco Catalyst 2960-X 48-Port PoE+',
    floor: 'ground',
    floorLabel: 'GROUND FLOOR',
    equipmentId: 'idf-gf',
    canvasX: 380,
    canvasY: 760,
    status: 'ONLINE',
    ipAddress: '192.168.10.11',
    defaultGateway: '192.168.10.1',
    dnsServer: '192.168.50.12',
    vlans: [10, 20, 30, 40, 60, 99],
    interfaces: [
      {
        id: 'Gi0/1',
        name: 'GigabitEthernet0/1',
        macAddress: '00:6D:E6:06:00:01',
        status: 'up',
        mode: 'trunk',
        nativeVlan: 99,
        allowedVlans: [10, 20, 30, 40, 60, 99],
        description: 'Fiber Trunk to Core Switch Ten1/1/1',
      },
      {
        id: 'Fa0/1',
        name: 'FastEthernet0/1',
        macAddress: '00:6D:E6:06:00:02',
        status: 'up',
        mode: 'access',
        vlanId: 30,
        description: 'Room 01 - Reception PC 1',
      },
      {
        id: 'Fa0/2',
        name: 'FastEthernet0/2',
        macAddress: '00:6D:E6:06:00:03',
        status: 'up',
        mode: 'access',
        vlanId: 30,
        description: 'Room 01 - Reception PC 2',
      },
      {
        id: 'Fa0/9',
        name: 'FastEthernet0/9',
        macAddress: '00:6D:E6:06:00:04',
        status: 'up',
        mode: 'access',
        vlanId: 30,
        description: 'Room 02 - Collaboration PC 1',
      },
      {
        id: 'Fa0/10',
        name: 'FastEthernet0/10',
        macAddress: '00:6D:E6:06:00:05',
        status: 'up',
        mode: 'access',
        vlanId: 30,
        description: 'Room 02 - Collaboration PC 2',
      },
      {
        id: 'Fa0/21',
        name: 'FastEthernet0/21',
        macAddress: '00:6D:E6:06:00:06',
        status: 'up',
        mode: 'access',
        vlanId: 20,
        description: 'Room 03 - Finance PC 1',
      },
      {
        id: 'Fa0/22',
        name: 'FastEthernet0/22',
        macAddress: '00:6D:E6:06:00:07',
        status: 'up',
        mode: 'access',
        vlanId: 20,
        description: 'Room 03 - Finance PC 2',
      },
      {
        id: 'Fa0/47',
        name: 'FastEthernet0/47',
        macAddress: '00:6D:E6:06:00:47',
        status: 'up',
        mode: 'access',
        vlanId: 30,
        description: 'Ground Floor Network Multifunction Printer',
      },
      {
        id: 'Fa0/48',
        name: 'FastEthernet0/48',
        macAddress: '00:6D:E6:06:00:48',
        status: 'up',
        mode: 'access',
        vlanId: 60,
        description: 'PoE+ Port to Cisco Aironet 2800 AP (Guest/Staff)',
      },
      {
        id: 'Vlan10',
        name: 'Vlan10',
        ipAddress: '192.168.10.11',
        subnetMask: '255.255.255.0',
        macAddress: '00:6D:E6:06:00:10',
        status: 'up',
        mode: 'routed',
        vlanId: 10,
        description: 'Management SVI',
      },
    ],
    runningConfig: `! Cisco Catalyst 2960-X Ground Floor IDF
hostname IDF-GF-SW01
!
vlan 10
 name MANAGEMENT
!
vlan 20
 name ADMIN
!
vlan 30
 name STAFF
!
vlan 60
 name GUEST_WIFI
!
vlan 99
 name NATIVE_MGMT
!
interface GigabitEthernet0/1
 description Trunk to Core Switch
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,60,99
 no shutdown
!
interface range FastEthernet0/1 - 10
 switchport mode access
 switchport access vlan 30
 spanning-tree portfast
!
interface range FastEthernet0/21 - 24
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
!
interface FastEthernet0/48
 switchport mode access
 switchport access vlan 60
!
interface Vlan10
 ip address 192.168.10.11 255.255.255.0
 no shutdown
!
ip default-gateway 192.168.10.1
end`,
    isConfigurable: true,
  },
  // Room 01 (Reception - Ground Floor)
  {
    id: 'PC-RM01-01',
    name: 'Room 01 - Reception Desk PC',
    hostname: 'PC-REC-01',
    type: 'pc',
    model: 'Dell OptiPlex 7090 Micro',
    floor: 'ground',
    floorLabel: 'GROUND FLOOR',
    roomId: 'room-01',
    canvasX: 200,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.30.21',
    defaultGateway: '192.168.30.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.30.21',
        subnetMask: '255.255.255.0',
        macAddress: '00:7E:F7:07:01:01',
        status: 'up',
        mode: 'access',
        vlanId: 30,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.30.21
  Subnet: 255.255.255.0
  Default Gateway: 192.168.30.1
  DNS: 192.168.50.12
  VLAN: 30 (STAFF)`,
    isConfigurable: false,
  },
  // Room 02 (Open Collaboration - Ground Floor)
  {
    id: 'PC-RM02-01',
    name: 'Room 02 - Project Collab PC',
    hostname: 'PC-COL-01',
    type: 'pc',
    model: 'Dell OptiPlex 7090 Tower',
    floor: 'ground',
    floorLabel: 'GROUND FLOOR',
    roomId: 'room-02',
    canvasX: 380,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.30.22',
    defaultGateway: '192.168.30.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.30.22',
        subnetMask: '255.255.255.0',
        macAddress: '00:7E:F7:07:02:01',
        status: 'up',
        mode: 'access',
        vlanId: 30,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.30.22
  Subnet: 255.255.255.0
  Default Gateway: 192.168.30.1
  DNS: 192.168.50.12
  VLAN: 30 (STAFF)`,
    isConfigurable: false,
  },
  // Room 03 (Financial / Admin - Ground Floor)
  {
    id: 'PC-RM03-01',
    name: 'Room 03 - Finance Admin PC',
    hostname: 'PC-FIN-01',
    type: 'pc',
    model: 'HP EliteDesk 800 G8',
    floor: 'ground',
    floorLabel: 'GROUND FLOOR',
    roomId: 'room-03',
    canvasX: 560,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.20.21',
    defaultGateway: '192.168.20.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.20.21',
        subnetMask: '255.255.255.0',
        macAddress: '00:7E:F7:07:03:01',
        status: 'up',
        mode: 'access',
        vlanId: 20,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.20.21
  Subnet: 255.255.255.0
  Default Gateway: 192.168.20.1
  DNS: 192.168.50.12
  VLAN: 20 (ADMIN)`,
    isConfigurable: false,
  },

  // --- FIRST FLOOR IDF & ENDPOINTS ---
  {
    id: 'SW-IDF-1F',
    name: 'First Floor IDF Switch',
    hostname: 'IDF-1F-SW01',
    type: 'switch',
    model: 'Cisco Catalyst 2960-X 48-Port PoE+',
    floor: 'first',
    floorLabel: 'FIRST FLOOR',
    equipmentId: 'idf-1f',
    canvasX: 700,
    canvasY: 760,
    status: 'ONLINE',
    ipAddress: '192.168.10.12',
    defaultGateway: '192.168.10.1',
    dnsServer: '192.168.50.12',
    vlans: [10, 20, 30, 40, 60, 99],
    interfaces: [
      {
        id: 'Gi0/1',
        name: 'GigabitEthernet0/1',
        macAddress: '00:8F:08:08:00:01',
        status: 'up',
        mode: 'trunk',
        nativeVlan: 99,
        allowedVlans: [10, 20, 30, 40, 60, 99],
        description: 'Fiber Trunk to Core Switch Ten1/1/2',
      },
      {
        id: 'Fa0/1',
        name: 'FastEthernet0/1',
        macAddress: '00:8F:08:08:00:02',
        status: 'up',
        mode: 'access',
        vlanId: 40,
        description: 'Room 04 - Software Dev Rig Alpha',
      },
      {
        id: 'Fa0/13',
        name: 'FastEthernet0/13',
        macAddress: '00:8F:08:08:00:13',
        status: 'up',
        mode: 'access',
        vlanId: 30,
        description: 'Room 05 - Conference Telepresence Terminal',
      },
      {
        id: 'Fa0/23',
        name: 'FastEthernet0/23',
        macAddress: '00:8F:08:08:00:23',
        status: 'up',
        mode: 'access',
        vlanId: 40,
        description: 'Room 06 - QA Automation Rig',
      },
      {
        id: 'Vlan10',
        name: 'Vlan10',
        ipAddress: '192.168.10.12',
        subnetMask: '255.255.255.0',
        macAddress: '00:8F:08:08:00:10',
        status: 'up',
        mode: 'routed',
        vlanId: 10,
      },
    ],
    runningConfig: `! Cisco Catalyst 2960-X First Floor IDF
hostname IDF-1F-SW01
!
vlan 10
 name MANAGEMENT
!
vlan 30
 name STAFF
!
vlan 40
 name IT_DEPARTMENT
!
vlan 99
 name NATIVE_MGMT
!
interface GigabitEthernet0/1
 description Trunk to Core Switch
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,30,40,99
 no shutdown
!
interface FastEthernet0/1
 description Room 04 Dev
 switchport mode access
 switchport access vlan 40
 spanning-tree portfast
!
interface FastEthernet0/13
 description Room 05 Telepresence
 switchport mode access
 switchport access vlan 30
 spanning-tree portfast
!
interface FastEthernet0/23
 description Room 06 QA
 switchport mode access
 switchport access vlan 40
 spanning-tree portfast
!
interface Vlan10
 ip address 192.168.10.12 255.255.255.0
 no shutdown
!
ip default-gateway 192.168.10.1
end`,
    isConfigurable: true,
  },
  // Room 04 (Dev Engineering - First Floor)
  {
    id: 'PC-RM04-01',
    name: 'Room 04 - Dev Workstation Alpha',
    hostname: 'DEV-RIG-01',
    type: 'pc',
    model: 'Custom Liquid-Cooled 64GB Workstation',
    floor: 'first',
    floorLabel: 'FIRST FLOOR',
    roomId: 'room-04',
    canvasX: 740,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.40.41',
    defaultGateway: '192.168.40.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.40.41',
        subnetMask: '255.255.255.0',
        macAddress: '00:9A:09:09:04:01',
        status: 'up',
        mode: 'access',
        vlanId: 40,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.40.41
  Subnet: 255.255.255.0
  Default Gateway: 192.168.40.1
  DNS: 192.168.50.12
  VLAN: 40 (IT_DEPARTMENT)`,
    isConfigurable: false,
  },
  // Room 05 (Conference & Video Telepresence - First Floor)
  {
    id: 'PC-RM05-01',
    name: 'Room 05 - Cisco Webex Telepresence',
    hostname: 'CONF-ROOM05-CODEC',
    type: 'laptop',
    model: 'Cisco Webex Room Kit Pro 4K',
    floor: 'first',
    floorLabel: 'FIRST FLOOR',
    roomId: 'room-05',
    canvasX: 920,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.30.25',
    defaultGateway: '192.168.30.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.30.25',
        subnetMask: '255.255.255.0',
        macAddress: '00:9A:09:09:05:01',
        status: 'up',
        mode: 'access',
        vlanId: 30,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.30.25
  Subnet: 255.255.255.0
  Default Gateway: 192.168.30.1
  DNS: 192.168.50.12
  VLAN: 30 (STAFF)`,
    isConfigurable: false,
  },
  // Room 06 (QA Lab - First Floor)
  {
    id: 'PC-RM06-01',
    name: 'Room 06 - QA Systems Test Bench',
    hostname: 'QA-BENCH-01',
    type: 'pc',
    model: 'Lenovo ThinkStation P620',
    floor: 'first',
    floorLabel: 'FIRST FLOOR',
    roomId: 'room-06',
    canvasX: 1100,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.40.42',
    defaultGateway: '192.168.40.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.40.42',
        subnetMask: '255.255.255.0',
        macAddress: '00:9A:09:09:06:01',
        status: 'up',
        mode: 'access',
        vlanId: 40,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.40.42
  Subnet: 255.255.255.0
  Default Gateway: 192.168.40.1
  DNS: 192.168.50.12
  VLAN: 40 (IT_DEPARTMENT)`,
    isConfigurable: false,
  },

  // --- SECOND FLOOR IDF & ENDPOINTS ---
  {
    id: 'SW-IDF-2F',
    name: 'Second Floor IDF Switch',
    hostname: 'IDF-2F-SW01',
    type: 'switch',
    model: 'Cisco Catalyst 2960-X 48-Port PoE+',
    floor: 'second',
    floorLabel: 'SECOND FLOOR',
    equipmentId: 'idf-2f',
    canvasX: 1040,
    canvasY: 760,
    status: 'ONLINE',
    ipAddress: '192.168.10.13',
    defaultGateway: '192.168.10.1',
    dnsServer: '192.168.50.12',
    vlans: [10, 20, 30, 40, 60, 99],
    interfaces: [
      {
        id: 'Gi0/1',
        name: 'GigabitEthernet0/1',
        macAddress: '00:AB:10:10:00:01',
        status: 'up',
        mode: 'trunk',
        nativeVlan: 99,
        allowedVlans: [10, 20, 30, 40, 60, 99],
        description: 'Fiber Trunk to Core Switch Ten1/1/3',
      },
      {
        id: 'Fa0/1',
        name: 'FastEthernet0/1',
        macAddress: '00:AB:10:10:00:02',
        status: 'up',
        mode: 'access',
        vlanId: 20,
        description: 'Room 07 - Chief Executive Desktop PC',
      },
      {
        id: 'Fa0/7',
        name: 'FastEthernet0/7',
        macAddress: '00:AB:10:10:00:07',
        status: 'up',
        mode: 'access',
        vlanId: 20,
        description: 'Room 08 - Strategic Boardroom Presentation Unit',
      },
      {
        id: 'Fa0/19',
        name: 'FastEthernet0/19',
        macAddress: '00:AB:10:10:00:19',
        status: 'up',
        mode: 'access',
        vlanId: 40,
        description: 'Room 09 - UX Design & Prototyping Mac Studio',
      },
      {
        id: 'Fa0/47',
        name: 'FastEthernet0/47',
        macAddress: '00:AB:10:10:00:47',
        status: 'up',
        mode: 'access',
        vlanId: 20,
        description: 'Executive Color Laser Printer',
      },
      {
        id: 'Vlan10',
        name: 'Vlan10',
        ipAddress: '192.168.10.13',
        subnetMask: '255.255.255.0',
        macAddress: '00:AB:10:10:00:10',
        status: 'up',
        mode: 'routed',
        vlanId: 10,
      },
    ],
    runningConfig: `! Cisco Catalyst 2960-X Second Floor IDF
hostname IDF-2F-SW01
!
vlan 10
 name MANAGEMENT
!
vlan 20
 name ADMIN
!
vlan 40
 name IT_DEPARTMENT
!
vlan 99
 name NATIVE_MGMT
!
interface GigabitEthernet0/1
 description Trunk to Core Switch
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,40,99
 no shutdown
!
interface range FastEthernet0/1 - 10
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
!
interface range FastEthernet0/19 - 24
 switchport mode access
 switchport access vlan 40
 spanning-tree portfast
!
interface Vlan10
 ip address 192.168.10.13 255.255.255.0
 no shutdown
!
ip default-gateway 192.168.10.1
end`,
    isConfigurable: true,
  },
  // Room 07 (CEO Executive Suite - Second Floor)
  {
    id: 'PC-RM07-01',
    name: 'Room 07 - CEO Executive Workstation',
    hostname: 'CEO-OFFICE-PC',
    type: 'pc',
    model: 'Apple Mac Studio M2 Ultra / Dual 5K',
    floor: 'second',
    floorLabel: 'SECOND FLOOR',
    roomId: 'room-07',
    canvasX: 1280,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.20.71',
    defaultGateway: '192.168.20.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.20.71',
        subnetMask: '255.255.255.0',
        macAddress: '00:BC:11:11:07:01',
        status: 'up',
        mode: 'access',
        vlanId: 20,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.20.71
  Subnet: 255.255.255.0
  Default Gateway: 192.168.20.1
  DNS: 192.168.50.12
  VLAN: 20 (ADMIN)`,
    isConfigurable: false,
  },
  // Room 08 (Boardroom - Second Floor)
  {
    id: 'PC-RM08-01',
    name: 'Room 08 - Boardroom Smart Display',
    hostname: 'BOARDROOM-HUB',
    type: 'laptop',
    model: 'Microsoft Surface Hub 2S 85"',
    floor: 'second',
    floorLabel: 'SECOND FLOOR',
    roomId: 'room-08',
    canvasX: 1460,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.20.81',
    defaultGateway: '192.168.20.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.20.81',
        subnetMask: '255.255.255.0',
        macAddress: '00:BC:11:11:08:01',
        status: 'up',
        mode: 'access',
        vlanId: 20,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.20.81
  Subnet: 255.255.255.0
  Default Gateway: 192.168.20.1
  DNS: 192.168.50.12
  VLAN: 20 (ADMIN)`,
    isConfigurable: false,
  },
  // Room 09 (Product Innovation & UX Studio - Second Floor)
  {
    id: 'PC-RM09-01',
    name: 'Room 09 - UX Design Rig',
    hostname: 'UX-STUDIO-RIG',
    type: 'pc',
    model: 'Custom RTX 4090 Design Station',
    floor: 'second',
    floorLabel: 'SECOND FLOOR',
    roomId: 'room-09',
    canvasX: 1640,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.40.91',
    defaultGateway: '192.168.40.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.40.91',
        subnetMask: '255.255.255.0',
        macAddress: '00:BC:11:11:09:01',
        status: 'up',
        mode: 'access',
        vlanId: 40,
      },
    ],
    runningConfig: `ipconfig:
  IP: 192.168.40.91
  Subnet: 255.255.255.0
  Default Gateway: 192.168.40.1
  DNS: 192.168.50.12
  VLAN: 40 (IT_DEPARTMENT)`,
    isConfigurable: false,
  },
  // Floor Network Printer
  {
    id: 'PRINTER-GF',
    name: 'Ground Floor Workgroup Printer',
    hostname: 'PRT-GF-XEROX',
    type: 'printer',
    model: 'Xerox AltaLink C8155 Color MFP',
    floor: 'ground',
    floorLabel: 'GROUND FLOOR',
    roomId: 'room-02',
    canvasX: 470,
    canvasY: 900,
    status: 'ONLINE',
    ipAddress: '192.168.30.99',
    defaultGateway: '192.168.30.1',
    dnsServer: '192.168.50.12',
    interfaces: [
      {
        id: 'Fa0',
        name: 'FastEthernet0',
        ipAddress: '192.168.30.99',
        subnetMask: '255.255.255.0',
        macAddress: '00:00:AA:12:34:56',
        status: 'up',
        mode: 'access',
        vlanId: 30,
      },
    ],
    runningConfig: `network:
  IP: 192.168.30.99
  Subnet: 255.255.255.0
  Gateway: 192.168.30.1
  Services: RAW 9100, IPP 631, LPD 515`,
    isConfigurable: false,
  },
  // Wireless AP Ground Floor
  {
    id: 'AP-GF-01',
    name: 'Ground Floor Cisco Aironet AP',
    hostname: 'AP-GF-01',
    type: 'ap',
    model: 'Cisco Catalyst 9120AX Wi-Fi 6',
    floor: 'ground',
    floorLabel: 'GROUND FLOOR',
    roomId: 'room-01',
    canvasX: 290,
    canvasY: 820,
    status: 'ONLINE',
    ipAddress: '192.168.60.10',
    defaultGateway: '192.168.60.1',
    interfaces: [
      {
        id: 'Gig0',
        name: 'GigabitEthernet0',
        ipAddress: '192.168.60.10',
        subnetMask: '255.255.255.0',
        macAddress: '00:F2:8B:20:00:01',
        status: 'up',
        mode: 'access',
        vlanId: 60,
      },
    ],
    runningConfig: `! Cisco Catalyst 9120AX Access Point
SSID 1: "AcmeCorp-Corporate" (WPA3-Enterprise, VLAN 30)
SSID 2: "AcmeCorp-Guest" (Open/Portal, VLAN 60)`,
    isConfigurable: false,
  },
];

export const INITIAL_CONNECTIONS: NetworkConnection[] = [
  // WAN / Transit
  {
    id: 'link-cloud-isp',
    fromDeviceId: 'INTERNET-CLOUD',
    fromInterfaceId: 'Eth0/0',
    toDeviceId: 'ISP-ROUTER',
    toInterfaceId: 'Gi0/0/0',
    cableType: 'fiber_om4',
    status: 'active',
    bandwidthMbps: 10000,
  },
  {
    id: 'link-isp-edge',
    fromDeviceId: 'ISP-ROUTER',
    fromInterfaceId: 'Gi0/0/1',
    toDeviceId: 'EDGE-ROUTER',
    toInterfaceId: 'Gi0/0/0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 1000,
  },
  {
    id: 'link-edge-asa',
    fromDeviceId: 'EDGE-ROUTER',
    fromInterfaceId: 'Gi0/0/1',
    toDeviceId: 'ASA-FIREWALL',
    toInterfaceId: 'Gi1/1',
    cableType: 'copper_crossover',
    status: 'active',
    bandwidthMbps: 1000,
  },
  {
    id: 'link-asa-core',
    fromDeviceId: 'ASA-FIREWALL',
    fromInterfaceId: 'Gi1/2',
    toDeviceId: 'CORE-SWITCH',
    toInterfaceId: 'Gi1/0/1',
    cableType: 'copper_crossover',
    status: 'active',
    bandwidthMbps: 1000,
  },
  // Core L3 Switch to IDFs (10GbE OM4 Fiber Trunks)
  {
    id: 'link-core-idfgf',
    fromDeviceId: 'CORE-SWITCH',
    fromInterfaceId: 'Ten1/1/1',
    toDeviceId: 'SW-IDF-GF',
    toInterfaceId: 'Gi0/1',
    cableType: 'fiber_om4',
    status: 'active',
    bandwidthMbps: 10000,
  },
  {
    id: 'link-core-idf1f',
    fromDeviceId: 'CORE-SWITCH',
    fromInterfaceId: 'Ten1/1/2',
    toDeviceId: 'SW-IDF-1F',
    toInterfaceId: 'Gi0/1',
    cableType: 'fiber_om4',
    status: 'active',
    bandwidthMbps: 10000,
  },
  {
    id: 'link-core-idf2f',
    fromDeviceId: 'CORE-SWITCH',
    fromInterfaceId: 'Ten1/1/3',
    toDeviceId: 'SW-IDF-2F',
    toInterfaceId: 'Gi0/1',
    cableType: 'fiber_om4',
    status: 'active',
    bandwidthMbps: 10000,
  },
  // Core Switch to Servers (VLAN 50 Server Farm)
  {
    id: 'link-core-srvdhcp',
    fromDeviceId: 'CORE-SWITCH',
    fromInterfaceId: 'Gi1/0/20',
    toDeviceId: 'SRV-DHCP',
    toInterfaceId: 'Eth0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 1000,
  },
  {
    id: 'link-core-srvdns',
    fromDeviceId: 'CORE-SWITCH',
    fromInterfaceId: 'Gi1/0/21',
    toDeviceId: 'SRV-DNS',
    toInterfaceId: 'Eth0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 1000,
  },
  {
    id: 'link-core-srvweb',
    fromDeviceId: 'CORE-SWITCH',
    fromInterfaceId: 'Gi1/0/22',
    toDeviceId: 'SRV-WEB',
    toInterfaceId: 'Eth0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 1000,
  },
  {
    id: 'link-core-srvnas',
    fromDeviceId: 'CORE-SWITCH',
    fromInterfaceId: 'Gi1/0/23',
    toDeviceId: 'SRV-STORAGE',
    toInterfaceId: 'Eth0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 1000,
  },
  // Ground Floor IDF to Endpoints
  {
    id: 'link-idfgf-pc1',
    fromDeviceId: 'SW-IDF-GF',
    fromInterfaceId: 'Fa0/1',
    toDeviceId: 'PC-RM01-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  {
    id: 'link-idfgf-pc2',
    fromDeviceId: 'SW-IDF-GF',
    fromInterfaceId: 'Fa0/9',
    toDeviceId: 'PC-RM02-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  {
    id: 'link-idfgf-pc3',
    fromDeviceId: 'SW-IDF-GF',
    fromInterfaceId: 'Fa0/21',
    toDeviceId: 'PC-RM03-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  {
    id: 'link-idfgf-printer',
    fromDeviceId: 'SW-IDF-GF',
    fromInterfaceId: 'Fa0/47',
    toDeviceId: 'PRINTER-GF',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  {
    id: 'link-idfgf-ap',
    fromDeviceId: 'SW-IDF-GF',
    fromInterfaceId: 'Fa0/48',
    toDeviceId: 'AP-GF-01',
    toInterfaceId: 'Gig0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 1000,
  },
  // First Floor IDF to Endpoints
  {
    id: 'link-idf1f-pc4',
    fromDeviceId: 'SW-IDF-1F',
    fromInterfaceId: 'Fa0/1',
    toDeviceId: 'PC-RM04-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  {
    id: 'link-idf1f-pc5',
    fromDeviceId: 'SW-IDF-1F',
    fromInterfaceId: 'Fa0/13',
    toDeviceId: 'PC-RM05-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  {
    id: 'link-idf1f-pc6',
    fromDeviceId: 'SW-IDF-1F',
    fromInterfaceId: 'Fa0/23',
    toDeviceId: 'PC-RM06-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  // Second Floor IDF to Endpoints
  {
    id: 'link-idf2f-pc7',
    fromDeviceId: 'SW-IDF-2F',
    fromInterfaceId: 'Fa0/1',
    toDeviceId: 'PC-RM07-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  {
    id: 'link-idf2f-pc8',
    fromDeviceId: 'SW-IDF-2F',
    fromInterfaceId: 'Fa0/7',
    toDeviceId: 'PC-RM08-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
  {
    id: 'link-idf2f-pc9',
    fromDeviceId: 'SW-IDF-2F',
    fromInterfaceId: 'Fa0/19',
    toDeviceId: 'PC-RM09-01',
    toInterfaceId: 'Fa0',
    cableType: 'copper_straight',
    status: 'active',
    bandwidthMbps: 100,
  },
];

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  {
    id: 'lab-01-connect-ping',
    level: 'beginner',
    title: 'Lab 1: Connect Two Endpoints & Test Ping',
    objective: 'Verify Layer 2 switch forwarding and test ICMP echo connectivity between two staff workstations in Room 01 and Room 02.',
    topologySummary: 'PC-REC-01 (192.168.30.21) -> IDF-GF-SW01 -> PC-COL-01 (192.168.30.22)',
    steps: [
      'Open the CLI terminal or ping simulation dock.',
      'Select PC-RM01-01 as the source device.',
      'Ping the target PC in Room 02 at 192.168.30.22.',
      'Verify that all 5 ICMP echo replies succeed with 0% packet loss.',
    ],
    cliCommands: [
      'ping 192.168.30.22',
    ],
    expectedResult: 'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms.',
    verificationCommands: ['ping 192.168.30.22'],
    hint: 'Both devices are on VLAN 30 (STAFF) and connected to IDF-GF-SW01.',
    verifyFnName: 'verifyPingLab1',
  },
  {
    id: 'lab-02-switch-mgmt',
    level: 'beginner',
    title: 'Lab 2: Switch Hostname & Management IP',
    objective: 'Configure a descriptive hostname and verify management SVI on the Ground Floor IDF access switch.',
    topologySummary: 'IDF-GF-SW01 (Cisco Catalyst 2960-X)',
    steps: [
      'Select IDF-GF-SW01 in the CLI terminal.',
      'Enter privileged EXEC mode with "enable".',
      'Enter global configuration mode with "configure terminal".',
      'Set the hostname to "IDF-GF-SW01".',
      'Verify the Management SVI on interface Vlan10.',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'hostname IDF-GF-SW01',
      'interface Vlan10',
      'ip address 192.168.10.11 255.255.255.0',
      'no shutdown',
      'exit',
    ],
    expectedResult: 'Switch hostname changes to IDF-GF-SW01 and Vlan10 is up/up.',
    verificationCommands: ['show ip interface brief', 'show running-config'],
    hint: 'Use "show ip interface brief" to check interface status.',
    verifyFnName: 'verifySwitchMgmt',
  },
  {
    id: 'lab-03-vlan-creation',
    level: 'intermediate',
    title: 'Lab 3: Enterprise VLAN Provisioning',
    objective: 'Create VLAN 10 (MANAGEMENT), VLAN 20 (ADMIN), VLAN 30 (STAFF), and VLAN 40 (IT_DEPARTMENT) on the Core Switch.',
    topologySummary: 'CORE-SWITCH (Cisco Catalyst 3850 Layer 3)',
    steps: [
      'Select CORE-SWITCH in the CLI.',
      'Enter global configuration mode ("enable" then "configure terminal").',
      'Create VLAN 10 with "vlan 10" and name it "MANAGEMENT".',
      'Create VLAN 20 and name it "ADMIN".',
      'Create VLAN 30 and name it "STAFF".',
      'Create VLAN 40 and name it "IT_DEPARTMENT".',
      'Verify with "show vlan brief".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'vlan 10',
      'name MANAGEMENT',
      'vlan 20',
      'name ADMIN',
      'vlan 30',
      'name STAFF',
      'vlan 40',
      'name IT_DEPARTMENT',
      'exit',
      'show vlan brief',
    ],
    expectedResult: 'All 4 VLANs appear in the active VLAN database.',
    verificationCommands: ['show vlan brief'],
    hint: 'Command "show vlan brief" outputs the VLAN ID, Name, and Status.',
    verifyFnName: 'verifyVlansLab3',
  },
  {
    id: 'lab-04-access-ports',
    level: 'intermediate',
    title: 'Lab 4: Access Port & VLAN Membership',
    objective: 'Configure switchports FastEthernet0/1 through Fa0/10 as Access ports in VLAN 30 (STAFF).',
    topologySummary: 'IDF-GF-SW01 -> Room 01 & 02 Workstations',
    steps: [
      'Select IDF-GF-SW01 in the CLI.',
      'Enter config mode: "enable", "conf t".',
      'Navigate to interface: "interface FastEthernet0/1".',
      'Set switchport mode: "switchport mode access".',
      'Assign to VLAN: "switchport access vlan 30".',
      'Enable spanning-tree portfast: "spanning-tree portfast".',
      'Verify with "show interfaces status".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'interface FastEthernet0/1',
      'switchport mode access',
      'switchport access vlan 30',
      'no shutdown',
      'exit',
    ],
    expectedResult: 'Port Fa0/1 is active in VLAN 30.',
    verificationCommands: ['show interfaces status', 'show running-config'],
    hint: 'Remember "switchport mode access" before specifying the VLAN ID.',
    verifyFnName: 'verifyAccessPortsLab4',
  },
  {
    id: 'lab-05-trunk-ports',
    level: 'intermediate',
    title: 'Lab 5: 802.1Q Fiber Trunking',
    objective: 'Configure 802.1Q encapsulation, trunk mode, and native VLAN 99 on the uplink to Core Switch.',
    topologySummary: 'IDF-1F-SW01 Gi0/1 <--- 10G Fiber ---> CORE-SWITCH Ten1/1/2',
    steps: [
      'Select IDF-1F-SW01.',
      'Configure GigabitEthernet0/1 as a trunk.',
      'Set native VLAN: "switchport trunk native vlan 99".',
      'Specify allowed VLANs: "switchport trunk allowed vlan 10,20,30,40,50,60,99".',
      'Verify trunking state using "show interfaces trunk".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'interface GigabitEthernet0/1',
      'switchport mode trunk',
      'switchport trunk native vlan 99',
      'switchport trunk allowed vlan 10,20,30,40,50,60,99',
      'no shutdown',
      'exit',
      'show interfaces trunk',
    ],
    expectedResult: 'Gi0/1 displays status "trunking" with 802.1q encapsulation.',
    verificationCommands: ['show interfaces trunk'],
    hint: '802.1Q tags Ethernet frames so multiple VLANs traverse a single physical fiber link.',
    verifyFnName: 'verifyTrunkPortsLab5',
  },
  {
    id: 'lab-06-intervlan-routing',
    level: 'intermediate',
    title: 'Lab 6: Inter-VLAN Routing via SVI',
    objective: 'Enable hardware IP routing on the Core Switch and configure Switch Virtual Interfaces (SVIs) as default gateways for VLANs 20, 30, and 40.',
    topologySummary: 'CORE-SWITCH (Layer 3 Routing Matrix)',
    steps: [
      'Select CORE-SWITCH in the CLI.',
      'Enable global routing: "ip routing".',
      'Configure SVI for VLAN 20: "interface Vlan20", "ip address 192.168.20.1 255.255.255.0", "no shutdown".',
      'Configure SVI for VLAN 30: "interface Vlan30", "ip address 192.168.30.1 255.255.255.0", "no shutdown".',
      'Configure SVI for VLAN 40: "interface Vlan40", "ip address 192.168.40.1 255.255.255.0", "no shutdown".',
      'Verify connected routes with "show ip route".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'ip routing',
      'interface Vlan20',
      'ip address 192.168.20.1 255.255.255.0',
      'no shutdown',
      'interface Vlan30',
      'ip address 192.168.30.1 255.255.255.0',
      'no shutdown',
      'interface Vlan40',
      'ip address 192.168.40.1 255.255.255.0',
      'no shutdown',
      'exit',
      'show ip route',
    ],
    expectedResult: 'Routes for 192.168.20.0/24, 30.0/24, 40.0/24 appear as directly connected (C) in routing table.',
    verificationCommands: ['show ip route'],
    hint: 'Without "ip routing", the L3 switch functions only as a standard L2 switch.',
    verifyFnName: 'verifyInterVlanLab6',
  },
  {
    id: 'lab-07-dhcp-pool',
    level: 'intermediate',
    title: 'Lab 7: Cisco IOS DHCP Server Pool',
    objective: 'Configure a dynamic IP address pool for Staff workstations and define the default gateway and DNS options.',
    topologySummary: 'CORE-SWITCH / SRV-DHCP',
    steps: [
      'Select CORE-SWITCH in the CLI.',
      'Exclude static infrastructure IPs: "ip dhcp excluded-address 192.168.30.1 192.168.30.9".',
      'Create pool: "ip dhcp pool STAFF_POOL".',
      'Define network: "network 192.168.30.0 255.255.255.0".',
      'Set default router: "default-router 192.168.30.1".',
      'Set DNS server: "dns-server 192.168.50.12".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'ip dhcp excluded-address 192.168.30.1 192.168.30.9',
      'ip dhcp pool STAFF_POOL',
      'network 192.168.30.0 255.255.255.0',
      'default-router 192.168.30.1',
      'dns-server 192.168.50.12',
      'exit',
    ],
    expectedResult: 'DHCP pool STAFF_POOL is active and servicing client requests.',
    verificationCommands: ['show running-config'],
    hint: 'Excluding .1 through .9 prevents IP collisions with static gateways and printers.',
    verifyFnName: 'verifyDhcpLab7',
  },
  {
    id: 'lab-08-static-route',
    level: 'intermediate',
    title: 'Lab 8: Default Gateway of Last Resort',
    objective: 'Configure a static default route on the Core Switch pointing upstream traffic to the Cisco ASA Firewall.',
    topologySummary: 'CORE-SWITCH (172.16.2.2) ---> ASA-FW01 (172.16.2.1)',
    steps: [
      'Select CORE-SWITCH.',
      'Enter config mode: "enable", "configure terminal".',
      'Add default route: "ip route 0.0.0.0 0.0.0.0 172.16.2.1".',
      'Verify the Gateway of last resort with "show ip route".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'ip route 0.0.0.0 0.0.0.0 172.16.2.1',
      'exit',
      'show ip route',
    ],
    expectedResult: 'Gateway of last resort is 172.16.2.1 to network 0.0.0.0 (S* 0.0.0.0/0).',
    verificationCommands: ['show ip route'],
    hint: '0.0.0.0 0.0.0.0 matches all non-local destination IP addresses.',
    verifyFnName: 'verifyStaticRouteLab8',
  },
  {
    id: 'lab-09-ospf-routing',
    level: 'advanced',
    title: 'Lab 9: OSPF Dynamic Routing Protocol',
    objective: 'Configure OSPF Area 0 between the Core Switch and Edge Router to dynamically advertise internal subnets.',
    topologySummary: 'CORE-SWITCH <---> EDGE-ROUTER (OSPF Area 0)',
    steps: [
      'Select CORE-SWITCH.',
      'Start OSPF process: "router ospf 1".',
      'Advertise transit network: "network 172.16.2.0 0.0.0.3 area 0".',
      'Advertise server farm: "network 192.168.50.0 0.0.0.255 area 0".',
      'Verify OSPF neighbors with "show ip ospf neighbor".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'router ospf 1',
      'network 172.16.2.0 0.0.0.3 area 0',
      'network 192.168.50.0 0.0.0.255 area 0',
      'exit',
      'show ip route',
    ],
    expectedResult: 'OSPF process 1 is active with Area 0 backbone membership.',
    verificationCommands: ['show ip route', 'show running-config'],
    hint: 'Remember to use wildcard masks in Cisco OSPF network statements.',
    verifyFnName: 'verifyOspfLab9',
  },
  {
    id: 'lab-10-acl-security',
    level: 'advanced',
    title: 'Lab 10: Access Control Lists (ACL)',
    objective: 'Block Guest Wi-Fi (VLAN 60) from accessing the sensitive Server Farm (VLAN 50) while permitting HTTP/HTTPS and DNS.',
    topologySummary: 'ASA-FIREWALL / CORE-SWITCH Access List',
    steps: [
      'Select CORE-SWITCH or ASA-FIREWALL.',
      'Create extended ACL: "ip access-list extended BLOCK_GUEST_SERVERS".',
      'Deny IP from VLAN 60 to VLAN 50: "deny ip 192.168.60.0 0.0.0.255 192.168.50.0 0.0.0.255".',
      'Permit all other outbound traffic: "permit ip any any".',
      'Apply to Vlan60 inbound: "interface Vlan60", "ip access-group BLOCK_GUEST_SERVERS in".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'ip access-list extended BLOCK_GUEST_SERVERS',
      'deny ip 192.168.60.0 0.0.0.255 192.168.50.0 0.0.0.255',
      'permit ip any any',
      'interface Vlan60',
      'ip access-group BLOCK_GUEST_SERVERS in',
      'exit',
    ],
    expectedResult: 'Packets from 192.168.60.x to 192.168.50.x are administratively dropped.',
    verificationCommands: ['show access-lists'],
    hint: 'Cisco ACLs evaluate rules top-down with an implicit deny all at the end.',
    verifyFnName: 'verifyAclLab10',
  },
  {
    id: 'lab-11-port-security',
    level: 'advanced',
    title: 'Lab 11: Switchport Port Security & Sticky MAC',
    objective: 'Harden access ports against rogue device attachment using dynamic Sticky MAC address learning.',
    topologySummary: 'IDF-GF-SW01 Interface Fa0/1',
    steps: [
      'Select IDF-GF-SW01.',
      'Enter interface: "interface FastEthernet0/1".',
      'Enable port security: "switchport port-security".',
      'Set max MACs: "switchport port-security maximum 1".',
      'Enable sticky learning: "switchport port-security mac-address sticky".',
      'Set violation mode: "switchport port-security violation shutdown".',
    ],
    cliCommands: [
      'enable',
      'configure terminal',
      'interface FastEthernet0/1',
      'switchport mode access',
      'switchport port-security',
      'switchport port-security maximum 1',
      'switchport port-security mac-address sticky',
      'switchport port-security violation shutdown',
      'exit',
    ],
    expectedResult: 'Port security enabled with violation action "shutdown" and sticky learning.',
    verificationCommands: ['show port-security interface FastEthernet0/1'],
    hint: 'Sticky MAC saves learned addresses directly into the running-config.',
    verifyFnName: 'verifyPortSecurityLab11',
  },
  {
    id: 'lab-12-troubleshoot',
    level: 'advanced',
    title: 'Lab 12: Network Segmentation Troubleshooting',
    objective: 'Diagnose why DEV-RIG-01 in Room 04 cannot ping the ERP Web Server at 192.168.50.20.',
    topologySummary: 'Troubleshoot path: DEV-RIG-01 -> IDF-1F -> CORE-SWITCH -> SRV-WEB01',
    steps: [
      'Inspect IP configuration on DEV-RIG-01: default gateway must be 192.168.40.1.',
      'Check IDF-1F trunk status: ensure VLAN 40 is allowed on trunk Gi0/1.',
      'Check CORE-SWITCH routing table: ensure "ip routing" is enabled and Vlan40 / Vlan50 SVIs are up.',
      'Issue test ping from DEV-RIG-01 to 192.168.50.20.',
    ],
    cliCommands: [
      'show ip route',
      'show interfaces trunk',
      'ping 192.168.50.20',
    ],
    expectedResult: 'Trunk allows VLAN 40, SVI is up, and ping to 192.168.50.20 returns !!!!!.',
    verificationCommands: ['ping 192.168.50.20'],
    hint: 'Check if VLAN 40 was pruned from the trunk or if the default gateway was misconfigured.',
    verifyFnName: 'verifyTroubleshootLab12',
  },
];
