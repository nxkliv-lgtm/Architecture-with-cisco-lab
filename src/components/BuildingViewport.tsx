import React, { useEffect, useRef, useState } from 'react';
import { EQUIPMENT_DATA, FLOORS_CONFIG, ROOMS_DATA } from '../data/buildingData';
import { BuildingSceneManager } from '../three/buildingScene';
import { EquipmentInfo, RoomInfo } from '../types';

interface BuildingViewportProps {
  sceneManagerRef: React.MutableRefObject<BuildingSceneManager | null>;
  showLabels: boolean;
  onSelectEntity: (entity: RoomInfo | EquipmentInfo | null) => void;
  hoveredEntity: RoomInfo | EquipmentInfo | null;
  setHoveredEntity: (entity: RoomInfo | EquipmentInfo | null) => void;
}

interface ProjectedPin {
  id: string;
  label: string;
  sublabel?: string;
  type: 'floor' | 'room' | 'mdf' | 'idf' | 'elevator';
  x: number;
  y: number;
  visible: boolean;
  entity?: RoomInfo | EquipmentInfo;
}

export const BuildingViewport: React.FC<BuildingViewportProps> = ({
  sceneManagerRef,
  showLabels,
  onSelectEntity,
  hoveredEntity,
  setHoveredEntity,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const showLabelsRef = useRef<boolean>(showLabels);
  showLabelsRef.current = showLabels;
  const [pins, setPins] = useState<ProjectedPin[]>([]);

  useEffect(() => {
    if (!mountRef.current) return;

    // Initialize Three.js scene inside isolated container
    const manager = new BuildingSceneManager(mountRef.current);
    sceneManagerRef.current = manager;

    manager.onSelectEntity = (entity) => {
      onSelectEntity(entity);
    };

    manager.onHoverEntity = (entity) => {
      setHoveredEntity(entity);
    };

    // Update 3D label projections on camera move
    manager.onCameraMove = () => {
      if (!showLabelsRef.current) {
        setPins([]);
        return;
      }

      const activeFloor = manager.isolatedFloor;
      const newPins: ProjectedPin[] = [];

      // 1. Floor Labels (filtered by isolatedFloor)
      (Object.keys(FLOORS_CONFIG) as (keyof typeof FLOORS_CONFIG)[]).forEach((flKey) => {
        if (activeFloor !== 'all' && activeFloor !== flKey) return;
        const conf = FLOORS_CONFIG[flKey];
        const liftOffset =
          flKey === 'basement'
            ? -manager.currentSeparation * 2.0
            : flKey === 'first'
            ? manager.currentSeparation * 6.0
            : flKey === 'second'
            ? manager.currentSeparation * 12.0
            : 0;
        const proj = manager.projectToScreen([
          -17,
          conf.elevationY + 2.0 + liftOffset,
          10,
        ]);
        if (proj.visible) {
          newPins.push({
            id: `floor-${flKey}`,
            label: conf.label,
            sublabel: conf.numberLabel,
            type: 'floor',
            x: proj.x,
            y: proj.y,
            visible: true,
          });
        }
      });

      // 2. Room Labels (Room 01 to Room 09 - filtered by isolatedFloor)
      ROOMS_DATA.forEach((room) => {
        if (activeFloor !== 'all' && activeFloor !== room.floor) return;

        // Adjust for exploded separation
        const flElevation = FLOORS_CONFIG[room.floor].elevationY;
        const liftMultiplier =
          room.floor === 'first' ? 1 : room.floor === 'second' ? 2 : 0;
        const currentY =
          flElevation +
          1.8 +
          liftMultiplier * manager.currentSeparation * 6.0;

        const proj = manager.projectToScreen([
          room.position3D[0],
          currentY,
          room.position3D[2],
        ]);

        if (proj.visible) {
          newPins.push({
            id: room.id,
            label: room.name,
            sublabel: room.title.split('&')[0].trim(),
            type: 'room',
            x: proj.x,
            y: proj.y,
            visible: true,
            entity: room,
          });
        }
      });

      // 3. Central Elevator Label (clamped to basement in underground-only mode)
      const elevFloor =
        activeFloor === 'basement' ? 'basement' : manager.currentElevatorFloor;
      const elevY =
        elevFloor === 'basement'
          ? -2.8 - manager.currentSeparation * 2.0
          : elevFloor === 'ground'
          ? 2.0
          : elevFloor === 'first'
          ? 6.2 + manager.currentSeparation * 6.0
          : 10.4 + manager.currentSeparation * 12.0;
      const elevProj = manager.projectToScreen([0, elevY + 1.8, 0]);
      if (elevProj.visible) {
        newPins.push({
          id: 'elevator-pin',
          label: 'CENTRAL ELEVATOR',
          sublabel:
            activeFloor === 'basement'
              ? 'Underground Shaft Access'
              : 'Connects B, G, 1F, 2F',
          type: 'elevator',
          x: elevProj.x,
          y: elevProj.y,
          visible: true,
          entity: EQUIPMENT_DATA.find((e) => e.id === 'central-elevator-system'),
        });
      }

      // 4. Basement MDF & Equipment Labels (shown when basement is visible)
      if (activeFloor === 'all' || activeFloor === 'basement') {
        const baseLift = -manager.currentSeparation * 2.0;
        const mdfProj = manager.projectToScreen([-2.5, -2.5 + baseLift, 0]);
        if (mdfProj.visible) {
          newPins.push({
            id: 'mdf-pin',
            label: 'MDF – CORE SWITCH & FIREWALL',
            sublabel: 'Fiber Backbone Root',
            type: 'mdf',
            x: mdfProj.x,
            y: mdfProj.y,
            visible: true,
            entity: EQUIPMENT_DATA.find((e) => e.id === 'mdf-main'),
          });
        }
      }

      setPins(newPins);
    };

    return () => {
      manager.dispose();
      sceneManagerRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-slate-950">
      {/* Three.js Canvas Container (isolated ref) */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* 3D Projected Screen Labels & Annotation Pins */}
      {showLabels && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {pins.map((pin) => {
            const isHovered = hoveredEntity && hoveredEntity.name === pin.label;
            const isFloor = pin.type === 'floor';
            const isMdf = pin.type === 'mdf';
            const isElevator = pin.type === 'elevator';

            return (
              <div
                key={pin.id}
                style={{
                  left: `${pin.x}%`,
                  top: `${pin.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (pin.entity) onSelectEntity(pin.entity);
                }}
                className={`absolute transition-all duration-150 pointer-events-auto cursor-pointer ${
                  isHovered ? 'scale-110 z-30' : 'z-10'
                }`}
              >
                <div
                  className={`px-2 py-1 rounded-sm text-xs font-mono font-medium shadow-md border backdrop-blur-none flex items-center gap-1.5 ${
                    isFloor
                      ? 'bg-slate-900/90 text-amber-300 border-amber-500/40'
                      : isMdf
                      ? 'bg-cyan-950/90 text-cyan-300 border-cyan-400/60'
                      : isElevator
                      ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/50'
                      : 'bg-slate-900/85 text-slate-100 border-slate-700 hover:border-sky-400'
                  }`}
                >
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full ${
                      isFloor
                        ? 'bg-amber-400'
                        : isMdf
                        ? 'bg-cyan-400'
                        : isElevator
                        ? 'bg-emerald-400'
                        : 'bg-sky-400'
                    }`}
                  />
                  <div>
                    <div className="tracking-wide">{pin.label}</div>
                    {pin.sublabel && (
                      <div className="text-[10px] text-slate-400 font-sans leading-none">
                        {pin.sublabel}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
