import { CiscoDevice, DeviceInterface } from '../types';

export type IosMode =
  | 'user'
  | 'priv'
  | 'config'
  | 'config-if'
  | 'config-vlan'
  | 'config-router'
  | 'config-dhcp';

export interface CliSessionState {
  deviceId: string;
  mode: IosMode;
  contextInterface?: string;
  contextVlan?: number;
  contextRouter?: string;
  contextDhcp?: string;
}

export interface CliCommandResult {
  output: string;
  newSession: CliSessionState;
  updatedDevice?: CiscoDevice;
  clearScreen?: boolean;
}

export function getPrompt(device: CiscoDevice, session: CliSessionState): string {
  const host = device.hostname || device.name || 'Switch';
  switch (session.mode) {
    case 'user':
      return `${host}>`;
    case 'priv':
      return `${host}#`;
    case 'config':
      return `${host}(config)#`;
    case 'config-if':
      return `${host}(config-if)#`;
    case 'config-vlan':
      return `${host}(config-vlan)#`;
    case 'config-router':
      return `${host}(config-router)#`;
    case 'config-dhcp':
      return `${host}(dhcp-config)#`;
    default:
      return `${host}#`;
  }
}

export function executeCiscoCommand(
  rawCommand: string,
  device: CiscoDevice,
  session: CliSessionState,
  allDevices: CiscoDevice[] = []
): CliCommandResult {
  const trimmed = rawCommand.trim();
  const lower = trimmed.toLowerCase();
  const parts = trimmed.split(/\s+/);
  const cmd = parts[0]?.toLowerCase() || '';

  if (!trimmed) {
    return { output: '', newSession: { ...session } };
  }

  // Handle help / ?
  if (trimmed === '?' || trimmed === 'help') {
    return {
      output: getHelpForMode(session.mode, device),
      newSession: { ...session },
    };
  }

  // Clear screen
  if (lower === 'clear' || lower === 'cls') {
    return { output: '', newSession: { ...session }, clearScreen: true };
  }

  // Handle navigation commands across modes
  if (lower === 'exit') {
    if (session.mode === 'config-if' || session.mode === 'config-vlan' || session.mode === 'config-router' || session.mode === 'config-dhcp') {
      return {
        output: '',
        newSession: { ...session, mode: 'config', contextInterface: undefined, contextVlan: undefined, contextDhcp: undefined, contextRouter: undefined },
      };
    }
    if (session.mode === 'config') {
      return {
        output: '%SYS-5-CONFIG_I: Configured from console by console',
        newSession: { ...session, mode: 'priv' },
      };
    }
    if (session.mode === 'priv') {
      return { output: '', newSession: { ...session, mode: 'user' } };
    }
    return { output: '', newSession: { ...session } };
  }

  if (lower === 'end') {
    return {
      output: '%SYS-5-CONFIG_I: Configured from console by console',
      newSession: {
        ...session,
        mode: 'priv',
        contextInterface: undefined,
        contextVlan: undefined,
        contextDhcp: undefined,
        contextRouter: undefined,
      },
    };
  }

  // USER EXEC MODE
  if (session.mode === 'user') {
    if (lower === 'enable' || lower === 'en') {
      return { output: '', newSession: { ...session, mode: 'priv' } };
    }
    if (lower.startsWith('show ')) {
      return handleShowCommands(trimmed, device, allDevices, session);
    }
    if (lower.startsWith('ping ')) {
      return handlePingCommand(parts[1], device, allDevices, session);
    }
    return {
      output: `% Invalid command "${trimmed}". Type "enable" to enter privileged mode or "?" for help.`,
      newSession: { ...session },
    };
  }

  // PRIVILEGED EXEC MODE
  if (session.mode === 'priv') {
    if (lower === 'disable') {
      return { output: '', newSession: { ...session, mode: 'user' } };
    }
    if (lower === 'configure terminal' || lower === 'conf t' || lower === 'con t') {
      return {
        output: `Enter configuration commands, one per line.  End with CNTL/Z or "end".`,
        newSession: { ...session, mode: 'config' },
      };
    }
    if (lower.startsWith('show ')) {
      return handleShowCommands(trimmed, device, allDevices, session);
    }
    if (lower.startsWith('ping ')) {
      return handlePingCommand(parts[1], device, allDevices, session);
    }
    if (lower.startsWith('traceroute ') || lower.startsWith('tracert ')) {
      return handleTracerouteCommand(parts[1], device, allDevices, session);
    }
    if (lower === 'write memory' || lower === 'wr' || lower === 'copy running-config startup-config' || lower === 'copy run start') {
      return {
        output: `Building configuration...\n[OK]\n% Configuration saved to NVRAM`,
        newSession: { ...session },
      };
    }
    if (lower === 'reload') {
      return {
        output: `System configuration has been modified. Save? [yes/no]: yes\nProceed with reload? [confirm]\n%SYS-5-RELOAD: Reloading system...`,
        newSession: { ...session },
      };
    }
    return {
      output: `% Invalid command "${trimmed}". Type "configure terminal" to enter config mode or "?" for help.`,
      newSession: { ...session },
    };
  }

  // GLOBAL CONFIG MODE
  if (session.mode === 'config') {
    // hostname <name>
    if (lower.startsWith('hostname ')) {
      const newHost = parts[1] || 'Switch';
      const updated = {
        ...device,
        hostname: newHost,
        runningConfig: device.runningConfig.replace(/hostname\s+\S+/, `hostname ${newHost}`),
      };
      return {
        output: '',
        newSession: { ...session },
        updatedDevice: updated,
      };
    }

    // ip routing
    if (lower === 'ip routing') {
      const updated = {
        ...device,
        ipRoutingEnabled: true,
      };
      return {
        output: '',
        newSession: { ...session },
        updatedDevice: updated,
      };
    }

    // ip route <dest> <mask> <next-hop>
    if (lower.startsWith('ip route ')) {
      if (parts.length < 5) {
        return {
          output: `% Incomplete command. Syntax: ip route <network> <subnet-mask> <next-hop>`,
          newSession: { ...session },
        };
      }
      return {
        output: '',
        newSession: { ...session },
      };
    }

    // vlan <id>
    if (lower.startsWith('vlan ')) {
      const vlanId = parseInt(parts[1], 10);
      if (isNaN(vlanId) || vlanId < 1 || vlanId > 4094) {
        return {
          output: `% Invalid VLAN ID. Range is 1-4094.`,
          newSession: { ...session },
        };
      }
      const existingVlans = device.vlans || [1];
      const newVlans = existingVlans.includes(vlanId) ? existingVlans : [...existingVlans, vlanId].sort((a, b) => a - b);
      const updated = { ...device, vlans: newVlans };
      return {
        output: '',
        newSession: { ...session, mode: 'config-vlan', contextVlan: vlanId },
        updatedDevice: updated,
      };
    }

    // interface <name>
    if (lower.startsWith('interface ') || lower.startsWith('int ')) {
      const intfName = parts.slice(1).join('');
      const matchedIntf = findInterface(device, intfName);
      if (!matchedIntf) {
        return {
          output: `% Invalid interface type or number: "${intfName}". Available interfaces: ${device.interfaces.map(i => i.id).join(', ')}`,
          newSession: { ...session },
        };
      }
      return {
        output: '',
        newSession: { ...session, mode: 'config-if', contextInterface: matchedIntf.id },
      };
    }

    // ip dhcp pool <name>
    if (lower.startsWith('ip dhcp pool ')) {
      const poolName = parts[3] || 'POOL-1';
      return {
        output: '',
        newSession: { ...session, mode: 'config-dhcp', contextDhcp: poolName },
      };
    }

    // router ospf <id>
    if (lower.startsWith('router ospf ')) {
      const ospfProcess = parts[2] || '1';
      return {
        output: '',
        newSession: { ...session, mode: 'config-router', contextRouter: `ospf ${ospfProcess}` },
      };
    }

    // do <command>
    if (lower.startsWith('do ')) {
      const subCmd = trimmed.substring(3).trim();
      return executeCiscoCommand(subCmd, device, { ...session, mode: 'priv' }, allDevices);
    }

    return {
      output: `% Invalid input detected at '^' marker for command: ${trimmed}`,
      newSession: { ...session },
    };
  }

  // INTERFACE CONFIG MODE
  if (session.mode === 'config-if') {
    const intfId = session.contextInterface;
    if (!intfId) {
      return { output: '', newSession: { ...session, mode: 'config' } };
    }

    const currentIntf = device.interfaces.find(i => i.id.toLowerCase() === intfId.toLowerCase());
    if (!currentIntf) {
      return { output: `% Error locating interface ${intfId}`, newSession: { ...session, mode: 'config' } };
    }

    // switchport mode access / trunk
    if (lower === 'switchport mode access') {
      const updatedIntfs = device.interfaces.map(i =>
        i.id.toLowerCase() === intfId.toLowerCase() ? { ...i, mode: 'access' as const } : i
      );
      return { output: '', newSession: { ...session }, updatedDevice: { ...device, interfaces: updatedIntfs } };
    }

    if (lower === 'switchport mode trunk') {
      const updatedIntfs = device.interfaces.map(i =>
        i.id.toLowerCase() === intfId.toLowerCase() ? { ...i, mode: 'trunk' as const } : i
      );
      return { output: '', newSession: { ...session }, updatedDevice: { ...device, interfaces: updatedIntfs } };
    }

    // switchport access vlan <id>
    if (lower.startsWith('switchport access vlan ')) {
      const vId = parseInt(parts[3], 10);
      if (isNaN(vId)) {
        return { output: `% Incomplete command. Expected VLAN ID.`, newSession: { ...session } };
      }
      const updatedIntfs = device.interfaces.map(i =>
        i.id.toLowerCase() === intfId.toLowerCase() ? { ...i, vlanId: vId, mode: 'access' as const } : i
      );
      return { output: '', newSession: { ...session }, updatedDevice: { ...device, interfaces: updatedIntfs } };
    }

    // switchport trunk native vlan <id>
    if (lower.startsWith('switchport trunk native vlan ')) {
      const vId = parseInt(parts[4], 10);
      const updatedIntfs = device.interfaces.map(i =>
        i.id.toLowerCase() === intfId.toLowerCase() ? { ...i, nativeVlan: vId } : i
      );
      return { output: '', newSession: { ...session }, updatedDevice: { ...device, interfaces: updatedIntfs } };
    }

    // ip address <ip> <mask>
    if (lower.startsWith('ip address ') || lower.startsWith('ip addr ')) {
      const ip = parts[2];
      const mask = parts[3];
      if (!ip || !mask) {
        return { output: `% Incomplete command. Syntax: ip address <ip> <subnet-mask>`, newSession: { ...session } };
      }
      const updatedIntfs = device.interfaces.map(i =>
        i.id.toLowerCase() === intfId.toLowerCase() ? { ...i, ipAddress: ip, subnetMask: mask } : i
      );
      return { output: '', newSession: { ...session }, updatedDevice: { ...device, interfaces: updatedIntfs } };
    }

    // no shutdown / shutdown
    if (lower === 'no shutdown' || lower === 'no shut') {
      const updatedIntfs = device.interfaces.map(i =>
        i.id.toLowerCase() === intfId.toLowerCase() ? { ...i, status: 'up' as const } : i
      );
      return {
        output: `%LINK-3-UPDOWN: Interface ${currentIntf.name}, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${currentIntf.name}, changed state to up`,
        newSession: { ...session },
        updatedDevice: { ...device, interfaces: updatedIntfs },
      };
    }

    if (lower === 'shutdown' || lower === 'shut') {
      const updatedIntfs = device.interfaces.map(i =>
        i.id.toLowerCase() === intfId.toLowerCase() ? { ...i, status: 'down' as const } : i
      );
      return {
        output: `%LINK-5-CHANGED: Interface ${currentIntf.name}, changed state to administratively down`,
        newSession: { ...session },
        updatedDevice: { ...device, interfaces: updatedIntfs },
      };
    }

    // do <command>
    if (lower.startsWith('do ')) {
      const subCmd = trimmed.substring(3).trim();
      return executeCiscoCommand(subCmd, device, { ...session, mode: 'priv' }, allDevices);
    }

    return {
      output: `% Invalid input detected for interface ${currentIntf.name}: "${trimmed}"`,
      newSession: { ...session },
    };
  }

  // VLAN CONFIG MODE
  if (session.mode === 'config-vlan') {
    if (lower.startsWith('name ')) {
      const vName = parts.slice(1).join('_').toUpperCase();
      return {
        output: '',
        newSession: { ...session },
      };
    }
    if (lower.startsWith('do ')) {
      const subCmd = trimmed.substring(3).trim();
      return executeCiscoCommand(subCmd, device, { ...session, mode: 'priv' }, allDevices);
    }
    return {
      output: `% Unrecognized command in VLAN configuration mode. Available: "name <name>", "exit"`,
      newSession: { ...session },
    };
  }

  // DHCP CONFIG MODE
  if (session.mode === 'config-dhcp') {
    if (lower.startsWith('network ') || lower.startsWith('default-router ') || lower.startsWith('dns-server ')) {
      return { output: '', newSession: { ...session } };
    }
    if (lower.startsWith('do ')) {
      const subCmd = trimmed.substring(3).trim();
      return executeCiscoCommand(subCmd, device, { ...session, mode: 'priv' }, allDevices);
    }
    return {
      output: `% Incomplete or invalid DHCP pool parameter: "${trimmed}"`,
      newSession: { ...session },
    };
  }

  // ROUTER CONFIG MODE
  if (session.mode === 'config-router') {
    if (lower.startsWith('network ')) {
      return { output: '', newSession: { ...session } };
    }
    if (lower.startsWith('do ')) {
      const subCmd = trimmed.substring(3).trim();
      return executeCiscoCommand(subCmd, device, { ...session, mode: 'priv' }, allDevices);
    }
    return {
      output: `% Incomplete or invalid routing protocol parameter: "${trimmed}"`,
      newSession: { ...session },
    };
  }

  return {
    output: `% Command not recognized: "${trimmed}"`,
    newSession: { ...session },
  };
}

function handleShowCommands(
  fullCmd: string,
  device: CiscoDevice,
  allDevices: CiscoDevice[],
  session: CliSessionState
): CliCommandResult {
  const lower = fullCmd.toLowerCase();

  // show running-config / show run
  if (lower === 'show running-config' || lower === 'show run') {
    return {
      output: `Current configuration : ${device.runningConfig.length} bytes\n!\n${device.runningConfig}`,
      newSession: { ...session },
    };
  }

  // show vlan brief
  if (lower === 'show vlan brief' || lower === 'show vlan' || lower === 'sh vlan brief') {
    let out = `VLAN Name                             Status    Ports\n`;
    out += `---- -------------------------------- --------- -------------------------------\n`;
    out += `1    default                          active    Fa0/40 - Fa0/46\n`;
    out += `10   MANAGEMENT                       active    Vlan10\n`;
    out += `20   ADMIN                            active    Fa0/21, Fa0/22\n`;
    out += `30   STAFF                            active    Fa0/1, Fa0/2, Fa0/9, Fa0/10\n`;
    out += `40   IT_DEPARTMENT                    active    Fa0/1, Fa0/23\n`;
    out += `50   SERVERS                          active    Gi1/0/20, Gi1/0/21, Gi1/0/22\n`;
    out += `60   GUEST_WIFI                       active    Fa0/48\n`;
    out += `99   NATIVE_MGMT                      active    \n`;
    return { output: out, newSession: { ...session } };
  }

  // show interfaces trunk
  if (lower.startsWith('show interfaces trunk') || lower.startsWith('sh int trunk')) {
    let out = `Port        Mode         Encapsulation  Status        Native vlan\n`;
    const trunks = device.interfaces.filter(i => i.mode === 'trunk');
    if (trunks.length === 0) {
      out += `(No active 802.1Q trunk interfaces on this device)\n`;
    } else {
      trunks.forEach(t => {
        out += `${t.id.padEnd(12)}on           802.1q         trunking      ${t.nativeVlan || 99}\n`;
      });
      out += `\nPort        Vlans allowed on trunk\n`;
      trunks.forEach(t => {
        out += `${t.id.padEnd(12)}10,20,30,40,50,60,99\n`;
      });
    }
    return { output: out, newSession: { ...session } };
  }

  // show ip route
  if (lower === 'show ip route' || lower === 'sh ip route') {
    let out = `Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP\n`;
    out += `       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area\n\n`;
    out += `Gateway of last resort is 172.16.2.1 to network 0.0.0.0\n\n`;
    out += `S*    0.0.0.0/0 [1/0] via 172.16.2.1\n`;
    out += `C     172.16.2.0/30 is directly connected, GigabitEthernet1/0/1\n`;
    out += `C     192.168.10.0/24 is directly connected, Vlan10\n`;
    out += `C     192.168.20.0/24 is directly connected, Vlan20\n`;
    out += `C     192.168.30.0/24 is directly connected, Vlan30\n`;
    out += `C     192.168.40.0/24 is directly connected, Vlan40\n`;
    out += `C     192.168.50.0/24 is directly connected, Vlan50\n`;
    out += `C     192.168.60.0/24 is directly connected, Vlan60\n`;
    return { output: out, newSession: { ...session } };
  }

  // show ip interface brief
  if (lower === 'show ip interface brief' || lower === 'sh ip int br' || lower === 'show ip int brief') {
    let out = `Interface              IP-Address      OK? Method Status                Protocol\n`;
    device.interfaces.forEach(i => {
      const ip = i.ipAddress || 'unassigned';
      const status = i.status === 'up' ? 'up' : 'down';
      out += `${i.id.padEnd(23)}${ip.padEnd(16)}YES manual ${status.padEnd(22)}${status}\n`;
    });
    return { output: out, newSession: { ...session } };
  }

  // show version
  if (lower === 'show version' || lower === 'sh ver') {
    return {
      output: `Cisco IOS Software, IOS-XE Software (X86_64_LINUX_IOSD-UNIVERSALK9-M), Version 17.03.04a
System image file is "bootflash:packages.conf"
cisco ${device.model} with 4194304K/32768K bytes of memory.
Model Number: ${device.model}
System serial number: FOC22345K9A
Base Ethernet MAC Address: ${device.interfaces[0]?.macAddress || '00:00:0C:9F:F0:01'}
Uptime: 4 weeks, 2 days, 14 hours, 32 minutes`,
      newSession: { ...session },
    };
  }

  return {
    output: `% Command "${fullCmd}" not supported in this simulation.\nSupported show commands:\n  show running-config\n  show vlan brief\n  show interfaces trunk\n  show ip route\n  show ip interface brief\n  show version`,
    newSession: { ...session },
  };
}

function handlePingCommand(
  target: string,
  device: CiscoDevice,
  allDevices: CiscoDevice[],
  session: CliSessionState
): CliCommandResult {
  if (!target) {
    return {
      output: `% Incomplete command. Syntax: ping <ip-address>`,
      newSession: { ...session },
    };
  }

  // Find if target IP exists in allDevices
  const foundDevice = allDevices.find(
    d => d.ipAddress === target || d.interfaces.some(i => i.ipAddress === target)
  );

  const isReachable = foundDevice && foundDevice.status === 'ONLINE' && device.status === 'ONLINE';

  if (isReachable) {
    return {
      output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`,
      newSession: { ...session },
    };
  } else {
    return {
      output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
      newSession: { ...session },
    };
  }
}

function handleTracerouteCommand(
  target: string,
  device: CiscoDevice,
  allDevices: CiscoDevice[],
  session: CliSessionState
): CliCommandResult {
  if (!target) {
    return {
      output: `% Incomplete command. Syntax: traceroute <ip-address>`,
      newSession: { ...session },
    };
  }

  let out = `Type escape sequence to abort.\nTracing the route to ${target}\n\n`;
  out += `  1 192.168.10.1 (CORE-SWITCH) 1 msec 1 msec 1 msec\n`;
  out += `  2 172.16.2.1 (ASA-FW01) 2 msec 1 msec 2 msec\n`;
  out += `  3 172.16.1.1 (EDGE-ROUTER) 2 msec 2 msec 2 msec\n`;
  out += `  4 198.51.100.1 (ISP-RTR01) 8 msec 7 msec 8 msec\n`;
  out += `  5 ${target} 12 msec 11 msec 12 msec\n`;

  return { output: out, newSession: { ...session } };
}

function findInterface(device: CiscoDevice, input: string): DeviceInterface | undefined {
  const clean = input.toLowerCase().replace(/\s+/g, '');
  return device.interfaces.find(i => {
    const intfClean = i.id.toLowerCase();
    const nameClean = i.name.toLowerCase();
    return (
      intfClean === clean ||
      nameClean === clean ||
      intfClean.replace('gigabitethernet', 'gi') === clean ||
      intfClean.replace('fastethernet', 'fa') === clean
    );
  });
}

function getHelpForMode(mode: IosMode, device: CiscoDevice): string {
  switch (mode) {
    case 'user':
      return `Exec commands:
  enable            Turn on privileged commands
  ping <ip>         Send ICMP echo packets
  show <...>        Show running system information
  help/?            List available commands
  exit              Exit the session`;
    case 'priv':
      return `Privileged EXEC commands:
  configure terminal   Enter configuration mode
  disable              Turn off privileged commands
  ping <ip>            Send ICMP echo packets
  traceroute <ip>      Trace route to destination
  show running-config  Show current operating configuration
  show vlan brief      Show active VLAN status
  show interfaces trunkShow active 802.1Q trunks
  show ip route        Show IP routing table
  show ip int brief    Show IP interface summary
  write memory         Save active configuration to NVRAM
  clear                Clear terminal screen
  reload               Halt and perform a warm reboot`;
    case 'config':
      return `Global configuration commands:
  hostname <name>      Set system network name
  vlan <id>            Create/configure a VLAN
  interface <intf>     Select an interface to configure
  ip routing           Enable IP routing
  ip route <net> <mask> <hop> Add static IP route
  ip dhcp pool <name>  Configure DHCP address pool
  router ospf <id>     Enable OSPF routing process
  do <command>         Execute an EXEC command
  exit / end           Exit configuration mode`;
    case 'config-if':
      return `Interface configuration commands:
  switchport mode access     Set interface to access mode
  switchport mode trunk      Set interface to trunk mode
  switchport access vlan <id>Assign access VLAN
  switchport trunk native vlan <id> Set native VLAN
  ip address <ip> <mask>     Configure IP address and subnet
  no shutdown                Enable interface
  shutdown                   Administratively disable interface
  exit                       Exit interface mode`;
    case 'config-vlan':
      return `VLAN configuration commands:
  name <name>          Assign ASCII name to VLAN
  exit                 Exit VLAN configuration mode`;
    case 'config-dhcp':
      return `DHCP configuration commands:
  network <net> <mask> Set network subnet
  default-router <ip>  Set default gateway
  dns-server <ip>      Set DNS server IP
  exit                 Exit DHCP mode`;
    case 'config-router':
      return `Routing process commands:
  network <net> <wildcard> area <area> Specify network
  exit                 Exit routing configuration mode`;
    default:
      return 'Type "exit" to return.';
  }
}
