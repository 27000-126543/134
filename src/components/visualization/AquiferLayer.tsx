import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useSceneContext } from '@/lib/three/SceneContext';
import { GroundwaterScene, type StratumLayer } from '@/lib/three/GroundwaterScene';
import { STRATUM_COLORS } from '@/config/colors';

interface LayerMeshProps {
  layer: StratumLayer;
  width: number;
  height: number;
  originX: number;
  originY: number;
}

const LayerMesh: React.FC<LayerMeshProps> = ({ layer, width, height, originX, originY }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const { geometry, material } = useMemo(() => {
    const thickness = layer.thickness;
    const geo = new THREE.BoxGeometry(width, height, thickness);
    geo.translate(
      originX + width / 2,
      originY + height / 2,
      (layer.topElevation + layer.bottomElevation) / 2
    );

    const color = new THREE.Color(STRATUM_COLORS[layer.type]);
    const mat = new THREE.MeshPhongMaterial({
      color,
      transparent: true,
      opacity: layer.opacity,
      side: THREE.DoubleSide,
      shininess: 15,
      specular: 0x111111,
    });

    return { geometry: geo, material: mat };
  }, [layer, width, height, originX, originY]);

  return (
    <mesh ref={meshRef} geometry={geometry} material={material} receiveShadow castShadow>
      <meshPhongMaterial
        attach="material"
        color={STRATUM_COLORS[layer.type]}
        transparent
        opacity={layer.opacity}
        side={THREE.DoubleSide}
        shininess={15}
      />
    </mesh>
  );
};

interface LayerEdgeProps {
  layer: StratumLayer;
  width: number;
  height: number;
  originX: number;
  originY: number;
}

const LayerEdge: React.FC<LayerEdgeProps> = ({ layer, width, height, originX, originY }) => {
  const { geometry, material } = useMemo(() => {
    const thickness = layer.thickness;
    const boxGeo = new THREE.BoxGeometry(width, height, thickness);
    const edgesGeo = new THREE.EdgesGeometry(boxGeo);
    edgesGeo.translate(
      originX + width / 2,
      originY + height / 2,
      (layer.topElevation + layer.bottomElevation) / 2
    );

    const mat = new THREE.LineBasicMaterial({
      color: 0x333333,
      transparent: true,
      opacity: 0.4,
    });

    return { geometry: edgesGeo, material: mat };
  }, [layer, width, height, originX, originY]);

  return <lineSegments geometry={geometry} material={material} />;
};

const AquiferLayer: React.FC = () => {
  const { result, gridCenter } = useSceneContext();
  const sceneHelper = useMemo(() => {
    if (!result) return null;
    const scene = new THREE.Scene();
    const helper = new GroundwaterScene(scene);
    helper.setResult(result);
    return helper;
  }, [result]);

  const layers = useMemo(() => {
    if (!sceneHelper) return [];
    return sceneHelper.getStratumLayers();
  }, [sceneHelper]);

  const gridParams = useMemo(() => {
    if (!result) return { width: 0, height: 0, originX: 0, originY: 0 };
    const { grid } = result.flowField;
    return {
      width: grid.dimensions.x * grid.spacing.dx,
      height: grid.dimensions.y * grid.spacing.dy,
      originX: grid.origin.x,
      originY: grid.origin.y,
    };
  }, [result]);

  if (!result || layers.length === 0) {
    return (
      <mesh position={[gridCenter.x, gridCenter.y, -15]}>
        <boxGeometry args={[500, 500, 30]} />
        <meshPhongMaterial
          color="#1B263B"
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
    );
  }

  return (
    <group>
      {layers.map((layer) => (
        <React.Fragment key={layer.id}>
          <LayerMesh
            layer={layer}
            width={gridParams.width}
            height={gridParams.height}
            originX={gridParams.originX}
            originY={gridParams.originY}
          />
          <LayerEdge
            layer={layer}
            width={gridParams.width}
            height={gridParams.height}
            originX={gridParams.originX}
            originY={gridParams.originY}
          />
        </React.Fragment>
      ))}
    </group>
  );
};

export default AquiferLayer;
