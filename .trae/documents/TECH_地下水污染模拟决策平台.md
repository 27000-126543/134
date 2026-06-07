## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (Frontend)"
        A1["React SPA"]
        A2["路由管理 (React Router)"]
        A3["状态管理 (Zustand)"]
        A4["UI组件库 (Ant Design + 自定义)"]
        A5["可视化引擎 (ECharts + Three.js)"]
        A6["3D场景 (@react-three/fiber)"]
    end
    
    subgraph "服务层 (Services)"
        B1["模拟计算服务"]
        B2["数据预处理服务"]
        B3["网格生成服务"]
        B4["预警引擎服务"]
        B5["优化算法服务"]
        B6["报告生成服务"]
        B7["审批工作流服务"]
        B8["通知推送服务"]
    end
    
    subgraph "数据层 (Data)"
        C1["模拟结果库 (PostgreSQL + PostGIS)"]
        C2["业务数据库 (PostgreSQL)"]
        C3["文件存储 (对象存储)"]
        C4["缓存层 (Redis)"]
        C5["时序数据库 (InfluxDB)"]
    end
    
    subgraph "外部服务 (External)"
        D1["PDF生成服务"]
        D2["消息通知 (邮件/短信)"]
        D3["并行计算集群"]
        D4["单点登录系统"]
    end
    
    A1 --> B1
    A1 --> B2
    A1 --> B3
    A1 --> B4
    A1 --> B5
    A1 --> B6
    A1 --> B7
    A1 --> B8
    
    B1 --> C1
    B1 --> C4
    B2 --> C2
    B3 --> C3
    B4 --> C5
    B5 --> C2
    B6 --> D1
    B7 --> C2
    B8 --> D2
    
    B1 --> D3
    A1 --> D4
```

## 2. 技术描述

### 2.1 前端技术栈
- **框架**: React@18 + TypeScript@5
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3 + CSS Modules
- **状态管理**: Zustand@4 (轻量级状态管理)
- **路由管理**: React Router@6
- **UI组件**: Ant Design@5 + 自定义业务组件
- **数据可视化**: ECharts@5 + @antv/g2
- **三维引擎**: Three.js@0.160 + @react-three/fiber@8 + @react-three/drei@9
- **后处理**: @react-three/postprocessing@2
- **数据校验**: Zod@3
- **HTTP客户端**: Axios@1 + React Query@5
- **表单处理**: React Hook Form@7
- **动画库**: Framer Motion@10
- **日期处理**: Day.js@1
- **PDF预览**: @react-pdf/renderer@3

### 2.2 后端技术栈 (可选集成)
- **框架**: Express@4 或 NestJS@10
- **语言**: TypeScript
- **ORM**: Prisma@5
- **数据库**: PostgreSQL@15 + PostGIS@3
- **缓存**: Redis@7
- **消息队列**: RabbitMQ@3
- **任务调度**: Bull@4
- **认证**: JWT + OAuth2.0

### 2.3 核心算法模块
- **数值模拟**: MODFLOW仿真算法前端实现 (WebAssembly)
- **溶质运移**: MT3DMS迁移模型
- **网格生成**: 自适应四面体网格剖分
- **优化算法**: 遗传算法 + 粒子群优化 (抽水方案优化)
- **机器学习**: TensorFlow.js (智能推荐引擎)

## 3. 路由定义

| 路由路径 | 页面名称 | 权限要求 | 说明 |
|----------|----------|----------|------|
| /login | 登录页 | 公开 | 用户认证入口 |
| /dashboard | 仪表盘 | 登录用户 | 系统概览与快捷操作 |
| /data/upload | 数据上传页 | 工程师以上 | 场地数据上传与预处理 |
| /data/list | 数据列表页 | 登录用户 | 已上传数据管理 |
| /simulation/list | 任务列表页 | 登录用户 | 模拟任务管理 |
| /simulation/create | 创建任务页 | 工程师以上 | 新建模拟任务配置 |
| /simulation/:id/config | 模拟配置页 | 工程师以上 | 任务参数配置 |
| /simulation/:id/visualization | 三维可视化页 | 登录用户 | 模拟结果三维展示 |
| /warning/center | 预警中心页 | 专家以上 | 预警管理与复核 |
| /optimization/scheme | 方案优化页 | 专家以上 | 抽水-处理方案优化 |
| /risk/assessment | 风险评估页 | 登录用户 | 风险分析与热力图 |
| /approval/center | 审批中心页 | 监理以上 | 两级审批流程 |
| /report/generate | 报告生成页 | 登录用户 | 综合报告生成导出 |
| /recommendation/monitoring | 监测推荐页 | 工程师以上 | 监测井智能推荐 |
| /quality/control | 质量监控页 | 首席科学家 | 质量平衡与异常处理 |
| /performance/dashboard | 性能看板页 | 管理员以上 | KPI统计与分析 |
| /system/settings | 系统设置页 | 管理员 | 用户权限与系统配置 |
| /profile | 个人中心页 | 登录用户 | 个人信息与通知设置 |

## 4. API 接口定义 (TypeScript 类型)

```typescript
// 通用响应类型
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

// 分页响应
interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// 场地参数类型
interface SiteParams {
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

interface AquiferLayer {
  id: string;
  name: string;
  thickness: number;
  hydraulicConductivity: number;
  porosity: number;
  specificYield: number;
  lithology: string;
}

// 污染源类型
interface PollutionSource {
  id: string;
  name: string;
  type: 'point' | 'non-point' | 'line';
  location: { x: number; y: number; z: number };
  contaminants: Contaminant[];
  startDate: string;
  endDate: string;
  activity: boolean;
}

interface Contaminant {
  id: string;
  name: string;
  casNumber: string;
  initialConcentration: number;
  solubility: number;
  density: number;
  decayRate: number;
  threshold: number; // 饮用水标准阈值
}

// 监测井数据
interface MonitoringWell {
  id: string;
  name: string;
  location: { x: number; y: number; z: number };
  screenInterval: { top: number; bottom: number };
  measurements: Measurement[];
}

interface Measurement {
  timestamp: string;
  waterLevel: number;
  concentrations: { [contaminantId: string]: number };
  temperature: number;
  ph: number;
}

// 模拟任务类型
interface SimulationTask {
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

type SimulationStatus = 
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
  | 'rollback';

interface SimulationConfig {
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

interface SimulationProgress {
  currentStep: number;
  totalSteps: number;
  percentComplete: number;
  currentPhase: string;
  estimatedTimeRemaining: number;
  logs: LogEntry[];
}

interface LogEntry {
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  details?: any;
}

// 预警类型
interface Warning {
  id: string;
  taskId: string;
  level: 'attention' | 'warning' | 'critical';
  contaminantId: string;
  contaminantName: string;
  concentration: number;
  threshold: number;
  location: { x: number; y: number; z: number };
  timestamp: string;
  status: 'pending' | 'reviewed' | 'ignored';
  reviewedBy?: string;
  reviewedAt?: string;
  reviewComment?: string;
}

// 治理方案类型
interface RemediationScheme {
  id: string;
  taskId: string;
  name: string;
  version: number;
  extractionWells: ExtractionWell[];
  injectionWells: InjectionWell[];
  treatmentFacilities: TreatmentFacility[];
  estimatedDuration: number; // 天
  estimatedCost: number;
  metrics: SchemeMetrics;
  isOptimal: boolean;
  createdAt: string;
}

interface ExtractionWell {
  id: string;
  name: string;
  location: { x: number; y: number; z: number };
  pumpingRate: number; // m³/d
  screenInterval: { top: number; bottom: number };
}

interface InjectionWell {
  id: string;
  name: string;
  location: { x: number; y: number; z: number };
  injectionRate: number;
  waterQuality: string;
}

interface TreatmentFacility {
  id: string;
  name: string;
  type: string;
  capacity: number;
  efficiency: number;
}

interface SchemeMetrics {
  contaminantReduction: { [key: string]: number };
  massExtracted: number;
  plumeAreaReduction: number;
  concentrationPeakReduction: number;
  complianceTime: number;
  costPerKgRemoved: number;
}

// 审批记录
interface ApprovalRecord {
  id: string;
  taskId: string;
  engineerVerification: ApprovalStep;
  supervisorApproval: ApprovalStep;
  status: 'pending' | 'engineer_approved' | 'rejected' | 'approved';
  notifiedToExecution: boolean;
  executionNotifiedAt?: string;
}

interface ApprovalStep {
  userId: string;
  userName: string;
  timestamp: string;
  status: 'approved' | 'rejected' | 'pending';
  comments: string;
  attachments?: string[];
}

// 模拟结果
interface SimulationResult {
  id: string;
  taskId: string;
  flowField: FlowFieldData;
  concentrationData: ConcentrationData;
  massBalance: MassBalanceReport;
  riskAssessment: RiskAssessment;
  timeSeriesData: TimeSeriesPoint[][];
  createdAt: string;
}

interface FlowFieldData {
  grid: GridInfo;
  headData: number[][][];
  velocityData: Vector3D[][][];
  streamlines: Streamline[];
}

interface ConcentrationData {
  grid: GridInfo;
  contaminantData: { [contaminantId: string]: number[][][] };
  timeSteps: string[];
  isoSurfaces: IsoSurface[];
}

interface MassBalanceReport {
  totalInflow: number;
  totalOutflow: number;
  massIn: number;
  massOut: number;
  massStored: number;
  errorPercentage: number;
  isWithinThreshold: boolean;
}

interface RiskAssessment {
  overallRisk: 'low' | 'medium' | 'high' | 'critical';
  healthRisk: HealthRisk;
  ecologicalRisk: EcologicalRisk;
  sensitivePoints: SensitivePoint[];
  riskHeatmap: number[][];
  probabilityMap: number[][];
}

interface HealthRisk {
  carcinogenicRisk: number;
  nonCarcinogenicRisk: number;
  exposurePathways: ExposurePathway[];
}

interface EcologicalRisk {
  riskQuotient: number;
  affectedSpecies: string[];
  habitatImpact: string;
}

// 性能统计
interface PerformanceMetrics {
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

// API 端点定义
interface ApiEndpoints {
  // 认证
  POST_AUTH_LOGIN: '/api/auth/login';
  POST_AUTH_LOGOUT: '/api/auth/logout';
  GET_AUTH_USER: '/api/auth/user';
  
  // 场地参数
  POST_SITE_CREATE: '/api/sites';
  GET_SITE_LIST: '/api/sites';
  GET_SITE_DETAIL: '/api/sites/:id';
  PUT_SITE_UPDATE: '/api/sites/:id';
  DELETE_SITE: '/api/sites/:id';
  
  // 污染源
  POST_SOURCE_CREATE: '/api/sources';
  GET_SOURCE_LIST: '/api/sources';
  GET_SOURCE_DETAIL: '/api/sources/:id';
  PUT_SOURCE_UPDATE: '/api/sources/:id';
  DELETE_SOURCE: '/api/sources/:id';
  
  // 监测井
  POST_WELL_CREATE: '/api/wells';
  GET_WELL_LIST: '/api/wells';
  GET_WELL_DETAIL: '/api/wells/:id';
  PUT_WELL_UPDATE: '/api/wells/:id';
  DELETE_WELL: '/api/wells/:id';
  POST_WELL_IMPORT: '/api/wells/import';
  
  // 模拟任务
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
  
  // 预警
  GET_WARNING_LIST: '/api/warnings';
  PUT_WARNING_REVIEW: '/api/warnings/:id/review';
  
  // 治理方案
  GET_SCHEME_LIST: '/api/schemes';
  GET_SCHEME_DETAIL: '/api/schemes/:id';
  POST_SCHEME_OPTIMIZE: '/api/schemes/optimize';
  GET_SCHEME_COMPARE: '/api/schemes/compare';
  
  // 报告
  POST_REPORT_GENERATE: '/api/reports/generate';
  GET_REPORT_LIST: '/api/reports';
  GET_REPORT_DOWNLOAD: '/api/reports/:id/download';
  
  // 智能推荐
  GET_RECOMMENDATION_WELLS: '/api/recommendations/wells';
  GET_RECOMMENDATION_PARAMS: '/api/recommendations/params';
  
  // 质量监控
  GET_QUALITY_STATUS: '/api/quality/status';
  GET_QUALITY_ERRORS: '/api/quality/errors';
  POST_QUALITY_RESUME: '/api/quality/resume';
  
  // 性能统计
  GET_PERFORMANCE_METRICS: '/api/performance/metrics';
  GET_PERFORMANCE_TRENDS: '/api/performance/trends';
  
  // 数据导出
  GET_EXPORT_DATA: '/api/export/data';
  POST_EXPORT_CONFIG: '/api/export/config';
}
```

## 5. 服务端架构图

```mermaid
graph TD
    subgraph "表现层 (Controller)"
        C1["AuthController"]
        C2["SiteController"]
        C3["SourceController"]
        C4["WellController"]
        C5["SimulationController"]
        C6["WarningController"]
        C7["SchemeController"]
        C8["ReportController"]
        C9["ApprovalController"]
        C10["QualityController"]
        C11["PerformanceController"]
    end
    
    subgraph "服务层 (Service)"
        S1["AuthService"]
        S2["SiteService"]
        S3["SourceService"]
        S4["WellService"]
        S5["SimulationService"]
        S6["NumericalSolverService"]
        S7["GridService"]
        S8["WarningService"]
        S9["OptimizationService"]
        S10["ReportService"]
        S11["ApprovalService"]
        S12["NotificationService"]
        S13["RecommendationService"]
        S14["QualityService"]
        S15["PerformanceService"]
    end
    
    subgraph "领域层 (Domain)"
        D1["Site 聚合根"]
        D2["PollutionSource 聚合根"]
        D3["MonitoringWell 聚合根"]
        D4["SimulationTask 聚合根"]
        D5["Warning 聚合根"]
        D6["RemediationScheme 聚合根"]
        D7["ApprovalRecord 聚合根"]
    end
    
    subgraph "基础设施层 (Infrastructure)"
        I1["数据库仓储 (Repository)"]
        I2["文件存储适配器"]
        I3["消息队列生产者"]
        I4["并行计算客户端"]
        I5["PDF生成客户端"]
        I6["缓存服务"]
        I7["日志服务"]
    end
    
    C1 --> S1
    C2 --> S2
    C3 --> S3
    C4 --> S4
    C5 --> S5
    C6 --> S8
    C7 --> S9
    C8 --> S10
    C9 --> S11
    C10 --> S14
    C11 --> S15
    
    S2 --> D1
    S3 --> D2
    S4 --> D3
    S5 --> D4
    S6 --> D4
    S7 --> D4
    S8 --> D5
    S9 --> D6
    S11 --> D7
    S13 --> D4
    
    S1 --> I1
    S2 --> I1
    S3 --> I1
    S4 --> I1
    S5 --> I1
    S5 --> I3
    S5 --> I4
    S6 --> I4
    S10 --> I5
    S12 --> I3
    S14 --> I6
    S15 --> I1
    
    D1 --> I1
    D2 --> I1
    D3 --> I1
    D4 --> I1
    D5 --> I1
    D6 --> I1
    D7 --> I1
```

## 6. 数据模型

### 6.1 实体关系图 (ER Diagram)

```mermaid
erDiagram
    USER ||--o{ SIMULATION_TASK : creates
    USER ||--o{ APPROVAL_RECORD : approves
    USER ||--o{ WARNING : reviews
    USER ||--o{ SITE_PARAMS : manages
    USER ||--o{ POLLUTION_SOURCE : manages
    USER ||--o{ MONITORING_WELL : manages
    
    SITE_PARAMS ||--o{ SIMULATION_TASK : "used in"
    SITE_PARAMS ||--|{ AQUIFER_LAYER : contains
    SITE_PARAMS ||--|{ BOUNDARY_CONDITION : has
    
    POLLUTION_SOURCE ||--o{ SIMULATION_TASK : "used in"
    POLLUTION_SOURCE ||--|{ CONTAMINANT : emits
    
    MONITORING_WELL ||--o{ SIMULATION_TASK : "used in"
    MONITORING_WELL ||--|{ MEASUREMENT : records
    
    SIMULATION_TASK ||--|| SIMULATION_CONFIG : has
    SIMULATION_TASK ||--|| SIMULATION_PROGRESS : tracks
    SIMULATION_TASK ||--o{ WARNING : generates
    SIMULATION_TASK ||--o| SIMULATION_RESULT : produces
    SIMULATION_TASK ||--o| APPROVAL_RECORD : requires
    SIMULATION_TASK ||--o{ REMEDIATION_SCHEME : generates
    
    SIMULATION_RESULT ||--|| FLOW_FIELD_DATA : contains
    SIMULATION_RESULT ||--|| CONCENTRATION_DATA : contains
    SIMULATION_RESULT ||--|| MASS_BALANCE_REPORT : includes
    SIMULATION_RESULT ||--|| RISK_ASSESSMENT : includes
    
    REMEDIATION_SCHEME ||--|{ EXTRACTION_WELL : has
    REMEDIATION_SCHEME ||--|{ INJECTION_WELL : has
    REMEDIATION_SCHEME ||--|{ TREATMENT_FACILITY : includes
    REMEDIATION_SCHEME ||--|| SCHEME_METRICS : has
    
    APPROVAL_RECORD ||--|| APPROVAL_STEP : engineer_verification
    APPROVAL_RECORD ||--|| APPROVAL_STEP : supervisor_approval
    
    WARNING ||--|| CONTAMINANT : references
    
    QUALITY_ERROR_LOG ||--|| SIMULATION_TASK : belongs_to
    
    PERFORMANCE_METRICS ||--o{ SIMULATION_TASK : aggregates
    
    RECOMMENDATION_LOG ||--|| SITE_PARAMS : for
    RECOMMENDATION_LOG ||--|| MONITORING_WELL : recommends
```

### 6.2 核心数据表 DDL

```sql
-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('engineer', 'expert', 'supervisor', 'execution', 'scientist', 'admin')),
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    department VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP
);

-- 场地参数表
CREATE TABLE site_params (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    area DECIMAL(12, 2) NOT NULL,
    aquifer_count INTEGER DEFAULT 1,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 含水层分层表
CREATE TABLE aquifer_layers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_id UUID REFERENCES site_params(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    layer_order INTEGER NOT NULL,
    elevation_top DECIMAL(10, 2) NOT NULL,
    elevation_bottom DECIMAL(10, 2) NOT NULL,
    thickness DECIMAL(10, 2) NOT NULL,
    hydraulic_conductivity DECIMAL(15, 6) NOT NULL,
    porosity DECIMAL(6, 4) NOT NULL,
    specific_yield DECIMAL(6, 4),
    specific_storage DECIMAL(12, 6),
    lithology VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 污染源表
CREATE TABLE pollution_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_id UUID REFERENCES site_params(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('point', 'non-point', 'line')),
    x_coordinate DECIMAL(12, 2) NOT NULL,
    y_coordinate DECIMAL(12, 2) NOT NULL,
    z_coordinate DECIMAL(12, 2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 污染物表
CREATE TABLE contaminants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID REFERENCES pollution_sources(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    cas_number VARCHAR(20),
    initial_concentration DECIMAL(15, 6) NOT NULL,
    solubility DECIMAL(12, 4),
    density DECIMAL(10, 4),
    decay_rate DECIMAL(12, 8),
    diffusion_coefficient DECIMAL(12, 8),
    distribution_coefficient DECIMAL(12, 4),
    threshold_drinking_water DECIMAL(15, 6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 监测井表
CREATE TABLE monitoring_wells (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_id UUID REFERENCES site_params(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    well_id VARCHAR(50) UNIQUE,
    x_coordinate DECIMAL(12, 2) NOT NULL,
    y_coordinate DECIMAL(12, 2) NOT NULL,
    ground_elevation DECIMAL(10, 2) NOT NULL,
    well_depth DECIMAL(10, 2) NOT NULL,
    screen_top DECIMAL(10, 2) NOT NULL,
    screen_bottom DECIMAL(10, 2) NOT NULL,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 监测数据表
CREATE TABLE measurements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    well_id UUID REFERENCES monitoring_wells(id) ON DELETE CASCADE,
    measurement_time TIMESTAMP NOT NULL,
    water_level DECIMAL(10, 2),
    temperature DECIMAL(6, 2),
    ph DECIMAL(4, 2),
    conductivity DECIMAL(12, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(well_id, measurement_time)
);

-- 污染物浓度表
CREATE TABLE concentration_measurements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    measurement_id UUID REFERENCES measurements(id) ON DELETE CASCADE,
    contaminant_id UUID REFERENCES contaminants(id),
    concentration DECIMAL(15, 6) NOT NULL,
    detection_limit DECIMAL(15, 6),
    is_above_detection BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 模拟任务表
CREATE TABLE simulation_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    site_id UUID REFERENCES site_params(id),
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    config JSONB NOT NULL,
    progress JSONB,
    source_ids UUID[],
    well_ids UUID[],
    quality_error_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP
);

-- 任务状态流转日志
CREATE TABLE task_status_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES simulation_tasks(id) ON DELETE CASCADE,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    reason TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 预警表
CREATE TABLE warnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES simulation_tasks(id) ON DELETE CASCADE,
    level VARCHAR(20) NOT NULL CHECK (level IN ('attention', 'warning', 'critical')),
    contaminant_id UUID REFERENCES contaminants(id),
    concentration DECIMAL(15, 6) NOT NULL,
    threshold DECIMAL(15, 6) NOT NULL,
    x_coordinate DECIMAL(12, 2) NOT NULL,
    y_coordinate DECIMAL(12, 2) NOT NULL,
    z_coordinate DECIMAL(12, 2) NOT NULL,
    simulation_time TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'ignored')),
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP,
    review_comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 治理方案表
CREATE TABLE remediation_schemes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES simulation_tasks(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    is_optimal BOOLEAN DEFAULT false,
    parent_scheme_id UUID REFERENCES remediation_schemes(id),
    estimated_duration_days INTEGER,
    estimated_cost DECIMAL(15, 2),
    metrics JSONB,
    adjustment_log TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 抽水井表
CREATE TABLE extraction_wells (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scheme_id UUID REFERENCES remediation_schemes(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    x_coordinate DECIMAL(12, 2) NOT NULL,
    y_coordinate DECIMAL(12, 2) NOT NULL,
    z_coordinate DECIMAL(12, 2) NOT NULL,
    pumping_rate DECIMAL(12, 4) NOT NULL,
    screen_top DECIMAL(10, 2),
    screen_bottom DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 审批记录表
CREATE TABLE approval_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES simulation_tasks(id) ON DELETE CASCADE,
    engineer_id UUID REFERENCES users(id),
    engineer_approved_at TIMESTAMP,
    engineer_status VARCHAR(20) DEFAULT 'pending',
    engineer_comments TEXT,
    supervisor_id UUID REFERENCES users(id),
    supervisor_approved_at TIMESTAMP,
    supervisor_status VARCHAR(20) DEFAULT 'pending',
    supervisor_comments TEXT,
    overall_status VARCHAR(20) DEFAULT 'pending',
    notified_to_execution BOOLEAN DEFAULT false,
    execution_notified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 模拟结果表
CREATE TABLE simulation_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES simulation_tasks(id) ON DELETE CASCADE,
    flow_field_data JSONB,
    concentration_data JSONB,
    mass_balance_report JSONB,
    risk_assessment JSONB,
    result_file_path VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 质量平衡错误日志
CREATE TABLE quality_error_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES simulation_tasks(id) ON DELETE CASCADE,
    error_percentage DECIMAL(8, 4) NOT NULL,
    threshold DECIMAL(8, 4) NOT NULL,
    mass_in DECIMAL(18, 2),
    mass_out DECIMAL(18, 2),
    mass_stored DECIMAL(18, 2),
    calculation_step INTEGER,
    is_consecutive BOOLEAN DEFAULT false,
    consecutive_count INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 系统暂停记录表
CREATE TABLE system_pause_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_id UUID REFERENCES site_params(id),
    reason TEXT NOT NULL,
    consecutive_error_count INTEGER NOT NULL,
    paused_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resumed_at TIMESTAMP,
    resumed_by UUID REFERENCES users(id),
    resume_notes TEXT,
    is_active BOOLEAN DEFAULT true
);

-- 性能统计表
CREATE TABLE performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_date DATE NOT NULL UNIQUE,
    total_simulations INTEGER DEFAULT 0,
    completed_simulations INTEGER DEFAULT 0,
    simulation_completion_rate DECIMAL(5, 2),
    total_warnings INTEGER DEFAULT 0,
    average_response_time_minutes DECIMAL(10, 2),
    scheme_convergence_count INTEGER DEFAULT 0,
    average_optimization_iterations DECIMAL(8, 2),
    quality_error_rate DECIMAL(5, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 推荐日志表
CREATE TABLE recommendation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_id UUID REFERENCES site_params(id),
    recommendation_type VARCHAR(50) NOT NULL,
    recommendation_data JSONB NOT NULL,
    confidence_score DECIMAL(5, 2),
    historical_match_count INTEGER,
    accepted_by UUID REFERENCES users(id),
    accepted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 通知表
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    related_type VARCHAR(50),
    related_id UUID,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 报告表
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES simulation_tasks(id),
    name VARCHAR(200) NOT NULL,
    report_type VARCHAR(50) NOT NULL,
    config JSONB,
    file_path VARCHAR(255),
    file_size BIGINT,
    generated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_simulation_tasks_status ON simulation_tasks(status);
CREATE INDEX idx_simulation_tasks_created_by ON simulation_tasks(created_by);
CREATE INDEX idx_simulation_tasks_site_id ON simulation_tasks(site_id);
CREATE INDEX idx_warnings_task_id ON warnings(task_id);
CREATE INDEX idx_warnings_status ON warnings(status);
CREATE INDEX idx_warnings_level ON warnings(level);
CREATE INDEX idx_approval_records_overall_status ON approval_records(overall_status);
CREATE INDEX idx_performance_metrics_record_date ON performance_metrics(record_date);
CREATE INDEX idx_quality_error_logs_task_id ON quality_error_logs(task_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id, is_read);
```

## 7. 前端目录结构

```
src/
├── assets/                 # 静态资源
│   ├── fonts/             # 自定义字体
│   ├── icons/             # 图标资源
│   └── images/            # 图片资源
├── components/             # 通用组件
│   ├── common/            # 基础组件 (Button, Card, Modal等)
│   ├── layout/            # 布局组件 (Header, Sidebar, Content等)
│   ├── visualization/     # 可视化组件
│   ├── forms/             # 表单组件
│   └── business/          # 业务组件
├── pages/                  # 页面组件
│   ├── auth/              # 认证相关页面
│   ├── dashboard/         # 仪表盘
│   ├── data/              # 数据管理页面
│   ├── simulation/        # 模拟相关页面
│   ├── warning/           # 预警中心
│   ├── optimization/      # 方案优化
│   ├── risk/              # 风险评估
│   ├── approval/          # 审批中心
│   ├── report/            # 报告管理
│   ├── recommendation/    # 智能推荐
│   ├── quality/           # 质量监控
│   ├── performance/       # 性能看板
│   └── settings/          # 系统设置
├── hooks/                  # 自定义Hooks
│   ├── useSimulation.ts
│   ├── useWarning.ts
│   ├── useApproval.ts
│   └── use3DScene.ts
├── store/                  # 状态管理 (Zustand)
│   ├── authStore.ts
│   ├── simulationStore.ts
│   ├── warningStore.ts
│   ├── approvalStore.ts
│   └── uiStore.ts
├── services/               # API服务层
│   ├── api.ts             # Axios实例配置
│   ├── auth.service.ts
│   ├── site.service.ts
│   ├── source.service.ts
│   ├── well.service.ts
│   ├── simulation.service.ts
│   ├── warning.service.ts
│   ├── scheme.service.ts
│   ├── report.service.ts
│   ├── approval.service.ts
│   ├── quality.service.ts
│   ├── performance.service.ts
│   └── recommendation.service.ts
├── types/                  # TypeScript类型定义
│   ├── index.ts
│   ├── simulation.types.ts
│   ├── warning.types.ts
│   ├── approval.types.ts
│   └── visualization.types.ts
├── utils/                  # 工具函数
│   ├── formatters.ts       # 数据格式化
│   ├── validators.ts       # 数据校验
│   ├── colorUtils.ts       # 颜色工具
│   ├── mathUtils.ts        # 数学计算
│   ├── geoUtils.ts         # 地理计算
│   └── fileUtils.ts        # 文件处理
├── config/                 # 配置文件
│   ├── constants.ts        # 常量定义
│   ├── thresholds.ts       # 阈值配置
│   ├── colors.ts           # 颜色配置
│   └── routes.tsx          # 路由配置
├── lib/                    # 第三方库封装
│   ├── echarts/           # ECharts配置
│   ├── three/             # Three.js封装
│   └── react-three/       # React Three Fiber组件
├── styles/                 # 全局样式
│   ├── index.css
│   ├── variables.css
│   ├── animations.css
│   └── three.css
├── router/                 # 路由配置
│   ├── index.tsx
│   └── guard.tsx          # 路由守卫
├── mock/                   # Mock数据
│   ├── index.ts
│   ├── simulation.ts
│   ├── warning.ts
│   └── user.ts
├── App.tsx                 # 根组件
├── main.tsx               # 入口文件
└── vite-env.d.ts          # Vite类型定义
```
