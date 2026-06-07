import React, { createContext, useContext, useRef, useCallback, useMemo } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { VisualizationConfig, SimulationResult, Vector3D } from '@/types';

export interface SceneContextValue {
  sceneRef: React.MutableRefObject<THREE.Scene | null>;
  cameraRef: React.MutableRefObject<THREE.PerspectiveCamera | null>;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
  config: VisualizationConfig;
  result: SimulationResult | null;
  gridBounds: THREE.Box3;
  gridCenter: THREE.Vector3;
  gridSize: THREE.Vector3;
  selectedWellId: string | null;
  setSelectedWellId: (id: string | null) => void;
  selectedSourceId: string | null;
  setSelectedSourceId: (id: string | null) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  hoveredObject: { type: string; id: string; position: Vector3D } | null;
  setHoveredObject: (obj: { type: string; id: string; position: Vector3D } | null) => void;
  worldToGrid: (world: THREE.Vector3) => { i: number; j: number; k: number };
  gridToWorld: (i: number, j: number, k: number) => THREE.Vector3;
  getConcentrationAt: (x: number, y: number, z: number, contaminantId?: string) => number;
  getVelocityAt: (x: number, y: number, z: number) => Vector3D;
}

const SceneContext = createContext<SceneContextValue | null>(null);

interface SceneContextProviderProps {
  children: React.ReactNode;
  config: VisualizationConfig;
  result: SimulationResult | null;
}

export const SceneContextProvider: React.FC<SceneContextProviderProps> = ({
  children,
  config,
  result,
}) => {
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [selectedWellId, setSelectedWellId] = React.useState<string | null>(null);
  const [selectedSourceId, setSelectedSourceId] = React.useState<string | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [hoveredObject, setHoveredObject] = React.useState<{ type: string; id: string; position: Vector3D } | null>(null);

  const { gridBounds, gridCenter, gridSize } = useMemo(() => {
    if (!result) {
      const defaultBounds = new THREE.Box3(
        new THREE.Vector3(0, 0, -30),
        new THREE.Vector3(500, 500, 0)
      );
      return {
        gridBounds: defaultBounds,
        gridCenter: defaultBounds.getCenter(new THREE.Vector3()),
        gridSize: defaultBounds.getSize(new THREE.Vector3()),
      };
    }

    const { grid } = result.flowField;
    const { origin, spacing, dimensions } = grid;
    const min = new THREE.Vector3(origin.x, origin.y, origin.z);
    const max = new THREE.Vector3(
      origin.x + dimensions.x * spacing.dx,
      origin.y + dimensions.y * spacing.dy,
      origin.z + dimensions.z * spacing.dz
    );
    const bounds = new THREE.Box3(min, max);
    return {
      gridBounds: bounds,
      gridCenter: bounds.getCenter(new THREE.Vector3()),
      gridSize: bounds.getSize(new THREE.Vector3()),
    };
  }, [result]);

  const worldToGrid = useCallback(
    (world: THREE.Vector3): { i: number; j: number; k: number } => {
      if (!result) return { i: 0, j: 0, k: 0 };
      const { grid } = result.flowField;
      const i = Math.floor((world.x - grid.origin.x) / grid.spacing.dx);
      const j = Math.floor((world.y - grid.origin.y) / grid.spacing.dy);
      const k = Math.floor((world.z - grid.origin.z) / grid.spacing.dz);
      return {
        i: Math.max(0, Math.min(grid.dimensions.x - 1, i)),
        j: Math.max(0, Math.min(grid.dimensions.y - 1, j)),
        k: Math.max(0, Math.min(grid.dimensions.z - 1, k)),
      };
    },
    [result]
  );

  const gridToWorld = useCallback(
    (i: number, j: number, k: number): THREE.Vector3 => {
      if (!result) return new THREE.Vector3(0, 0, 0);
      const { grid } = result.flowField;
      return new THREE.Vector3(
        grid.origin.x + i * grid.spacing.dx,
        grid.origin.y + j * grid.spacing.dy,
        grid.origin.z + k * grid.spacing.dz
      );
    },
    [result]
  );

  const getConcentrationAt = useCallback(
    (x: number, y: number, z: number, contaminantId?: string): number => {
      if (!result) return 0;
      const { i, j, k } = worldToGrid(new THREE.Vector3(x, y, z));
      const contId = contaminantId || config.contaminantId || Object.keys(result.concentrationData.contaminantData)[0];
      const data = result.concentrationData.contaminantData[contId];
      return data?.[i]?.[j]?.[k] || 0;
    },
    [result, config.contaminantId, worldToGrid]
  );

  const getVelocityAt = useCallback(
    (x: number, y: number, z: number): Vector3D => {
      if (!result) return { x: 0, y: 0, z: 0 };
      const { i, j, k } = worldToGrid(new THREE.Vector3(x, y, z));
      return result.flowField.velocityData[i]?.[j]?.[k] || { x: 0, y: 0, z: 0 };
    },
    [result, worldToGrid]
  );

  const value = useMemo<SceneContextValue>(
    () => ({
      sceneRef,
      cameraRef,
      controlsRef,
      config,
      result,
      gridBounds,
      gridCenter,
      gridSize,
      selectedWellId,
      setSelectedWellId,
      selectedSourceId,
      setSelectedSourceId,
      isPlaying,
      setIsPlaying,
      hoveredObject,
      setHoveredObject,
      worldToGrid,
      gridToWorld,
      getConcentrationAt,
      getVelocityAt,
    }),
    [
      config,
      result,
      gridBounds,
      gridCenter,
      gridSize,
      selectedWellId,
      selectedSourceId,
      isPlaying,
      hoveredObject,
      worldToGrid,
      gridToWorld,
      getConcentrationAt,
      getVelocityAt,
    ]
  );

  return <SceneContext.Provider value={value}>{children}</SceneContext.Provider>;
};

export function useSceneContext(): SceneContextValue {
  const context = useContext(SceneContext);
  if (!context) {
    throw new Error('useSceneContext must be used within a SceneContextProvider');
  }
  return context;
}
