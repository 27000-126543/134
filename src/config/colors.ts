/**
 * 颜色配置接口
 */
export interface ColorStop {
  value: number
  color: string
}

/**
 * 主题色配置
 */
export interface ThemeColors {
  /** 主色调 - 深海蓝 */
  primary: string
  /** 辅助色 - 水青色 */
  secondary: string
  /** 成功色 */
  success: string
  /** 警告色 */
  warning: string
  /** 危险色 */
  danger: string
  /** 信息色 */
  info: string
  /** 背景色 */
  background: {
    dark: string
    darker: string
    light: string
  }
  /** 文本色 */
  text: {
    primary: string
    secondary: string
    disabled: string
  }
}

/**
 * 预警色带配置
 */
export interface WarningColors {
  /** 正常 - 绿色 */
  normal: string
  /** 关注 - 黄色 */
  attention: string
  /** 警告 - 橙色 */
  warning: string
  /** 危险 - 红色 */
  danger: string
}

/**
 * 地层颜色配置
 */
export interface StratumColors {
  /** 粘土 */
  clay: string
  /** 粉质粘土 */
  siltyClay: string
  /** 粉土 */
  silt: string
  /** 砂土 */
  sand: string
  /** 砾石 */
  gravel: string
  /** 岩石 */
  rock: string
}

/**
 * 图层颜色配置
 */
export interface LayerColors {
  /** 含水层 */
  aquifer: string
  /** 隔水层 */
  aquitard: string
  /** 污染羽 */
  plume: string
  /** 监测井 */
  monitoringWell: string
  /** 抽水井 */
  pumpingWell: string
  /** 注水井 */
  injectionWell: string
  /** 流线 */
  streamline: string
}

/**
 * 图表配色方案
 */
export interface ChartColors {
  /** 分类色板 */
  categorical: string[]
  /** 渐变色板 */
  sequential: string[]
  /** 发散色板 */
  diverging: string[]
}

/**
 * 主题色配置
 */
export const THEME_COLORS: ThemeColors = {
  primary: '#0A2463',
  secondary: '#3E92CC',
  success: '#2ECC71',
  warning: '#F1C40F',
  danger: '#E74C3C',
  info: '#3498DB',
  background: {
    dark: '#1B263B',
    darker: '#0D1B2A',
    light: '#E0E1DD',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#A9B4C2',
    disabled: '#6C757D',
  },
}

/**
 * 预警级别颜色配置
 */
export const WARNING_COLORS: WarningColors = {
  normal: '#2ECC71',
  attention: '#F1C40F',
  warning: '#E67E22',
  danger: '#E74C3C',
}

/**
 * 预警级别透明度配置
 */
export const WARNING_ALPHA: Record<string, number> = {
  normal: 0.6,
  attention: 0.7,
  warning: 0.8,
  danger: 0.9,
}

/**
 * 地层颜色配置
 */
export const STRATUM_COLORS: StratumColors = {
  clay: '#8B4513',
  siltyClay: '#A0522D',
  silt: '#DEB887',
  sand: '#F4A460',
  gravel: '#D2691E',
  rock: '#696969',
}

/**
 * 图层颜色配置
 */
export const LAYER_COLORS: LayerColors = {
  aquifer: '#4A90D9',
  aquitard: '#8B7355',
  plume: '#FF6B6B',
  monitoringWell: '#FFD700',
  pumpingWell: '#FF4500',
  injectionWell: '#00CED1',
  streamline: '#00FF7F',
}

/**
 * 图表配色方案
 */
export const CHART_COLORS: ChartColors = {
  categorical: [
    '#3E92CC',
    '#E74C3C',
    '#2ECC71',
    '#F1C40F',
    '#9B59B6',
    '#E67E22',
    '#1ABC9C',
    '#34495E',
  ],
  sequential: [
    '#E3F2FD',
    '#BBDEFB',
    '#90CAF9',
    '#64B5F6',
    '#42A5F5',
    '#2196F3',
    '#1E88E5',
    '#1976D2',
    '#1565C0',
    '#0D47A1',
  ],
  diverging: [
    '#053061',
    '#2166AC',
    '#4393C3',
    '#92C5DE',
    '#D1E5F0',
    '#F7F7F7',
    '#FDDBC7',
    '#F4A582',
    '#D6604D',
    '#B2182B',
    '#67001F',
  ],
}

/**
 * 浓度色阶配置
 * 从低浓度（青色）到高浓度（红色）
 */
export const CONCENTRATION_COLOR_STOPS: ColorStop[] = [
  { value: 0, color: '#00FFCC' },
  { value: 0.1, color: '#00E6A8' },
  { value: 0.2, color: '#00CC85' },
  { value: 0.3, color: '#33D966' },
  { value: 0.4, color: '#66E64D' },
  { value: 0.5, color: '#B3F233' },
  { value: 0.6, color: '#FFFF00' },
  { value: 0.7, color: '#FFCC00' },
  { value: 0.75, color: '#FF9933' },
  { value: 0.8, color: '#FF6600' },
  { value: 0.85, color: '#FF3300' },
  { value: 0.9, color: '#FF0000' },
  { value: 0.95, color: '#CC0000' },
  { value: 1, color: '#990000' },
]

/**
 * 温度色阶配置
 */
export const TEMPERATURE_COLOR_STOPS: ColorStop[] = [
  { value: 0, color: '#0000FF' },
  { value: 0.25, color: '#00FFFF' },
  { value: 0.5, color: '#00FF00' },
  { value: 0.75, color: '#FFFF00' },
  { value: 1, color: '#FF0000' },
]

/**
 * 高程色阶配置
 */
export const ELEVATION_COLOR_STOPS: ColorStop[] = [
  { value: 0, color: '#000080' },
  { value: 0.2, color: '#0066CC' },
  { value: 0.4, color: '#66CC66' },
  { value: 0.6, color: '#CCCC00' },
  { value: 0.8, color: '#CC6600' },
  { value: 1, color: '#660000' },
]

/**
 * 风险热力图色阶
 */
export const RISK_HEATMAP_COLOR_STOPS: ColorStop[] = [
  { value: 0, color: '#FFFFFF' },
  { value: 0.1, color: '#E6F2FF' },
  { value: 0.2, color: '#B3D9FF' },
  { value: 0.3, color: '#80BFFF' },
  { value: 0.4, color: '#4DA6FF' },
  { value: 0.5, color: '#FFD700' },
  { value: 0.6, color: '#FFAA00' },
  { value: 0.7, color: '#FF7F00' },
  { value: 0.8, color: '#FF5500' },
  { value: 0.9, color: '#FF2A00' },
  { value: 1, color: '#CC0000' },
]

/**
 * 速度矢量色阶
 */
export const VELOCITY_COLOR_STOPS: ColorStop[] = [
  { value: 0, color: '#1A5276' },
  { value: 0.25, color: '#2E86C1' },
  { value: 0.5, color: '#5DADE2' },
  { value: 0.75, color: '#AED6F1' },
  { value: 1, color: '#EBF5FB' },
]

/**
 * 同位素色阶
 */
export const ISOTOPE_COLOR_STOPS: ColorStop[] = [
  { value: 0, color: '#4B0082' },
  { value: 0.2, color: '#8A2BE2' },
  { value: 0.4, color: '#9932CC' },
  { value: 0.6, color: '#BA55D3' },
  { value: 0.8, color: '#EE82EE' },
  { value: 1, color: '#FFB6C1' },
]

/**
 * 浓度色阶（对数刻度）
 */
export const LOG_CONCENTRATION_COLORS: string[] = [
  '#00FFCC',
  '#00CC85',
  '#33D966',
  '#B3F233',
  '#FFFF00',
  '#FFCC00',
  '#FF9933',
  '#FF6600',
  '#FF3300',
  '#CC0000',
]

/**
 * 预警级别色带
 */
export const WARNING_COLOR_BAND: string[] = [
  '#2ECC71',
  '#58D68D',
  '#F1C40F',
  '#F39C12',
  '#E67E22',
  '#D35400',
  '#E74C3C',
  '#C0392B',
]

/**
 * 水质分类颜色
 * I类到V类
 */
export const WATER_QUALITY_COLORS: string[] = [
  '#0066CC',
  '#33CC33',
  '#99CC00',
  '#FFCC00',
  '#FF0000',
]

/**
 * 风险等级颜色
 */
export const RISK_LEVEL_COLORS: Record<string, string> = {
  negligible: '#85C1E9',
  low: '#58D68D',
  medium: '#F1C40F',
  high: '#E67E22',
  very_high: '#E74C3C',
}

/**
 * 模拟状态颜色
 */
export const SIMULATION_STATUS_COLORS: Record<string, string> = {
  data_upload: '#3498DB',
  pending_validation: '#95A5A6',
  data_preprocessing: '#3498DB',
  mesh_generation: '#9B59B6',
  flow_computation: '#3498DB',
  transport_computation: '#E74C3C',
  risk_assessment: '#F39C12',
  pending_engineer_verification: '#F1C40F',
  pending_supervisor_approval: '#E67E22',
  pushed_to_team: '#2ECC71',
  completed: '#27AE60',
  error_rollback: '#E74C3C',
  paused: '#95A5A6',
  cancelled: '#7F8C8D',
}

/**
 * 三维场景环境配置
 */
export interface SceneEnvironmentColors {
  /** 背景色 */
  background: string
  /** 雾颜色 */
  fog: string
  /** 主光源颜色 */
  mainLight: string
  /** 环境光颜色 */
  ambientLight: string
  /** 边缘光颜色 */
  rimLight: string
}

/**
 * 三维场景环境颜色配置
 */
export const SCENE_ENVIRONMENT: SceneEnvironmentColors = {
  background: '#0D1B2A',
  fog: '#0D1B2A',
  mainLight: '#FFF5E6',
  ambientLight: '#4A90D9',
  rimLight: '#3E92CC',
}

/**
 * 污染羽等值面透明度配置
 */
export const PLUME_OPACITY: number[] = [0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95]

/**
 * 污染羽等值面数量
 */
export const PLUME_ISOSURFACE_COUNT: number = 7

/**
 * 获取浓度对应的颜色
 * @param concentration 浓度值
 * @param maxConcentration 最大浓度值
 * @param colorStops 色阶配置
 * @returns 颜色值
 */
export function getConcentrationColor(
  concentration: number,
  maxConcentration: number,
  colorStops: ColorStop[] = CONCENTRATION_COLOR_STOPS
): string {
  const normalizedValue = maxConcentration > 0 ? concentration / maxConcentration : 0
  const clampedValue = Math.max(0, Math.min(1, normalizedValue))

  for (let i = 0; i < colorStops.length - 1; i++) {
    const current = colorStops[i]
    const next = colorStops[i + 1]

    if (clampedValue >= current.value && clampedValue <= next.value) {
      const t = (clampedValue - current.value) / (next.value - current.value)
      return interpolateColor(current.color, next.color, t)
    }
  }

  return colorStops[colorStops.length - 1].color
}

/**
 * 线性插值颜色
 * @param color1 起始颜色
 * @param color2 结束颜色
 * @param t 插值因子（0-1）
 * @returns 插值后的颜色
 */
function interpolateColor(color1: string, color2: string, t: number): string {
  const hex1 = color1.replace('#', '')
  const hex2 = color2.replace('#', '')

  const r1 = parseInt(hex1.substring(0, 2), 16)
  const g1 = parseInt(hex1.substring(2, 4), 16)
  const b1 = parseInt(hex1.substring(4, 6), 16)

  const r2 = parseInt(hex2.substring(0, 2), 16)
  const g2 = parseInt(hex2.substring(2, 4), 16)
  const b2 = parseInt(hex2.substring(4, 6), 16)

  const r = Math.round(r1 + (r2 - r1) * t)
  const g = Math.round(g1 + (g2 - g1) * t)
  const b = Math.round(b1 + (b2 - b1) * t)

  return `rgb(${r}, ${g}, ${b})`
}

/**
 * 根据预警级别获取颜色
 * @param level 预警级别
 * @returns 颜色值
 */
export function getWarningColor(level: string): string {
  return WARNING_COLORS[level as keyof WarningColors] || THEME_COLORS.info
}

/**
 * 根据风险等级获取颜色
 * @param level 风险等级
 * @returns 颜色值
 */
export function getRiskLevelColor(level: string): string {
  return RISK_LEVEL_COLORS[level] || THEME_COLORS.info
}

/**
 * 根据模拟状态获取颜色
 * @param status 模拟状态
 * @returns 颜色值
 */
export function getSimulationStatusColor(status: string): string {
  return SIMULATION_STATUS_COLORS[status] || THEME_COLORS.secondary
}

/**
 * 根据水质类别获取颜色
 * @param qualityClass 水质类别（1-5）
 * @returns 颜色值
 */
export function getWaterQualityColor(qualityClass: number): string {
  const index = Math.max(0, Math.min(4, qualityClass - 1))
  return WATER_QUALITY_COLORS[index]
}

/**
 * 根据地层类型获取颜色
 * @param stratumType 地层类型
 * @returns 颜色值
 */
export function getStratumColor(stratumType: string): string {
  return STRATUM_COLORS[stratumType as keyof StratumColors] || '#808080'
}
