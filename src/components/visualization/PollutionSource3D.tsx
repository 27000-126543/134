import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSceneContext } from '@/lib/three/SceneContext';
import { LAYER_COLORS } from '@/config/colors';
import type { Vector3D } from '@/types';

interface PollutionSource3DProps {
  source: {
    id: string;
    name: string;
    location: Vector3D;
    type: 'point' | 'area' | 'volume';
    contaminantIds: string[];
    massLoading: number;
    startDate: string;
  };
}

const PollutionSource3D: React.FC<PollutionSource3DProps> = ({ source }) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const timeRef = useRef(0);

  const {
    selectedSourceId,
    setSelectedSourceId,
    setHoveredObject,
  } = useSceneContext();

  const isSelected = selectedSourceId === source.id;

  const { mainGeometry, ringGeometry, particleGeometry, mainMaterial, ringMaterial, particleMaterial } = useMemo(() => {
    const { location, type, massLoading } = source;

    const intensity = Math.min(1, massLoading / 100);
    const mainColor = new THREE.Color().setHSL(0, 1, 0.4 + intensity * 0.3);

    let mainGeo: THREE.BufferGeometry;
    if (type === 'point') {
      mainGeo = new THREE.ConeGeometry(5, 12, 12);
    } else if (type === 'area') {
      mainGeo = new THREE.PlaneGeometry(30, 30);
    } else {
      mainGeo = new THREE.SphereGeometry(10, 16, 16);
    }

    const ringGeo = new THREE.RingGeometry(8, 12, 32);

    const particleCount = 50;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.5;
      const radius = 2 + Math.random() * 3;

      positions[i * 3] = location.x + radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = location.y + radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = location.z + 5 + Math.random() * 10;

      velocities[i * 3] = (Math.random() - 0.5) * 0.1;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.1;
      velocities[i * 3 + 2] = 0.05 + Math.random() * 0.1;

      const color = new THREE.Color().setHSL(0.05 + Math.random() * 0.1, 1, 0.5 + Math.random() * 0.3);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mainMat = new THREE.MeshPhongMaterial({
      color: mainColor,
      transparent: true,
      opacity: isSelected ? 0.9 : 0.8,
      side: type === 'area' ? THREE.DoubleSide : THREE.FrontSide,
      emissive: mainColor,
      emissiveIntensity: isSelected ? 0.5 : 0.3,
      shininess: 100,
    });

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff0000,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });

    const particleMat = new THREE.PointsMaterial({
      size: 2,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return {
      mainGeometry: mainGeo,
      ringGeometry: ringGeo,
      particleGeometry: particleGeo,
      mainMaterial: mainMat,
      ringMaterial: ringMat,
      particleMaterial: particleMat,
    };
  }, [source, isSelected]);

  useFrame((state, delta) => {
    timeRef.current += delta;

    if (pulseRef.current) {
      const pulse = 1 + Math.sin(timeRef.current * 2) * 0.2;
      pulseRef.current.scale.setScalar(pulse);
      const opacity = 0.4 + Math.sin(timeRef.current * 2) * 0.2;
      (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
    }

    if (particlesRef.current) {
      const positions = particleGeometry.attributes.position.array as Float32Array;
      const velocities = particleGeometry.attributes.velocity.array as Float32Array;

      for (let i = 0; i < 50; i++) {
        positions[i * 3] += velocities[i * 3];
        positions[i * 3 + 1] += velocities[i * 3 + 1];
        positions[i * 3 + 2] += velocities[i * 3 + 2];

        if (positions[i * 3 + 2] > source.location.z + 20) {
          positions[i * 3] = source.location.x + (Math.random() - 0.5) * 5;
          positions[i * 3 + 1] = source.location.y + (Math.random() - 0.5) * 5;
          positions[i * 3 + 2] = source.location.z;
        }
      }

      particleGeometry.attributes.position.needsUpdate = true;
    }

    if (groupRef.current) {
      groupRef.current.rotation.z = timeRef.current * 0.2;
    }
  });

  const handlePointerOver = (e: any) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    setHoveredObject({
      type: 'source',
      id: source.id,
      position: source.location,
    });
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'default';
    setHoveredObject(null);
  };

  const handleClick = (e: any) => {
    e.stopPropagation();
    setSelectedSourceId(isSelected ? null : source.id);
  };

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {source.type === 'point' && (
        <mesh
          position={[source.location.x, source.location.y, source.location.z + 6]}
          rotation={[Math.PI, 0, 0]}
          geometry={mainGeometry}
          material={mainMaterial}
          castShadow
        />
      )}

      {source.type === 'area' && (
        <mesh
          position={[source.location.x, source.location.y, source.location.z]}
          rotation={[-Math.PI / 2, 0, 0]}
          geometry={mainGeometry}
          material={mainMaterial}
          receiveShadow
        />
      )}

      {source.type === 'volume' && (
        <mesh
          position={[source.location.x, source.location.y, source.location.z + 10]}
          geometry={mainGeometry}
          material={mainMaterial}
          castShadow
        />
      )}

      <mesh
        ref={pulseRef}
        position={[source.location.x, source.location.y, source.location.z + 0.1]}
        rotation={[-Math.PI / 2, 0, 0]}
        geometry={ringGeometry}
        material={ringMaterial}
      />

      <mesh
        position={[source.location.x, source.location.y, source.location.z + 0.05]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[3, 6, 32]} />
        <meshBasicMaterial
          color={LAYER_COLORS.plume}
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      <points ref={particlesRef} geometry={particleGeometry} material={particleMaterial} />

      {isSelected && (
        <mesh position={[source.location.x, source.location.y, source.location.z + 15]}>
          <sphereGeometry args={[3, 16, 16]} />
          <meshBasicMaterial color="#FF0000" transparent opacity={0.6} />
        </mesh>
      )}

      <mesh position={[source.location.x, source.location.y, source.location.z + 18]}>
        <cylinderGeometry args={[0.1, 0.1, 6, 8]} />
        <meshBasicMaterial color="#FF4444" />
      </mesh>

      <mesh position={[source.location.x, source.location.y, source.location.z + 21]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#FF0000" />
      </mesh>
    </group>
  );
};

export default PollutionSource3D;
