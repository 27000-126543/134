import React, { useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSceneContext } from '@/lib/three/SceneContext';
import { CONCENTRATION_COLOR_STOPS, PLUME_OPACITY, PLUME_ISOSURFACE_COUNT } from '@/config/colors';

interface IsoSurfaceProps {
  level: number;
  data: number[][][];
  maxConcentration: number;
  originX: number;
  originY: number;
  originZ: number;
  sizeX: number;
  sizeY: number;
  sizeZ: number;
  dimX: number;
  dimY: number;
  dimZ: number;
  opacity: number;
}

const IsoSurface: React.FC<IsoSurfaceProps> = ({
  level,
  data,
  maxConcentration,
  originX,
  originY,
  originZ,
  sizeX,
  sizeY,
  sizeZ,
  dimX,
  dimY,
  dimZ,
  opacity,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);

  const getColor = useCallback(
    (value: number) => {
      const normalized = Math.min(1, value / maxConcentration);
      for (let i = 0; i < CONCENTRATION_COLOR_STOPS.length - 1; i++) {
        const current = CONCENTRATION_COLOR_STOPS[i];
        const next = CONCENTRATION_COLOR_STOPS[i + 1];
        if (normalized >= current.value && normalized <= next.value) {
          const t = (normalized - current.value) / (next.value - current.value);
          return interpolateColor(current.color, next.color, t);
        }
      }
      return CONCENTRATION_COLOR_STOPS[CONCENTRATION_COLOR_STOPS.length - 1].color;
    },
    [maxConcentration]
  );

  const { geometry, material } = useMemo(() => {
    const threshold = level * maxConcentration;
    const vertices: number[] = [];
    const indices: number[] = [];
    const colors: number[] = [];

    const scaleX = sizeX / dimX;
    const scaleY = sizeY / dimY;
    const scaleZ = sizeZ / dimZ;

    for (let i = 0; i < dimX - 1; i++) {
      for (let j = 0; j < dimY - 1; j++) {
        for (let k = 0; k < dimZ - 1; k++) {
          const values = [
            data[i]?.[j]?.[k] || 0,
            data[i + 1]?.[j]?.[k] || 0,
            data[i + 1]?.[j + 1]?.[k] || 0,
            data[i]?.[j + 1]?.[k] || 0,
            data[i]?.[j]?.[k + 1] || 0,
            data[i + 1]?.[j]?.[k + 1] || 0,
            data[i + 1]?.[j + 1]?.[k + 1] || 0,
            data[i]?.[j + 1]?.[k + 1] || 0,
          ];

          const avgValue = values.reduce((a, b) => a + b, 0) / 8;

          if (avgValue >= threshold) {
            const baseIdx = vertices.length / 3;

            const corners = [
              [i, j, k],
              [i + 1, j, k],
              [i + 1, j + 1, k],
              [i, j + 1, k],
              [i, j, k + 1],
              [i + 1, j, k + 1],
              [i + 1, j + 1, k + 1],
              [i, j + 1, k + 1],
            ];

            const faces = [
              [0, 1, 2], [0, 2, 3],
              [4, 6, 5], [4, 7, 6],
              [0, 4, 5], [0, 5, 1],
              [2, 6, 7], [2, 7, 3],
              [0, 3, 7], [0, 7, 4],
              [1, 5, 6], [1, 6, 2],
            ];

            corners.forEach(([ci, cj, ck]) => {
              vertices.push(
                originX + ci * scaleX,
                originY + cj * scaleY,
                originZ + ck * scaleZ
              );
              const color = new THREE.Color(getColor(data[ci]?.[cj]?.[ck] || 0));
              colors.push(color.r, color.g, color.b);
            });

            faces.forEach(([a, b, c]) => {
              indices.push(baseIdx + a, baseIdx + b, baseIdx + c);
            });
          }
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      transparent: true,
      opacity: opacity * 0.8,
      side: THREE.DoubleSide,
      shininess: 50,
      specular: 0x222222,
      depthWrite: false,
    });

    return { geometry: geo, material: mat };
  }, [level, data, maxConcentration, originX, originY, originZ, sizeX, sizeY, sizeZ, dimX, dimY, dimZ, opacity, getColor]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    if (meshRef.current) {
      const pulse = 1 + Math.sin(timeRef.current * 0.5) * 0.02;
      meshRef.current.scale.setScalar(pulse);
    }
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} />;
};

function interpolateColor(color1: string, color2: string, t: number): string {
  const hex1 = color1.replace('#', '');
  const hex2 = color2.replace('#', '');

  const r1 = parseInt(hex1.substring(0, 2), 16);
  const g1 = parseInt(hex1.substring(2, 4), 16);
  const b1 = parseInt(hex1.substring(4, 6), 16);

  const r2 = parseInt(hex2.substring(0, 2), 16);
  const g2 = parseInt(hex2.substring(2, 4), 16);
  const b2 = parseInt(hex2.substring(4, 6), 16);

  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);

  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

const ContaminationPlume: React.FC = () => {
  const { result, config, gridBounds, gridSize } = useSceneContext();

  const { concentrationData, maxConcentration, contaminantId } = useMemo(() => {
    if (!result) {
      return { concentrationData: null, maxConcentration: 10, contaminantId: '' };
    }

    const contId =
      config.contaminantId ||
      Object.keys(result.concentrationData.contaminantData)[0];
    const data = result.concentrationData.contaminantData[contId];

    let max = 0;
    if (data) {
      for (let i = 0; i < data.length; i++) {
        for (let j = 0; j < data[i].length; j++) {
          for (let k = 0; k < data[i][j].length; k++) {
            max = Math.max(max, data[i][j][k]);
          }
        }
      }
    }

    return {
      concentrationData: data,
      maxConcentration: Math.max(max, 0.1),
      contaminantId: contId,
    };
  }, [result, config.contaminantId]);

  const isoLevels = useMemo(() => {
    const levels: number[] = [];
    for (let i = 0; i < PLUME_ISOSURFACE_COUNT; i++) {
      levels.push(0.15 + (i / PLUME_ISOSURFACE_COUNT) * 0.75);
    }
    return levels;
  }, []);

  if (!result || !concentrationData) {
    return null;
  }

  const { grid } = result.flowField;

  return (
    <group>
      {isoLevels.map((level, index) => (
        <IsoSurface
          key={`iso-${index}-${contaminantId}`}
          level={level}
          data={concentrationData}
          maxConcentration={maxConcentration}
          originX={grid.origin.x}
          originY={grid.origin.y}
          originZ={grid.origin.z}
          sizeX={gridSize.x}
          sizeY={gridSize.y}
          sizeZ={gridSize.z}
          dimX={grid.dimensions.x}
          dimY={grid.dimensions.y}
          dimZ={grid.dimensions.z}
          opacity={PLUME_OPACITY[index] || 0.5}
        />
      ))}
    </group>
  );
};

export default ContaminationPlume;
