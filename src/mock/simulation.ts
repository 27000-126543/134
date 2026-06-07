import type {
  SimulationTask,
  SimulationStatus,
  SimulationConfig,
  SimulationProgress,
  SimulationResult,
  RemediationScheme,
  LogEntry,
  FlowFieldData,
  ConcentrationData,
  MassBalanceReport,
  RiskAssessment,
  Vector3D,
  GridInfo,
  Streamline,
  TimeSeriesPoint,
  QualityErrorLog,
  QualityStatus,
  ApiResponse,
  PaginatedResponse,
} from '../types';

const generateGridData = (dim: { x: number; y: number; z: number }, base: number, variance: number): number[][][] => {
  const data: number[][][] = [];
  for (let i = 0; i < dim.x; i++) {
    data[i] = [];
    for (let j = 0; j < dim.y; j++) {
      data[i][j] = [];
      for (let k = 0; k < dim.z; k++) {
        const distance = Math.sqrt(
          Math.pow(i - dim.x / 2, 2) + Math.pow(j - dim.y / 2, 2) + Math.pow(k - dim.z / 2, 2)
        );
        data[i][j][k] = Math.max(0, base + (Math.random() - 0.5) * variance - distance * 0.1);
      }
    }
  }
  return data;
};

const generateVelocityData = (dim: { x: number; y: number; z: number }): Vector3D[][][] => {
  const data: Vector3D[][][] = [];
  for (let i = 0; i < dim.x; i++) {
    data[i] = [];
    for (let j = 0; j < dim.y; j++) {
      data[i][j] = [];
      for (let k = 0; k < dim.z; k++) {
        data[i][j][k] = {
          x: (Math.random() - 0.5) * 0.5 + (i - dim.x / 2) * 0.01,
          y: (Math.random() - 0.5) * 0.5 + (j - dim.y / 2) * 0.01,
          z: (Math.random() - 0.5) * 0.1,
        };
      }
    }
  }
  return data;
};

const defaultConfig: SimulationConfig = {
  gridResolution: { x: 50, y: 50, z: 10 },
  simulationPeriod: { start: '2024-01-01', end: '2029-12-31' },
  timeStep: 30,
  flowModel: 'modflow',
  transportModel: 'mt3dms',
  dispersionCoefficient: 10.0,
  molecularDiffusion: 1e-9,
  qualityBalanceThreshold: 0.01,
  convergenceCriteria: 1e-6,
  maxIterations: 1000,
};

const simulationStatusLabels: Record<SimulationStatus, string> = {
  pending: '待开始',
  preprocessing: '数据预处理',
  meshing: '网格生成',
  flow_calculating: '流场计算',
  transport_calculating: '溶质运移计算',
  risk_assessing: '风险评估',
  warning_review: '预警复核',
  scheme_optimizing: '方案优化',
  re_calculating: '重新计算',
  engineer_verifying: '工程师审核',
  supervisor_approving: '监理审批',
  completed: '已完成',
  error: '计算错误',
  rollback: '回退中',
  paused: '已暂停',
};

export const mockSimulationTasks: SimulationTask[] = [
  {
    id: 'sim-001',
    name: '化工园区A区地下水污染模拟',
    status: 'warning_review',
    siteParamsId: 'site-001',
    pollutionSources: ['source-001', 'source-002'],
    monitoringWells: ['well-001', 'well-002', 'well-003'],
    config: { ...defaultConfig },
    progress: {
      currentStep: 120,
      totalSteps: 180,
      percentComplete: 66.7,
      currentPhase: '预警复核',
      estimatedTimeRemaining: 3600,
      logs: [
        { timestamp: '2024-06-15T08:00:00Z', level: 'info', message: '开始数据预处理' },
        { timestamp: '2024-06-15T08:15:00Z', level: 'info', message: '数据预处理完成' },
        { timestamp: '2024-06-15T08:16:00Z', level: 'info', message: '开始网格生成' },
        { timestamp: '2024-06-15T08:45:00Z', level: 'info', message: '网格生成完成，单元数: 25,000' },
        { timestamp: '2024-06-15T08:46:00Z', level: 'info', message: '开始流场计算' },
        { timestamp: '2024-06-15T10:30:00Z', level: 'info', message: '流场计算完成' },
        { timestamp: '2024-06-15T10:31:00Z', level: 'info', message: '开始溶质运移计算' },
        { timestamp: '2024-06-15T12:00:00Z', level: 'warning', message: '检测到三氯乙烯浓度超标预警' },
        { timestamp: '2024-06-15T14:00:00Z', level: 'info', message: '溶质运移计算完成，等待预警复核' },
      ],
    },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-06-14T10:00:00Z',
    createdBy: 'user-002',
    updatedAt: '2024-06-15T14:00:00Z',
  },
  {
    id: 'sim-002',
    name: '居住区B地块污染评估',
    status: 'completed',
    siteParamsId: 'site-002',
    pollutionSources: ['source-003'],
    monitoringWells: ['well-004', 'well-005'],
    config: {
      ...defaultConfig,
      gridResolution: { x: 40, y: 40, z: 8 },
      simulationPeriod: { start: '2024-01-01', end: '2034-12-31' },
    },
    progress: {
      currentStep: 120,
      totalSteps: 120,
      percentComplete: 100,
      currentPhase: '已完成',
      estimatedTimeRemaining: 0,
      logs: [
        { timestamp: '2024-06-13T09:00:00Z', level: 'info', message: '开始数据预处理' },
        { timestamp: '2024-06-13T09:10:00Z', level: 'info', message: '数据预处理完成' },
        { timestamp: '2024-06-13T09:11:00Z', level: 'info', message: '开始网格生成' },
        { timestamp: '2024-06-13T09:35:00Z', level: 'info', message: '网格生成完成，单元数: 12,800' },
        { timestamp: '2024-06-13T09:36:00Z', level: 'info', message: '开始流场计算' },
        { timestamp: '2024-06-13T11:00:00Z', level: 'info', message: '流场计算完成' },
        { timestamp: '2024-06-13T11:01:00Z', level: 'info', message: '开始溶质运移计算' },
        { timestamp: '2024-06-13T14:00:00Z', level: 'info', message: '溶质运移计算完成' },
        { timestamp: '2024-06-13T14:01:00Z', level: 'info', message: '开始风险评估' },
        { timestamp: '2024-06-13T14:30:00Z', level: 'info', message: '风险评估完成' },
        { timestamp: '2024-06-13T14:31:00Z', level: 'info', message: '开始工程师审核' },
        { timestamp: '2024-06-14T09:00:00Z', level: 'info', message: '工程师审核通过' },
        { timestamp: '2024-06-14T09:01:00Z', level: 'info', message: '开始监理审批' },
        { timestamp: '2024-06-14T15:00:00Z', level: 'info', message: '监理审批通过' },
        { timestamp: '2024-06-14T15:00:00Z', level: 'info', message: '模拟任务完成' },
      ],
    },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-06-12T16:00:00Z',
    createdBy: 'user-002',
    updatedAt: '2024-06-14T15:00:00Z',
  },
  {
    id: 'sim-003',
    name: '工业遗址C区修复方案',
    status: 'engineer_verifying',
    siteParamsId: 'site-003',
    pollutionSources: ['source-004', 'source-005'],
    monitoringWells: ['well-006', 'well-007', 'well-008', 'well-009'],
    config: {
      ...defaultConfig,
      flowModel: 'richards',
      transportModel: 'mt3d',
      qualityBalanceThreshold: 0.005,
    },
    progress: {
      currentStep: 150,
      totalSteps: 180,
      percentComplete: 83.3,
      currentPhase: '工程师审核',
      estimatedTimeRemaining: 7200,
      logs: [
        { timestamp: '2024-06-10T08:00:00Z', level: 'info', message: '开始数据预处理' },
        { timestamp: '2024-06-10T08:20:00Z', level: 'info', message: '数据预处理完成' },
        { timestamp: '2024-06-10T08:21:00Z', level: 'info', message: '开始网格生成' },
        { timestamp: '2024-06-10T09:00:00Z', level: 'info', message: '网格生成完成，单元数: 30,000' },
        { timestamp: '2024-06-10T09:01:00Z', level: 'info', message: '开始流场计算' },
        { timestamp: '2024-06-11T11:00:00Z', level: 'info', message: '流场计算完成' },
        { timestamp: '2024-06-11T11:01:00Z', level: 'info', message: '开始溶质运移计算' },
        { timestamp: '2024-06-12T16:00:00Z', level: 'warning', message: '检测到苯浓度超标预警' },
        { timestamp: '2024-06-12T16:30:00Z', level: 'info', message: '预警已复核，继续计算' },
        { timestamp: '2024-06-13T08:00:00Z', level: 'info', message: '开始风险评估' },
        { timestamp: '2024-06-13T10:00:00Z', level: 'info', message: '风险评估完成' },
        { timestamp: '2024-06-13T10:01:00Z', level: 'info', message: '开始方案优化' },
        { timestamp: '2024-06-14T14:00:00Z', level: 'info', message: '方案优化完成，生成3套对比方案' },
        { timestamp: '2024-06-14T14:30:00Z', level: 'info', message: '提交工程师审核' },
      ],
    },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-06-09T16:00:00Z',
    createdBy: 'user-003',
    updatedAt: '2024-06-14T14:30:00Z',
  },
  {
    id: 'sim-004',
    name: '农田D区农药残留迁移模拟',
    status: 'flow_calculating',
    siteParamsId: 'site-004',
    pollutionSources: ['source-006'],
    monitoringWells: ['well-010', 'well-011'],
    config: {
      ...defaultConfig,
      gridResolution: { x: 60, y: 60, z: 6 },
      timeStep: 15,
    },
    progress: {
      currentStep: 45,
      totalSteps: 180,
      percentComplete: 25.0,
      currentPhase: '流场计算',
      estimatedTimeRemaining: 14400,
      logs: [
        { timestamp: '2024-06-15T06:00:00Z', level: 'info', message: '开始数据预处理' },
        { timestamp: '2024-06-15T06:12:00Z', level: 'info', message: '数据预处理完成' },
        { timestamp: '2024-06-15T06:13:00Z', level: 'info', message: '开始网格生成' },
        { timestamp: '2024-06-15T06:45:00Z', level: 'info', message: '网格生成完成，单元数: 21,600' },
        { timestamp: '2024-06-15T06:46:00Z', level: 'info', message: '开始流场计算' },
        { timestamp: '2024-06-15T08:00:00Z', level: 'info', message: '流场计算迭代 300/1000' },
      ],
    },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-06-14T22:00:00Z',
    createdBy: 'user-003',
    updatedAt: '2024-06-15T08:00:00Z',
  },
  {
    id: 'sim-005',
    name: '加油站E区油库渗漏评估',
    status: 'completed',
    siteParamsId: 'site-005',
    pollutionSources: ['source-007'],
    monitoringWells: ['well-012', 'well-013', 'well-014'],
    config: { ...defaultConfig },
    progress: {
      currentStep: 180,
      totalSteps: 180,
      percentComplete: 100,
      currentPhase: '已完成',
      estimatedTimeRemaining: 0,
      logs: [
        { timestamp: '2024-06-01T09:00:00Z', level: 'info', message: '开始数据预处理' },
        { timestamp: '2024-06-01T09:08:00Z', level: 'info', message: '数据预处理完成' },
        { timestamp: '2024-06-01T09:09:00Z', level: 'info', message: '开始网格生成' },
        { timestamp: '2024-06-01T09:30:00Z', level: 'info', message: '网格生成完成' },
        { timestamp: '2024-06-01T09:31:00Z', level: 'info', message: '开始流场计算' },
        { timestamp: '2024-06-02T10:00:00Z', level: 'info', message: '流场计算完成' },
        { timestamp: '2024-06-02T10:01:00Z', level: 'info', message: '开始溶质运移计算' },
        { timestamp: '2024-06-03T15:00:00Z', level: 'warning', message: '检测到汽油烃浓度超标' },
        { timestamp: '2024-06-03T16:00:00Z', level: 'info', message: '预警已复核，继续后续步骤' },
        { timestamp: '2024-06-04T08:00:00Z', level: 'info', message: '模拟任务完成' },
      ],
    },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-05-31T18:00:00Z',
    createdBy: 'user-002',
    updatedAt: '2024-06-04T08:00:00Z',
  },
  {
    id: 'sim-006',
    name: '垃圾填埋场F区渗滤液扩散模拟',
    status: 'error',
    siteParamsId: 'site-006',
    pollutionSources: ['source-008'],
    monitoringWells: ['well-015'],
    config: { ...defaultConfig },
    progress: {
      currentStep: 78,
      totalSteps: 180,
      percentComplete: 43.3,
      currentPhase: '计算错误',
      estimatedTimeRemaining: 0,
      logs: [
        { timestamp: '2024-06-12T10:00:00Z', level: 'info', message: '开始数据预处理' },
        { timestamp: '2024-06-12T10:18:00Z', level: 'info', message: '数据预处理完成' },
        { timestamp: '2024-06-12T10:19:00Z', level: 'info', message: '开始网格生成' },
        { timestamp: '2024-06-12T10:50:00Z', level: 'info', message: '网格生成完成' },
        { timestamp: '2024-06-12T10:51:00Z', level: 'info', message: '开始流场计算' },
        { timestamp: '2024-06-13T14:00:00Z', level: 'error', message: '数值求解器收敛失败，迭代500次未达到收敛标准' },
      ],
    },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-06-12T09:00:00Z',
    createdBy: 'user-002',
    updatedAt: '2024-06-13T14:00:00Z',
  },
  {
    id: 'sim-007',
    name: '新城区G区地下水环境背景调查',
    status: 'pending',
    siteParamsId: 'site-007',
    pollutionSources: [],
    monitoringWells: ['well-016', 'well-017', 'well-018'],
    config: {
      ...defaultConfig,
      simulationPeriod: { start: '2024-01-01', end: '2024-12-31' },
    },
    progress: {
      currentStep: 0,
      totalSteps: 180,
      percentComplete: 0,
      currentPhase: '待开始',
      estimatedTimeRemaining: 28800,
      logs: [
        { timestamp: '2024-06-15T09:00:00Z', level: 'info', message: '任务已创建，等待开始' },
      ],
    },
    warnings: [],
    results: null,
    approval: null,
    createdAt: '2024-06-15T09:00:00Z',
    createdBy: 'user-003',
    updatedAt: '2024-06-15T09:00:00Z',
  },
];

export function generateMockResult(taskId: string): SimulationResult {
  const dim = { x: 50, y: 50, z: 10 };
  const grid: GridInfo = {
    dimensions: dim,
    origin: { x: 0, y: 0, z: -30 },
    spacing: { dx: 10, dy: 10, dz: 3 },
  };

  const flowField: FlowFieldData = {
    grid,
    headData: generateGridData(dim, 50, 10),
    velocityData: generateVelocityData(dim),
    streamlines: Array.from({ length: 20 }, (_, i) => ({
      id: `sl-${i}`,
      points: Array.from({ length: 50 }, (_, j) => ({
        x: 100 + j * 5 + Math.random() * 10,
        y: 100 + Math.sin(j * 0.3) * 30,
        z: -15 + Math.random() * 10,
      })),
      velocity: 0.1 + Math.random() * 0.5,
      travelTime: 365 + Math.random() * 1095,
    })),
  };

  const timeSteps = Array.from({ length: 24 }, (_, i) => {
    const date = new Date('2024-01-01');
    date.setMonth(date.getMonth() + i * 3);
    return date.toISOString().split('T')[0];
  });

  const concentrationData: ConcentrationData = {
    grid,
    contaminantData: {
      'cont-001': generateGridData(dim, 5, 3),
      'cont-002': generateGridData(dim, 2, 1),
    },
    timeSteps,
    isoSurfaces: Array.from({ length: 3 }, (_, i) => ({
      id: `iso-${i}`,
      contaminantId: 'cont-001',
      level: 1 + i * 2,
      vertices: Array.from({ length: 1000 }, () => Math.random() * 500),
      faces: Array.from({ length: 600 }, () => Math.floor(Math.random() * 300)),
      timeStep: i * 8,
    })),
  };

  const massBalance: MassBalanceReport = {
    totalInflow: 1250.5,
    totalOutflow: 1248.2,
    massIn: 45.8,
    massOut: 44.2,
    massStored: 1.5,
    errorPercentage: 0.002,
    isWithinThreshold: true,
  };

  const riskAssessment: RiskAssessment = {
    overallRisk: 'high',
    healthRisk: {
      carcinogenicRisk: 1.2e-5,
      nonCarcinogenicRisk: 0.85,
      exposurePathways: [
        { id: 'ep-001', name: '饮用地下水', type: 'ingestion', exposureConcentration: 0.05, intakeRate: 2.0, exposureDuration: 30, risk: 1.2e-5 },
        { id: 'ep-002', name: '皮肤接触', type: 'dermal', exposureConcentration: 0.03, intakeRate: 0.5, exposureDuration: 30, risk: 3.5e-6 },
        { id: 'ep-003', name: '挥发吸入', type: 'inhalation', exposureConcentration: 0.002, intakeRate: 20.0, exposureDuration: 30, risk: 8.2e-7 },
      ],
    },
    ecologicalRisk: {
      riskQuotient: 2.3,
      affectedSpecies: ['鲫鱼', '田螺', '水蚤', '芦苇'],
      habitatImpact: '水生生态系统中度受损，底栖生物群落结构发生改变',
    },
    sensitivePoints: [
      { id: 'sp-001', name: '东河取水口', type: 'water_source', location: { x: 450, y: 250, z: -10 }, riskLevel: 'critical' },
      { id: 'sp-002', name: '阳光社区', type: 'residential', location: { x: 300, y: 150, z: 0 }, riskLevel: 'high' },
      { id: 'sp-003', name: '生态保护区', type: 'ecological', location: { x: 150, y: 400, z: -5 }, riskLevel: 'medium' },
      { id: 'sp-004', name: '第一小学', type: 'residential', location: { x: 200, y: 100, z: 0 }, riskLevel: 'high' },
    ],
    riskHeatmap: Array.from({ length: 50 }, () => Array.from({ length: 50 }, () => Math.random())),
    probabilityMap: Array.from({ length: 50 }, () => Array.from({ length: 50 }, () => Math.random() * 0.8)),
  };

  const timeSeriesData: TimeSeriesPoint[][] = Array.from({ length: 4 }, (_, wellIdx) =>
    Array.from({ length: 24 }, (_, stepIdx) => ({
      timestamp: timeSteps[stepIdx],
      value: 0.5 + Math.sin(stepIdx * 0.3 + wellIdx) * 0.3 + Math.random() * 0.2 + stepIdx * 0.02,
      location: { x: 100 + wellIdx * 100, y: 200 + wellIdx * 50, z: -15 },
    }))
  );

  return {
    id: `result-${taskId}`,
    taskId,
    flowField,
    concentrationData,
    massBalance,
    riskAssessment,
    timeSeriesData,
    createdAt: '2024-06-14T15:00:00Z',
  };
}

export const mockSchemes: RemediationScheme[] = [
  {
    id: 'scheme-001',
    taskId: 'sim-003',
    name: '原位抽出处理方案（优化版）',
    version: 3,
    extractionWells: [
      { id: 'ew-001', name: '抽水井EW-01', location: { x: 200, y: 200, z: -20 }, pumpingRate: 500, screenInterval: { top: -15, bottom: -25 } },
      { id: 'ew-002', name: '抽水井EW-02', location: { x: 250, y: 180, z: -20 }, pumpingRate: 400, screenInterval: { top: -15, bottom: -25 } },
      { id: 'ew-003', name: '抽水井EW-03', location: { x: 180, y: 230, z: -18 }, pumpingRate: 350, screenInterval: { top: -12, bottom: -22 } },
    ],
    injectionWells: [
      { id: 'iw-001', name: '注水井IW-01', location: { x: 350, y: 250, z: -15 }, injectionRate: 300, waterQuality: '达标处理水' },
      { id: 'iw-002', name: '注水井IW-02', location: { x: 100, y: 150, z: -15 }, injectionRate: 250, waterQuality: '达标处理水' },
    ],
    treatmentFacilities: [
      { id: 'tf-001', name: '活性炭吸附塔', type: 'activated_carbon', capacity: 800, efficiency: 0.95 },
      { id: 'tf-002', name: '高级氧化装置', type: 'aop', capacity: 800, efficiency: 0.90 },
    ],
    estimatedDuration: 1095,
    estimatedCost: 8500000,
    metrics: {
      contaminantReduction: { '苯': 0.95, '三氯乙烯': 0.92, '甲苯': 0.96 },
      massExtracted: 12500,
      plumeAreaReduction: 0.88,
      concentrationPeakReduction: 0.94,
      complianceTime: 912,
      costPerKgRemoved: 680,
    },
    isOptimal: true,
    createdAt: '2024-06-14T14:00:00Z',
  },
  {
    id: 'scheme-002',
    taskId: 'sim-003',
    name: '原位抽出处理方案（保守版）',
    version: 2,
    extractionWells: [
      { id: 'ew-004', name: '抽水井EW-04', location: { x: 200, y: 200, z: -20 }, pumpingRate: 600, screenInterval: { top: -10, bottom: -30 } },
      { id: 'ew-005', name: '抽水井EW-05', location: { x: 280, y: 200, z: -20 }, pumpingRate: 500, screenInterval: { top: -10, bottom: -30 } },
    ],
    injectionWells: [
      { id: 'iw-003', name: '注水井IW-03', location: { x: 380, y: 200, z: -15 }, injectionRate: 400, waterQuality: '达标处理水' },
    ],
    treatmentFacilities: [
      { id: 'tf-003', name: '活性炭吸附塔', type: 'activated_carbon', capacity: 1000, efficiency: 0.95 },
      { id: 'tf-004', name: '生物处理池', type: 'bioremediation', capacity: 1000, efficiency: 0.85 },
    ],
    estimatedDuration: 1460,
    estimatedCost: 12000000,
    metrics: {
      contaminantReduction: { '苯': 0.98, '三氯乙烯': 0.96, '甲苯': 0.98 },
      massExtracted: 15200,
      plumeAreaReduction: 0.95,
      concentrationPeakReduction: 0.97,
      complianceTime: 1277,
      costPerKgRemoved: 790,
    },
    isOptimal: false,
    createdAt: '2024-06-13T18:00:00Z',
  },
];

export const mockQualityErrorLogs: QualityErrorLog[] = [
  {
    id: 'qel-001',
    taskId: 'sim-006',
    errorPercentage: 0.015,
    threshold: 0.01,
    massIn: 125.8,
    massOut: 120.2,
    massStored: 4.2,
    calculationStep: 456,
    isConsecutive: true,
    consecutiveCount: 5,
    createdAt: '2024-06-13T13:30:00Z',
  },
  {
    id: 'qel-002',
    taskId: 'sim-006',
    errorPercentage: 0.012,
    threshold: 0.01,
    massIn: 126.2,
    massOut: 121.0,
    massStored: 4.5,
    calculationStep: 455,
    isConsecutive: true,
    consecutiveCount: 4,
    createdAt: '2024-06-13T13:28:00Z',
  },
];

export const mockQualityStatus: QualityStatus = {
  taskId: 'sim-006',
  isPaused: true,
  consecutiveErrorCount: 5,
  maxConsecutiveErrors: 5,
  lastErrorPercentage: 0.015,
  isWithinThreshold: false,
  pauseReason: '连续5次质量平衡误差超过阈值(1%)，系统已自动暂停',
  pausedAt: '2024-06-13T13:30:00Z',
};

export const mockSimulationStatusLabels = simulationStatusLabels;

export function mockGetSimulationList(
  page: number = 1,
  pageSize: number = 10,
  status?: SimulationStatus
): PaginatedResponse<SimulationTask> {
  let items = [...mockSimulationTasks];
  if (status) {
    items = items.filter(t => t.status === status);
  }
  const total = items.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    items: items.slice(start, end),
    total,
    page,
    pageSize,
  };
}

export function mockGetSimulationDetail(taskId: string): SimulationTask | undefined {
  return mockSimulationTasks.find(t => t.id === taskId);
}

export function mockGetSimulationResult(taskId: string): SimulationResult | null {
  const task = mockSimulationTasks.find(t => t.id === taskId);
  if (task && task.status === 'completed') {
    return generateMockResult(taskId);
  }
  return null;
}

export function mockGetSimulationProgress(taskId: string): SimulationProgress | undefined {
  const task = mockSimulationTasks.find(t => t.id === taskId);
  return task?.progress;
}

export function mockGetSimulationLogs(taskId: string): LogEntry[] {
  const task = mockSimulationTasks.find(t => t.id === taskId);
  return task?.progress.logs || [];
}

export function mockGetSchemes(taskId?: string): RemediationScheme[] {
  if (taskId) {
    return mockSchemes.filter(s => s.taskId === taskId);
  }
  return mockSchemes;
}

export function mockGetQualityErrors(taskId: string): QualityErrorLog[] {
  return mockQualityErrorLogs.filter(e => e.taskId === taskId);
}

export function mockGetQualityStatus(taskId: string): QualityStatus | undefined {
  if (mockQualityStatus.taskId === taskId) {
    return mockQualityStatus;
  }
  const task = mockSimulationTasks.find(t => t.id === taskId);
  if (task) {
    return {
      taskId,
      isPaused: false,
      consecutiveErrorCount: 0,
      maxConsecutiveErrors: 5,
      lastErrorPercentage: 0.002,
      isWithinThreshold: true,
    };
  }
  return undefined;
}

export function mockCreateApiResponse<T>(data: T, message: string = 'success'): ApiResponse<T> {
  return {
    code: 200,
    message,
    data,
    timestamp: Date.now(),
  };
}
