import * as THREE from 'three';
import { BuildingMaterials } from './materials';

/**
 * Procedural composite 3D models with 3–12 distinct parts per asset.
 */

// Shared reusable geometries
const deskTopGeo = new THREE.BoxGeometry(1.6, 0.04, 0.8);
const deskLegGeo = new THREE.BoxGeometry(0.04, 0.72, 0.76);
const monitorStandGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.015, 16);
const monitorPoleGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.35, 12);
const monitorArmGeo = new THREE.BoxGeometry(0.35, 0.02, 0.02);
const monitorBezelGeo = new THREE.BoxGeometry(0.52, 0.32, 0.02);
const monitorScreenGeo = new THREE.PlaneGeometry(0.5, 0.3);
const keyboardGeo = new THREE.BoxGeometry(0.38, 0.012, 0.14);
const mouseGeo = new THREE.BoxGeometry(0.06, 0.015, 0.1);
const mousePadGeo = new THREE.BoxGeometry(0.7, 0.003, 0.3);
const pcTowerGeo = new THREE.BoxGeometry(0.18, 0.38, 0.38);

/**
 * Creates an office desk workstation with dual monitors, keyboard, mouse, PC tower, and cable tray.
 */
export function createOfficeWorkstation(
  mat: BuildingMaterials,
  screenType: 'code' | 'network' | 'chart' = 'code'
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'OfficeWorkstation';

  // 1. Desk top
  const deskTop = new THREE.Mesh(deskTopGeo, mat.woodDesk);
  deskTop.position.set(0, 0.74, 0);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  group.add(deskTop);

  // 2. Left leg
  const leftLeg = new THREE.Mesh(deskLegGeo, mat.aluminumDark);
  leftLeg.position.set(-0.72, 0.36, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  // 3. Right leg
  const rightLeg = new THREE.Mesh(deskLegGeo, mat.aluminumDark);
  rightLeg.position.set(0.72, 0.36, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  // 4. Modesty panel / cable trough
  const modesty = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.3, 0.02),
    mat.aluminumDark
  );
  modesty.position.set(0, 0.55, -0.36);
  group.add(modesty);

  // 5. Dual Monitor Mount
  const mountBase = new THREE.Mesh(monitorStandGeo, mat.aluminumDark);
  mountBase.position.set(0, 0.765, -0.2);
  group.add(mountBase);

  const mountPole = new THREE.Mesh(monitorPoleGeo, mat.aluminumDark);
  mountPole.position.set(0, 0.94, -0.2);
  group.add(mountPole);

  const mountArm = new THREE.Mesh(monitorArmGeo, mat.aluminumDark);
  mountArm.position.set(0, 1.0, -0.19);
  group.add(mountArm);

  // 6. Monitor A (Left, angled slightly inward)
  const monitorA = new THREE.Group();
  monitorA.position.set(-0.28, 1.0, -0.18);
  monitorA.rotation.y = 0.15;
  const bezelA = new THREE.Mesh(monitorBezelGeo, mat.aluminumDark);
  bezelA.castShadow = true;
  monitorA.add(bezelA);

  const screenMat =
    screenType === 'network'
      ? mat.screenNetwork
      : screenType === 'chart'
      ? mat.screenChart
      : mat.screenCode;

  const screenMeshA = new THREE.Mesh(monitorScreenGeo, screenMat);
  screenMeshA.position.set(0, 0, 0.011);
  monitorA.add(screenMeshA);
  group.add(monitorA);

  // 7. Monitor B (Right, angled slightly inward)
  const monitorB = new THREE.Group();
  monitorB.position.set(0.28, 1.0, -0.18);
  monitorB.rotation.y = -0.15;
  const bezelB = new THREE.Mesh(monitorBezelGeo, mat.aluminumDark);
  bezelB.castShadow = true;
  monitorB.add(bezelB);

  const screenMeshB = new THREE.Mesh(monitorScreenGeo, mat.screenCode);
  screenMeshB.position.set(0, 0, 0.011);
  monitorB.add(screenMeshB);
  group.add(monitorB);

  // 8. Mousepad, Keyboard & Mouse
  const pad = new THREE.Mesh(mousePadGeo, mat.chairMesh);
  pad.position.set(0, 0.762, 0.1);
  group.add(pad);

  const kb = new THREE.Mesh(keyboardGeo, mat.aluminumDark);
  kb.position.set(-0.06, 0.77, 0.1);
  group.add(kb);

  const mouse = new THREE.Mesh(mouseGeo, mat.aluminumDark);
  mouse.position.set(0.22, 0.77, 0.1);
  group.add(mouse);

  // 9. PC Tower on floor under desk
  const pc = new THREE.Mesh(pcTowerGeo, mat.serverRackBody);
  pc.position.set(0.55, 0.2, 0.1);
  pc.castShadow = true;
  group.add(pc);

  return group;
}

/**
 * Creates an ergonomic swivel office chair.
 */
export function createOfficeChair(mat: BuildingMaterials): THREE.Group {
  const chair = new THREE.Group();
  chair.name = 'OfficeChair';

  // 1. Seat cushion
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.06, 0.48),
    mat.chairMesh
  );
  seat.position.set(0, 0.48, 0);
  seat.castShadow = true;
  chair.add(seat);

  // 2. Mesh backrest
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.52, 0.04),
    mat.chairMesh
  );
  back.position.set(0, 0.74, -0.22);
  back.rotation.x = -0.08;
  back.castShadow = true;
  chair.add(back);

  // 3. Central cylinder column
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.35, 12),
    mat.aluminumSilver
  );
  stem.position.set(0, 0.25, 0);
  chair.add(stem);

  // 4. 5-star base with casters
  const baseGroup = new THREE.Group();
  baseGroup.position.set(0, 0.05, 0);
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.02, 0.04),
      mat.aluminumDark
    );
    leg.position.set(Math.cos(angle) * 0.14, 0, Math.sin(angle) * 0.14);
    leg.rotation.y = -angle;
    baseGroup.add(leg);

    const caster = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 8, 8),
      mat.chairMesh
    );
    caster.position.set(Math.cos(angle) * 0.26, -0.025, Math.sin(angle) * 0.26);
    baseGroup.add(caster);
  }
  chair.add(baseGroup);

  // 5. Left & right armrests
  const armL = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.18, 0.24),
    mat.aluminumDark
  );
  armL.position.set(-0.27, 0.58, 0);
  chair.add(armL);

  const armR = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.18, 0.24),
    mat.aluminumDark
  );
  armR.position.set(0.27, 0.58, 0);
  chair.add(armR);

  return chair;
}

/**
 * Creates an executive meeting/conference table with surrounding chairs.
 */
export function createConferenceTable(
  mat: BuildingMaterials,
  length = 4.2,
  width = 1.4,
  chairCount = 8
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ConferenceTable';

  // 1. Table Top (walnut or modern executive oak)
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.06, width),
    mat.woodWalnut
  );
  top.position.set(0, 0.74, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  // 2. Center connectivity box (pop-up AC, HDMI, RJ45)
  const centerBox = new THREE.Mesh(
    new THREE.BoxGeometry(length * 0.4, 0.005, 0.18),
    mat.aluminumDark
  );
  centerBox.position.set(0, 0.772, 0);
  group.add(centerBox);

  // 3. Heavy steel monolithic pedestals
  const ped1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.71, width * 0.7),
    mat.aluminumDark
  );
  ped1.position.set(-length * 0.3, 0.355, 0);
  ped1.castShadow = true;
  group.add(ped1);

  const ped2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.71, width * 0.7),
    mat.aluminumDark
  );
  ped2.position.set(length * 0.3, 0.355, 0);
  ped2.castShadow = true;
  group.add(ped2);

  // 4. Surrounding conference chairs
  const chairsPerSide = Math.floor(chairCount / 2);
  const spacing = (length * 0.8) / Math.max(chairsPerSide - 1, 1);
  const startX = -(length * 0.4);

  for (let i = 0; i < chairsPerSide; i++) {
    const x = startX + i * spacing;

    // Side 1 (Z > 0)
    const c1 = createOfficeChair(mat);
    c1.position.set(x, 0, width * 0.5 + 0.35);
    c1.rotation.y = Math.PI;
    group.add(c1);

    // Side 2 (Z < 0)
    const c2 = createOfficeChair(mat);
    c2.position.set(x, 0, -(width * 0.5 + 0.35));
    group.add(c2);
  }

  return group;
}

/**
 * Creates an enterprise 42U server rack with servers, patch panel, and status LEDs.
 */
export function createServerRack(
  mat: BuildingMaterials,
  label = 'Rack'
): THREE.Group {
  const rack = new THREE.Group();
  rack.name = `ServerRack_${label}`;

  // 1. Main outer steel frame (42U = approx 2.0m tall, 0.8m wide, 1.0m deep)
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 2.0, 1.0),
    mat.serverRackBody
  );
  frame.position.set(0, 1.0, 0);
  frame.castShadow = true;
  frame.receiveShadow = true;
  rack.add(frame);

  // 2. Front perforated door with textured server faces and LEDs
  const frontFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 1.96),
    mat.serverRackFront
  );
  frontFace.position.set(0, 1.0, 0.505);
  rack.add(frontFace);

  // 3. Top cable chimney / exhaust fans
  const topExhaust = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.08, 0.6),
    mat.aluminumDark
  );
  topExhaust.position.set(0, 2.04, 0);
  rack.add(topExhaust);

  // 4. Overhead cable ladder bracket
  const bracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.05, 0.15),
    mat.aluminumDark
  );
  bracket.position.set(0, 2.12, 0);
  rack.add(bracket);

  // 5. Status beacon indicator on top of rack
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.06, 12),
    mat.fiberOpticGlow
  );
  beacon.position.set(0.3, 2.06, 0.4);
  rack.add(beacon);

  return rack;
}

/**
 * Creates an enterprise Core Switch & Firewall rack unit.
 */
export function createCoreSwitchRack(mat: BuildingMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CoreSwitchAndFirewall';

  // Base rack
  const baseRack = createServerRack(mat, 'CoreSwitch');
  group.add(baseRack);

  // Red redundant high-availability firewall module on front
  const firewallMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.25, 0.08),
    mat.firewallChassis
  );
  firewallMesh.position.set(0, 1.5, 0.52);
  group.add(firewallMesh);

  // Core Switch module with optical fiber interface
  const switchMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.35, 0.08),
    mat.switchChassis
  );
  switchMesh.position.set(0, 1.0, 0.52);
  group.add(switchMesh);

  // Fiber SFP+ glowing transceiver light bar
  const fiberBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.04, 0.02),
    mat.fiberOpticGlow
  );
  fiberBar.position.set(0, 0.95, 0.57);
  group.add(fiberBar);

  return group;
}

/**
 * Creates an industrial UPS battery backup cabinet.
 */
export function createUPSCabinet(mat: BuildingMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'UPS_System';

  // Main cabinet
  const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 2.1, 0.9),
    mat.upsBattery
  );
  cabinet.position.set(0, 1.05, 0);
  cabinet.castShadow = true;
  group.add(cabinet);

  // Front access doors
  const doorL = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 1.95, 0.02),
    mat.aluminumDark
  );
  doorL.position.set(-0.29, 1.05, 0.46);
  group.add(doorL);

  const doorR = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 1.95, 0.02),
    mat.aluminumDark
  );
  doorR.position.set(0.29, 1.05, 0.46);
  group.add(doorR);

  // Digital telemetry touch LCD
  const lcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, 0.22),
    mat.screenNetwork
  );
  lcd.position.set(-0.28, 1.55, 0.475);
  group.add(lcd);

  // Battery status LED bar
  const ledBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.03, 0.01),
    mat.fiberOpticGlow
  );
  ledBar.position.set(-0.28, 1.35, 0.475);
  group.add(ledBar);

  return group;
}

/**
 * Creates a precision CRAC (Computer Room Air Conditioning) unit.
 */
export function createCRACUnit(mat: BuildingMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CRAC_Unit';

  // White industrial cabinet
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 2.2, 0.9),
    mat.cracCooling
  );
  body.position.set(0, 1.1, 0);
  body.castShadow = true;
  group.add(body);

  // Air intake louvers
  const louvers = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 1.2, 0.02),
    mat.aluminumDark
  );
  louvers.position.set(0, 0.9, 0.46);
  group.add(louvers);

  // Top discharge plenum hood
  const plenum = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.35, 0.7),
    mat.aluminumSilver
  );
  plenum.position.set(0, 2.375, 0);
  group.add(plenum);

  return group;
}

/**
 * Creates the NOC Monitoring Video Wall (triple 75" thin bezel screens).
 */
export function createNOCWall(mat: BuildingMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'NOC_Monitoring_Wall';

  const screenW = 1.6;
  const screenH = 0.9;

  for (let i = -1; i <= 1; i++) {
    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(screenW, screenH, 0.04),
      mat.aluminumDark
    );
    bezel.position.set(i * (screenW + 0.06), 1.8, 0);
    group.add(bezel);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW - 0.04, screenH - 0.04),
      i === 0 ? mat.screenNetwork : mat.screenChart
    );
    screen.position.set(i * (screenW + 0.06), 1.8, 0.025);
    group.add(screen);
  }

  return group;
}

/**
 * Creates the Central Elevator Observation Car.
 */
export function createElevatorCar(mat: BuildingMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ElevatorCar';

  const w = 2.4;
  const h = 2.8;
  const d = 2.2;

  // Floor plate
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.08, d),
    mat.aluminumDark
  );
  floor.position.set(0, 0.04, 0);
  floor.castShadow = true;
  group.add(floor);

  // Ceiling plate with recessed light
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.08, d),
    mat.aluminumDark
  );
  ceiling.position.set(0, h - 0.04, 0);
  group.add(ceiling);

  const light = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.7, d * 0.7),
    mat.ceilingLight
  );
  light.position.set(0, h - 0.09, 0);
  light.rotation.x = Math.PI / 2;
  group.add(light);

  // Structural vertical corner mullions
  const cornerGeo = new THREE.BoxGeometry(0.08, h, 0.08);
  const corners = [
    [-w / 2 + 0.04, -d / 2 + 0.04],
    [w / 2 - 0.04, -d / 2 + 0.04],
    [-w / 2 + 0.04, d / 2 - 0.04],
    [w / 2 - 0.04, d / 2 - 0.04],
  ];
  corners.forEach(([x, z]) => {
    const col = new THREE.Mesh(cornerGeo, mat.elevatorSteel);
    col.position.set(x, h / 2, z);
    group.add(col);
  });

  // Back glass wall
  const backGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.16, h - 0.16),
    mat.elevatorGlass
  );
  backGlass.position.set(0, h / 2, -d / 2 + 0.04);
  group.add(backGlass);

  // Left & right glass walls
  const sideGlassGeo = new THREE.PlaneGeometry(d - 0.16, h - 0.16);
  const sideL = new THREE.Mesh(sideGlassGeo, mat.elevatorGlass);
  sideL.position.set(-w / 2 + 0.04, h / 2, 0);
  sideL.rotation.y = Math.PI / 2;
  group.add(sideL);

  const sideR = new THREE.Mesh(sideGlassGeo, mat.elevatorGlass);
  sideR.position.set(w / 2 - 0.04, h / 2, 0);
  sideR.rotation.y = -Math.PI / 2;
  group.add(sideR);

  // Front sliding doors (stainless steel with vertical glass observation slit)
  const doorW = 0.55;
  const doorH = 2.3;
  const doorGeo = new THREE.BoxGeometry(doorW, doorH, 0.04);

  const doorLeft = new THREE.Mesh(doorGeo, mat.elevatorSteel);
  doorLeft.position.set(-doorW / 2 - 0.01, doorH / 2, d / 2 - 0.02);
  doorLeft.name = 'ElevatorDoorLeft';
  group.add(doorLeft);

  const doorRight = new THREE.Mesh(doorGeo, mat.elevatorSteel);
  doorRight.position.set(doorW / 2 + 0.01, doorH / 2, d / 2 - 0.02);
  doorRight.name = 'ElevatorDoorRight';
  group.add(doorRight);

  // Floor indicator digital display above doors
  const indicator = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.12, 0.02),
    mat.fiberOpticGlow
  );
  indicator.position.set(0, doorH + 0.15, d / 2 - 0.01);
  group.add(indicator);

  return group;
}

/**
 * Creates an architectural flight of stairs with landings and handrails.
 */
export function createStairsFlight(
  mat: BuildingMaterials,
  height = 4.2,
  width = 1.4,
  depth = 3.6
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Staircase';

  const steps = 14;
  const stepH = height / steps;
  const stepD = depth / steps;

  for (let i = 0; i < steps; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(width, stepH, stepD * 1.05),
      mat.concreteWhite
    );
    step.position.set(0, (i + 0.5) * stepH, -(i + 0.5) * stepD + depth / 2);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // Slanted handrail pipe
  const railLength = Math.sqrt(height * height + depth * depth);
  const railGeo = new THREE.CylinderGeometry(0.025, 0.025, railLength, 12);
  const railAngle = Math.atan2(depth, height);

  const railL = new THREE.Mesh(railGeo, mat.aluminumSilver);
  railL.position.set(-width / 2 + 0.05, height / 2 + 0.7, 0);
  railL.rotation.x = railAngle;
  group.add(railL);

  const railR = new THREE.Mesh(railGeo, mat.aluminumSilver);
  railR.position.set(width / 2 - 0.05, height / 2 + 0.7, 0);
  railR.rotation.x = railAngle;
  group.add(railR);

  return group;
}

/**
 * Creates a modern glass interior partition with aluminum top/bottom channels and door opening.
 */
export function createGlassWall(
  mat: BuildingMaterials,
  length: number,
  height = 3.6,
  hasDoor = true
): THREE.Group {
  const group = new THREE.Group();

  // Top and bottom aluminum track
  const trackGeo = new THREE.BoxGeometry(length, 0.06, 0.06);
  const topTrack = new THREE.Mesh(trackGeo, mat.aluminumDark);
  topTrack.position.set(0, height - 0.03, 0);
  group.add(topTrack);

  const btmTrack = new THREE.Mesh(trackGeo, mat.aluminumDark);
  btmTrack.position.set(0, 0.03, 0);
  group.add(btmTrack);

  if (hasDoor) {
    const doorW = 1.0;
    const glassW = (length - doorW) / 2;

    // Glass panel left
    const glassL = new THREE.Mesh(
      new THREE.PlaneGeometry(glassW, height - 0.12),
      mat.glassInterior
    );
    glassL.position.set(-doorW / 2 - glassW / 2, height / 2, 0);
    group.add(glassL);

    // Glass panel right
    const glassR = new THREE.Mesh(
      new THREE.PlaneGeometry(glassW, height - 0.12),
      mat.glassInterior
    );
    glassR.position.set(doorW / 2 + glassW / 2, height / 2, 0);
    group.add(glassR);

    // Door frame & glass door
    const door = new THREE.Mesh(
      new THREE.PlaneGeometry(doorW - 0.04, height - 0.12),
      mat.glassInterior
    );
    door.position.set(0, height / 2, 0);
    group.add(door);

    // Handle
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8),
      mat.aluminumSilver
    );
    handle.position.set(0.4, 1.1, 0.02);
    group.add(handle);
  } else {
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(length, height - 0.12),
      mat.glassInterior
    );
    glass.position.set(0, height / 2, 0);
    group.add(glass);
  }

  return group;
}

/**
 * Creates an IDF (Intermediate Distribution Frame) wall cabinet.
 */
export function createIDFCabinet(mat: BuildingMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IDF_Cabinet';

  // 18U Wall cabinet enclosure (0.6m wide, 0.8m tall, 0.5m deep)
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.8, 0.5),
    mat.aluminumDark
  );
  box.position.set(0, 0, 0);
  box.castShadow = true;
  group.add(box);

  // Front tinted glass door
  const door = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.76),
    mat.glassInterior
  );
  door.position.set(0, 0, 0.255);
  group.add(door);

  // Internal patch panel & 48-port switch with LEDs
  const sw = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.12, 0.2),
    mat.switchChassis
  );
  sw.position.set(0, 0.1, 0.1);
  group.add(sw);

  // Glowing blue link LEDs
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.02, 0.02),
    mat.cat6EthernetGlow
  );
  led.position.set(0, 0.1, 0.21);
  group.add(led);

  // Fiber uplink transceiver glow
  const sfp = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.02, 0.02),
    mat.fiberOpticGlow
  );
  sfp.position.set(0.18, 0.1, 0.215);
  group.add(sfp);

  return group;
}

/**
 * Creates realistic trees for exterior landscaping.
 */
export function createArchitecturalTree(mat: BuildingMaterials): THREE.Group {
  const tree = new THREE.Group();
  tree.name = 'ArchitecturalTree';

  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.14, 1.8, 8),
    mat.woodWalnut
  );
  trunk.position.set(0, 0.9, 0);
  trunk.castShadow = true;
  tree.add(trunk);

  // Foliage - stylized geometric multi-tiered crown
  const foliageGeo1 = new THREE.DodecahedronGeometry(0.9, 1);
  const fol1 = new THREE.Mesh(foliageGeo1, mat.grassLandscape);
  fol1.position.set(0, 2.2, 0);
  fol1.castShadow = true;
  tree.add(fol1);

  const foliageGeo2 = new THREE.DodecahedronGeometry(0.65, 1);
  const fol2 = new THREE.Mesh(foliageGeo2, mat.grassLandscape);
  fol2.position.set(0, 2.8, 0);
  fol2.castShadow = true;
  tree.add(fol2);

  return tree;
}
