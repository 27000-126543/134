import React, { useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSceneContext } from '@/lib/three/SceneContext';
import { VELOCITY_COLOR_STOPS } from '@/config/colors';
import type { Streamline, Vector3D } from '@/types';

interface StreamlinePathProps {
  streamline: Streamline;
  velocity: number;
}

const StreamlinePath: React.FC<StreamlinePathProps> = ({ streamline, velocity }) => {
  const lineRef = useRef<THREE.LineSegments>(null);
  const tubeRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);

  const { curve, tubeGeometry, lineGeometry, material, tubeMaterial } = useMemo(() => {
    const points = streamline.points.map(
      (p) => new THREE.Vector3(p.x, p.y, p.z)
    );
    const curve = new THREE.CatmullRomCurve3(points);

    const tubeGeo = new THREE.TubeGeometry(curve, points.length * 2, 0.4, 8, false);

    const lineGeo = new THREE.BufferGeometry().setFromPoints(
      curve.getPoints(points.length * 3)
    );

    const hue = 0.6 - Math.min(0.6, velocity * 0.5);
    const color = new THREE.Color().setHSL(hue, 1, 0.5);

    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.4,
    });

    const tubeMat = new THREE.MeshPhongMaterial({
      color,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      shininess: 100,
      emissive: color,
      emissiveIntensity: 0.2,
    });

    return {
      curve,
      tubeGeometry: tubeGeo,
      lineGeometry: lineGeo,
      material: mat,
      tubeMaterial: tubeMat,
    };
  }, [streamline, velocity]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    if (lineRef.current) {
      const opacity = 0.3 + Math.sin(timeRef.current * 2) * 0.15;
      (lineRef.current.material as THREE.LineBasicMaterial).opacity = opacity;
    }
    if (tubeRef.current) {
      const opacity = 0.15 + Math.sin(timeRef.current * 2 + 1) * 0.1;
      (tubeRef.current.material as THREE.MeshPhongMaterial).opacity = opacity;
    }
  });

  return (
    <group>
      <mesh ref={tubeRef} geometry={tubeGeometry} material={tubeMaterial} />
      <lineSegments ref={lineRef} geometry={lineGeometry} material={material} />
    </group>
  );
};

interface ParticleSystemProps {
  streamlines: Streamline[];
  particleCount?: number;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({
  streamlines,
  particleCount = 300,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const progressRef = useRef<Float32Array>(new Float32Array(particleCount));
  const streamlineIndicesRef = useRef<Int32Array>(new Int32Array(particleCount));
  const timeRef = useRef(0);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const slIdx = Math.floor(Math.random() * streamlines.length);
      streamlineIndicesRef.current[i] = slIdx;
      progressRef.current[i] = Math.random();
      sizes[i] = 1.5 + Math.random() * 2.5;

      const sl = streamlines[slIdx];
      if (sl && sl.points.length > 0) {
        const pointIndex = progressRef.current[i] * (sl.points.length - 1);
        const idx = Math.floor(pointIndex);
        const t = pointIndex - idx;
        const p1 = sl.points[idx];
        const p2 = sl.points[Math.min(idx + 1, sl.points.length - 1)];

        positions[i * 3] = p1.x + (p2.x - p1.x) * t;
        positions[i * 3 + 1] = p1.y + (p2.y - p1.y) * t;
        positions[i * 3 + 2] = p1.z + (p2.z - p1.z) * t;

        const hue = 0.6 - Math.min(0.6, sl.velocity * 0.5);
        const color = new THREE.Color().setHSL(hue, 1, 0.6);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 3,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    return { geometry: geo, material: mat };
  }, [streamlines, particleCount]);

  useFrame((state, delta) => {
    timeRef.current += delta;
    if (!pointsRef.current) return;

    const positions = geometry.attributes.position.array as Float32Array;
    const colors = geometry.attributes.color.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      const slIdx = streamlineIndicesRef.current[i];
      const sl = streamlines[slIdx];
      if (!sl || sl.points.length < 2) continue;

      const speed = 0.003 + sl.velocity * 0.005;
      progressRef.current[i] = (progressRef.current[i] + speed) % 1;

      const pointIndex = progressRef.current[i] * (sl.points.length - 1);
      const idx = Math.floor(pointIndex);
      const t = pointIndex - idx;

      const p1 = sl.points[idx];
      const p2 = sl.points[Math.min(idx + 1, sl.points.length - 1)];

      positions[i * 3] = p1.x + (p2.x - p1.x) * t;
      positions[i * 3 + 1] = p1.y + (p2.y - p1.y) * t;
      positions[i * 3 + 2] = p1.z + (p2.z - p1.z) * t;

      const hue = 0.6 - Math.min(0.6, sl.velocity * 0.5);
      const pulse = 0.5 + Math.sin(timeRef.current * 4 + i * 0.5) * 0.3;
      const color = new THREE.Color().setHSL(hue, 1, pulse);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
};

interface ArrowGlyphProps {
  position: Vector3D;
  velocity: Vector3D;
  scale?: number;
}

const ArrowGlyph: React.FC<ArrowGlyphProps> = ({ position, velocity, scale = 1 }) => {
  const arrowRef = useRef<THREE.ArrowHelper>(null);
  const timeRef = useRef(0);

  const { direction, length, color } = useMemo(() => {
    const dir = new THREE.Vector3(velocity.x, velocity.y, velocity.z);
    const len = dir.length();
    dir.normalize();

    const speed = Math.min(len, 2);
    const hue = 0.6 - (speed / 2) * 0.6;
    const col = new THREE.Color().setHSL(hue, 1, 0.5);

    return {
      direction: dir,
      length: Math.max(len * 10, 2) * scale,
      color: col,
    };
  }, [velocity, scale]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    if (arrowRef.current) {
      const opacity = 0.6 + Math.sin(timeRef.current * 3) * 0.3;
      (arrowRef.current.cone.material as THREE.MeshBasicMaterial).opacity = opacity;
      (arrowRef.current.line.material as THREE.LineBasicMaterial).opacity = opacity;
    }
  });

  return (
    <arrowHelper
      ref={arrowRef}
      args={[direction, new THREE.Vector3(position.x, position.y, position.z), length, color.getHex(), length * 0.3, length * 0.15]}
    />
  );
};

const Streamlines: React.FC = () => {
  const { result, config, gridCenter, gridSize } = useSceneContext();

  const { streamlines, samplePoints } = useMemo(() => {
    if (!result) {
      return { streamlines: [], samplePoints: [] };
    }

    const sls = result.flowField.streamlines || [];

    const points: Array<{ position: Vector3D; velocity: Vector3D }> = [];
    const { grid } = result.flowField;
    const step = Math.max(1, Math.floor(grid.dimensions.x / 8));

    for (let i = 0; i < grid.dimensions.x; i += step) {
      for (let j = 0; j < grid.dimensions.y; j += step) {
        for (let k = 0; k < grid.dimensions.z; k += Math.max(1, step / 2)) {
          const velocity = result.flowField.velocityData[i]?.[j]?.[k];
          if (velocity) {
            points.push({
              position: {
                x: grid.origin.x + i * grid.spacing.dx,
                y: grid.origin.y + j * grid.spacing.dy,
                z: grid.origin.z + k * grid.spacing.dz,
              },
              velocity,
            });
          }
        }
      }
    }

    return { streamlines: sls, samplePoints: points.slice(0, 50) };
  }, [result]);

  if (!result || streamlines.length === 0) {
    return null;
  }

  return (
    <group>
      {streamlines.map((sl) => (
        <StreamlinePath
          key={sl.id}
          streamline={sl}
          velocity={sl.velocity}
        />
      ))}

      <ParticleSystem streamlines={streamlines} particleCount={300} />

      {samplePoints.map((point, index) => (
        <ArrowGlyph
          key={`arrow-${index}`}
          position={point.position}
          velocity={point.velocity}
          scale={5}
        />
      ))}
    </group>
  );
};

export default Streamlines;
