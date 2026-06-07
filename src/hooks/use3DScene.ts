import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type {
  Vector3D,
  VisualizationConfig,
  VisualizationMode,
  VisualizationView,
  SimulationResult,
  Streamline,
  IsoSurface,
  SensitivePoint,
} from '@/types/visualization.types';
import { simulationService } from '@/services';

export interface CameraState {
  position: Vector3D;
  target: Vector3D;
  zoom: number;
}

export interface LayerState {
  showGrid: boolean;
  showWells: boolean;
  showSources: boolean;
  showStreamlines: boolean;
  showIsoSurfaces: boolean;
  showSensitivePoints: boolean;
  showRiskHeatmap: boolean;
}

export interface Use3DSceneOptions {
  taskId?: string;
  autoLoadData?: boolean;
  onObjectSelect?: (object: SceneObject | null) => void;
  onCameraChange?: (camera: CameraState) => void;
  onLayerChange?: (layers: LayerState) => void;
}

export interface SceneObject {
  id: string;
  type: 'well' | 'source' | 'sensitive_point' | 'isosurface' | 'streamline';
  name: string;
  position: Vector3D;
  data?: any;
}

export interface Use3DSceneResult {
  config: VisualizationConfig;
  setConfig: (config: Partial<VisualizationConfig>) => void;
  camera: CameraState;
  setCamera: (camera: Partial<CameraState>) => void;
  layers: LayerState;
  setLayers: (layers: Partial<LayerState>) => void;
  result: SimulationResult | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  selectedObject: SceneObject | null;
  selectObject: (object: SceneObject | null) => void;
  hoveredObject: SceneObject | null;
  setHoveredObject: (object: SceneObject | null) => void;
  isPlaying: boolean;
  playTimeline: () => void;
  pauseTimeline: () => void;
  resetTimeline: () => void;
  currentTimeStep: number;
  setCurrentTimeStep: (step: number) => void;
  availableTimeSteps: string[];
  zoomIn: () => void;
  zoomOut: () => void;
  resetCamera: () => void;
  setView: (view: VisualizationView) => void;
  setMode: (mode: VisualizationMode) => void;
  toggleLayer: (layer: keyof LayerState) => void;
  setContaminant: (contaminantId: string | undefined) => void;
  getStreamlines: () => Streamline[];
  getIsoSurfaces: () => IsoSurface[];
  getSensitivePoints: () => SensitivePoint[];
  sceneObjects: SceneObject[];
  isSliceView: boolean;
  slicePosition: number;
  setSlicePosition: (position: number) => void;
  isosurfaceLevel: number;
  setIsosurfaceLevel: (level: number) => void;
  refresh: () => Promise<void>;
}

const DEFAULT_CAMERA: CameraState = {
  position: { x: 100, y: 100, z: 100 },
  target: { x: 0, y: 0, z: 0 },
  zoom: 1,
};

const DEFAULT_LAYERS: LayerState = {
  showGrid: true,
  showWells: true,
  showSources: true,
  showStreamlines: true,
  showIsoSurfaces: true,
  showSensitivePoints: true,
  showRiskHeatmap: false,
};

const DEFAULT_CONFIG: VisualizationConfig = {
  mode: 'concentration',
  view: '3d',
  timeStepIndex: 0,
  showStreamlines: true,
  showGrid: true,
  showWells: true,
  showSources: true,
  cameraPosition: DEFAULT_CAMERA.position,
  cameraTarget: DEFAULT_CAMERA.target,
};

export default function use3DScene(options: Use3DSceneOptions = {}): Use3DSceneResult {
  const { taskId, autoLoadData = true, onObjectSelect, onCameraChange, onLayerChange } = options;

  const [config, setConfigState] = useState<VisualizationConfig>(DEFAULT_CONFIG);
  const [camera, setCameraState] = useState<CameraState>(DEFAULT_CAMERA);
  const [layers, setLayersState] = useState<LayerState>(DEFAULT_LAYERS);
  const [selectedObject, setSelectedObject] = useState<SceneObject | null>(null);
  const [hoveredObject, setHoveredObject] = useState<SceneObject | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeStep, setCurrentTimeStepState] = useState(0);
  const [slicePosition, setSlicePosition] = useState(50);
  const [isosurfaceLevel, setIsosurfaceLevel] = useState(50);

  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const {
    data: resultData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['simulationResult', taskId],
    queryFn: () => simulationService.getResults(taskId!),
    enabled: !!taskId && autoLoadData,
  });

  const result = resultData?.data || null;
  const availableTimeSteps = result?.concentrationData?.timeSteps || [];

  const setConfig = useCallback(
    (newConfig: Partial<VisualizationConfig>) => {
      setConfigState(prev => {
        const updated = { ...prev, ...newConfig };
        if (newConfig.timeStepIndex !== undefined) {
          setCurrentTimeStepState(newConfig.timeStepIndex);
        }
        return updated;
      });
    },
    []
  );

  const setCamera = useCallback(
    (newCamera: Partial<CameraState> | ((prev: CameraState) => Partial<CameraState>)) => {
      setCameraState(prev => {
        const updated = typeof newCamera === 'function' 
          ? { ...prev, ...newCamera(prev) }
          : { ...prev, ...newCamera };
        onCameraChange?.(updated);
        return updated;
      });
    },
    [onCameraChange]
  );

  const setLayers = useCallback(
    (newLayers: Partial<LayerState>) => {
      setLayersState(prev => {
        const updated = { ...prev, ...newLayers };
        onLayerChange?.(updated);
        return updated;
      });
    },
    [onLayerChange]
  );

  const toggleLayer = useCallback(
    (layer: keyof LayerState) => {
      setLayersState(prev => {
        const updated = { ...prev, [layer]: !prev[layer] };
        onLayerChange?.(updated);
        return updated;
      });
    },
    [onLayerChange]
  );

  const selectObject = useCallback(
    (object: SceneObject | null) => {
      setSelectedObject(object);
      onObjectSelect?.(object);
    },
    [onObjectSelect]
  );

  const zoomIn = useCallback(() => {
    setCamera(prev => ({ ...prev, zoom: Math.min(prev.zoom * 1.2, 10) }));
  }, [setCamera]);

  const zoomOut = useCallback(() => {
    setCamera(prev => ({ ...prev, zoom: Math.max(prev.zoom / 1.2, 0.1) }));
  }, [setCamera]);

  const resetCamera = useCallback(() => {
    setCamera(DEFAULT_CAMERA);
  }, [setCamera]);

  const setView = useCallback(
    (view: VisualizationView) => {
      const viewPresets: Record<VisualizationView, Partial<CameraState>> = {
        '3d': DEFAULT_CAMERA,
        slice_x: {
          position: { x: 200, y: 0, z: 0 },
          target: { x: 0, y: 0, z: 0 },
          zoom: 1,
        },
        slice_y: {
          position: { x: 0, y: 200, z: 0 },
          target: { x: 0, y: 0, z: 0 },
          zoom: 1,
        },
        slice_z: {
          position: { x: 0, y: 0, z: 200 },
          target: { x: 0, y: 0, z: 0 },
          zoom: 1,
        },
        topdown: {
          position: { x: 0, y: 0, z: 200 },
          target: { x: 0, y: 0, z: 0 },
          zoom: 1,
        },
      };

      setCamera(viewPresets[view]);
      setConfig({ view });
    },
    [setCamera, setConfig]
  );

  const setMode = useCallback(
    (mode: VisualizationMode) => {
      setConfig({ mode });
    },
    [setConfig]
  );

  const setContaminant = useCallback(
    (contaminantId: string | undefined) => {
      setConfig({ contaminantId });
    },
    [setConfig]
  );

  const setCurrentTimeStep = useCallback(
    (step: number) => {
      const clampedStep = Math.max(0, Math.min(step, availableTimeSteps.length - 1));
      setCurrentTimeStepState(clampedStep);
      setConfig({ timeStepIndex: clampedStep });
    },
    [availableTimeSteps.length, setConfig]
  );

  const playTimeline = useCallback(() => {
    if (availableTimeSteps.length <= 1) return;

    setIsPlaying(true);
    playIntervalRef.current = setInterval(() => {
      setCurrentTimeStepState(prev => {
        const next = prev + 1;
        if (next >= availableTimeSteps.length) {
          return 0;
        }
        setConfig({ timeStepIndex: next });
        return next;
      });
    }, 500);
  }, [availableTimeSteps.length, setConfig]);

  const pauseTimeline = useCallback(() => {
    setIsPlaying(false);
    if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current);
      playIntervalRef.current = null;
    }
  }, []);

  const resetTimeline = useCallback(() => {
    pauseTimeline();
    setCurrentTimeStepState(0);
    setConfig({ timeStepIndex: 0 });
  }, [pauseTimeline, setConfig]);

  const getStreamlines = useCallback((): Streamline[] => {
    if (!layers.showStreamlines || !result?.flowField?.streamlines) return [];
    return result.flowField.streamlines;
  }, [layers.showStreamlines, result]);

  const getIsoSurfaces = useCallback((): IsoSurface[] => {
    if (!layers.showIsoSurfaces || !result?.concentrationData?.isoSurfaces) return [];
    return result.concentrationData.isoSurfaces.filter(
      s => s.timeStep === currentTimeStep
    );
  }, [layers.showIsoSurfaces, result, currentTimeStep]);

  const getSensitivePoints = useCallback((): SensitivePoint[] => {
    if (!layers.showSensitivePoints || !result?.riskAssessment?.sensitivePoints) return [];
    return result.riskAssessment.sensitivePoints;
  }, [layers.showSensitivePoints, result]);

  const sceneObjects = useMemo((): SceneObject[] => {
    const objects: SceneObject[] = [];

    if (layers.showWells) {
      const wells = [
        { id: 'well-1', name: 'PW-01', position: { x: -30, y: -30, z: 0 }, type: 'well' as const },
        { id: 'well-2', name: 'IW-01', position: { x: 30, y: 30, z: 0 }, type: 'well' as const },
        { id: 'well-3', name: 'PW-02', position: { x: 0, y: 40, z: 0 }, type: 'well' as const },
      ];
      objects.push(...wells);
    }

    if (layers.showSources) {
      const sources = [
        { id: 'source-1', name: '污染源A', position: { x: 10, y: 10, z: 0 }, type: 'source' as const },
      ];
      objects.push(...sources);
    }

    if (layers.showSensitivePoints && result?.riskAssessment?.sensitivePoints) {
      result.riskAssessment.sensitivePoints.forEach(point => {
        objects.push({
          id: point.id,
          name: point.name,
          position: point.location,
          type: 'sensitive_point',
          data: point,
        });
      });
    }

    return objects;
  }, [layers, result]);

  const isSliceView = config.view === 'slice_x' || config.view === 'slice_y' || config.view === 'slice_z';

  const refresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  useEffect(() => {
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (result?.concentrationData?.timeSteps?.length) {
      setCurrentTimeStepState(Math.min(currentTimeStep, result.concentrationData.timeSteps.length - 1));
    }
  }, [result, currentTimeStep]);

  return {
    config,
    setConfig,
    camera,
    setCamera,
    layers,
    setLayers,
    result,
    isLoading,
    isError,
    error: error as Error | null,
    selectedObject,
    selectObject,
    hoveredObject,
    setHoveredObject,
    isPlaying,
    playTimeline,
    pauseTimeline,
    resetTimeline,
    currentTimeStep,
    setCurrentTimeStep,
    availableTimeSteps,
    zoomIn,
    zoomOut,
    resetCamera,
    setView,
    setMode,
    toggleLayer,
    setContaminant,
    getStreamlines,
    getIsoSurfaces,
    getSensitivePoints,
    sceneObjects,
    isSliceView,
    slicePosition,
    setSlicePosition,
    isosurfaceLevel,
    setIsosurfaceLevel,
    refresh,
  };
}
