import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EQUIPMENT_DATA, FLOORS_CONFIG, ROOMS_DATA } from '../data/buildingData';
import { CutawayStyle, EquipmentInfo, FloorId, RoomInfo, ViewPreset } from '../types';
import { BuildingMaterials } from './materials';
import {
  createArchitecturalTree,
  createConferenceTable,
  createCoreSwitchRack,
  createCRACUnit,
  createElevatorCar,
  createGlassWall,
  createIDFCabinet,
  createNOCWall,
  createOfficeChair,
  createOfficeWorkstation,
  createServerRack,
  createStairsFlight,
  createUPSCabinet,
} from './proceduralAssets';

export class BuildingSceneManager {
  public container: HTMLElement;
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public controls: OrbitControls;
  public materials: BuildingMaterials;
  public isSoftwareGl: boolean;

  // Animation & state
  private frameId = 0;
  private isDisposed = false;
  private clock = new THREE.Clock();

  // Floor groups for exploded view & isolation
  public floorGroups: Record<FloorId, THREE.Group>;
  public roofGroup: THREE.Group;
  public siteGroup: THREE.Group;
  public networkGroup: THREE.Group;
  public networkBasementGroup: THREE.Group;
  public networkUpperGroup: THREE.Group;
  public exteriorWallsGroup: THREE.Group;
  public basementCirculationGroup: THREE.Group;
  public upperCirculationGroup: THREE.Group;

  // Elevator
  public elevatorCar: THREE.Group;
  public targetElevatorY = -4.2;
  public currentElevatorFloor: FloorId = 'basement';
  public isElevatorMoving = false;
  private elevatorDoorLeft: THREE.Object3D | null = null;
  private elevatorDoorRight: THREE.Object3D | null = null;
  private doorOpenProgress = 0; // 0 to 1

  // Controls state
  public explodedSeparation = 0; // 0 to 1
  public currentSeparation = 0;
  public activeCutawayStyle: CutawayStyle = 'cutaway';
  public isolatedFloor: FloorId | 'all' = 'basement';
  public showLandscape = false;
  public showNetwork = true;
  public showEthernet = true;

  // Dynamic network pulses
  private pulsePoints: THREE.Points | null = null;
  private pulsePositions: Float32Array = new Float32Array(0);
  private pulseT: Float32Array = new Float32Array(0);
  private pulsePaths: THREE.Vector3[][] = [];
  private basementPulsePaths: THREE.Vector3[][] = [];
  private allPulsePaths: THREE.Vector3[][] = [];

  // Raycasting & Interaction
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  public interactiveObjects: {
    mesh: THREE.Object3D;
    data: RoomInfo | EquipmentInfo;
  }[] = [];
  public onSelectEntity?: (entity: RoomInfo | EquipmentInfo | null) => void;
  public onHoverEntity?: (entity: RoomInfo | EquipmentInfo | null) => void;
  public onCameraMove?: () => void;

  // Camera presets targets
  private targetCameraPos = new THREE.Vector3();
  private targetLookAt = new THREE.Vector3();
  private isAnimatingCamera = false;

  constructor(container: HTMLElement) {
    this.container = container;

    // Detect software WebGL
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // Initialize renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // Allows 4K snapshot export
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0d1117);
    this.scene.fog = new THREE.Fog(0x0d1117, 45, 120);

    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(38, aspect, 0.5, 300);
    // Default underground-only isometric view
    this.camera.position.set(22, 10, 22);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 + 0.05; // allow slight under-ground angle to see basement
    this.controls.minDistance = 8;
    this.controls.maxDistance = 140;
    this.controls.target.set(0, -2.5, 0);

    // Setup materials
    this.materials = new BuildingMaterials(this.isSoftwareGl);

    // Studio Environment map (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmremGenerator.dispose();

    // Lighting rig
    this.setupLighting();

    // Groups
    this.floorGroups = {
      basement: new THREE.Group(),
      ground: new THREE.Group(),
      first: new THREE.Group(),
      second: new THREE.Group(),
    };
    this.roofGroup = new THREE.Group();
    this.siteGroup = new THREE.Group();
    this.networkGroup = new THREE.Group();
    this.networkBasementGroup = new THREE.Group();
    this.networkUpperGroup = new THREE.Group();
    this.networkGroup.add(this.networkBasementGroup);
    this.networkGroup.add(this.networkUpperGroup);
    this.exteriorWallsGroup = new THREE.Group();
    this.basementCirculationGroup = new THREE.Group();
    this.upperCirculationGroup = new THREE.Group();

    Object.values(this.floorGroups).forEach((g) => this.scene.add(g));
    this.scene.add(this.roofGroup);
    this.scene.add(this.siteGroup);
    this.scene.add(this.networkGroup);
    this.scene.add(this.exteriorWallsGroup);
    this.scene.add(this.basementCirculationGroup);
    this.scene.add(this.upperCirculationGroup);

    // Build building parts
    this.elevatorCar = createElevatorCar(this.materials);
    this.buildSiteContext();
    this.buildElevatorShaftAndCar();
    this.buildBasementFloor();
    this.buildGroundFloor();
    this.buildFirstFloor();
    this.buildSecondFloor();
    this.buildRoof();
    this.buildExteriorEnclosure();
    this.buildNetworkInfrastructure();

    // Apply initial mode: landscape removed, only underground visible
    this.setShowLandscape(false);
    this.setIsolatedFloor('basement');

    // Event listeners
    window.addEventListener('resize', this.onResize);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove);
    this.controls.addEventListener('start', () => {
      this.isAnimatingCamera = false;
    });

    // Start loop
    this.tick();
  }

  private setupLighting(): void {
    // 1. Key directional light with sharp, soft architectural shadows
    const keyLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    keyLight.position.set(25, 45, 30);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 120;
    const d = 28;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    // 2. Cool fill light from opposite quadrant
    const fillLight = new THREE.DirectionalLight(0xbfdbfe, 0.9);
    fillLight.position.set(-30, 20, -25);
    this.scene.add(fillLight);

    // 3. Hemisphere sky/ground architectural fill
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.1);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    // 4. Subtle basement accent uplight for server room
    const basementGlow = new THREE.PointLight(0x0ea5e9, 2.5, 35);
    basementGlow.position.set(0, -3.2, 0);
    this.scene.add(basementGlow);
  }

  private buildSiteContext(): void {
    // Ground site plane
    const siteGeo = new THREE.PlaneGeometry(160, 160);
    const siteMesh = new THREE.Mesh(siteGeo, this.materials.roadAsphalt);
    siteMesh.rotation.x = -Math.PI / 2;
    siteMesh.position.y = -0.05;
    siteMesh.receiveShadow = true;
    this.siteGroup.add(siteMesh);

    // Paved concrete plaza around building (Width: 44m, Depth: 32m)
    const plazaGeo = new THREE.BoxGeometry(44, 0.1, 32);
    const plazaMesh = new THREE.Mesh(plazaGeo, this.materials.sidewalkPaver);
    plazaMesh.position.set(0, -0.02, 0);
    plazaMesh.receiveShadow = true;
    this.siteGroup.add(plazaMesh);

    // Architectural perimeter trees
    const treePositions: [number, number][] = [
      [-19, 14],
      [-12, 14],
      [12, 14],
      [19, 14],
      [-19, -13],
      [-19, 0],
      [19, -13],
      [19, 0],
    ];
    treePositions.forEach(([x, z]) => {
      const tree = createArchitecturalTree(this.materials);
      tree.position.set(x, 0, z);
      this.siteGroup.add(tree);
    });

    this.siteGroup.visible = this.showLandscape;
  }

  private buildElevatorShaftSegment(
    targetGroup: THREE.Group,
    height: number,
    centerY: number
  ): void {
    const colGeo = new THREE.BoxGeometry(0.12, height, 0.12);
    const halfW = 1.35;
    const halfD = 1.25;

    const corners = [
      [-halfW, -halfD],
      [halfW, -halfD],
      [-halfW, halfD],
      [halfW, halfD],
    ];

    corners.forEach(([x, z]) => {
      const col = new THREE.Mesh(colGeo, this.materials.aluminumDark);
      col.position.set(x, centerY, z);
      targetGroup.add(col);
    });

    // Glass shaft enclosure panels (rear and left/right walls)
    const backGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(halfW * 2, height),
      this.materials.elevatorGlass
    );
    backGlass.position.set(0, centerY, -halfD);
    targetGroup.add(backGlass);

    const sideL = new THREE.Mesh(
      new THREE.PlaneGeometry(halfD * 2, height),
      this.materials.elevatorGlass
    );
    sideL.position.set(-halfW, centerY, 0);
    sideL.rotation.y = Math.PI / 2;
    targetGroup.add(sideL);

    const sideR = new THREE.Mesh(
      new THREE.PlaneGeometry(halfD * 2, height),
      this.materials.elevatorGlass
    );
    sideR.position.set(halfW, centerY, 0);
    sideR.rotation.y = -Math.PI / 2;
    targetGroup.add(sideR);

    // Elevator guide rails
    const railGeo = new THREE.BoxGeometry(0.05, height, 0.05);
    const railL = new THREE.Mesh(railGeo, this.materials.aluminumSilver);
    railL.position.set(-halfW + 0.08, centerY, 0);
    targetGroup.add(railL);

    const railR = new THREE.Mesh(railGeo, this.materials.aluminumSilver);
    railR.position.set(halfW - 0.08, centerY, 0);
    targetGroup.add(railR);
  }

  private buildElevatorShaftAndCar(): void {
    // 1. Basement elevator shaft segment (-4.2m to 0.0m, height 4.2m, centerY -2.1m)
    this.basementCirculationGroup.name = 'BasementCirculationShaft';
    this.buildElevatorShaftSegment(this.basementCirculationGroup, 4.2, -2.1);

    // 2. Upper elevator shaft segment (0.0m to 14.0m, height 14.0m, centerY 7.0m)
    this.upperCirculationGroup.name = 'UpperCirculationShaft';
    this.buildElevatorShaftSegment(this.upperCirculationGroup, 14.0, 7.0);

    // Add elevator car into scene (starting in basement)
    this.elevatorCar.position.set(0, -4.2, 0);
    this.targetElevatorY = -4.2;
    this.scene.add(this.elevatorCar);

    // Find sliding doors on elevator car for opening animation
    this.elevatorDoorLeft = this.elevatorCar.getObjectByName('ElevatorDoorLeft') || null;
    this.elevatorDoorRight = this.elevatorCar.getObjectByName('ElevatorDoorRight') || null;

    // Interactive click proxies for Elevator (basement + upper)
    const elevatorInfo = EQUIPMENT_DATA.find((e) => e.id === 'central-elevator-system')!;
    const basementProxy = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 4.2, 2.6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    basementProxy.position.set(0, -2.1, 0);
    this.basementCirculationGroup.add(basementProxy);
    this.interactiveObjects.push({ mesh: basementProxy, data: elevatorInfo });

    const upperProxy = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 12.6, 2.6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    upperProxy.position.set(0, 6.3, 0);
    this.upperCirculationGroup.add(upperProxy);
    this.interactiveObjects.push({ mesh: upperProxy, data: elevatorInfo });

    // Central circulation stairs beside elevator (X = 3.2, Z = 0)
    const basementStairs = createStairsFlight(this.materials, 4.2, 1.4, 3.4);
    basementStairs.position.set(3.2, FLOORS_CONFIG.basement.elevationY, 0);
    basementStairs.rotation.y = Math.PI;
    this.basementCirculationGroup.add(basementStairs);

    for (const fl of ['ground', 'first'] as FloorId[]) {
      const y = FLOORS_CONFIG[fl].elevationY;
      const stairs = createStairsFlight(this.materials, 4.2, 1.4, 3.4);
      stairs.position.set(3.2, y, 0);
      stairs.rotation.y = Math.PI;
      this.upperCirculationGroup.add(stairs);
    }
  }

  /**
   * BASEMENT LEVEL (-4.2m): IT Server Room / MDF
   */
  private buildBasementFloor(): void {
    const group = this.floorGroups.basement;
    group.name = 'Floor_Basement';
    const baseY = -4.2;

    // Concrete slab foundation & raised access floor
    const slabGeo = new THREE.BoxGeometry(32, 0.4, 20);
    const slab = new THREE.Mesh(slabGeo, this.materials.concreteBasement);
    slab.position.set(0, baseY - 0.2, 0);
    slab.receiveShadow = true;
    group.add(slab);

    // L-shaped cutaway concrete retaining walls (rear & left only, keeping front/right/top open)
    const rearWall = new THREE.Mesh(
      new THREE.BoxGeometry(32.5, 4.2, 0.25),
      this.materials.concreteBasement
    );
    rearWall.position.set(0, baseY + 2.1, -10.125);
    rearWall.receiveShadow = true;
    group.add(rearWall);

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 4.2, 20.25),
      this.materials.concreteBasement
    );
    leftWall.position.set(-16.125, baseY + 2.1, 0);
    leftWall.receiveShadow = true;
    group.add(leftWall);

    const floorTile = new THREE.Mesh(
      new THREE.PlaneGeometry(31.8, 19.8),
      this.materials.floorBasement
    );
    floorTile.rotation.x = -Math.PI / 2;
    floorTile.position.set(0, baseY + 0.02, 0);
    floorTile.receiveShadow = true;
    group.add(floorTile);

    // Ceiling lighting grid
    for (let x = -12; x <= 12; x += 6) {
      for (let z = -6; z <= 6; z += 4) {
        const light = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 0.04, 0.3),
          this.materials.ceilingLight
        );
        light.position.set(x, baseY + 3.8, z);
        group.add(light);
      }
    }

    // 1. Enterprise Server Rack Row A (X: 3.5 to 9.5, Z: -2.5)
    for (let i = 0; i < 4; i++) {
      const rack = createServerRack(this.materials, `A${i + 1}`);
      const rx = 3.5 + i * 1.5;
      const rz = -2.5;
      rack.position.set(rx, baseY, rz);
      group.add(rack);

      const rackInfo = EQUIPMENT_DATA.find((e) => e.id === 'server-racks-array')!;
      this.interactiveObjects.push({ mesh: rack, data: rackInfo });
    }

    // 2. Enterprise Server Rack Row B (X: 3.5 to 9.5, Z: 2.5)
    for (let i = 0; i < 4; i++) {
      const rack = createServerRack(this.materials, `B${i + 1}`);
      const rx = 3.5 + i * 1.5;
      const rz = 2.5;
      rack.position.set(rx, baseY, rz);
      rack.rotation.y = Math.PI; // facing cold aisle
      group.add(rack);

      const rackInfo = EQUIPMENT_DATA.find((e) => e.id === 'server-racks-array')!;
      this.interactiveObjects.push({ mesh: rack, data: rackInfo });
    }

    // 3. Core Switch Cluster Rack (X = -2.5, Z = 0)
    const coreRack = createCoreSwitchRack(this.materials);
    coreRack.position.set(-2.5, baseY, 0);
    group.add(coreRack);
    const coreInfo = EQUIPMENT_DATA.find((e) => e.id === 'core-switch-01')!;
    this.interactiveObjects.push({ mesh: coreRack, data: coreInfo });

    // 4. Firewall HA Appliance (X = 1.5, Z = 0)
    const fwRack = createCoreSwitchRack(this.materials);
    fwRack.position.set(1.5, baseY, 0);
    group.add(fwRack);
    const fwInfo = EQUIPMENT_DATA.find((e) => e.id === 'firewall-cluster')!;
    this.interactiveObjects.push({ mesh: fwRack, data: fwInfo });

    // 5. MDF Main Distribution Frame (X = -6, Z = 0)
    const mdfRack = createServerRack(this.materials, 'MDF_Main');
    mdfRack.position.set(-6, baseY, 0);
    group.add(mdfRack);
    const mdfInfo = EQUIPMENT_DATA.find((e) => e.id === 'mdf-main')!;
    this.interactiveObjects.push({ mesh: mdfRack, data: mdfInfo });

    // 6. UPS Battery Backup Cabinets (X = -12, Z = -3)
    const ups1 = createUPSCabinet(this.materials);
    ups1.position.set(-12, baseY, -3);
    group.add(ups1);

    const ups2 = createUPSCabinet(this.materials);
    ups2.position.set(-10.4, baseY, -3);
    group.add(ups2);

    const upsInfo = EQUIPMENT_DATA.find((e) => e.id === 'ups-power-system')!;
    this.interactiveObjects.push({ mesh: ups1, data: upsInfo });
    this.interactiveObjects.push({ mesh: ups2, data: upsInfo });

    // 7. CRAC Cooling Units (X = 12, Z = -3)
    const crac1 = createCRACUnit(this.materials);
    crac1.position.set(12, baseY, -3);
    group.add(crac1);

    const crac2 = createCRACUnit(this.materials);
    crac2.position.set(12, baseY, 2.5);
    group.add(crac2);

    const cracInfo = EQUIPMENT_DATA.find((e) => e.id === 'crac-hvac-unit')!;
    this.interactiveObjects.push({ mesh: crac1, data: cracInfo });

    // 8. NOC Video Monitoring Display Wall (X = -6 to 0, Z = -8.5)
    const nocWall = createNOCWall(this.materials);
    nocWall.position.set(-6, baseY, -8.5);
    group.add(nocWall);

    // Operator console desk in front of NOC wall
    const nocDesk = createOfficeWorkstation(this.materials, 'network');
    nocDesk.position.set(-6, baseY, -6.5);
    nocDesk.rotation.y = Math.PI;
    group.add(nocDesk);

    const nocChair = createOfficeChair(this.materials);
    nocChair.position.set(-6, baseY, -5.8);
    group.add(nocChair);

    // Server room partition glass & security access door
    const glassPartition = createGlassWall(this.materials, 12, 3.6, true);
    glassPartition.position.set(0, baseY, 6.5);
    group.add(glassPartition);
  }

  /**
   * GROUND FLOOR (Y = 0.0m): Room 01, Room 02, Room 03
   */
  private buildGroundFloor(): void {
    const group = this.floorGroups.ground;
    group.name = 'Floor_Ground';
    const baseY = 0.0;

    // Floor Slab
    const slabGeo = new THREE.BoxGeometry(32, 0.4, 20);
    const slab = new THREE.Mesh(slabGeo, this.materials.concreteWhite);
    slab.position.set(0, baseY - 0.2, 0);
    slab.receiveShadow = true;
    group.add(slab);

    const floorTile = new THREE.Mesh(
      new THREE.PlaneGeometry(31.8, 19.8),
      this.materials.floorGround
    );
    floorTile.rotation.x = -Math.PI / 2;
    floorTile.position.set(0, baseY + 0.02, 0);
    floorTile.receiveShadow = true;
    group.add(floorTile);

    // IDF Cabinet for Ground Floor
    const idf = createIDFCabinet(this.materials);
    idf.position.set(-3.2, baseY + 1.8, 1.5);
    group.add(idf);
    const idfInfo = EQUIPMENT_DATA.find((e) => e.id === 'idf-gf')!;
    this.interactiveObjects.push({ mesh: idf, data: idfInfo });

    // --- ROOM 01 (West: Reception & Client Workstations) ---
    const r1Group = new THREE.Group();
    r1Group.name = 'Room_01';

    // 4 Workstations facing north
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const ws = createOfficeWorkstation(this.materials, 'chart');
        ws.position.set(-12 + i * 2.8, baseY, 2 + j * 3);
        r1Group.add(ws);

        const chair = createOfficeChair(this.materials);
        chair.position.set(-12 + i * 2.8, baseY, 2 + j * 3 + 0.7);
        r1Group.add(chair);
      }
    }
    // Reception counter
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.1, 0.7),
      this.materials.aluminumDark
    );
    counter.position.set(-8.5, baseY + 0.55, 6.5);
    r1Group.add(counter);

    // Glass wall separating Room 01 from central lobby
    const wallR1 = createGlassWall(this.materials, 8.5, 3.6, true);
    wallR1.position.set(-4.5, baseY, 4.5);
    wallR1.rotation.y = Math.PI / 2;
    r1Group.add(wallR1);

    const r1Info = ROOMS_DATA.find((r) => r.id === 'room-01')!;
    this.addInteractiveRoomProxy(r1Group, [-10.5, baseY + 1.8, 4.5], [8.5, 3.6, 9.5], r1Info);
    group.add(r1Group);

    // --- ROOM 02 (Center-North: Open Collaboration) ---
    const r2Group = new THREE.Group();
    r2Group.name = 'Room_02';

    // 6 Workstations in 2 clusters
    for (let i = -1; i <= 1; i++) {
      const wsA = createOfficeWorkstation(this.materials, 'code');
      wsA.position.set(i * 2.5, baseY, -6.5);
      r2Group.add(wsA);

      const chairA = createOfficeChair(this.materials);
      chairA.position.set(i * 2.5, baseY, -5.8);
      r2Group.add(chairA);

      const wsB = createOfficeWorkstation(this.materials, 'code');
      wsB.position.set(i * 2.5, baseY, -4.8);
      wsB.rotation.y = Math.PI;
      r2Group.add(wsB);

      const chairB = createOfficeChair(this.materials);
      chairB.position.set(i * 2.5, baseY, -5.5);
      r2Group.add(chairB);
    }

    const wallR2 = createGlassWall(this.materials, 9, 3.6, true);
    wallR2.position.set(0, baseY, -2.5);
    r2Group.add(wallR2);

    const r2Info = ROOMS_DATA.find((r) => r.id === 'room-02')!;
    this.addInteractiveRoomProxy(r2Group, [0, baseY + 1.8, -6], [9.5, 3.6, 7], r2Info);
    group.add(r2Group);

    // --- ROOM 03 (East: Finance & Administrative Office) ---
    const r3Group = new THREE.Group();
    r3Group.name = 'Room_03';

    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const ws = createOfficeWorkstation(this.materials, 'chart');
        ws.position.set(8.5 + i * 2.8, baseY, 2 + j * 3);
        r3Group.add(ws);

        const chair = createOfficeChair(this.materials);
        chair.position.set(8.5 + i * 2.8, baseY, 2 + j * 3 + 0.7);
        r3Group.add(chair);
      }
    }

    const wallR3 = createGlassWall(this.materials, 8.5, 3.6, true);
    wallR3.position.set(4.5, baseY, 4.5);
    wallR3.rotation.y = -Math.PI / 2;
    r3Group.add(wallR3);

    const r3Info = ROOMS_DATA.find((r) => r.id === 'room-03')!;
    this.addInteractiveRoomProxy(r3Group, [10.5, baseY + 1.8, 4.5], [8.5, 3.6, 9.5], r3Info);
    group.add(r3Group);
  }

  /**
   * FIRST FLOOR (Y = 4.2m): Room 04, Room 05, Room 06
   */
  private buildFirstFloor(): void {
    const group = this.floorGroups.first;
    group.name = 'Floor_First';
    const baseY = 4.2;

    // Floor Slab
    const slabGeo = new THREE.BoxGeometry(32, 0.4, 20);
    const slab = new THREE.Mesh(slabGeo, this.materials.concreteWhite);
    slab.position.set(0, baseY - 0.2, 0);
    slab.receiveShadow = true;
    group.add(slab);

    const floorTile = new THREE.Mesh(
      new THREE.PlaneGeometry(31.8, 19.8),
      this.materials.floorFirst
    );
    floorTile.rotation.x = -Math.PI / 2;
    floorTile.position.set(0, baseY + 0.02, 0);
    floorTile.receiveShadow = true;
    group.add(floorTile);

    // IDF Cabinet for First Floor
    const idf = createIDFCabinet(this.materials);
    idf.position.set(-3.2, baseY + 1.8, 1.5);
    group.add(idf);
    const idfInfo = EQUIPMENT_DATA.find((e) => e.id === 'idf-1f')!;
    this.interactiveObjects.push({ mesh: idf, data: idfInfo });

    // --- ROOM 04 (West: Software Engineering Pod Alpha) ---
    const r4Group = new THREE.Group();
    r4Group.name = 'Room_04';

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        const ws = createOfficeWorkstation(this.materials, 'code');
        ws.position.set(-13 + i * 2.2, baseY, 2 + j * 3.2);
        r4Group.add(ws);

        const chair = createOfficeChair(this.materials);
        chair.position.set(-13 + i * 2.2, baseY, 2 + j * 3.2 + 0.7);
        r4Group.add(chair);
      }
    }

    const wallR4 = createGlassWall(this.materials, 8.5, 3.6, true);
    wallR4.position.set(-4.5, baseY, 4.5);
    wallR4.rotation.y = Math.PI / 2;
    r4Group.add(wallR4);

    const r4Info = ROOMS_DATA.find((r) => r.id === 'room-04')!;
    this.addInteractiveRoomProxy(r4Group, [-10.5, baseY + 1.8, 4.5], [8.5, 3.6, 9.5], r4Info);
    group.add(r4Group);

    // --- ROOM 05 (Center-North: Executive Conference Suite) ---
    const r5Group = new THREE.Group();
    r5Group.name = 'Room_05';

    // 10-person conference table
    const confTable = createConferenceTable(this.materials, 5.2, 1.6, 10);
    confTable.position.set(0, baseY, -6);
    r5Group.add(confTable);

    // 85" Telepresence display on back wall
    const avDisplay = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.3, 0.05),
      this.materials.aluminumDark
    );
    avDisplay.position.set(0, baseY + 2.0, -9.6);
    r5Group.add(avDisplay);

    const avScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.32, 1.22),
      this.materials.screenNetwork
    );
    avScreen.position.set(0, baseY + 2.0, -9.56);
    r5Group.add(avScreen);

    const wallR5 = createGlassWall(this.materials, 9, 3.6, true);
    wallR5.position.set(0, baseY, -2.5);
    r5Group.add(wallR5);

    const r5Info = ROOMS_DATA.find((r) => r.id === 'room-05')!;
    this.addInteractiveRoomProxy(r5Group, [0, baseY + 1.8, -6], [9.5, 3.6, 7], r5Info);
    group.add(r5Group);

    // --- ROOM 06 (East: Systems Testing & QA Lab) ---
    const r6Group = new THREE.Group();
    r6Group.name = 'Room_06';

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        const ws = createOfficeWorkstation(this.materials, 'code');
        ws.position.set(8 + i * 2.2, baseY, 2 + j * 3.2);
        r6Group.add(ws);

        const chair = createOfficeChair(this.materials);
        chair.position.set(8 + i * 2.2, baseY, 2 + j * 3.2 + 0.7);
        r6Group.add(chair);
      }
    }

    const wallR6 = createGlassWall(this.materials, 8.5, 3.6, true);
    wallR6.position.set(4.5, baseY, 4.5);
    wallR6.rotation.y = -Math.PI / 2;
    r6Group.add(wallR6);

    const r6Info = ROOMS_DATA.find((r) => r.id === 'room-06')!;
    this.addInteractiveRoomProxy(r6Group, [10.5, baseY + 1.8, 4.5], [8.5, 3.6, 9.5], r6Info);
    group.add(r6Group);
  }

  /**
   * SECOND FLOOR (Y = 8.4m): Room 07, Room 08, Room 09
   */
  private buildSecondFloor(): void {
    const group = this.floorGroups.second;
    group.name = 'Floor_Second';
    const baseY = 8.4;

    // Floor Slab
    const slabGeo = new THREE.BoxGeometry(32, 0.4, 20);
    const slab = new THREE.Mesh(slabGeo, this.materials.concreteWhite);
    slab.position.set(0, baseY - 0.2, 0);
    slab.receiveShadow = true;
    group.add(slab);

    const floorTile = new THREE.Mesh(
      new THREE.PlaneGeometry(31.8, 19.8),
      this.materials.floorSecond
    );
    floorTile.rotation.x = -Math.PI / 2;
    floorTile.position.set(0, baseY + 0.02, 0);
    floorTile.receiveShadow = true;
    group.add(floorTile);

    // IDF Cabinet for Second Floor
    const idf = createIDFCabinet(this.materials);
    idf.position.set(-3.2, baseY + 1.8, 1.5);
    group.add(idf);
    const idfInfo = EQUIPMENT_DATA.find((e) => e.id === 'idf-2f')!;
    this.interactiveObjects.push({ mesh: idf, data: idfInfo });

    // --- ROOM 07 (West: Chief Executive & Legal Suite) ---
    const r7Group = new THREE.Group();
    r7Group.name = 'Room_07';

    // Executive Walnut Desk
    const execDesk = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.08, 1.1),
      this.materials.woodWalnut
    );
    execDesk.position.set(-10, baseY + 0.74, 3);
    execDesk.castShadow = true;
    r7Group.add(execDesk);

    const execChair = createOfficeChair(this.materials);
    execChair.position.set(-10, baseY, 2.3);
    r7Group.add(execChair);

    // Guest lounge chairs
    for (let i = -1; i <= 1; i += 2) {
      const gChair = createOfficeChair(this.materials);
      gChair.position.set(-10 + i * 0.7, baseY, 4.0);
      gChair.rotation.y = Math.PI;
      r7Group.add(gChair);
    }

    // Acoustic wood wall slats on back
    const slatGeo = new THREE.BoxGeometry(7, 3.4, 0.05);
    const slatWall = new THREE.Mesh(slatGeo, this.materials.woodWalnut);
    slatWall.position.set(-10.5, baseY + 1.7, 8.8);
    r7Group.add(slatWall);

    const wallR7 = createGlassWall(this.materials, 8.5, 3.6, true);
    wallR7.position.set(-4.5, baseY, 4.5);
    wallR7.rotation.y = Math.PI / 2;
    r7Group.add(wallR7);

    const r7Info = ROOMS_DATA.find((r) => r.id === 'room-07')!;
    this.addInteractiveRoomProxy(r7Group, [-10.5, baseY + 1.8, 4.5], [8.5, 3.6, 9.5], r7Info);
    group.add(r7Group);

    // --- ROOM 08 (Center-North: Strategic Boardroom) ---
    const r8Group = new THREE.Group();
    r8Group.name = 'Room_08';

    const boardTable = createConferenceTable(this.materials, 6.0, 1.8, 12);
    boardTable.position.set(0, baseY, -6);
    r8Group.add(boardTable);

    // Dual 75" Presentation Screens
    for (let s = -1; s <= 1; s += 2) {
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 1.0, 0.04),
        this.materials.aluminumDark
      );
      screen.position.set(s * 1.2, baseY + 2.0, -9.6);
      r8Group.add(screen);

      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(1.72, 0.92),
        s === -1 ? this.materials.screenChart : this.materials.screenNetwork
      );
      panel.position.set(s * 1.2, baseY + 2.0, -9.57);
      r8Group.add(panel);
    }

    const wallR8 = createGlassWall(this.materials, 9, 3.6, true);
    wallR8.position.set(0, baseY, -2.5);
    r8Group.add(wallR8);

    const r8Info = ROOMS_DATA.find((r) => r.id === 'room-08')!;
    this.addInteractiveRoomProxy(r8Group, [0, baseY + 1.8, -6], [9.5, 3.6, 7], r8Info);
    group.add(r8Group);

    // --- ROOM 09 (East: Product Innovation & UX Studio) ---
    const r9Group = new THREE.Group();
    r9Group.name = 'Room_09';

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        const ws = createOfficeWorkstation(this.materials, 'chart');
        ws.position.set(8 + i * 2.2, baseY, 2 + j * 3.2);
        r9Group.add(ws);

        const chair = createOfficeChair(this.materials);
        chair.position.set(8 + i * 2.2, baseY, 2 + j * 3.2 + 0.7);
        r9Group.add(chair);
      }
    }

    const wallR9 = createGlassWall(this.materials, 8.5, 3.6, true);
    wallR9.position.set(4.5, baseY, 4.5);
    wallR9.rotation.y = -Math.PI / 2;
    r9Group.add(wallR9);

    const r9Info = ROOMS_DATA.find((r) => r.id === 'room-09')!;
    this.addInteractiveRoomProxy(r9Group, [10.5, baseY + 1.8, 4.5], [8.5, 3.6, 9.5], r9Info);
    group.add(r9Group);
  }

  /**
   * ROOF LEVEL (Y = 12.6m): Parapet, Elevator Penthouse & HVAC Chillers
   */
  private buildRoof(): void {
    const group = this.roofGroup;
    group.name = 'Roof_Level';
    const baseY = 12.6;

    // Roof Slab
    const slabGeo = new THREE.BoxGeometry(32.4, 0.4, 20.4);
    const slab = new THREE.Mesh(slabGeo, this.materials.concreteWhite);
    slab.position.set(0, baseY + 0.2, 0);
    slab.castShadow = true;
    slab.receiveShadow = true;
    group.add(slab);

    // Perimeter architectural parapet (0.8m tall)
    const parapetMat = this.materials.aluminumDark;
    const pFront = new THREE.Mesh(new THREE.BoxGeometry(32.4, 0.8, 0.3), parapetMat);
    pFront.position.set(0, baseY + 0.8, 10.1);
    group.add(pFront);

    const pBack = new THREE.Mesh(new THREE.BoxGeometry(32.4, 0.8, 0.3), parapetMat);
    pBack.position.set(0, baseY + 0.8, -10.1);
    group.add(pBack);

    const pLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 20.4), parapetMat);
    pLeft.position.set(-16.1, baseY + 0.8, 0);
    group.add(pLeft);

    const pRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 20.4), parapetMat);
    pRight.position.set(16.1, baseY + 0.8, 0);
    group.add(pRight);

    // Elevator Machine Room Penthouse over central core
    const penthouse = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.2, 3.8),
      this.materials.aluminumDark
    );
    penthouse.position.set(0, baseY + 1.5, 0);
    penthouse.castShadow = true;
    group.add(penthouse);

    // Rooftop HVAC Chiller units
    for (let c = -1; c <= 1; c += 2) {
      const chiller = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.6, 2.2),
        this.materials.aluminumSilver
      );
      chiller.position.set(c * 8.5, baseY + 1.2, -4);
      chiller.castShadow = true;
      group.add(chiller);

      // Fans on top of chillers
      for (let f = -0.8; f <= 0.8; f += 0.8) {
        const fan = new THREE.Mesh(
          new THREE.CylinderGeometry(0.5, 0.5, 0.1, 16),
          this.materials.aluminumDark
        );
        fan.position.set(c * 8.5 + f, baseY + 2.05, -4);
        group.add(fan);
      }
    }
  }

  /**
   * Exterior Enclosure: Glass Curtain Walls & Aluminum Mullions
   * In 'cutaway' mode, front and right walls are selectively omitted or made transparent to expose interior.
   */
  private buildExteriorEnclosure(): void {
    const group = this.exteriorWallsGroup;
    group.name = 'ExteriorEnclosure';

    const bWidth = 32;
    const bDepth = 20;
    const bHeight = 12.6; // from Y=0 to Y=12.6

    // Rear Glass Wall (Z = -10, fully rendered)
    const rearGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(bWidth, bHeight),
      this.materials.glassCurtainWall
    );
    rearGlass.position.set(0, bHeight / 2, -bDepth / 2);
    group.add(rearGlass);

    // Left Glass Wall (X = -16, fully rendered)
    const leftGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(bDepth, bHeight),
      this.materials.glassCurtainWall
    );
    leftGlass.position.set(-bWidth / 2, bHeight / 2, 0);
    leftGlass.rotation.y = Math.PI / 2;
    group.add(leftGlass);

    // Front Glass Wall (Z = +10) - Cutaway facade: only upper and side framing
    const frontMullions = new THREE.Group();
    frontMullions.name = 'FrontFacadeFraming';
    // Structural spandrel beams at floor divisions (Y = 0, 4.2, 8.4, 12.6)
    [0, 4.2, 8.4, 12.6].forEach((y) => {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(bWidth, 0.35, 0.3),
        this.materials.aluminumDark
      );
      beam.position.set(0, y, bDepth / 2);
      frontMullions.add(beam);
    });
    // Vertical structural corner pillars
    const cornerCol1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, bHeight, 0.4),
      this.materials.concreteWhite
    );
    cornerCol1.position.set(-bWidth / 2, bHeight / 2, bDepth / 2);
    frontMullions.add(cornerCol1);

    const cornerCol2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, bHeight, 0.4),
      this.materials.concreteWhite
    );
    cornerCol2.position.set(bWidth / 2, bHeight / 2, bDepth / 2);
    frontMullions.add(cornerCol2);

    group.add(frontMullions);
  }

  /**
   * Enterprise Network Infrastructure Visualization:
   * 1. High-Speed Fiber Optic Backbone (Basement MDF -> Vertical Riser -> IDFs on GF, 1F, 2F)
   * 2. Horizontal Cat6/Cat6A structured cabling (IDFs -> Office Rooms 01-09 Desks)
   * 3. Glowing Data Traffic Packet Pulses
   */
  private buildNetworkInfrastructure(): void {
    const group = this.networkGroup;
    group.name = 'NetworkInfrastructure';

    const basementPaths: THREE.Vector3[][] = [];
    const upperFiberPaths: THREE.Vector3[][] = [];
    const cat6Paths: THREE.Vector3[][] = [];

    // --- A. BASEMENT MDF & SERVER ROOM CABLING ---
    const mdfRackPos = new THREE.Vector3(-6, -2.5, 0);
    const mdfCorePos = new THREE.Vector3(-2.5, -2.5, 0);
    const firewallPos = new THREE.Vector3(1.5, -2.5, 0);
    const riserBasePos = new THREE.Vector3(-2.0, -2.5, 1.5);
    const riserEntryPos = new THREE.Vector3(-2.0, 0.0, 1.5);

    // Basement fiber links: MDF -> Core Switch -> Firewall & Core Switch -> Riser stub
    const mdfToCorePts = [
      mdfRackPos.clone(),
      new THREE.Vector3(-6, -0.9, 0),
      new THREE.Vector3(-2.5, -0.9, 0),
      mdfCorePos.clone(),
    ];
    const coreToFwPts = [
      mdfCorePos.clone(),
      new THREE.Vector3(-2.5, -0.9, 0),
      new THREE.Vector3(1.5, -0.9, 0),
      firewallPos.clone(),
    ];
    const coreToRiserPts = [
      mdfCorePos.clone(),
      new THREE.Vector3(-2.0, -2.5, 0),
      riserBasePos.clone(),
      riserEntryPos.clone(),
    ];

    [mdfToCorePts, coreToFwPts, coreToRiserPts].forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.04, 8, false),
        this.materials.fiberOpticGlow
      );
      this.networkBasementGroup.add(mesh);
      basementPaths.push(pts);
    });

    // Basement riser tray stub (-4.0m to 0.0m)
    const basementTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 3.6, 0.25),
      this.materials.aluminumDark
    );
    basementTray.position.set(-2.0, -1.8, 1.5);
    this.networkBasementGroup.add(basementTray);

    // Overhead Cat6A / 10G links from Core Switch to Server Racks Row A & B
    [
      [3.5, -2.5],
      [5.0, -2.5],
      [6.5, -2.5],
      [8.0, -2.5],
      [3.5, 2.5],
      [5.0, 2.5],
      [6.5, 2.5],
      [8.0, 2.5],
    ].forEach(([rx, rz]) => {
      const pts = [
        mdfCorePos.clone(),
        new THREE.Vector3(-2.5, -0.85, 0),
        new THREE.Vector3(rx, -0.85, 0),
        new THREE.Vector3(rx, -0.85, rz),
        new THREE.Vector3(rx, -2.1, rz),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.018, 6, false),
        this.materials.cat6EthernetGlow
      );
      this.networkBasementGroup.add(mesh);
      basementPaths.push(pts);
    });

    // --- B. UPPER FLOORS VERTICAL RISER & HORIZONTAL CABLING ---
    const riserTopPos = new THREE.Vector3(-2.0, 10.5, 1.5);
    upperFiberPaths.push([riserEntryPos.clone(), riserTopPos.clone()]);

    // Upper vertical riser conduit mesh (0.0m to 11.2m)
    const upperTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 11.2, 0.25),
      this.materials.aluminumDark
    );
    upperTray.position.set(-2.0, 5.6, 1.5);
    this.networkUpperGroup.add(upperTray);

    // Glowing Fiber Backbone Cable running in upper riser
    const upperFiberCurve = new THREE.CatmullRomCurve3([
      riserEntryPos.clone(),
      riserTopPos.clone(),
    ]);
    const upperFiberMesh = new THREE.Mesh(
      new THREE.TubeGeometry(upperFiberCurve, 48, 0.045, 8, false),
      this.materials.fiberOpticGlow
    );
    this.networkUpperGroup.add(upperFiberMesh);

    // Branches from Vertical Riser to each Floor's IDF cabinet
    const idfPositions: Record<FloorId, THREE.Vector3> = {
      basement: new THREE.Vector3(-6, -2.5, 0),
      ground: new THREE.Vector3(-3.2, 1.8, 1.5),
      first: new THREE.Vector3(-3.2, 6.0, 1.5),
      second: new THREE.Vector3(-3.2, 10.2, 1.5),
    };

    (['ground', 'first', 'second'] as FloorId[]).forEach((fl) => {
      const idfPos = idfPositions[fl];
      const branchPoints = [
        new THREE.Vector3(-2.0, idfPos.y, 1.5),
        idfPos.clone(),
      ];
      const branchCurve = new THREE.CatmullRomCurve3(branchPoints);
      const branchGeo = new THREE.TubeGeometry(branchCurve, 16, 0.035, 8, false);
      const branchMesh = new THREE.Mesh(branchGeo, this.materials.fiberOpticGlow);
      this.networkUpperGroup.add(branchMesh);
      upperFiberPaths.push(branchPoints);
    });

    // Horizontal Cat6/Cat6A structured cables from IDF to each room
    ROOMS_DATA.forEach((room) => {
      const fl = room.floor;
      const idfPos = idfPositions[fl];
      const ceilingY = FLOORS_CONFIG[fl].elevationY + 3.4;

      // Cable path: IDF -> Ceiling tray -> Room position -> Drop to desk
      const roomPos = new THREE.Vector3(...room.position3D);
      const p1 = idfPos.clone();
      const p2 = new THREE.Vector3(idfPos.x, ceilingY, idfPos.z);
      const p3 = new THREE.Vector3(roomPos.x, ceilingY, idfPos.z);
      const p4 = new THREE.Vector3(roomPos.x, ceilingY, roomPos.z);
      const p5 = new THREE.Vector3(roomPos.x, roomPos.y + 0.74, roomPos.z);

      const path = [p1, p2, p3, p4, p5];
      cat6Paths.push(path);

      const curve = new THREE.CatmullRomCurve3(path);
      const cat6Geo = new THREE.TubeGeometry(curve, 32, 0.016, 6, false);
      const cat6Mesh = new THREE.Mesh(cat6Geo, this.materials.cat6EthernetGlow);
      cat6Mesh.name = `Cat6_${room.id}`;
      this.networkUpperGroup.add(cat6Mesh);
    });

    // --- C. DYNAMIC TRAFFIC PARTICLE SYSTEM ---
    this.basementPulsePaths = basementPaths;
    this.allPulsePaths = [...basementPaths, ...upperFiberPaths, ...cat6Paths];
    this.pulsePaths =
      this.isolatedFloor === 'basement' ? this.basementPulsePaths : this.allPulsePaths;

    const totalParticles = 140;
    this.pulsePositions = new Float32Array(totalParticles * 3);
    this.pulseT = new Float32Array(totalParticles);

    for (let i = 0; i < totalParticles; i++) {
      this.pulseT[i] = Math.random();
    }

    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(this.pulsePositions, 3)
    );

    // Glowing particle texture
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 64;
    pCanvas.height = 64;
    const pCtx = pCanvas.getContext('2d')!;
    const grad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, '#38bdf8');
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, 64, 64);
    const pTex = new THREE.CanvasTexture(pCanvas);

    const pulseMat = new THREE.PointsMaterial({
      size: 0.45,
      map: pTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.pulsePoints = new THREE.Points(pulseGeo, pulseMat);
    group.add(this.pulsePoints);
  }

  private addInteractiveRoomProxy(
    parent: THREE.Group,
    center: [number, number, number],
    size: [number, number, number],
    data: RoomInfo
  ): void {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const mat = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = new THREE.Mesh(geo, mat);
    proxy.position.set(center[0], center[1], center[2]);
    proxy.name = `Proxy_${data.id}`;
    parent.add(proxy);
    this.interactiveObjects.push({ mesh: proxy, data });
  }

  /**
   * Smoothly moves elevator car to requested floor
   */
  public callElevator(floor: FloorId): void {
    this.currentElevatorFloor = floor;
    this.targetElevatorY = FLOORS_CONFIG[floor].elevationY;
    this.isElevatorMoving = true;
    this.doorOpenProgress = 0; // close doors while traveling
  }

  /**
   * Set exploded floor separation (0.0 = stacked together, 1.0 = fully exploded)
   */
  public setExplodedSeparation(val: number): void {
    this.explodedSeparation = Math.max(0, Math.min(1, val));
  }

  /**
   * Set Cutaway Style
   */
  public setCutawayStyle(style: CutawayStyle): void {
    this.activeCutawayStyle = style;
    if (style === 'cutaway') {
      this.materials.glassCurtainWall.opacity = this.isSoftwareGl ? 0.35 : 0.9;
      this.materials.glassCurtainWall.transmission = this.isSoftwareGl ? 0 : 0.88;
    } else if (style === 'transparent_glass') {
      this.materials.glassCurtainWall.opacity = 0.2;
      this.materials.glassCurtainWall.transmission = this.isSoftwareGl ? 0 : 0.95;
    } else {
      // solid
      this.materials.glassCurtainWall.opacity = 1.0;
      this.materials.glassCurtainWall.transmission = 0;
    }
  }

  /**
   * Toggle surrounding landscape (asphalt site, plaza, trees)
   */
  public setShowLandscape(visible: boolean): void {
    this.showLandscape = visible;
    this.siteGroup.visible = this.showLandscape && this.isolatedFloor !== 'basement';
  }

  /**
   * Floor Isolation
   */
  public setIsolatedFloor(floor: FloorId | 'all'): void {
    this.isolatedFloor = floor;
    (['basement', 'ground', 'first', 'second'] as FloorId[]).forEach((fl) => {
      const g = this.floorGroups[fl];
      if (floor === 'all' || floor === fl) {
        g.visible = true;
      } else {
        g.visible = false;
      }
    });

    const isBasementOnly = floor === 'basement';
    this.roofGroup.visible = floor === 'all' || floor === 'second';
    this.exteriorWallsGroup.visible = !isBasementOnly;
    this.upperCirculationGroup.visible = !isBasementOnly;
    this.basementCirculationGroup.visible = floor === 'all' || floor === 'basement';
    this.networkUpperGroup.visible = !isBasementOnly;
    this.networkBasementGroup.visible = floor === 'all' || floor === 'basement';
    this.siteGroup.visible = this.showLandscape && !isBasementOnly;
    this.pulsePaths = isBasementOnly ? this.basementPulsePaths : this.allPulsePaths;

    if (isBasementOnly && this.targetElevatorY > 0) {
      this.callElevator('basement');
    }
  }

  /**
   * Camera Presets Navigation with silky smooth exponential damping
   */
  public setCameraPreset(preset: ViewPreset): void {
    this.isAnimatingCamera = true;
    const presets: Record<ViewPreset, { pos: [number, number, number]; look: [number, number, number] }> = {
      isometric: {
        pos: [36, 26, 36],
        look: [0, 3.5, 0],
      },
      front: {
        pos: [0, 8, 48],
        look: [0, 4, 0],
      },
      basement_mdf: {
        pos: [22, 10, 22],
        look: [0, -2.5, 0],
      },
      ground_floor: {
        pos: [0, 7, 24],
        look: [0, 1.2, 0],
      },
      first_floor: {
        pos: [0, 11, 24],
        look: [0, 5.4, 0],
      },
      second_floor: {
        pos: [0, 15, 24],
        look: [0, 9.6, 0],
      },
      top_down: {
        pos: [0, 52, 0.1],
        look: [0, 0, 0],
      },
    };

    const target = presets[preset];
    this.targetCameraPos.set(...target.pos);
    this.targetLookAt.set(...target.look);
  }

  /**
   * Raycasting & Object Selection
   */
  private isDescendant(child: THREE.Object3D, parent: THREE.Object3D): boolean {
    let cur: THREE.Object3D | null = child;
    while (cur) {
      if (cur === parent) return true;
      cur = cur.parent;
    }
    return false;
  }

  private isHierarchyVisible(obj: THREE.Object3D): boolean {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  private onPointerDown = (event: MouseEvent) => {
    // Only handle primary left click
    if (event.button !== 0) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshes = this.interactiveObjects
      .filter((o) => this.isHierarchyVisible(o.mesh))
      .map((o) => o.mesh);
    const intersects = this.raycaster.intersectObjects(meshes, true);

    if (intersects.length > 0) {
      const hit = intersects[0];
      const match = this.interactiveObjects.find(
        (o) => o.mesh === hit.object || this.isDescendant(hit.object, o.mesh)
      );
      if (match && this.onSelectEntity) {
        this.onSelectEntity(match.data);
      }
    }
  };

  private onPointerMove = (event: MouseEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshes = this.interactiveObjects
      .filter((o) => this.isHierarchyVisible(o.mesh))
      .map((o) => o.mesh);
    const intersects = this.raycaster.intersectObjects(meshes, true);

    if (intersects.length > 0) {
      const hit = intersects[0];
      const match = this.interactiveObjects.find(
        (o) => o.mesh === hit.object || this.isDescendant(hit.object, o.mesh)
      );
      this.renderer.domElement.style.cursor = 'pointer';
      if (match && this.onHoverEntity) {
        this.onHoverEntity(match.data);
      }
    } else {
      this.renderer.domElement.style.cursor = 'default';
      if (this.onHoverEntity) {
        this.onHoverEntity(null);
      }
    }
  };

  private onResize = () => {
    if (!this.container || this.isDisposed) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  /**
   * Main render tick with physics and smooth damping
   */
  private tick = () => {
    if (this.isDisposed) return;

    const delta = this.clock.getDelta();

    // 1. Smoothly interpolate camera transitions
    if (this.isAnimatingCamera) {
      this.camera.position.lerp(this.targetCameraPos, delta * 3.5);
      this.controls.target.lerp(this.targetLookAt, delta * 3.5);
      if (this.camera.position.distanceTo(this.targetCameraPos) < 0.1) {
        this.isAnimatingCamera = false;
      }
    }

    // 2. Smoothly interpolate exploded floor separation
    this.currentSeparation = THREE.MathUtils.damp(
      this.currentSeparation,
      this.explodedSeparation,
      4.0,
      delta
    );

    const sepLift = this.currentSeparation * 6.0; // max 6 meters vertical lift per floor
    this.floorGroups.basement.position.y = -this.currentSeparation * 2.0;
    this.basementCirculationGroup.position.y = -this.currentSeparation * 2.0;
    this.floorGroups.ground.position.y = 0;
    this.floorGroups.first.position.y = sepLift * 1.0;
    this.floorGroups.second.position.y = sepLift * 2.0;
    this.roofGroup.position.y = sepLift * 3.0;

    // 3. Elevator physical movement
    const distY = this.targetElevatorY - this.elevatorCar.position.y;
    if (Math.abs(distY) > 0.02) {
      this.elevatorCar.position.y += Math.sign(distY) * Math.min(Math.abs(distY), delta * 3.5);
      this.isElevatorMoving = true;
      this.doorOpenProgress = 0;
    } else {
      this.elevatorCar.position.y = this.targetElevatorY;
      this.isElevatorMoving = false;
      // Animate doors opening when stopped
      if (this.doorOpenProgress < 1.0) {
        this.doorOpenProgress = Math.min(1.0, this.doorOpenProgress + delta * 1.5);
      }
    }

    // Animate sliding doors
    if (this.elevatorDoorLeft && this.elevatorDoorRight) {
      const slide = this.doorOpenProgress * 0.45;
      this.elevatorDoorLeft.position.x = -0.285 - slide;
      this.elevatorDoorRight.position.x = 0.285 + slide;
    }

    // 4. Animate network data traffic pulses
    if (this.pulsePoints && this.pulsePaths.length > 0) {
      const positions = this.pulsePositions;
      const count = positions.length / 3;

      for (let i = 0; i < count; i++) {
        this.pulseT[i] = (this.pulseT[i] + delta * 0.45) % 1.0;
        const pathIndex = i % this.pulsePaths.length;
        const path = this.pulsePaths[pathIndex];

        // Interpolate along path
        const totalSegments = path.length - 1;
        const globalT = this.pulseT[i] * totalSegments;
        const segIndex = Math.min(Math.floor(globalT), totalSegments - 1);
        const segT = globalT - segIndex;

        const pA = path[segIndex];
        const pB = path[segIndex + 1];

        positions[i * 3 + 0] = pA.x + (pB.x - pA.x) * segT;
        positions[i * 3 + 1] = pA.y + (pB.y - pA.y) * segT;
        positions[i * 3 + 2] = pA.z + (pB.z - pA.z) * segT;
      }

      this.pulsePoints.geometry.attributes.position.needsUpdate = true;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.onCameraMove) {
      this.onCameraMove();
    }

    if (this.isSoftwareGl) {
      // Pace software loop to prevent thread starving per guidelines
      this.frameId = window.setTimeout(this.tick, 45);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  /**
   * Projects a 3D coordinate to 2D screen percentage (for labels)
   */
  public projectToScreen(pos: [number, number, number]): { x: number; y: number; visible: boolean } {
    const v = new THREE.Vector3(pos[0], pos[1], pos[2]);
    v.project(this.camera);

    const isVisible = v.z < 1.0; // in front of camera
    const screenX = (v.x * 0.5 + 0.5) * 100;
    const screenY = (-(v.y * 0.5) + 0.5) * 100;

    return { x: screenX, y: screenY, visible: isVisible };
  }

  /**
   * Capture 4K Ultra-Res Snapshot
   */
  public capture4KRender(): string {
    const origW = this.container.clientWidth;
    const origH = this.container.clientHeight;
    const origRatio = this.renderer.getPixelRatio();

    // Render at 3840 x 2160 (16:9 4K)
    const targetW = 3840;
    const targetH = 2160;

    this.renderer.setSize(targetW, targetH, false);
    this.camera.aspect = targetW / targetH;
    this.camera.updateProjectionMatrix();

    this.renderer.render(this.scene, this.camera);
    const dataUrl = this.renderer.domElement.toDataURL('image/png', 1.0);

    // Restore original size
    this.renderer.setSize(origW, origH);
    this.renderer.setPixelRatio(origRatio);
    this.camera.aspect = origW / origH;
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);

    return dataUrl;
  }

  /**
   * Resource Cleanup
   */
  public dispose(): void {
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.removeEventListener('pointermove', this.onPointerMove);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
