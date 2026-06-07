export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface GridInfo {
  dimensions: { x: number; y: number; z: number };
  origin: { x: number; y: number; z: number };
  spacing: { dx: number; dy: number; dz: number };
}

export interface Streamline {
  id: string;
  points: Vector3D[];
  velocity: number;
  travelTime: number;
}

export interface IsoSurface {
  id: string;
  contaminantId: string;
  level: number;
  vertices: number[];
  faces: number[];
  timeStep: number;
}

export interface SensitivePoint {
  id: string;
  name: string;
  type: 'water_source' | 'residential' | 'industrial' | 'ecological';
  location: Vector3D;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface ExposurePathway {
  id: string;
  name: string;
  type: 'ingestion' | 'inhalation' | 'dermal';
  exposureConcentration: number;
  intakeRate: number;
  exposureDuration: number;
  risk: number;
}

export interface TimeSeriesPoint {
  timestamp: string;
  value: number;
  location?: Vector3D;
}

export interface FlowFieldData {
  grid: GridInfo;
  headData: number[][][];
  velocityData: Vector3D[][][];
  streamlines: Streamline[];
}

export interface ConcentrationData {
  grid: GridInfo;
  contaminantData: { [contaminantId: string]: number[][][] };
  timeSteps: string[];
  isoSurfaces: IsoSurface[];
}

export interface MassBalanceReport {
  totalInflow: number;
  totalOutflow: number;
  massIn: number;
  massOut: number;
  massStored: number;
  errorPercentage: number;
  isWithinThreshold: boolean;
}

export interface HealthRisk {
  carcinogenicRisk: number;
  nonCarcinogenicRisk: number;
  exposurePathways: ExposurePathway[];
}

export interface EcologicalRisk {
  riskQuotient: number;
  affectedSpecies: string[];
  habitatImpact: string;
}

export interface RiskAssessment {
  overallRisk: 'low' | 'medium' | 'high' | 'critical';
  healthRisk: HealthRisk;
  ecologicalRisk: EcologicalRisk;
  sensitivePoints: SensitivePoint[];
  riskHeatmap: number[][];
  probabilityMap: number[][];
}

export interface SimulationResult {
  id: string;
  taskId: string;
  flowField: FlowFieldData;
  concentrationData: ConcentrationData;
  massBalance: MassBalanceReport;
  riskAssessment: RiskAssessment;
  timeSeriesData: TimeSeriesPoint[][];
  createdAt: string;
}

export type VisualizationMode = 'flow' | 'concentration' | 'risk' | 'combined';

export type VisualizationView = '3d' | 'slice_x' | 'slice_y' | 'slice_z' | 'topdown';

export interface VisualizationConfig {
  mode: VisualizationMode;
  view: VisualizationView;
  contaminantId?: string;
  timeStepIndex: number;
  slicePosition?: number;
  isosurfaceLevel?: number;
  showStreamlines: boolean;
  showGrid: boolean;
  showWells: boolean;
  showSources: boolean;
  cameraPosition?: Vector3D;
  cameraTarget?: Vector3D;
}

export interface VisualizationState {
  isLoading: boolean;
  error: string | null;
  config: VisualizationConfig;
  result: SimulationResult | null;
  currentTimeStep: number;
  availableTimeSteps: string[];
}

export interface QualityErrorLog {
  id: string;
  taskId: string;
  errorPercentage: number;
  threshold: number;
  massIn: number;
  massOut: number;
  massStored: number;
  calculationStep: number;
  isConsecutive: boolean;
  consecutiveCount: number;
  createdAt: string;
}

export interface QualityStatus {
  taskId: string;
  isPaused: boolean;
  consecutiveErrorCount: number;
  maxConsecutiveErrors: number;
  lastErrorPercentage: number;
  isWithinThreshold: boolean;
  pauseReason?: string;
  pausedAt?: string;
}
