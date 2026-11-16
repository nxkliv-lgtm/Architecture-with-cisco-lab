import { CiscoDevice, NetworkConnection, PacketSimulationEvent, PacketSimulationHop, SimulationProtocol } from '../types';

export function simulatePacketTransmission(
  sourceDeviceId: string,
  destinationDeviceId: string,
  protocol: SimulationProtocol,
  devices: CiscoDevice[],
  connections: NetworkConnection[]
): PacketSimulationEvent {
  const src = devices.find(d => d.id === sourceDeviceId);
  const dst = devices.find(d => d.id === destinationDeviceId);

  if (!src || !dst) {
    return {
      id: `sim-${Date.now()}`,
      protocol,
      sourceDeviceId,
      sourceIp: '0.0.0.0',
      destinationDeviceId,
      destinationIp: '0.0.0.0',
      isSuccessful: false,
      hops: [],
      details: 'Invalid source or destination device specified.',
      failureReason: 'Device not found in topology.',
    };
  }

  const srcIp = src.ipAddress || src.interfaces[0]?.ipAddress || '192.168.1.100';
  const dstIp = dst.ipAddress || dst.interfaces[0]?.ipAddress || '192.168.1.200';

  // Check if devices are online
  if (src.status !== 'ONLINE') {
    return {
      id: `sim-${Date.now()}`,
      protocol,
      sourceDeviceId,
      sourceIp: srcIp,
      destinationDeviceId,
      destinationIp: dstIp,
      isSuccessful: false,
      hops: [
        {
          deviceId: src.id,
          interfaceId: 'Fa0',
          timestampMs: 0,
          x: src.canvasX,
          y: src.canvasY,
          action: 'drop',
          description: `Source device ${src.hostname} is OFFLINE. Packet discarded.`,
        },
      ],
      details: `Source host is unreachable/offline.`,
      failureReason: `Host ${src.hostname} powered down.`,
    };
  }

  if (dst.status !== 'ONLINE') {
    return {
      id: `sim-${Date.now()}`,
      protocol,
      sourceDeviceId,
      sourceIp: srcIp,
      destinationDeviceId,
      destinationIp: dstIp,
      isSuccessful: false,
      hops: [
        {
          deviceId: src.id,
          interfaceId: 'Fa0',
          timestampMs: 0,
          x: src.canvasX,
          y: src.canvasY,
          action: 'transmit',
          description: `ICMP Echo Request initiated from ${src.hostname} to ${dstIp}`,
        },
        {
          deviceId: dst.id,
          interfaceId: 'Fa0',
          timestampMs: 800,
          x: dst.canvasX,
          y: dst.canvasY,
          action: 'drop',
          description: `Destination host ${dst.hostname} is OFFLINE. Request timed out.`,
        },
      ],
      details: `Destination host timed out.`,
      failureReason: `Host ${dst.hostname} did not respond (timeout).`,
    };
  }

  // Construct path through network
  const hops: PacketSimulationHop[] = [];
  let currentTime = 0;

  // Hop 1: Source device transmits
  hops.push({
    deviceId: src.id,
    interfaceId: src.interfaces[0]?.id || 'Eth0',
    timestampMs: currentTime,
    x: src.canvasX,
    y: src.canvasY,
    action: 'transmit',
    description: `${protocol} transmission started from ${src.hostname} (${srcIp})`,
  });

  // Find intermediate switch connected to source
  const srcConn = connections.find(c => c.fromDeviceId === src.id || c.toDeviceId === src.id);
  const srcSwitchId = srcConn ? (srcConn.fromDeviceId === src.id ? srcConn.toDeviceId : srcConn.fromDeviceId) : null;
  const srcSwitch = devices.find(d => d.id === srcSwitchId);

  // Find intermediate switch connected to destination
  const dstConn = connections.find(c => c.fromDeviceId === dst.id || c.toDeviceId === dst.id);
  const dstSwitchId = dstConn ? (dstConn.fromDeviceId === dst.id ? dstConn.toDeviceId : dstConn.fromDeviceId) : null;
  const dstSwitch = devices.find(d => d.id === dstSwitchId);

  // Core Switch
  const coreSwitch = devices.find(d => d.id === 'CORE-SWITCH');

  if (srcSwitch && srcSwitch.id !== dst.id) {
    currentTime += 300;
    hops.push({
      deviceId: srcSwitch.id,
      interfaceId: 'Fa0/1',
      timestampMs: currentTime,
      x: srcSwitch.canvasX,
      y: srcSwitch.canvasY,
      action: 'receive',
      description: `Switch ${srcSwitch.hostname} received frame on access port. Looking up MAC table.`,
    });
  }

  // If source and destination are on different switches, traverse Core Switch
  if (srcSwitch && dstSwitch && srcSwitch.id !== dstSwitch.id) {
    if (coreSwitch) {
      currentTime += 350;
      hops.push({
        deviceId: coreSwitch.id,
        interfaceId: 'Ten1/1/1',
        timestampMs: currentTime,
        x: coreSwitch.canvasX,
        y: coreSwitch.canvasY,
        action: 'route',
        description: `Core Switch (L3) received frame via 802.1Q trunk. Inter-VLAN SVI routing to destination subnet.`,
      });
    }

    currentTime += 350;
    hops.push({
      deviceId: dstSwitch.id,
      interfaceId: 'Gi0/1',
      timestampMs: currentTime,
      x: dstSwitch.canvasX,
      y: dstSwitch.canvasY,
      action: 'receive',
      description: `Destination switch ${dstSwitch.hostname} forwards packet to egress port.`,
    });
  }

  // Destination reached
  currentTime += 300;
  hops.push({
    deviceId: dst.id,
    interfaceId: dst.interfaces[0]?.id || 'Eth0',
    timestampMs: currentTime,
    x: dst.canvasX,
    y: dst.canvasY,
    action: 'receive',
    description: `Packet received by destination ${dst.hostname} (${dstIp}). Processing payload.`,
  });

  // Reply transmission back (for ICMP / HTTP / DNS / ARP)
  currentTime += 250;
  hops.push({
    deviceId: dst.id,
    interfaceId: dst.interfaces[0]?.id || 'Eth0',
    timestampMs: currentTime,
    x: dst.canvasX,
    y: dst.canvasY,
    action: 'respond',
    description: `${protocol} Reply generated by ${dst.hostname}. Returning acknowledgment.`,
  });

  if (dstSwitch && srcSwitch && dstSwitch.id !== srcSwitch.id && coreSwitch) {
    currentTime += 350;
    hops.push({
      deviceId: coreSwitch.id,
      interfaceId: 'Ten1/1/2',
      timestampMs: currentTime,
      x: coreSwitch.canvasX,
      y: coreSwitch.canvasY,
      action: 'route',
      description: `Core Switch routes reply back to ${src.hostname} on VLAN ${src.interfaces[0]?.vlanId || 30}.`,
    });
  }

  currentTime += 350;
  hops.push({
    deviceId: src.id,
    interfaceId: src.interfaces[0]?.id || 'Eth0',
    timestampMs: currentTime,
    x: src.canvasX,
    y: src.canvasY,
    action: 'receive',
    description: `${protocol} reply successfully verified at ${src.hostname}. RTT: 3.2ms.`,
  });

  return {
    id: `sim-${Date.now()}`,
    protocol,
    sourceDeviceId,
    sourceIp: srcIp,
    destinationDeviceId,
    destinationIp: dstIp,
    vlanSource: src.interfaces[0]?.vlanId || 30,
    vlanDestination: dst.interfaces[0]?.vlanId || 30,
    isSuccessful: true,
    hops,
    details: `Successful end-to-end ${protocol} transmission between ${src.hostname} and ${dst.hostname} across Cisco enterprise backbone.`,
  };
}
