import * as THREE from 'three';
import { MarchingCubes } from 'three-stdlib';
import type { SimulationResult, GridInfo, Vector3D, Streamline, IsoSurface } from '@/types';
import { STRATUM_COLORS, CONCENTRATION_COLOR_STOPS, getConcentrationColor } from '@/config/colors';

export interface StratumLayer {
  id: string;
  name: string;
  type: 'clay' | 'siltyClay' | 'silt' | 'sand' | 'gravel' | 'rock';
  topElevation: number;
  bottomElevation: number;
  thickness: number;
  porosity: number;
  hydraulicConductivity: number;
  opacity: number;
}

export interface MonitoringWellData {
  id: string;
  name: string;
  location: Vector3D;
  screenTop: number;
  screenBottom: number;
  casingRadius: number;
  concentration?: number;
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
}

export interface PollutionSourceData {
  id: string;
  name: string;
  location: Vector3D;
  type: 'point' | 'area' | 'volume';
  contaminantIds: string[];
  massLoading: number;
  startDate: string;
}

export interface SceneLightingConfig {
  ambientIntensity: number;
  directionalIntensity: number;
  rimIntensity: number;
  fogDensity: number;
}

export class GroundwaterScene {
  private scene: THREE.Scene;
  private result: SimulationResult | null = null;
  private stratumLayers: StratumLayer[] = [];
  private wells: MonitoringWellData[] = [];
  private sources: PollutionSourceData[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.setupEnvironment();
  }

  private setupEnvironment(): void {
    this.scene.background = new THREE.Color('#0D1B2A');
    this.scene.fog = new THREE.FogExp2('#0D1B2A', 0.002);
  }

  setResult(result: SimulationResult | null): void {
    this.result = result;
    if (result) {
      this.generateStratumLayers();
    }
  }

  setWells(wells: MonitoringWellData[]): void {
    this.wells = wells;
  }

  setSources(sources: PollutionSourceData[]): void {
    this.sources = sources;
  }

  private generateStratumLayers(): void {
    if (!this.result) return;

    const { grid } = this.result.flowField;
    const layerCount = grid.dimensions.z;
    const stratumTypes: Array<'clay' | 'siltyClay' | 'silt' | 'sand' | 'gravel' | 'rock'> = [
      'clay', 'siltyClay', 'silt', 'sand', 'gravel', 'rock',
    ];

    this.stratumLayers = [];
    for (let i = 0; i < layerCount; i++) {
      const topElevation = grid.origin.z + (i + 1) * grid.spacing.dz;
      const bottomElevation = grid.origin.z + i * grid.spacing.dz;
      this.stratumLayers.push({
        id: `layer-${i}`,
        name: `第${i + 1}层`,
        type: stratumTypes[i % stratumTypes.length],
        topElevation,
        bottomElevation,
        thickness: topElevation - bottomElevation,
        porosity: 0.2 + Math.random() * 0.3,
        hydraulicConductivity: 1e-6 + Math.random() * 1e-3,
        opacity: 0.3 + Math.random() * 0.4,
      });
    }
  }

  getStratumLayers(): StratumLayer[] {
    return this.stratumLayers;
  }

  createAquiferGeometry(
    layer: StratumLayer,
    grid: GridInfo
  ): THREE.BufferGeometry {
    const width = grid.dimensions.x * grid.spacing.dx;
    const height = grid.dimensions.y * grid.spacing.dy;
    const thickness = layer.thickness;

    const geometry = new THREE.BoxGeometry(width, height, thickness);
    geometry.translate(width / 2, height / 2, (layer.topElevation + layer.bottomElevation) / 2);

    return geometry;
  }

  createAquiferMaterial(layer: StratumLayer): THREE.MeshPhongMaterial {
    const color = new THREE.Color(STRATUM_COLORS[layer.type]);
    return new THREE.MeshPhongMaterial({
      color,
      transparent: true,
      opacity: layer.opacity,
      side: THREE.DoubleSide,
      shininess: 10,
    });
  }

  createConcentrationVolume(
    concentrationData: number[][][],
    grid: GridInfo,
    maxConcentration: number,
    timeStep: number = 0
  ): MarchingCubes {
    const resolution = Math.max(grid.dimensions.x, grid.dimensions.y, grid.dimensions.z);
    const material = new THREE.MeshPhongMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    });

    const marchingCubes = new MarchingCubes(resolution, material, true, true);
    marchingCubes.isolation = 0.2;
    marchingCubes.enableUvs = false;
    marchingCubes.enableColors = true;

    this.updateMarchingCubes(marchingCubes, concentrationData, grid, maxConcentration);

    const scaleX = grid.dimensions.x * grid.spacing.dx;
    const scaleY = grid.dimensions.y * grid.spacing.dy;
    const scaleZ = grid.dimensions.z * grid.spacing.dz;
    marchingCubes.scale.set(scaleX, scaleY, scaleZ);
    marchingCubes.position.set(
      grid.origin.x + scaleX / 2,
      grid.origin.y + scaleY / 2,
      grid.origin.z + scaleZ / 2
    );

    return marchingCubes;
  }

  updateMarchingCubes(
    marchingCubes: MarchingCubes,
    concentrationData: number[][][],
    grid: GridInfo,
    maxConcentration: number
  ): void {
    marchingCubes.reset();

    const { dimensions } = grid;
    const scale = 1 / Math.max(dimensions.x, dimensions.y, dimensions.z);

    for (let i = 0; i < dimensions.x; i++) {
      for (let j = 0; j < dimensions.y; j++) {
        for (let k = 0; k < dimensions.z; k++) {
          const value = concentrationData[i]?.[j]?.[k] || 0;
          const normalized = Math.min(1, value / maxConcentration);
          const color = new THREE.Color(
            getConcentrationColor(value, maxConcentration, CONCENTRATION_COLOR_STOPS)
          );
          marchingCubes.addBall(
            (i + 0.5) * scale * dimensions.x / dimensions.x,
            (j + 0.5) * scale * dimensions.y / dimensions.y,
            (k + 0.5) * scale * dimensions.z / dimensions.z,
            normalized * 0.5,
            color.getHex()
          );
        }
      }
    }

    marchingCubes.update();
  }

  createStreamlineGeometry(streamline: Streamline): THREE.BufferGeometry {
    const points = streamline.points.map(
      (p) => new THREE.Vector3(p.x, p.y, p.z)
    );
    const curve = new THREE.CatmullRomCurve3(points);
    const geometry = new THREE.TubeGeometry(curve, points.length * 2, 0.3, 8, false);
    return geometry;
  }

  createStreamlineMaterial(velocity: number): THREE.LineBasicMaterial {
    const hue = 0.4 - Math.min(0.4, velocity * 0.4);
    return new THREE.LineBasicMaterial({
      color: new THREE.Color().setHSL(hue, 1, 0.5),
      transparent: true,
      opacity: 0.8,
    });
  }

  createParticleSystem(
    streamlines: Streamline[],
    particleCount: number = 200
  ): {
    geometry: THREE.BufferGeometry;
    material: THREE.PointsMaterial;
    update: (time: number) => void;
  } {
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const progress = new Float32Array(particleCount);
    const streamlineIndices = new Int32Array(particleCount);

    streamlines.forEach((sl, idx) => {
      const startIdx = Math.floor((idx / streamlines.length) * Math.floor(particleCount / streamlines.length));
      const count = Math.min(
        Math.floor(particleCount / streamlines.length),
        particleCount - startIdx
      );
      for (let i = 0; i < count; i++) {
        const pi = startIdx + i;
        progress[pi] = Math.random();
        streamlineIndices[pi] = idx;
        sizes[pi] = 1 + Math.random() * 2;
      }
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 2,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const update = (time: number) => {
      for (let i = 0; i < particleCount; i++) {
        const slIdx = streamlineIndices[i];
        const sl = streamlines[slIdx];
        if (!sl) continue;

        progress[i] = (progress[i] + 0.002 * sl.velocity) % 1;
        const pointIndex = progress[i] * (sl.points.length - 1);
        const idx = Math.floor(pointIndex);
        const t = pointIndex - idx;

        const p1 = sl.points[idx];
        const p2 = sl.points[Math.min(idx + 1, sl.points.length - 1)];

        positions[i * 3] = p1.x + (p2.x - p1.x) * t;
        positions[i * 3 + 1] = p1.y + (p2.y - p1.y) * t;
        positions[i * 3 + 2] = p1.z + (p2.z - p1.z) * t;

        const hue = 0.4 - Math.min(0.4, sl.velocity * 0.4);
        const color = new THREE.Color().setHSL(hue, 1, 0.5 + Math.sin(time * 2 + i) * 0.3);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }

      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
    };

    return { geometry, material, update };
  }

  createWellGeometry(well: MonitoringWellData): THREE.Group {
    const group = new THREE.Group();
    const { location, screenTop, screenBottom, casingRadius } = well;

    const casingHeight = Math.abs(screenTop - screenBottom) + 5;
    const casingGeometry = new THREE.CylinderGeometry(
      casingRadius,
      casingRadius,
      casingHeight,
      16
    );
    const casingMaterial = new THREE.MeshPhongMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.8,
    });
    const casing = new THREE.Mesh(casingGeometry, casingMaterial);
    casing.position.set(location.x, location.y, (screenTop + screenBottom) / 2);

    const screenHeight = Math.abs(screenTop - screenBottom);
    const screenGeometry = new THREE.CylinderGeometry(
      casingRadius * 0.8,
      casingRadius * 0.8,
      screenHeight,
      16
    );
    const screenMaterial = new THREE.MeshPhongMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.6,
      wireframe: true,
    });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.set(location.x, location.y, (screenTop + screenBottom) / 2);

    const capGeometry = new THREE.CylinderGeometry(
      casingRadius * 1.5,
      casingRadius * 1.5,
      1,
      16
    );
    const capMaterial = new THREE.MeshPhongMaterial({
      color: 0xffd700,
    });
    const cap = new THREE.Mesh(capGeometry, capMaterial);
    cap.position.set(location.x, location.y, screenTop + 0.5);

    group.add(casing);
    group.add(screen);
    group.add(cap);

    return group;
  }

  createSourceGeometry(source: PollutionSourceData): THREE.Group {
    const group = new THREE.Group();
    const { location, type } = source;

    if (type === 'point') {
      const geometry = new THREE.ConeGeometry(3, 8, 8);
      const material = new THREE.MeshPhongMaterial({
        color: 0xff4444,
        transparent: true,
        opacity: 0.8,
        emissive: 0xff0000,
        emissiveIntensity: 0.5,
      });
      const cone = new THREE.Mesh(geometry, material);
      cone.position.set(location.x, location.y, location.z + 4);
      cone.rotation.x = Math.PI;
      group.add(cone);
    } else if (type === 'area') {
      const geometry = new THREE.PlaneGeometry(20, 20);
      const material = new THREE.MeshPhongMaterial({
        color: 0xff4444,
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide,
      });
      const plane = new THREE.Mesh(geometry, material);
      plane.position.set(location.x, location.y, location.z);
      group.add(plane);
    }

    const ringGeometry = new THREE.RingGeometry(5, 8, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xff0000,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.set(location.x, location.y, location.z + 0.1);
    group.add(ring);

    return group;
  }

  createGridHelper(grid: GridInfo): THREE.Group {
    const group = new THREE.Group();
    const { origin, spacing, dimensions } = grid;

    const width = dimensions.x * spacing.dx;
    const depth = dimensions.y * spacing.dy;
    const height = dimensions.z * spacing.dz;

    const gridHelper = new THREE.GridHelper(Math.max(width, depth), 10, 0x444444, 0x222222);
    gridHelper.position.set(width / 2, depth / 2, origin.z);
    group.add(gridHelper);

    const box = new THREE.Mesh(new THREE.BoxGeometry(width, depth, height));
    box.position.set(width / 2, depth / 2, origin.z + height / 2);
    const boxHelper = new THREE.BoxHelper(box);
    const edges = new THREE.LineSegments(
      boxHelper.geometry,
      new THREE.LineBasicMaterial({ color: 0x444444, transparent: true, opacity: 0.5 })
    );
    edges.position.set(width / 2, depth / 2, origin.z + height / 2);
    group.add(edges);

    return group;
  }

  createAxesHelper(size: number = 50): THREE.AxesHelper {
    return new THREE.AxesHelper(size);
  }

  getWells(): MonitoringWellData[] {
    return this.wells;
  }

  getSources(): PollutionSourceData[] {
    return this.sources;
  }

  dispose(): void {
    this.stratumLayers = [];
    this.wells = [];
    this.sources = [];
    this.result = null;
  }
}

export function getStratumColor(type: string): string {
  return STRATUM_COLORS[type as keyof typeof STRATUM_COLORS] || '#808080';
}

export function interpolateColor(
  color1: string,
  color2: string,
  t: number
): string {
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
