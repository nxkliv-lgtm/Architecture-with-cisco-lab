import * as THREE from 'three';

/**
 * Procedural canvas textures and architectural PBR materials
 */

// Procedural raised floor grid texture (60x60cm data center tiles)
export function createRaisedFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e242c';
  ctx.fillRect(0, 0, 512, 512);

  // Tile grid
  ctx.strokeStyle = '#0f1419';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);

  // Subtle metallic texture dots / anti-static texture
  ctx.fillStyle = '#262f3a';
  for (let i = 0; i < 512; i += 32) {
    for (let j = 0; j < 512; j += 32) {
      ctx.fillRect(i + 14, j + 14, 4, 4);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 10);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Procedural office carpet / terrazzo tile texture
export function createOfficeFloorTexture(tint = '#e8ecf1'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 512);

  // Grid lines for modern 1m x 1m office architectural tiles
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);

  // Subtle flecks
  ctx.fillStyle = 'rgba(0,0,0,0.03)';
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillRect(x, y, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 8);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Procedural server rack front face texture with rack units, patch ports, and blinking LED lights
export function createServerRackFrontTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Dark matte rack face
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(0, 0, 256, 512);

  // Draw 42U rack units
  const totalU = 42;
  const uHeight = 512 / totalU;

  for (let u = 0; u < totalU; u++) {
    const y = u * uHeight;
    ctx.fillStyle = u % 4 === 0 ? '#141a24' : '#0d1219';
    ctx.fillRect(10, y + 1, 236, uHeight - 2);

    // Perforation pattern & port indicators
    ctx.fillStyle = '#1e293b';
    for (let p = 20; p < 236; p += 14) {
      ctx.fillRect(p, y + 3, 6, uHeight - 6);
    }

    // Status LEDs on servers
    if (u % 3 !== 0) {
      // Green power LED
      ctx.fillStyle = '#10b981';
      ctx.fillRect(16, y + 4, 3, 3);
      // Activity amber or blue LED
      ctx.fillStyle = u % 2 === 0 ? '#38bdf8' : '#f59e0b';
      ctx.fillRect(22, y + 4, 3, 3);
    }
  }

  // Vertical rack mounting posts
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 8, 512);
  ctx.fillRect(248, 0, 8, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Procedural monitor screen texture showing code / network monitoring dashboard
export function createMonitorScreenTexture(type: 'code' | 'network' | 'chart'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  if (type === 'network') {
    // Dark cyber NOC graph
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 256, 160);

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1;
    // Grid
    for (let x = 0; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 160);
      ctx.stroke();
    }
    for (let y = 0; y < 160; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }

    // Glowing network graph line
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 110);
    ctx.lineTo(40, 70);
    ctx.lineTo(80, 95);
    ctx.lineTo(120, 50);
    ctx.lineTo(160, 65);
    ctx.lineTo(200, 30);
    ctx.lineTo(256, 45);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '10px monospace';
    ctx.fillText('CORE FIBER 100G: 99.98% UP', 10, 20);
    ctx.fillStyle = '#10b981';
    ctx.fillText('MDF LATENCY: 0.24ms', 10, 145);
  } else if (type === 'chart') {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(20, 120, 24, -60);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(56, 120, 24, -90);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(92, 120, 24, -40);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(128, 120, 24, -100);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(164, 120, 24, -80);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '10px sans-serif';
    ctx.fillText('FINANCIAL METRICS Q4', 20, 25);
  } else {
    // Code editor
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(0, 0, 256, 160);
    const colors = ['#569cd6', '#4ec9b0', '#ce9178', '#dcdcaa', '#c586c0'];
    for (let l = 15; l < 150; l += 12) {
      const indent = (l % 3) * 16;
      ctx.fillStyle = colors[Math.floor((l * 7) % colors.length)];
      ctx.fillRect(15 + indent, l, 30 + (l % 7) * 12, 6);
      ctx.fillStyle = '#9cdcfe';
      ctx.fillRect(55 + indent + (l % 7) * 12, l, 25, 6);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Material manager singleton
export class BuildingMaterials {
  public concreteWhite: THREE.MeshStandardMaterial;
  public concreteBasement: THREE.MeshStandardMaterial;
  public aluminumDark: THREE.MeshStandardMaterial;
  public aluminumSilver: THREE.MeshStandardMaterial;
  public glassCurtainWall: THREE.MeshPhysicalMaterial;
  public glassInterior: THREE.MeshPhysicalMaterial;
  public floorBasement: THREE.MeshStandardMaterial;
  public floorGround: THREE.MeshStandardMaterial;
  public floorFirst: THREE.MeshStandardMaterial;
  public floorSecond: THREE.MeshStandardMaterial;
  public woodDesk: THREE.MeshStandardMaterial;
  public woodWalnut: THREE.MeshStandardMaterial;
  public chairMesh: THREE.MeshStandardMaterial;
  public serverRackBody: THREE.MeshStandardMaterial;
  public serverRackFront: THREE.MeshStandardMaterial;
  public switchChassis: THREE.MeshStandardMaterial;
  public firewallChassis: THREE.MeshStandardMaterial;
  public upsBattery: THREE.MeshStandardMaterial;
  public cracCooling: THREE.MeshStandardMaterial;
  public elevatorSteel: THREE.MeshStandardMaterial;
  public elevatorGlass: THREE.MeshPhysicalMaterial;
  public fiberOpticGlow: THREE.MeshStandardMaterial;
  public cat6EthernetGlow: THREE.MeshStandardMaterial;
  public screenCode: THREE.MeshBasicMaterial;
  public screenNetwork: THREE.MeshBasicMaterial;
  public screenChart: THREE.MeshBasicMaterial;
  public ceilingLight: THREE.MeshBasicMaterial;
  public roadAsphalt: THREE.MeshStandardMaterial;
  public grassLandscape: THREE.MeshStandardMaterial;
  public sidewalkPaver: THREE.MeshStandardMaterial;

  constructor(isSoftwareGl: boolean) {
    // Structural architectural concrete (clean white corporate slab)
    this.concreteWhite = new THREE.MeshStandardMaterial({
      color: 0xf3f4f6,
      roughness: 0.8,
      metalness: 0.05,
    });

    // Underground basement retaining walls (deep reinforced bunker concrete)
    this.concreteBasement = new THREE.MeshStandardMaterial({
      color: 0x272e39,
      roughness: 0.9,
      metalness: 0.1,
    });

    // Anodized dark architectural aluminum mullions
    this.aluminumDark = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.35,
      metalness: 0.85,
    });

    this.aluminumSilver = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.3,
      metalness: 0.9,
    });

    // Exterior Glass Curtain Wall (modern corporate cyan-tinted architectural glazing)
    this.glassCurtainWall = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      roughness: 0.05,
      metalness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.35 : 0.9,
      ior: 1.52,
      thickness: 0.8,
      depthWrite: false,
    });

    // Interior Glass partitions (clear tempered glass)
    this.glassInterior = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.05,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.92,
      transparent: true,
      opacity: isSoftwareGl ? 0.28 : 0.85,
      depthWrite: false,
    });

    // Floors
    const raisedFloorTex = createRaisedFloorTexture();
    this.floorBasement = new THREE.MeshStandardMaterial({
      map: raisedFloorTex,
      roughness: 0.4,
      metalness: 0.3,
    });

    const groundFloorTex = createOfficeFloorTexture('#eaeef4');
    this.floorGround = new THREE.MeshStandardMaterial({
      map: groundFloorTex,
      roughness: 0.5,
      metalness: 0.1,
    });

    const firstFloorTex = createOfficeFloorTexture('#edf1f7');
    this.floorFirst = new THREE.MeshStandardMaterial({
      map: firstFloorTex,
      roughness: 0.5,
      metalness: 0.1,
    });

    const secondFloorTex = createOfficeFloorTexture('#e2e8f0');
    this.floorSecond = new THREE.MeshStandardMaterial({
      map: secondFloorTex,
      roughness: 0.5,
      metalness: 0.1,
    });

    // Furniture finishes
    this.woodDesk = new THREE.MeshStandardMaterial({
      color: 0xf1ede6, // light blonde maple / scandinavian clean desk
      roughness: 0.6,
      metalness: 0.02,
    });

    this.woodWalnut = new THREE.MeshStandardMaterial({
      color: 0x4a3728, // rich walnut for executive conference and Room 07
      roughness: 0.45,
      metalness: 0.05,
    });

    this.chairMesh = new THREE.MeshStandardMaterial({
      color: 0x1f242d,
      roughness: 0.7,
      metalness: 0.2,
    });

    // Datacenter Equipment
    this.serverRackBody = new THREE.MeshStandardMaterial({
      color: 0x111620,
      roughness: 0.4,
      metalness: 0.7,
    });

    const rackFrontTex = createServerRackFrontTexture();
    this.serverRackFront = new THREE.MeshStandardMaterial({
      map: rackFrontTex,
      roughness: 0.3,
      metalness: 0.5,
    });

    this.switchChassis = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.3,
      metalness: 0.8,
    });

    this.firewallChassis = new THREE.MeshStandardMaterial({
      color: 0x991b1b, // red/crimson signature enterprise firewall chassis
      roughness: 0.35,
      metalness: 0.7,
    });

    this.upsBattery = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.5,
      metalness: 0.6,
    });

    this.cracCooling = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.4,
      metalness: 0.5,
    });

    // Elevator
    this.elevatorSteel = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.2,
      metalness: 0.9,
    });

    this.elevatorGlass = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.05,
      metalness: 0.1,
      transparent: true,
      opacity: 0.4,
      transmission: isSoftwareGl ? 0 : 0.85,
      depthWrite: false,
    });

    // Network Cabling (Glowing emissive paths)
    this.fiberOpticGlow = new THREE.MeshStandardMaterial({
      color: 0x06b6d4, // glowing bright cyan fiber
      emissive: 0x06b6d4,
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.1,
    });

    this.cat6EthernetGlow = new THREE.MeshStandardMaterial({
      color: 0x2563eb, // royal blue Cat6 Ethernet
      emissive: 0x1d4ed8,
      emissiveIntensity: 1.4,
      roughness: 0.3,
      metalness: 0.1,
    });

    // Monitors
    this.screenCode = new THREE.MeshBasicMaterial({
      map: createMonitorScreenTexture('code'),
    });
    this.screenNetwork = new THREE.MeshBasicMaterial({
      map: createMonitorScreenTexture('network'),
    });
    this.screenChart = new THREE.MeshBasicMaterial({
      map: createMonitorScreenTexture('chart'),
    });

    // Ceiling recessed lighting
    this.ceilingLight = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    // External site context
    this.roadAsphalt = new THREE.MeshStandardMaterial({
      color: 0x1c2128,
      roughness: 0.95,
      metalness: 0.05,
    });

    this.grassLandscape = new THREE.MeshStandardMaterial({
      color: 0x2f5233,
      roughness: 0.9,
      metalness: 0.0,
    });

    this.sidewalkPaver = new THREE.MeshStandardMaterial({
      color: 0xd6d9de,
      roughness: 0.75,
      metalness: 0.05,
    });
  }
}
