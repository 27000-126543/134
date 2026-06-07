/**
 * 用户角色枚举
 * 定义系统中所有用户角色及其权限等级
 */
export enum UserRole {
  /** 水文地质工程师 - 上传数据、创建模拟任务、参数设置 */
  HYDROGEOLOGICAL_ENGINEER = 'hydrogeological_engineer',
  /** 水文地质专家 - 预警复核、方案审核、技术指导 */
  HYDROGEOLOGICAL_EXPERT = 'hydrogeological_expert',
  /** 环境监理 - 模拟结果审批、质量监控、合规检查 */
  ENVIRONMENTAL_SUPERVISOR = 'environmental_supervisor',
  /** 修复工程执行组 - 查看最终方案、执行治理、进度反馈 */
  REMEDIATION_TEAM = 'remediation_team',
  /** 首席科学家 - 系统异常处理、算法参数调整、全局质量监控 */
  CHIEF_SCIENTIST = 'chief_scientist',
  /** 系统管理员 - 用户管理、权限配置、系统维护 */
  SYSTEM_ADMIN = 'system_admin',
}

/**
 * 角色元数据配置
 * 包含角色名称、描述和权限等级
 */
export interface RoleMetadata {
  name: string
  description: string
  level: number
}

/**
 * 角色元数据映射
 */
export const ROLE_METADATA: Record<UserRole, RoleMetadata> = {
  [UserRole.HYDROGEOLOGICAL_ENGINEER]: {
    name: '水文地质工程师',
    description: '上传数据、创建模拟任务、参数设置、模型验证、方案调整',
    level: 1,
  },
  [UserRole.HYDROGEOLOGICAL_EXPERT]: {
    name: '水文地质专家',
    description: '预警复核、方案审核、技术指导',
    level: 2,
  },
  [UserRole.ENVIRONMENTAL_SUPERVISOR]: {
    name: '环境监理',
    description: '模拟结果审批、质量监控、合规检查',
    level: 3,
  },
  [UserRole.REMEDIATION_TEAM]: {
    name: '修复工程执行组',
    description: '查看最终方案、执行治理、进度反馈',
    level: 1,
  },
  [UserRole.CHIEF_SCIENTIST]: {
    name: '首席科学家',
    description: '系统异常处理、算法参数调整、全局质量监控',
    level: 4,
  },
  [UserRole.SYSTEM_ADMIN]: {
    name: '系统管理员',
    description: '用户管理、权限配置、系统维护',
    level: 5,
  },
}

/**
 * 模拟任务状态枚举
 * 定义模拟任务在整个生命周期中的各种状态
 */
export enum SimulationStatus {
  /** 数据上传 */
  DATA_UPLOAD = 'data_upload',
  /** 待校验 */
  PENDING_VALIDATION = 'pending_validation',
  /** 数据预处理 */
  DATA_PREPROCESSING = 'data_preprocessing',
  /** 网格生成 */
  MESH_GENERATION = 'mesh_generation',
  /** 流场计算 */
  FLOW_COMPUTATION = 'flow_computation',
  /** 溶质运移计算 */
  TRANSPORT_COMPUTATION = 'transport_computation',
  /** 风险评估 */
  RISK_ASSESSMENT = 'risk_assessment',
  /** 待工程师验证 */
  PENDING_ENGINEER_VERIFICATION = 'pending_engineer_verification',
  /** 待监理审批 */
  PENDING_SUPERVISOR_APPROVAL = 'pending_supervisor_approval',
  /** 已推送执行组 */
  PUSHED_TO_TEAM = 'pushed_to_team',
  /** 完成 */
  COMPLETED = 'completed',
  /** 异常回退 */
  ERROR_ROLLBACK = 'error_rollback',
  /** 已暂停 */
  PAUSED = 'paused',
  /** 已取消 */
  CANCELLED = 'cancelled',
}

/**
 * 模拟状态元数据
 */
export interface StatusMetadata {
  name: string
  description: string
  isRunning: boolean
  isFinished: boolean
}

/**
 * 模拟状态元数据映射
 */
export const SIMULATION_STATUS_METADATA: Record<SimulationStatus, StatusMetadata> = {
  [SimulationStatus.DATA_UPLOAD]: {
    name: '数据上传',
    description: '正在上传和准备数据',
    isRunning: true,
    isFinished: false,
  },
  [SimulationStatus.PENDING_VALIDATION]: {
    name: '待校验',
    description: '等待数据质量校验',
    isRunning: false,
    isFinished: false,
  },
  [SimulationStatus.DATA_PREPROCESSING]: {
    name: '数据预处理',
    description: '正在进行数据清洗和预处理',
    isRunning: true,
    isFinished: false,
  },
  [SimulationStatus.MESH_GENERATION]: {
    name: '网格生成',
    description: '正在生成三维计算网格',
    isRunning: true,
    isFinished: false,
  },
  [SimulationStatus.FLOW_COMPUTATION]: {
    name: '流场计算',
    description: '正在进行非饱和-饱和流场计算',
    isRunning: true,
    isFinished: false,
  },
  [SimulationStatus.TRANSPORT_COMPUTATION]: {
    name: '溶质运移计算',
    description: '正在进行溶质运移模拟计算',
    isRunning: true,
    isFinished: false,
  },
  [SimulationStatus.RISK_ASSESSMENT]: {
    name: '风险评估',
    description: '正在进行健康与生态风险评估',
    isRunning: true,
    isFinished: false,
  },
  [SimulationStatus.PENDING_ENGINEER_VERIFICATION]: {
    name: '待工程师验证',
    description: '等待水文地质工程师验证模型',
    isRunning: false,
    isFinished: false,
  },
  [SimulationStatus.PENDING_SUPERVISOR_APPROVAL]: {
    name: '待监理审批',
    description: '等待环境监理审批结果',
    isRunning: false,
    isFinished: false,
  },
  [SimulationStatus.PUSHED_TO_TEAM]: {
    name: '已推送执行组',
    description: '已推送至修复工程执行组',
    isRunning: false,
    isFinished: false,
  },
  [SimulationStatus.COMPLETED]: {
    name: '完成',
    description: '模拟任务已完成',
    isRunning: false,
    isFinished: true,
  },
  [SimulationStatus.ERROR_ROLLBACK]: {
    name: '异常回退',
    description: '计算异常，正在回退',
    isRunning: true,
    isFinished: false,
  },
  [SimulationStatus.PAUSED]: {
    name: '已暂停',
    description: '任务已暂停',
    isRunning: false,
    isFinished: false,
  },
  [SimulationStatus.CANCELLED]: {
    name: '已取消',
    description: '任务已取消',
    isRunning: false,
    isFinished: true,
  },
}

/**
 * 预警级别枚举
 */
export enum WarningLevel {
  /** 正常 - 浓度在安全范围内 */
  NORMAL = 'normal',
  /** 关注 - 浓度接近阈值 */
  ATTENTION = 'attention',
  /** 警告 - 浓度超过阈值 */
  WARNING = 'warning',
  /** 危险 - 浓度严重超标 */
  DANGER = 'danger',
}

/**
 * 预警级别元数据
 */
export interface WarningLevelMetadata {
  name: string
  level: number
  description: string
}

/**
 * 预警级别元数据映射
 */
export const WARNING_LEVEL_METADATA: Record<WarningLevel, WarningLevelMetadata> = {
  [WarningLevel.NORMAL]: {
    name: '正常',
    level: 0,
    description: '污染物浓度在安全范围内',
  },
  [WarningLevel.ATTENTION]: {
    name: '关注',
    level: 1,
    description: '污染物浓度接近阈值，需密切关注',
  },
  [WarningLevel.WARNING]: {
    name: '警告',
    level: 2,
    description: '污染物浓度超过阈值，需采取措施',
  },
  [WarningLevel.DANGER]: {
    name: '危险',
    level: 3,
    description: '污染物浓度严重超标，需紧急处理',
  },
}

/**
 * 污染物类型枚举
 */
export enum ContaminantType {
  /** 重金属 */
  HEAVY_METAL = 'heavy_metal',
  /** 有机物 */
  ORGANIC = 'organic',
  /** 硝酸盐 */
  NITRATE = 'nitrate',
  /** 硫酸盐 */
  SULFATE = 'sulfate',
  /** 氯化物 */
  CHLORIDE = 'chloride',
  /** 石油烃 */
  PETROLEUM_HYDROCARBON = 'petroleum_hydrocarbon',
  /** 农药 */
  PESTICIDE = 'pesticide',
  /** 放射性物质 */
  RADIOACTIVE = 'radioactive',
}

/**
 * 污染物元数据
 */
export interface ContaminantMetadata {
  name: string
  unit: string
  type: ContaminantType
  standard: number
}

/**
 * 常见污染物元数据映射
 */
export const CONTAMINANT_METADATA: Record<string, ContaminantMetadata> = {
  cd: {
    name: '镉 (Cd)',
    unit: 'mg/L',
    type: ContaminantType.HEAVY_METAL,
    standard: 0.005,
  },
  pb: {
    name: '铅 (Pb)',
    unit: 'mg/L',
    type: ContaminantType.HEAVY_METAL,
    standard: 0.01,
  },
  as: {
    name: '砷 (As)',
    unit: 'mg/L',
    type: ContaminantType.HEAVY_METAL,
    standard: 0.01,
  },
  hg: {
    name: '汞 (Hg)',
    unit: 'mg/L',
    type: ContaminantType.HEAVY_METAL,
    standard: 0.0001,
  },
  cr6: {
    name: '六价铬 (Cr⁶⁺)',
    unit: 'mg/L',
    type: ContaminantType.HEAVY_METAL,
    standard: 0.05,
  },
  nitrate: {
    name: '硝酸盐 (以N计)',
    unit: 'mg/L',
    type: ContaminantType.NITRATE,
    standard: 10,
  },
  cod: {
    name: '化学需氧量 (COD)',
    unit: 'mg/L',
    type: ContaminantType.ORGANIC,
    standard: 20,
  },
  tph: {
    name: '总石油烃 (TPH)',
    unit: 'mg/L',
    type: ContaminantType.PETROLEUM_HYDROCARBON,
    standard: 0.3,
  },
}

/**
 * 地层类型枚举
 */
export enum StratumType {
  /** 粘土 */
  CLAY = 'clay',
  /** 粉质粘土 */
  SILTY_CLAY = 'silty_clay',
  /** 粉土 */
  SILT = 'silt',
  /** 砂土 */
  SAND = 'sand',
  /** 砾石 */
  GRAVEL = 'gravel',
  /** 岩石 */
  ROCK = 'rock',
}

/**
 * 审批状态枚举
 */
export enum ApprovalStatus {
  /** 待审批 */
  PENDING = 'pending',
  /** 审批中 */
  IN_PROGRESS = 'in_progress',
  /** 已通过 */
  APPROVED = 'approved',
  /** 已拒绝 */
  REJECTED = 'rejected',
  /** 需修改 */
  NEEDS_REVISION = 'needs_revision',
}

/**
 * 风险评估类型
 */
export enum RiskType {
  /** 健康风险 */
  HEALTH = 'health',
  /** 生态风险 */
  ECOLOGICAL = 'ecological',
  /** 综合风险 */
  COMPREHENSIVE = 'comprehensive',
}

/**
 * 风险等级枚举
 */
export enum RiskLevel {
  /** 可忽略 */
  NEGLIGIBLE = 'negligible',
  /** 低 */
  LOW = 'low',
  /** 中 */
  MEDIUM = 'medium',
  /** 高 */
  HIGH = 'high',
  /** 极高 */
  VERY_HIGH = 'very_high',
}

/**
 * 文件类型枚举
 */
export enum FileType {
  /** 监测数据 */
  MONITORING_DATA = 'monitoring_data',
  /** 场地参数 */
  SITE_PARAMETERS = 'site_parameters',
  /** 污染源清单 */
  POLLUTION_SOURCE = 'pollution_source',
  /** 模拟结果 */
  SIMULATION_RESULT = 'simulation_result',
  /** 报告文档 */
  REPORT = 'report',
}

/**
 * 坐标系类型
 */
export enum CoordinateSystem {
  /** WGS84 经纬度 */
  WGS84 = 'WGS84',
  /** 高斯克吕格 */
  GAUSS_KRUGER = 'Gauss_Kruger',
  /** UTM */
  UTM = 'UTM',
  /** 地方坐标系 */
  LOCAL = 'LOCAL',
}

/**
 * 时间单位枚举
 */
export enum TimeUnit {
  /** 秒 */
  SECOND = 'second',
  /** 分钟 */
  MINUTE = 'minute',
  /** 小时 */
  HOUR = 'hour',
  /** 天 */
  DAY = 'day',
  /** 月 */
  MONTH = 'month',
  /** 年 */
  YEAR = 'year',
}

/**
 * 浓度单位枚举
 */
export enum ConcentrationUnit {
  /** 毫克每升 */
  MG_PER_L = 'mg/L',
  /** 微克每升 */
  UG_PER_L = 'μg/L',
  /** 毫克每千克 */
  MG_PER_KG = 'mg/kg',
  /** 微克每千克 */
  UG_PER_KG = 'μg/kg',
}

/**
 * 获取角色显示名称
 * @param role 用户角色
 * @returns 角色显示名称
 */
export function getRoleName(role: UserRole): string {
  return ROLE_METADATA[role]?.name || role
}

/**
 * 获取模拟状态显示名称
 * @param status 模拟状态
 * @returns 状态显示名称
 */
export function getStatusName(status: SimulationStatus): string {
  return SIMULATION_STATUS_METADATA[status]?.name || status
}

/**
 * 获取预警级别显示名称
 * @param level 预警级别
 * @returns 预警级别名称
 */
export function getWarningLevelName(level: WarningLevel): string {
  return WARNING_LEVEL_METADATA[level]?.name || level
}

/**
 * 根据浓度值获取预警级别
 * @param concentration 浓度值
 * @param threshold 阈值
 * @returns 预警级别
 */
export function getWarningLevel(concentration: number, threshold: number): WarningLevel {
  const ratio = concentration / threshold
  if (ratio < 0.7) return WarningLevel.NORMAL
  if (ratio < 1.0) return WarningLevel.ATTENTION
  if (ratio < 2.0) return WarningLevel.WARNING
  return WarningLevel.DANGER
}

/**
 * 检查角色是否有权限
 * @param role 角色
 * @param requiredLevel 所需权限等级
 * @returns 是否有权限
 */
export function hasPermission(role: UserRole, requiredLevel: number): boolean {
  return ROLE_METADATA[role]?.level >= requiredLevel
}
