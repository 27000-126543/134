import React, { useRef, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneContext } from '@/lib/three/SceneContext';
import { SCENE_ENVIRONMENT, CONCENTRATION_COLOR_STOPS, getConcentrationColor } from '@/config/colors';

interface CrossSectionProps {
  position: number;
  min: number;
  max: number;
  onChange: (position: number) => void;
  visible: boolean;
}

const CrossSection: React.FC<CrossSectionProps> = ({
  position,
  min,
  max,
  onChange,
  visible,
}) => {
  const { result, config, gridSize, gridCenter, gridBounds } = useSceneContext();
  const { scene } = useThree();

  const clippingPlanes = useMemo(() => {
    if (!visible) return [];

    const planes: THREE.Plane[] = [];

    switch (config.view) {
      case 'slice_x': {
        const xPos = gridBounds.min.x + (position - min) / (max - min) * gridSize.x;
        planes.push(new THREE.Plane(new THREE.Vector3(-1, 0, 0), xPos));
        break;
      }
      case 'slice_y': {
        const yPos = gridBounds.min.y + (position - min) / (max - min) * gridSize.y;
        planes.push(new THREE.Plane(new THREE.Vector3(0, -1, 0), yPos));
        break;
      }
      case 'slice_z': {
        const zPos = position;
        planes.push(new THREE.Plane(new THREE.Vector3(0, 0, 1), -zPos));
        break;
      }
      default:
        break;
    }

    return planes;
  }, [visible, config.view, position, min, max, gridBounds, gridSize]);

  React.useEffect(() => {
    if (!scene) return;

    const localClippingEnabled = visible;
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((mat) => {
            mat.clippingPlanes = clippingPlanes;
            mat.clipShadows = true;
            mat.needsUpdate = true;
          });
        } else if (obj.material) {
          obj.material.clippingPlanes = clippingPlanes;
          obj.material.clipShadows = true;
          obj.material.needsUpdate = true;
        }
      }
    });

    return () => {
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => {
              mat.clippingPlanes = [];
              mat.needsUpdate = true;
            });
          } else if (obj.material) {
            obj.material.clippingPlanes = [];
            obj.material.needsUpdate = true;
          }
        }
      });
    };
  }, [scene, clippingPlanes, visible]);

  const sliceTextureData = useMemo(() => {
    if (!result || !visible) return null;

    const { grid } = result.flowField;
    const contId = config.contaminantId || Object.keys(result.concentrationData.contaminantData)[0];
    const concentrationData = result.concentrationData.contaminantData[contId];

    if (!concentrationData) return null;

    let maxConc = 0;
    for (let i = 0; i < grid.dimensions.x; i++) {
      for (let j = 0; j < grid.dimensions.y; j++) {
        for (let k = 0; k < grid.dimensions.z; k++) {
          maxConc = Math.max(maxConc, concentrationData[i][j][k]);
        }
      }
    }

    let sliceData: Uint8Array;
    let width: number;
    let height: number;

    switch (config.view) {
      case 'slice_x': {
        const sliceIdx = Math.floor(((position - min) / (max - min)) * (grid.dimensions.x - 1));
        const clampedIdx = Math.max(0, Math.min(grid.dimensions.x - 1, sliceIdx));
        width = grid.dimensions.y;
        height = grid.dimensions.z;
        sliceData = new Uint8Array(width * height * 4);

        for (let j = 0; j < grid.dimensions.y; j++) {
          for (let k = 0; k < grid.dimensions.z; k++) {
            const value = concentrationData[clampedIdx]?.[j]?.[k] || 0;
            const color = new THREE.Color(
              getConcentrationColor(value, maxConc, CONCENTRATION_COLOR_STOPS)
            );
            const pixelIndex = (j + k * width) * 4;
            sliceData[pixelIndex] = Math.floor(color.r * 255);
            sliceData[pixelIndex + 1] = Math.floor(color.g * 255);
            sliceData[pixelIndex + 2] = Math.floor(color.b * 255);
            sliceData[pixelIndex + 3] = 200;
          }
        }
        break;
      }
      case 'slice_y': {
        const sliceIdx = Math.floor(((position - min) / (max - min)) * (grid.dimensions.y - 1));
        const clampedIdx = Math.max(0, Math.min(grid.dimensions.y - 1, sliceIdx));
        width = grid.dimensions.x;
        height = grid.dimensions.z;
        sliceData = new Uint8Array(width * height * 4);

        for (let i = 0; i < grid.dimensions.x; i++) {
          for (let k = 0; k < grid.dimensions.z; k++) {
            const value = concentrationData[i]?.[clampedIdx]?.[k] || 0;
            const color = new THREE.Color(
              getConcentrationColor(value, maxConc, CONCENTRATION_COLOR_STOPS)
            );
            const pixelIndex = (i + k * width) * 4;
            sliceData[pixelIndex] = Math.floor(color.r * 255);
            sliceData[pixelIndex + 1] = Math.floor(color.g * 255);
            sliceData[pixelIndex + 2] = Math.floor(color.b * 255);
            sliceData[pixelIndex + 3] = 200;
          }
        }
        break;
      }
      case 'slice_z': {
        const sliceIdx = Math.floor(((position - min) / (max - min)) * (grid.dimensions.z - 1));
        const clampedIdx = Math.max(0, Math.min(grid.dimensions.z - 1, sliceIdx));
        width = grid.dimensions.x;
        height = grid.dimensions.y;
        sliceData = new Uint8Array(width * height * 4);

        for (let i = 0; i < grid.dimensions.x; i++) {
          for (let j = 0; j < grid.dimensions.y; j++) {
            const value = concentrationData[i]?.[j]?.[clampedIdx] || 0;
            const color = new THREE.Color(
              getConcentrationColor(value, maxConc, CONCENTRATION_COLOR_STOPS)
            );
            const pixelIndex = (i + j * width) * 4;
            sliceData[pixelIndex] = Math.floor(color.r * 255);
            sliceData[pixelIndex + 1] = Math.floor(color.g * 255);
            sliceData[pixelIndex + 2] = Math.floor(color.b * 255);
            sliceData[pixelIndex + 3] = 200;
          }
        }
        break;
      }
      default:
        return null;
    }

    return { data: sliceData, width, height, maxConc };
  }, [result, config, position, min, max, visible]);

  const slicePlane = useMemo(() => {
    if (!sliceTextureData || !visible) return null;

    const texture = new THREE.DataTexture(
      sliceTextureData.data,
      sliceTextureData.width,
      sliceTextureData.height,
      THREE.RGBAFormat
    );
    texture.needsUpdate = true;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;

    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      side: THREE.DoubleSide,
    });

    let geometry: THREE.PlaneGeometry;
    let position: THREE.Vector3;
    let rotation: THREE.Euler;

    switch (config.view) {
      case 'slice_x': {
        geometry = new THREE.PlaneGeometry(gridSize.y, gridSize.z);
        const xPos = gridBounds.min.x + ((this as any).position - min) / (max - min) * gridSize.x;
        position = new THREE.Vector3(xPos, gridCenter.y, gridCenter.z);
        rotation = new THREE.Euler(0, Math.PI / 2, 0);
        break;
      }
      case 'slice_y': {
        geometry = new THREE.PlaneGeometry(gridSize.x, gridSize.z);
        const yPos = gridBounds.min.y + ((this as any).position - min) / (max - min) * gridSize.y;
        position = new THREE.Vector3(gridCenter.x, yPos, gridCenter.z);
        rotation = new THREE.Euler(0, 0, 0);
        break;
      }
      case 'slice_z': {
        geometry = new THREE.PlaneGeometry(gridSize.x, gridSize.y);
        const zPos = (this as any).position;
        position = new THREE.Vector3(gridCenter.x, gridCenter.y, zPos);
        rotation = new THREE.Euler(-Math.PI / 2, 0, 0);
        break;
      }
      default:
        return null;
    }

    return { geometry, material, position, rotation };
  }, [sliceTextureData, visible, config.view, min, max, gridSize, gridCenter, gridBounds]);

  if (!visible) {
    return null;
  }

  const percentage = ((position - min) / (max - min)) * 100;
  const axisLabel = {
    slice_x: 'X轴',
    slice_y: 'Y轴',
    slice_z: 'Z轴(深度)',
  }[config.view] || '剖切';

  return (
    <>
      {slicePlane && (
        <mesh
          geometry={slicePlane.geometry}
          material={slicePlane.material}
          position={slicePlane.position}
          rotation={slicePlane.rotation}
        />
      )}

      <div className="absolute left-1/2 top-4 transform -translate-x-1/2">
        <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl px-6 py-4 border border-slate-700/50 shadow-xl">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-300">{axisLabel}剖切</span>
            <div className="relative w-64">
              <input
                type="range"
                min={min}
                max={max}
                step={(max - min) / 100}
                value={position}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                style={{
                  background: `linear-gradient(to right, #06b6d4 0%, #06b6d4 ${percentage}%, #334155 ${percentage}%, #334155 100%)`,
                }}
              />
              <div className="flex justify-between mt-1">
                <span className="text-xs text-slate-500">{min.toFixed(1)}</span>
                <span className="text-xs text-cyan-400 font-medium">{position.toFixed(1)} m</span>
                <span className="text-xs text-slate-500">{max.toFixed(1)}</span>
              </div>
            </div>

            <div className="text-xs text-slate-400">
              网格位置: {Math.round((position - min) / (max - min) * ((result?.flowField.grid.dimensions.z || 10) - 1))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CrossSection;
