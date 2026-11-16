/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Activity,
  ArrowUpDown,
  Box,
  Building,
  Building2,
  Columns,
  Download,
  Eye,
  Image as ImageIcon,
  Info,
  Layers,
  Maximize2,
  Network,
  RotateCcw,
  Server,
  Sparkles,
  Split,
  Terminal,
  Trees,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { BuildingViewport } from './components/BuildingViewport';
import { ControlDock } from './components/ControlDock';
import { InspectorDrawer } from './components/InspectorDrawer';
import { OpenSCADExportModal } from './components/OpenSCADExportModal';
import { RenderComparisonModal } from './components/RenderComparisonModal';
import { CiscoLabWorkspace } from './components/cisco/CiscoLabWorkspace';
import { PacketTracerExportModal } from './components/cisco/PacketTracerExportModal';
import { EQUIPMENT_DATA, FLOORS_CONFIG, ROOMS_DATA } from './data/buildingData';
import { INITIAL_CISCO_DEVICES, INITIAL_CONNECTIONS } from './data/ciscoNetworkData';
import { BuildingSceneManager } from './three/buildingScene';
import { CutawayStyle, EquipmentInfo, FloorId, RoomInfo, ViewPreset } from './types';

export type MainWorkspaceTab = '3d_building' | 'cisco_lab' | 'split_view';

const ELEVATION_ORDER: (FloorId | 'all')[] = ['basement', 'ground', 'first', 'second', 'all'];

const getFloorMetadata = (floor: FloorId | 'all') => {
  if (floor === 'all') {
    return {
      title: 'ALL FLOORS VISIBLE',
      subtitle: 'Complete 3-story & basement cutaway overview',
      levelBadge: 'Full Building',
    };
  }
  const config = FLOORS_CONFIG[floor];
  return {
    title: config.label,
    subtitle: `${config.rooms.length} BIM zones & active MEP/IT conduits`,
    levelBadge: config.numberLabel,
  };
};

export default function App() {
  const sceneManagerRef = useRef<BuildingSceneManager | null>(null);

  // Main Workspace Mode
  const [mainTab, setMainTab] = useState<MainWorkspaceTab>('3d_building');

  // 3D Scene state
  const [explodedSeparation, setExplodedSeparation] = useState<number>(0);
  const [cutawayStyle, setCutawayStyle] = useState<CutawayStyle>('cutaway');
  const [isolatedFloor, setIsolatedFloor] = useState<FloorId | 'all'>('basement');
  const [showLandscape, setShowLandscape] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showNetwork, setShowNetwork] = useState<boolean>(true);
  const [activeViewPreset, setActiveViewPreset] = useState<ViewPreset>('basement_mdf');
  const [currentElevatorFloor, setCurrentElevatorFloor] = useState<FloorId>('basement');
  const [isElevatorMoving, setIsElevatorMoving] = useState<boolean>(false);

  // Floating HUD feedback state for keyboard floor navigation
  const [hudFloor, setHudFloor] = useState<FloorId | 'all' | null>(null);
  const [isHudVisible, setIsHudVisible] = useState<boolean>(false);
  const hudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerFloorHud = (floor: FloorId | 'all') => {
    setHudFloor(floor);
    setIsHudVisible(true);
    if (hudTimerRef.current) {
      clearTimeout(hudTimerRef.current);
    }
    hudTimerRef.current = setTimeout(() => {
      setIsHudVisible(false);
    }, 1800);
  };

  // Selection & Inspector
  const [selectedEntity, setSelectedEntity] = useState<RoomInfo | EquipmentInfo | null>(null);
  const [hoveredEntity, setHoveredEntity] = useState<RoomInfo | EquipmentInfo | null>(null);

  // Modals
  const [isRenderModalOpen, setIsRenderModalOpen] = useState<boolean>(false);
  const [isScadModalOpen, setIsScadModalOpen] = useState<boolean>(false);
  const [isPtExportModalOpen, setIsPtExportModalOpen] = useState<boolean>(false);

  // Keyboard shortcut listeners for ArrowUp / ArrowDown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isRenderModalOpen || isScadModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsolatedFloor((currentFloor) => {
          const currentIndex = ELEVATION_ORDER.indexOf(currentFloor);
          let nextIndex: number;
          if (e.key === 'ArrowUp') {
            nextIndex = (currentIndex + 1) % ELEVATION_ORDER.length;
          } else {
            nextIndex = (currentIndex - 1 + ELEVATION_ORDER.length) % ELEVATION_ORDER.length;
          }
          const nextFloor = ELEVATION_ORDER[nextIndex];
          sceneManagerRef.current?.setIsolatedFloor(nextFloor);
          triggerFloorHud(nextFloor);
          return nextFloor;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (hudTimerRef.current) {
        clearTimeout(hudTimerRef.current);
      }
    };
  }, [isRenderModalOpen, isScadModalOpen]);

  // Handlers for 3D controls
  const handleExplodedChange = (val: number) => {
    setExplodedSeparation(val);
    sceneManagerRef.current?.setExplodedSeparation(val);
  };

  const handleCutawayStyleChange = (style: CutawayStyle) => {
    setCutawayStyle(style);
    sceneManagerRef.current?.setCutawayStyle(style);
  };

  const handleIsolatedFloorChange = (floor: FloorId | 'all') => {
    setIsolatedFloor(floor);
    sceneManagerRef.current?.setIsolatedFloor(floor);
    if (floor === 'basement') {
      setActiveViewPreset('basement_mdf');
      sceneManagerRef.current?.setCameraPreset('basement_mdf');
      setCurrentElevatorFloor('basement');
    } else if (floor === 'all' && isolatedFloor === 'basement') {
      setActiveViewPreset('isometric');
      sceneManagerRef.current?.setCameraPreset('isometric');
    }
    triggerFloorHud(floor);
  };

  const handleToggleLandscape = () => {
    setShowLandscape((prev) => {
      const next = !prev;
      sceneManagerRef.current?.setShowLandscape(next);
      return next;
    });
  };

  const handleCallElevator = (floor: FloorId) => {
    setCurrentElevatorFloor(floor);
    setIsElevatorMoving(true);
    sceneManagerRef.current?.callElevator(floor);

    setTimeout(() => {
      setIsElevatorMoving(false);
    }, 2400);
  };

  const handleSelectViewPreset = (preset: ViewPreset) => {
    setActiveViewPreset(preset);
    sceneManagerRef.current?.setCameraPreset(preset);
  };

  const handleToggleLabels = () => {
    setShowLabels((prev) => !prev);
  };

  const handleToggleNetwork = () => {
    setShowNetwork((prev) => {
      const next = !prev;
      if (sceneManagerRef.current) {
        sceneManagerRef.current.networkGroup.visible = next;
      }
      return next;
    });
  };

  const handleCapture4K = () => {
    if (!sceneManagerRef.current) return;
    try {
      const dataUrl = sceneManagerRef.current.capture4KRender();
      const link = document.createElement('a');
      link.download = `office_building_3d_cutaway_4k_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error('Error exporting 4K snapshot', e);
    }
  };

  // Cross-linking: Focus in 3D from Cisco Lab
  const handleFocusIn3D = (floor: FloorId, roomId?: string) => {
    if (mainTab === 'cisco_lab') {
      setMainTab('split_view');
    }
    handleIsolatedFloorChange(floor);
    if (floor === 'basement') {
      handleSelectViewPreset('basement_mdf');
    } else if (floor === 'ground') {
      handleSelectViewPreset('ground_floor');
    } else if (floor === 'first') {
      handleSelectViewPreset('first_floor');
    } else if (floor === 'second') {
      handleSelectViewPreset('second_floor');
    }

    if (roomId) {
      const matchRoom = ROOMS_DATA.find((r) => r.id === roomId);
      if (matchRoom) {
        setSelectedEntity(matchRoom);
      }
    }
  };

  // Cross-linking: Jump to Cisco Lab from InspectorDrawer
  const handleOpenInCiscoLab = (entityId: string) => {
    if (mainTab === '3d_building') {
      setMainTab('cisco_lab');
    }
  };

  // Select physical entity from Cisco Lab device click
  const handleSelectPhysicalEntity = (id: string) => {
    const room = ROOMS_DATA.find((r) => r.id === id);
    if (room) {
      setSelectedEntity(room);
      return;
    }
    const equip = EQUIPMENT_DATA.find((e) => e.id === id);
    if (equip) {
      setSelectedEntity(equip);
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans text-slate-100 flex flex-col select-none">
      {/* Universal Top Navigation Header */}
      <header className="h-13 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 z-40 shrink-0 font-mono text-xs">
        {/* Brand Zone */}
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-sky-950 border border-sky-800 rounded-lg text-sky-400">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm tracking-tight font-sans">
                Corporate HQ & Cisco Networking Lab
              </span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-sky-950 text-sky-300 border border-sky-800">
                CCNA ENTERPRISE
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              3-Story BIM Cutaway · Basement MDF · Cisco Packet Tracer Lab
            </p>
          </div>
        </div>

        {/* Primary Main Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl">
          <button
            onClick={() => setMainTab('3d_building')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              mainTab === '3d_building'
                ? 'bg-sky-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>3D Building</span>
          </button>

          <button
            onClick={() => setMainTab('cisco_lab')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              mainTab === 'cisco_lab'
                ? 'bg-sky-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>CISCO PACKET TRACER LAB</span>
          </button>

          <button
            onClick={() => setMainTab('split_view')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
              mainTab === 'split_view'
                ? 'bg-indigo-600 text-white font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Split screen: 3D Building & Cisco Lab side-by-side"
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Split View</span>
          </button>
        </div>

        {/* Action Badges & Quick Tools */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPtExportModalOpen(true)}
            className="px-2.5 py-1 bg-sky-950/90 hover:bg-sky-900 text-sky-300 border border-sky-800/80 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
            title="Export Packet Tracer Lab (.pkt / .ios / .cfg)"
          >
            <Network className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Export Packet Tracer</span>
          </button>

          <button
            onClick={() => setIsScadModalOpen(true)}
            className="px-2.5 py-1 bg-emerald-950/90 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/80 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Export 3D building to parametric OpenSCAD (.scad)"
          >
            <Box className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">OpenSCAD</span>
          </button>

          <button
            onClick={handleCapture4K}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Capture high-resolution 4K render"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">4K Snapshot</span>
          </button>

          <button
            onClick={() => {
              handleExplodedChange(0);
              handleCutawayStyleChange('cutaway');
              setShowLandscape(false);
              sceneManagerRef.current?.setShowLandscape(false);
              handleIsolatedFloorChange('basement');
              handleSelectViewPreset('basement_mdf');
            }}
            className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg border border-slate-700 cursor-pointer transition-colors"
            title="Reset to Underground MDF View (No Landscape)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="relative flex-1 w-full h-full overflow-hidden flex flex-col md:flex-row">
        {/* 3D BUILDING VIEWPORT PANEL */}
        {(mainTab === '3d_building' || mainTab === 'split_view') && (
          <div
            className={`relative h-full overflow-hidden transition-all duration-300 ${
              mainTab === 'split_view' ? 'w-full md:w-1/2 border-r border-slate-800' : 'w-full'
            }`}
          >
            <BuildingViewport
              sceneManagerRef={sceneManagerRef}
              showLabels={showLabels}
              onSelectEntity={setSelectedEntity}
              hoveredEntity={hoveredEntity}
              setHoveredEntity={setHoveredEntity}
            />

            {/* Top-Left 3D Scene Quick Controls: Underground Isolation & Landscape Removal */}
            <div className="absolute top-3 left-3 z-30 flex flex-wrap items-center gap-2 pointer-events-auto">
              <div className="flex items-center bg-slate-900/95 border border-slate-700/80 rounded-lg p-0.5 shadow-lg backdrop-blur-none font-mono text-xs">
                <button
                  onClick={() => handleIsolatedFloorChange('basement')}
                  className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isolatedFloor === 'basement'
                      ? 'bg-sky-600 text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                  title="Show only Underground Basement Server Room (MDF)"
                >
                  <Server className="w-3.5 h-3.5" />
                  <span>Only Underground</span>
                </button>
                <button
                  onClick={() => handleIsolatedFloorChange('all')}
                  className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isolatedFloor === 'all'
                      ? 'bg-sky-600 text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                  title="Show complete 3-story office building and underground basement"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Full Building</span>
                </button>
              </div>

              <button
                onClick={handleToggleLandscape}
                className={`px-2.5 py-1.5 rounded-lg border shadow-lg backdrop-blur-none font-mono text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  showLandscape
                    ? 'bg-emerald-950/90 text-emerald-300 border-emerald-600/60 hover:bg-emerald-900/90'
                    : 'bg-slate-900/95 text-slate-300 border-slate-700/80 hover:border-slate-500 hover:text-white'
                }`}
                title="Remove or restore surrounding landscape (site ground, plaza, and trees)"
              >
                <Trees className="w-3.5 h-3.5" />
                <span>{showLandscape ? 'Landscape: ON' : 'Remove Landscape (OFF)'}</span>
              </button>
            </div>

            {/* Hover Info Tooltip */}
            {hoveredEntity && !selectedEntity && (
              <div className="absolute bottom-28 left-6 z-30 bg-slate-900/95 border border-sky-500/50 rounded-lg px-3 py-2 shadow-2xl pointer-events-none text-xs">
                <div className="text-[10px] font-mono text-sky-400 font-semibold uppercase">
                  Click to inspect BIM details
                </div>
                <div className="text-white font-bold">{hoveredEntity.name}</div>
                <div className="text-slate-300 text-[11px]">
                  {'title' in hoveredEntity ? hoveredEntity.title : hoveredEntity.floorLabel}
                </div>
              </div>
            )}

            {/* Unified Bottom Control Dock */}
            <ControlDock
              explodedSeparation={explodedSeparation}
              onExplodedChange={handleExplodedChange}
              cutawayStyle={cutawayStyle}
              onCutawayStyleChange={handleCutawayStyleChange}
              isolatedFloor={isolatedFloor}
              onIsolatedFloorChange={handleIsolatedFloorChange}
              currentElevatorFloor={currentElevatorFloor}
              isElevatorMoving={isElevatorMoving}
              onCallElevator={handleCallElevator}
              showLabels={showLabels}
              onToggleLabels={handleToggleLabels}
              showLandscape={showLandscape}
              onToggleLandscape={handleToggleLandscape}
              showNetwork={showNetwork}
              onToggleNetwork={handleToggleNetwork}
              activeViewPreset={activeViewPreset}
              onSelectViewPreset={handleSelectViewPreset}
              onCapture4K={handleCapture4K}
              onOpenRenderModal={() => setIsRenderModalOpen(true)}
              onOpenScadModal={() => setIsScadModalOpen(true)}
            />
          </div>
        )}

        {/* CISCO PACKET TRACER LAB PANEL */}
        {(mainTab === 'cisco_lab' || mainTab === 'split_view') && (
          <div
            className={`relative h-full overflow-hidden transition-all duration-300 ${
              mainTab === 'split_view' ? 'w-full md:w-1/2' : 'w-full'
            }`}
          >
            <CiscoLabWorkspace
              onFocusIn3D={handleFocusIn3D}
              highlightedFloor={isolatedFloor === 'all' ? undefined : isolatedFloor}
              highlightedRoomId={selectedEntity && 'workstations' in selectedEntity ? selectedEntity.id : undefined}
              onSelectPhysicalEntity={handleSelectPhysicalEntity}
            />
          </div>
        )}
      </div>

      {/* Floating HUD Indicator for Keyboard Floor Switch */}
      <div
        className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 pointer-events-none ${
          isHudVisible && hudFloor
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 -translate-y-3 scale-95 pointer-events-none'
        }`}
      >
        {hudFloor && (
          <div className="bg-slate-900/95 border border-sky-500/80 rounded-xl px-5 py-2.5 shadow-2xl backdrop-blur-md flex items-center gap-3">
            <div className="p-1.5 bg-sky-950 rounded-lg border border-sky-800 text-sky-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-sky-400 font-bold uppercase">
                {getFloorMetadata(hudFloor).levelBadge}
              </div>
              <div className="text-white font-bold text-xs">
                {getFloorMetadata(hudFloor).title}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BIM Engineering Details Drawer */}
      <InspectorDrawer
        entity={selectedEntity}
        onClose={() => setSelectedEntity(null)}
        onOpenInCiscoLab={handleOpenInCiscoLab}
      />

      {/* High-Resolution Concept Render Review Modal */}
      <RenderComparisonModal
        isOpen={isRenderModalOpen}
        onClose={() => setIsRenderModalOpen(false)}
      />

      {/* OpenSCAD CAD Exporter Modal */}
      <OpenSCADExportModal
        isOpen={isScadModalOpen}
        onClose={() => setIsScadModalOpen(false)}
        defaultCutaway={cutawayStyle === 'cutaway'}
        defaultExploded={explodedSeparation}
      />

      {/* Cisco Packet Tracer Export Modal */}
      <PacketTracerExportModal
        isOpen={isPtExportModalOpen}
        onClose={() => setIsPtExportModalOpen(false)}
        devices={INITIAL_CISCO_DEVICES}
        connections={INITIAL_CONNECTIONS}
      />
    </div>
  );
}
