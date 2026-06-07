import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField, SSAO } from '@react-three/postprocessing';
import * as THREE from 'three';
import { SceneContextProvider, useSceneContext } from '@/lib/three/SceneContext';
import type { VisualizationConfig, SimulationResult, Vector3D } from '@/types';
import { SCENE_ENVIRONMENT } from '@/config/colors';
import AquiferLayer from './AquiferLayer';
import ContaminationPlume from './ContaminationPlume';
import Streamlines from './Streamlines';
import MonitoringWell3D from './MonitoringWell3D';
import PollutionSource3D from './PollutionSource3D';
import TimeSlider from './TimeSlider';
import ViewControls from './ViewControls';
import LayerControls from './LayerControls';
import ColorLegend from './ColorLegend';
import CrossSection from './CrossSection';
import WellInfoPopup from './WellInfoPopup';

interface GroundwaterViewerProps {
  config: VisualizationConfig;
  result: SimulationResult | null;
  wells?: Array<{
    id: string;
    name: string;
    location: Vector3D;
    screenTop: number;
    screenBottom: number;
    casingRadius?: number;
    concentration?: number;
    riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  }>;
  sources?: Array<{
    id: string;
    name: string;
    location: Vector3D;
    type: 'point' | 'area' | 'volume';
    contaminantIds: string[];
    massLoading: number;
    startDate: string;
  }>;
  onConfigChange?: (config: Partial<VisualizationConfig>) => void;
  className?: string;
}

function SceneLighting(): React.ReactElement {
  const { gridCenter } = useSceneContext();

  return (
    <>
      <ambientLight
        intensity={0.6}
        color={SCENE_ENVIRONMENT.ambientLight}
      />
      <directionalLight
        position={[
          gridCenter.x + 500,
          gridCenter.y + 300,
          gridCenter.z + 400,
        ]}
        intensity={1.2}
        color={SCENE_ENVIRONMENT.mainLight}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={2000}
        shadow-camera-left={-500}
        shadow-camera-right={500}
        shadow-camera-top={500}
        shadow-camera-bottom={-500}
      />
      <directionalLight
        position={[
          gridCenter.x - 300,
          gridCenter.y + 200,
          gridCenter.z + 200,
        ]}
        intensity={0.4}
        color={SCENE_ENVIRONMENT.rimLight}
      />
      <pointLight
        position={[gridCenter.x, gridCenter.y, gridCenter.z + 100]}
        intensity={0.3}
        color={SCENE_ENVIRONMENT.ambientLight}
      />
    </>
  );
}

function SceneGrid(): React.ReactElement {
  const { result, config, gridCenter, gridSize } = useSceneContext();

  if (!result || !config.showGrid) return null;

  const { grid } = result.flowField;

  return (
    <group>
      <gridHelper
        args={[Math.max(gridSize.x, gridSize.y), 20, '#444444', '#222222']}
        position={[gridCenter.x, gridCenter.y, grid.origin.z]}
      />
      <lineSegments>
        <edgesGeometry attach="geometry" args={[new THREE.BoxGeometry(gridSize.x, gridSize.y, gridSize.z)]} />
        <lineBasicMaterial attach="material" color="#444444" transparent opacity={0.5} />
      </lineSegments>
    </group>
  );
}

function CameraController(): React.ReactElement {
  const { controlsRef, config, gridCenter, gridSize } = useSceneContext();
  const { camera } = useThree();

  useEffect(() => {
    if (!camera) return;

    const distance = Math.max(gridSize.x, gridSize.y, gridSize.z) * 1.5;

    switch (config.view) {
      case 'topdown':
        camera.position.set(gridCenter.x, gridCenter.y, distance);
        break;
      case 'slice_x':
        camera.position.set(
          gridCenter.x + distance * 0.5,
          gridCenter.y,
          gridCenter.z
        );
        break;
      case 'slice_y':
        camera.position.set(
          gridCenter.x,
          gridCenter.y + distance * 0.5,
          gridCenter.z
        );
        break;
      case 'slice_z':
        camera.position.set(
          gridCenter.x,
          gridCenter.y,
          gridCenter.z + distance * 0.5
        );
        break;
      default:
        camera.position.set(
          gridCenter.x + distance * 0.7,
          gridCenter.y - distance * 0.5,
          gridCenter.z + distance * 0.5
        );
    }

    if (controlsRef.current) {
      controlsRef.current.target.copy(gridCenter);
      controlsRef.current.update();
    }
  }, [config.view, camera, gridCenter, gridSize, controlsRef]);

  return null;
}

function PostProcessing(): React.ReactElement {
  return (
    <EffectComposer>
      <Bloom
        intensity={0.4}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      <SSAO
        intensity={0.5}
        luminanceInfluence={0.5}
        radius={10}
        worldDistanceThreshold={100}
        worldDistanceFalloff={10}
        worldProximityThreshold={10}
        worldProximityFalloff={5}
      />
      <DepthOfField
        focusDistance={0.01}
        focalLength={0.02}
        bokehScale={2}
      />
    </EffectComposer>
  );
}

function SceneContent({
  wells = [],
  sources = [],
}: {
  wells: GroundwaterViewerProps['wells'];
  sources: GroundwaterViewerProps['sources'];
}): React.ReactElement {
  const { result, config } = useSceneContext();

  if (!result) return null;

  return (
    <>
      <AquiferLayer />
      {config.mode !== 'flow' && <ContaminationPlume />}
      {config.showStreamlines && <Streamlines />}
      {config.showWells && wells.map((well) => (
        <MonitoringWell3D
          key={well.id}
          well={{
            ...well,
            casingRadius: well.casingRadius || 2,
          }}
        />
      ))}
      {config.showSources && sources.map((source) => (
        <PollutionSource3D key={source.id} source={source} />
      ))}
    </>
  );
}

export const GroundwaterViewer: React.FC<GroundwaterViewerProps> = ({
  config,
  result,
  wells = [],
  sources = [],
  onConfigChange,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const currentTimeStep = useMemo(
    () => config.timeStepIndex,
    [config.timeStepIndex]
  );

  const availableTimeSteps = useMemo(
    () => result?.concentrationData.timeSteps || [],
    [result]
  );

  const handleTimeChange = (value: number) => {
    onConfigChange?.({ timeStepIndex: value });
  };

  const handleViewChange = (view: VisualizationConfig['view']) => {
    onConfigChange?.({ view });
  };

  const handleLayerToggle = (layer: keyof VisualizationConfig, value: boolean) => {
    onConfigChange?.({ [layer]: value });
  };

  const handleCrossSectionChange = (position: number) => {
    onConfigChange?.({ slicePosition: position });
  };

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      <SceneContextProvider config={config} result={result}>
        <Canvas
          ref={canvasRef}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
          }}
          dpr={[1, 2]}
          shadows
          camera={{ fov: 60, near: 1, far: 5000 }}
          onCreated={({ gl, scene }) => {
            gl.setClearColor(SCENE_ENVIRONMENT.background);
            scene.background = new THREE.Color(SCENE_ENVIRONMENT.background);
            scene.fog = new THREE.FogExp2(SCENE_ENVIRONMENT.fog, 0.0015);
          }}
        >
          <PerspectiveCamera makeDefault fov={60} near={1} far={5000} />
          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            minDistance={50}
            maxDistance={2000}
            maxPolarAngle={Math.PI * 0.9}
          />

          <SceneLighting />
          <CameraController />
          <SceneGrid />
          <SceneContent wells={wells} sources={sources} />

          <ContactShadows
            position={[0, 0, -30]}
            opacity={0.5}
            scale={1000}
            blur={2}
            far={100}
            color="#000000"
          />

          <PostProcessing />
        </Canvas>

        <ViewControls
          currentView={config.view}
          onViewChange={handleViewChange}
        />

        <LayerControls
          config={config}
          onToggle={handleLayerToggle}
        />

        <ColorLegend
          type={config.mode === 'concentration' ? 'concentration' : 'velocity'}
          min={0}
          max={10}
        />

        <TimeSlider
          value={currentTimeStep}
          min={0}
          max={Math.max(0, availableTimeSteps.length - 1)}
          timeSteps={availableTimeSteps}
          onChange={handleTimeChange}
        />

        <CrossSection
          position={config.slicePosition || 0}
          min={-30}
          max={0}
          onChange={handleCrossSectionChange}
          visible={config.view.startsWith('slice')}
        />

        <WellInfoPopup />
      </SceneContextProvider>
    </div>
  );
};

export default GroundwaterViewer;
