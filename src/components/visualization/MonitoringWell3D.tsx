import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSceneContext } from '@/lib/three/SceneContext';
import { LAYER_COLORS, WARNING_COLORS } from '@/config/colors';
import type { Vector3D } from '@/types';

interface MonitoringWell3DProps {
  well: {
    id: string;
    name: string;
    location: Vector3D;
    screenTop: number;
    screenBottom: number;
    casingRadius: number;
    concentration?: number;
    riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  };
}

const MonitoringWell3D: React.FC<MonitoringWell3DProps> = ({ well }) => {
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);
  const {
    selectedWellId,
    setSelectedWellId,
    setHoveredObject,
  } = useSceneContext();

  const isSelected = selectedWellId === well.id;

  const {
    casingGeometry,
    screenGeometry,
    capGeometry,
    casingMaterial,
    screenMaterial,
    capMaterial,
    glowMaterial,
  } = useMemo(() => {
    const { location, screenTop, screenBottom, casingRadius, riskLevel } = well;

    const casingHeight = Math.abs(screenTop - screenBottom) + 8;
    const casingGeo = new THREE.CylinderGeometry(
      casingRadius,
      casingRadius,
      casingHeight,
      24
    );

    const screenHeight = Math.abs(screenTop - screenBottom);
    const screenGeo = new THREE.CylinderGeometry(
      casingRadius * 0.85,
      casingRadius * 0.85,
      screenHeight,
      24
    );

    const capGeo = new THREE.CylinderGeometry(
      casingRadius * 1.8,
      casingRadius * 1.8,
      1.5,
      24
    );

    const wellColor = new THREE.Color(LAYER_COLORS.monitoringWell);
    const riskColor = riskLevel
      ? new THREE.Color(WARNING_COLORS[riskLevel])
      : wellColor;

    const casingMat = new THREE.MeshPhongMaterial({
      color: isSelected ? riskColor : wellColor,
      transparent: true,
      opacity: isSelected ? 0.95 : 0.85,
      shininess: 100,
      specular: 0x444444,
      emissive: isSelected ? riskColor : new THREE.Color(0x000000),
      emissiveIntensity: isSelected ? 0.3 : 0,
    });

    const screenMat = new THREE.MeshPhongMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.5,
      wireframe: true,
      shininess: 80,
    });

    const capMat = new THREE.MeshPhongMaterial({
      color: isSelected ? riskColor : wellColor,
      shininess: 120,
      specular: 0x666666,
    });

    const glowMat = new THREE.MeshBasicMaterial({
      color: riskColor,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
    });

    return {
      casingGeometry: casingGeo,
      screenGeometry: screenGeo,
      capGeometry: capGeo,
      casingMaterial: casingMat,
      screenMaterial: screenMat,
      capMaterial: capMat,
      glowMaterial: glowMat,
    };
  }, [well, isSelected]);

  useFrame((_, delta) => {
    timeRef.current += delta;

    if (isSelected && glowRef.current) {
      const pulse = 0.3 + Math.sin(timeRef.current * 3) * 0.2;
      glowMaterial.opacity = pulse;
      const scale = 1 + Math.sin(timeRef.current * 2) * 0.1;
      glowRef.current.scale.setScalar(scale);
    }

    if (groupRef.current && isSelected) {
      groupRef.current.position.y = well.location.y + Math.sin(timeRef.current * 2) * 0.5;
    }
  });

  const handlePointerOver = (e: any) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    setHoveredObject({
      type: 'well',
      id: well.id,
      position: well.location,
    });
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'default';
    setHoveredObject(null);
  };

  const handleClick = (e: any) => {
    e.stopPropagation();
    setSelectedWellId(isSelected ? null : well.id);
  };

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <mesh
        position={[
          well.location.x,
          well.location.y,
          (well.screenTop + well.screenBottom) / 2,
        ]}
        geometry={casingGeometry}
        material={casingMaterial}
        castShadow
        receiveShadow
      />

      <mesh
        position={[
          well.location.x,
          well.location.y,
          (well.screenTop + well.screenBottom) / 2,
        ]}
        geometry={screenGeometry}
        material={screenMaterial}
      />

      <mesh
        position={[well.location.x, well.location.y, well.screenTop + 0.75]}
        geometry={capGeometry}
        material={capMaterial}
        castShadow
      />

      {isSelected && (
        <mesh
          ref={glowRef}
          position={[
            well.location.x,
            well.location.y,
            (well.screenTop + well.screenBottom) / 2,
          ]}
        >
          <cylinderGeometry
            args={[
              well.casingRadius * 2.5,
              well.casingRadius * 2.5,
              Math.abs(well.screenTop - well.screenBottom) + 10,
              32,
            ]}
          />
          <meshBasicMaterial
            color={well.riskLevel ? WARNING_COLORS[well.riskLevel] : LAYER_COLORS.monitoringWell}
            transparent
            opacity={0.2}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      <mesh position={[well.location.x, well.location.y, well.screenTop + 3]}>
        <cylinderGeometry args={[0.1, 0.1, 6, 8]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>

      <mesh position={[well.location.x, well.location.y, well.screenTop + 6]}>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshBasicMaterial
          color={well.riskLevel ? WARNING_COLORS[well.riskLevel] : '#FFFFFF'}
        />
      </mesh>
    </group>
  );
};

export default MonitoringWell3D;
