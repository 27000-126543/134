import type { Vector3D, GridInfo, Streamline, IsoSurface, SensitivePoint, ExposurePathway, TimeSeriesPoint, FlowFieldData, ConcentrationData, MassBalanceReport, RiskAssessment, HealthRisk, EcologicalRisk, SimulationResult } from './visualization.types';
import type { Warning } from './warning.types';
import type { ApprovalStep, ApprovalRecord } from './approval.types';

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface BoundaryCondition {
  id: string;
  name: string;
  type: 'dirichlet' | 'neumann' | 'cauchy';
  location: Vector3D;
  value: number;
  description?: string;
}

export interface AquiferLayer {
  id: string;
  name: string;
  thickness: number;
  hydraulicConductivity: number;
  porosity: number;
  specificYield: number;
  lithology: string;
}

export interface SiteParams {
  id: string;
  name: string;
  location: { lat: number; lng: number };
  area: number;
  aquiferCount: number;
  layers: AquiferLayer[];
  boundaryConditions: BoundaryCondition[];
  createdAt: string;
  createdBy: string;
}

export interface Contaminant {
  id: string;
  name: string;
  casNumber: string;
  initialConcentration: number;
  solubility: number;
  density: number;
  decayRate: number;
  threshold: number;
}

export interface PollutionSource {
  id: string;
  name: string;
  type: 'point' | 'non-point' | 'line';
  location: Vector3D;
  contaminants: Contaminant[];
  startDate: string;
  endDate: string;
  activity: boolean;
}

export interface Measurement {
  timestamp: string;
  waterLevel: number;
  concentrations: { [contaminantId: string]: number };
  temperature: number;
  ph: number;
}

export interface MonitoringWell {
  id: string;
  name: string;
  location: Vector3D;
  screenInterval: { top: number; bottom: number };
  measurements: Measurement[];
}

export type SimulationStatus =
  | 'pending'
  | 'preprocessing'
  | 'meshing'
  | 'flow_calculating'
  | 'transport_calculating'
  | 'risk_assessing'
  | 'warning_review'
  | 'scheme_optimizing'
  | 're_calculating'
  | 'engineer_verifying'
  | 'supervisor_approving'
  | 'completed'
  | 'error'
  | 'rollback'
  | 'paused';

export interface SimulationConfig {
  gridResolution: { x: number; y: number; z: number };
  simulationPeriod: { start: string; end: string };
  timeStep: number;
  flowModel: 'richards' | 'modflow';
  transportModel: 'mt3dms' | 'mt3d';
  dispersionCoefficient: number;
  molecularDiffusion: number;
  qualityBalanceThreshold: number;
  convergenceCriteria: number;
  maxIterations: number;
}

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  details?: any;
}

export interface SimulationProgress {
  currentStep: number;
  totalSteps: number;
  percentComplete: number;
  currentPhase: string;
  estimatedTimeRemaining: number;
  logs: LogEntry[];
}

export interface ExtractionWell {
  id: string;
  name: string;
  location: Vector3D;
  pumpingRate: number;
  screenInterval: { top: number; bottom: number };
}

export interface InjectionWell {
  id: string;
  name: string;
  location: Vector3D;
  injectionRate: number;
  waterQuality: string;
}

export interface TreatmentFacility {
  id: string;
  name: string;
  type: string;
  capacity: number;
  efficiency: number;
}

export interface SchemeMetrics {
  contaminantReduction: { [key: string]: number };
  massExtracted: number;
  plumeAreaReduction: number;
  concentrationPeakReduction: number;
  complianceTime: number;
  costPerKgRemoved: number;
}

export interface RemediationScheme {
  id: string;
  taskId: string;
  name: string;
  version: number;
  extractionWells: ExtractionWell[];
  injectionWells: InjectionWell[];
  treatmentFacilities: TreatmentFacility[];
  estimatedDuration: number;
  estimatedCost: number;
  metrics: SchemeMetrics;
  isOptimal: boolean;
  createdAt: string;
}

export interface SimulationTask {
  id: string;
  name: string;
  status: SimulationStatus;
  siteParamsId: string;
  pollutionSources: string[];
  monitoringWells: string[];
  config: SimulationConfig;
  progress: SimulationProgress;
  warnings: Warning[];
  results: SimulationResult | null;
  approval: ApprovalRecord | null;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
}

export interface PerformanceMetrics {
  date: string;
  simulationCompletionRate: number;
  averageWarningResponseTime: number;
  schemeConvergenceCount: number;
  qualityErrorRate: number;
  totalSimulations: number;
  completedSimulations: number;
  warningsCount: number;
  averageOptimizationIterations: number;
}

export interface ApiEndpoints {
  POST_AUTH_LOGIN: '/api/auth/login';
  POST_AUTH_LOGOUT: '/api/auth/logout';
  GET_AUTH_USER: '/api/auth/user';

  POST_SITE_CREATE: '/api/sites';
  GET_SITE_LIST: '/api/sites';
  GET_SITE_DETAIL: '/api/sites/:id';
  PUT_SITE_UPDATE: '/api/sites/:id';
  DELETE_SITE: '/api/sites/:id';

  POST_SOURCE_CREATE: '/api/sources';
  GET_SOURCE_LIST: '/api/sources';
  GET_SOURCE_DETAIL: '/api/sources/:id';
  PUT_SOURCE_UPDATE: '/api/sources/:id';
  DELETE_SOURCE: '/api/sources/:id';

  POST_WELL_CREATE: '/api/wells';
  GET_WELL_LIST: '/api/wells';
  GET_WELL_DETAIL: '/api/wells/:id';
  PUT_WELL_UPDATE: '/api/wells/:id';
  DELETE_WELL: '/api/wells/:id';
  POST_WELL_IMPORT: '/api/wells/import';

  POST_SIMULATION_CREATE: '/api/simulations';
  GET_SIMULATION_LIST: '/api/simulations';
  GET_SIMULATION_DETAIL: '/api/simulations/:id';
  PUT_SIMULATION_CONFIG: '/api/simulations/:id/config';
  POST_SIMULATION_START: '/api/simulations/:id/start';
  POST_SIMULATION_PAUSE: '/api/simulations/:id/pause';
  POST_SIMULATION_ROLLBACK: '/api/simulations/:id/rollback';
  POST_SIMULATION_VERIFY: '/api/simulations/:id/verify';
  POST_SIMULATION_APPROVE: '/api/simulations/:id/approve';
  GET_SIMULATION_PROGRESS: '/api/simulations/:id/progress';
  GET_SIMULATION_RESULTS: '/api/simulations/:id/results';
  GET_SIMULATION_LOGS: '/api/simulations/:id/logs';

  GET_WARNING_LIST: '/api/warnings';
  PUT_WARNING_REVIEW: '/api/warnings/:id/review';

  GET_SCHEME_LIST: '/api/schemes';
  GET_SCHEME_DETAIL: '/api/schemes/:id';
  POST_SCHEME_OPTIMIZE: '/api/schemes/optimize';
  GET_SCHEME_COMPARE: '/api/schemes/compare';

  POST_REPORT_GENERATE: '/api/reports/generate';
  GET_REPORT_LIST: '/api/reports';
  GET_REPORT_DOWNLOAD: '/api/reports/:id/download';

  GET_RECOMMENDATION_WELLS: '/api/recommendations/wells';
  GET_RECOMMENDATION_PARAMS: '/api/recommendations/params';

  GET_QUALITY_STATUS: '/api/quality/status';
  GET_QUALITY_ERRORS: '/api/quality/errors';
  POST_QUALITY_RESUME: '/api/quality/resume';

  GET_PERFORMANCE_METRICS: '/api/performance/metrics';
  GET_PERFORMANCE_TRENDS: '/api/performance/trends';

  GET_EXPORT_DATA: '/api/export/data';
  POST_EXPORT_CONFIG: '/api/export/config';
}

export type {
  Vector3D,
  GridInfo,
  Streamline,
  IsoSurface,
  SensitivePoint,
  ExposurePathway,
  TimeSeriesPoint,
  FlowFieldData,
  ConcentrationData,
  MassBalanceReport,
  HealthRisk,
  EcologicalRisk,
  RiskAssessment,
  SimulationResult,
} from './visualization.types';

export type { Warning } from './warning.types';

export type { ApprovalStep, ApprovalRecord } from './approval.types';
