/**
 * 饮用水水质标准（GB 5749-2022）
 * 单位：mg/L
 */
export interface DrinkingWaterStandard {
  name: string
  code: string
  limit: number
  unit: string
  category: string
}

/**
 * 地下水质量标准（GB/T 14848-2017）
 * 分为I、II、III、IV、V五类
 */
export interface GroundwaterQualityStandard {
  name: string
  code: string
  classI: number
  classII: number
  classIII: number
  classIV: number
  classV: number
  unit: string
}

/**
 * 饮用水水质标准配置
 * 依据《生活饮用水卫生标准》GB 5749-2022
 */
export const DRINKING_WATER_STANDARDS: Record<string, DrinkingWaterStandard> = {
  cd: {
    name: '镉',
    code: 'Cd',
    limit: 0.005,
    unit: 'mg/L',
    category: '重金属',
  },
  pb: {
    name: '铅',
    code: 'Pb',
    limit: 0.01,
    unit: 'mg/L',
    category: '重金属',
  },
  as: {
    name: '砷',
    code: 'As',
    limit: 0.01,
    unit: 'mg/L',
    category: '重金属',
  },
  hg: {
    name: '汞',
    code: 'Hg',
    limit: 0.0001,
    unit: 'mg/L',
    category: '重金属',
  },
  cr6: {
    name: '六价铬',
    code: 'Cr⁶⁺',
    limit: 0.05,
    unit: 'mg/L',
    category: '重金属',
  },
  nitrate: {
    name: '硝酸盐（以N计）',
    code: 'NO₃⁻-N',
    limit: 10,
    unit: 'mg/L',
    category: '无机阴离子',
  },
  nitrite: {
    name: '亚硝酸盐（以N计）',
    code: 'NO₂⁻-N',
    limit: 1,
    unit: 'mg/L',
    category: '无机阴离子',
  },
  fluoride: {
    name: '氟化物',
    code: 'F⁻',
    limit: 1.0,
    unit: 'mg/L',
    category: '无机阴离子',
  },
  chloride: {
    name: '氯化物',
    code: 'Cl⁻',
    limit: 250,
    unit: 'mg/L',
    category: '无机阴离子',
  },
  sulfate: {
    name: '硫酸盐',
    code: 'SO₄²⁻',
    limit: 250,
    unit: 'mg/L',
    category: '无机阴离子',
  },
  tds: {
    name: '总溶解固体',
    code: 'TDS',
    limit: 1000,
    unit: 'mg/L',
    category: '感官性状',
  },
  hardness: {
    name: '总硬度（以CaCO₃计）',
    code: 'Hardness',
    limit: 450,
    unit: 'mg/L',
    category: '感官性状',
  },
  cod: {
    name: '化学需氧量',
    code: 'COD',
    limit: 20,
    unit: 'mg/L',
    category: '有机物',
  },
  bod: {
    name: '生化需氧量',
    code: 'BOD',
    limit: 3,
    unit: 'mg/L',
    category: '有机物',
  },
  tph: {
    name: '总石油烃',
    code: 'TPH',
    limit: 0.3,
    unit: 'mg/L',
    category: '有机物',
  },
  benzene: {
    name: '苯',
    code: 'Benzene',
    limit: 0.01,
    unit: 'mg/L',
    category: '有机物',
  },
  toluene: {
    name: '甲苯',
    code: 'Toluene',
    limit: 0.7,
    unit: 'mg/L',
    category: '有机物',
  },
  coliform: {
    name: '总大肠菌群',
    code: 'Coliform',
    limit: 0,
    unit: 'CFU/100mL',
    category: '微生物',
  },
  ph: {
    name: 'pH值',
    code: 'pH',
    limit: 8.5,
    unit: 'pH',
    category: '感官性状',
  },
}

/**
 * 地下水质量标准配置
 * 依据《地下水质量标准》GB/T 14848-2017
 */
export const GROUNDWATER_QUALITY_STANDARDS: Record<string, GroundwaterQualityStandard> = {
  cd: {
    name: '镉',
    code: 'Cd',
    classI: 0.0001,
    classII: 0.001,
    classIII: 0.005,
    classIV: 0.01,
    classV: Infinity,
    unit: 'mg/L',
  },
  pb: {
    name: '铅',
    code: 'Pb',
    classI: 0.005,
    classII: 0.01,
    classIII: 0.01,
    classIV: 0.1,
    classV: Infinity,
    unit: 'mg/L',
  },
  as: {
    name: '砷',
    code: 'As',
    classI: 0.005,
    classII: 0.01,
    classIII: 0.01,
    classIV: 0.05,
    classV: Infinity,
    unit: 'mg/L',
  },
  hg: {
    name: '汞',
    code: 'Hg',
    classI: 0.00005,
    classII: 0.0001,
    classIII: 0.0001,
    classIV: 0.001,
    classV: Infinity,
    unit: 'mg/L',
  },
  cr6: {
    name: '六价铬',
    code: 'Cr⁶⁺',
    classI: 0.005,
    classII: 0.01,
    classIII: 0.05,
    classIV: 0.1,
    classV: Infinity,
    unit: 'mg/L',
  },
  nitrate: {
    name: '硝酸盐（以N计）',
    code: 'NO₃⁻-N',
    classI: 2,
    classII: 5,
    classIII: 20,
    classIV: 30,
    classV: Infinity,
    unit: 'mg/L',
  },
  nitrite: {
    name: '亚硝酸盐（以N计）',
    code: 'NO₂⁻-N',
    classI: 0.01,
    classII: 0.1,
    classIII: 1,
    classIV: 4.8,
    classV: Infinity,
    unit: 'mg/L',
  },
  fluoride: {
    name: '氟化物',
    code: 'F⁻',
    classI: 1,
    classII: 1,
    classIII: 1.5,
    classIV: 2,
    classV: Infinity,
    unit: 'mg/L',
  },
  chloride: {
    name: '氯化物',
    code: 'Cl⁻',
    classI: 50,
    classII: 150,
    classIII: 250,
    classIV: 350,
    classV: Infinity,
    unit: 'mg/L',
  },
  sulfate: {
    name: '硫酸盐',
    code: 'SO₄²⁻',
    classI: 50,
    classII: 150,
    classIII: 250,
    classIV: 350,
    classV: Infinity,
    unit: 'mg/L',
  },
  tds: {
    name: '总溶解固体',
    code: 'TDS',
    classI: 300,
    classII: 500,
    classIII: 1000,
    classIV: 2000,
    classV: Infinity,
    unit: 'mg/L',
  },
  hardness: {
    name: '总硬度（以CaCO₃计）',
    code: 'Hardness',
    classI: 150,
    classII: 300,
    classIII: 450,
    classIV: 650,
    classV: Infinity,
    unit: 'mg/L',
  },
  cod: {
    name: '化学需氧量',
    code: 'COD',
    classI: 1,
    classII: 2,
    classIII: 3,
    classIV: 10,
    classV: Infinity,
    unit: 'mg/L',
  },
  ph: {
    name: 'pH值',
    code: 'pH',
    classI: 7.5,
    classII: 8.5,
    classIII: 8.5,
    classIV: 9,
    classV: Infinity,
    unit: 'pH',
  },
}

/**
 * 质量平衡误差阈值配置
 */
export interface MassBalanceThresholds {
  /** 全局质量平衡误差阈值（%） */
  globalErrorThreshold: number
  /** 单步质量平衡误差阈值（%） */
  stepErrorThreshold: number
  /** 连续超限次数阈值 */
  consecutiveExceedanceThreshold: number
  /** 警告级别阈值（%） */
  warningThreshold: number
  /** 危险级别阈值（%） */
  dangerThreshold: number
}

/**
 * 质量平衡误差阈值
 */
export const MASS_BALANCE_THRESHOLDS: MassBalanceThresholds = {
  globalErrorThreshold: 1.0,
  stepErrorThreshold: 2.0,
  consecutiveExceedanceThreshold: 3,
  warningThreshold: 1.0,
  dangerThreshold: 2.0,
}

/**
 * 数值模拟计算参数阈值
 */
export interface SimulationThresholds {
  /** 最大迭代次数 */
  maxIterations: number
  /** 收敛准则（残差） */
  convergenceCriterion: number
  /** 时间步长最小值（天） */
  minTimeStep: number
  /** 时间步长最大值（天） */
  maxTimeStep: number
  /**  Courant数最大值 */
  maxCourantNumber: number
  /**  Peclet数最大值 */
  maxPecletNumber: number
}

/**
 * 数值模拟计算参数阈值
 */
export const SIMULATION_THRESHOLDS: SimulationThresholds = {
  maxIterations: 1000,
  convergenceCriterion: 1e-6,
  minTimeStep: 0.01,
  maxTimeStep: 100,
  maxCourantNumber: 0.5,
  maxPecletNumber: 2,
}

/**
 * 预警阈值配置
 */
export interface WarningThresholds {
  /** 关注级别阈值比例 */
  attentionRatio: number
  /** 警告级别阈值比例 */
  warningRatio: number
  /** 危险级别阈值比例 */
  dangerRatio: number
}

/**
 * 预警阈值配置
 */
export const WARNING_THRESHOLDS: WarningThresholds = {
  attentionRatio: 0.7,
  warningRatio: 1.0,
  dangerRatio: 2.0,
}

/**
 * 风险评估阈值
 */
export interface RiskThresholds {
  /** 可忽略风险上限 */
  negligibleThreshold: number
  /** 低风险上限 */
  lowThreshold: number
  /** 中等风险上限 */
  mediumThreshold: number
  /** 高风险上限 */
  highThreshold: number
}

/**
 * 健康风险评估阈值（基于USEPA标准）
 */
export const HEALTH_RISK_THRESHOLDS: RiskThresholds = {
  negligibleThreshold: 1e-6,
  lowThreshold: 1e-5,
  mediumThreshold: 1e-4,
  highThreshold: 1e-3,
}

/**
 * 生态风险评估阈值
 */
export const ECOLOGICAL_RISK_THRESHOLDS: RiskThresholds = {
  negligibleThreshold: 0.1,
  lowThreshold: 0.3,
  mediumThreshold: 0.5,
  highThreshold: 0.8,
}

/**
 * 数据质量校验阈值
 */
export interface DataQualityThresholds {
  /** 缺失率阈值（%） */
  missingRateThreshold: number
  /** 异常值比例阈值（%） */
  outlierRateThreshold: number
  /** 重复数据比例阈值（%） */
  duplicateRateThreshold: number
  /** 时间序列最小长度 */
  minTimeSeriesLength: number
}

/**
 * 数据质量校验阈值
 */
export const DATA_QUALITY_THRESHOLDS: DataQualityThresholds = {
  missingRateThreshold: 10,
  outlierRateThreshold: 5,
  duplicateRateThreshold: 2,
  minTimeSeriesLength: 10,
}

/**
 * 网格质量阈值
 */
export interface MeshQualityThresholds {
  /** 最小纵横比 */
  minAspectRatio: number
  /** 最大纵横比 */
  maxAspectRatio: number
  /** 最小内角（度） */
  minInternalAngle: number
  /** 最大偏度 */
  maxSkewness: number
  /** 最大正交质量 */
  maxOrthogonalQuality: number
}

/**
 * 网格质量阈值
 */
export const MESH_QUALITY_THRESHOLDS: MeshQualityThresholds = {
  minAspectRatio: 0.1,
  maxAspectRatio: 10,
  minInternalAngle: 10,
  maxSkewness: 0.8,
  maxOrthogonalQuality: 0.9,
}

/**
 * 抽水-处理系统优化阈值
 */
export interface RemediationThresholds {
  /** 最大抽水量（m³/d） */
  maxPumpingRate: number
  /** 最小抽水量（m³/d） */
  minPumpingRate: number
  /** 最大注水量（m³/d） */
  maxInjectionRate: number
  /** 最小注水量（m³/d） */
  minInjectionRate: number
  /** 目标浓度（mg/L） */
  targetConcentration: number
  /** 最大治理周期（天） */
  maxRemediationTime: number
  /** 最大预算（万元） */
  maxBudget: number
}

/**
 * 抽水-处理系统优化阈值
 */
export const REMEDIATION_THRESHOLDS: RemediationThresholds = {
  maxPumpingRate: 5000,
  minPumpingRate: 10,
  maxInjectionRate: 3000,
  minInjectionRate: 5,
  targetConcentration: 0.01,
  maxRemediationTime: 3650,
  maxBudget: 10000,
}

/**
 * 获取饮用水标准值
 * @param contaminantCode 污染物代码
 * @returns 标准限值
 */
export function getDrinkingWaterStandard(contaminantCode: string): number {
  const standard = DRINKING_WATER_STANDARDS[contaminantCode.toLowerCase()]
  return standard?.limit ?? 0
}

/**
 * 获取地下水质量等级
 * @param contaminantCode 污染物代码
 * @param concentration 浓度值
 * @returns 质量等级（1-5）
 */
export function getGroundwaterQualityClass(contaminantCode: string, concentration: number): number {
  const standard = GROUNDWATER_QUALITY_STANDARDS[contaminantCode.toLowerCase()]
  if (!standard) return 0

  if (concentration <= standard.classI) return 1
  if (concentration <= standard.classII) return 2
  if (concentration <= standard.classIII) return 3
  if (concentration <= standard.classIV) return 4
  return 5
}

/**
 * 检查质量平衡误差是否超限
 * @param error 误差值（%）
 * @param isGlobal 是否为全局误差
 * @returns 是否超限
 */
export function isMassBalanceErrorExceeded(error: number, isGlobal: boolean = false): boolean {
  const threshold = isGlobal
    ? MASS_BALANCE_THRESHOLDS.globalErrorThreshold
    : MASS_BALANCE_THRESHOLDS.stepErrorThreshold
  return Math.abs(error) > threshold
}

/**
 * 获取浓度值的预警级别
 * @param concentration 浓度值
 * @param threshold 阈值
 * @returns 预警级别（0-正常，1-关注，2-警告，3-危险）
 */
export function getWarningLevel(concentration: number, threshold: number): number {
  const ratio = concentration / threshold
  if (ratio < WARNING_THRESHOLDS.attentionRatio) return 0
  if (ratio < WARNING_THRESHOLDS.warningRatio) return 1
  if (ratio < WARNING_THRESHOLDS.dangerRatio) return 2
  return 3
}

/**
 * 获取健康风险等级
 * @param risk 风险值
 * @returns 风险等级（0-可忽略，1-低，2-中，3-高，4-极高）
 */
export function getHealthRiskLevel(risk: number): number {
  if (risk < HEALTH_RISK_THRESHOLDS.negligibleThreshold) return 0
  if (risk < HEALTH_RISK_THRESHOLDS.lowThreshold) return 1
  if (risk < HEALTH_RISK_THRESHOLDS.mediumThreshold) return 2
  if (risk < HEALTH_RISK_THRESHOLDS.highThreshold) return 3
  return 4
}

/**
 * 检查数据质量是否合格
 * @param missingRate 缺失率（%）
 * @param outlierRate 异常值比例（%）
 * @param duplicateRate 重复率（%）
 * @returns 是否合格
 */
export function isDataQualityAcceptable(
  missingRate: number,
  outlierRate: number,
  duplicateRate: number
): boolean {
  return (
    missingRate <= DATA_QUALITY_THRESHOLDS.missingRateThreshold &&
    outlierRate <= DATA_QUALITY_THRESHOLDS.outlierRateThreshold &&
    duplicateRate <= DATA_QUALITY_THRESHOLDS.duplicateRateThreshold
  )
}
