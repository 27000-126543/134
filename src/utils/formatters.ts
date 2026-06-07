import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

/**
 * 数字格式化选项
 */
export interface NumberFormatOptions {
  /** 小数位数 */
  decimals?: number
  /** 是否使用千分位分隔符 */
  thousandsSeparator?: boolean
  /** 小数点符号 */
  decimalSeparator?: string
  /** 千分位符号 */
  thousandsSeparatorSymbol?: string
  /** 是否显示正号 */
  showPlusSign?: boolean
  /** 是否显示尾随零 */
  trailingZeros?: boolean
  /** 是否使用科学计数法阈值 */
  scientificThreshold?: number
}

/**
 * 单位格式化选项
 */
export interface UnitFormatOptions extends NumberFormatOptions {
  /** 单位字符串 */
  unit?: string
  /** 单位位置 */
  unitPosition?: 'before' | 'after'
  /** 空格 */
  spaceBetween?: boolean
  /** 是否自动转换单位 */
  autoUnit?: boolean
}

/**
 * 日期格式化选项
 */
export interface DateFormatOptions {
  /** 格式化模板 */
  template?: string
  /** 是否显示相对时间 */
  relative?: boolean
  /** 时区 */
  timezone?: string
}

/**
 * 浓度格式化选项
 */
export interface ConcentrationFormatOptions extends UnitFormatOptions {
  /** 是否自动转换单位 */
  autoUnit?: boolean
  /** 阈值 */
  threshold?: number
}

/**
 * 体积格式化选项
 */
export interface VolumeFormatOptions extends UnitFormatOptions {
  /** 是否自动转换单位 */
  autoUnit?: boolean
}

/**
 * 百分比格式化选项
 */
export interface PercentageFormatOptions extends NumberFormatOptions {
  /** 是否显示百分号 */
  showSymbol?: boolean
  /** 是否显示正负号 */
  showSign?: boolean
}

/**
 * 坐标格式化选项
 */
export interface CoordinateFormatOptions {
  /** 小数位数 */
  decimals?: number
  /** 是否显示度分秒 */
  dms?: boolean
  /** 是否显示方向 */
  showDirection?: boolean
}

/**
 * 格式化数字
 * @param value 数值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatNumber(value: number | null | undefined, options: NumberFormatOptions = {}): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '-'
  }

  const {
    decimals = 2,
    thousandsSeparator = true,
    decimalSeparator = '.',
    thousandsSeparatorSymbol = ',',
    showPlusSign = false,
    trailingZeros = true,
    scientificThreshold = 1e10,
  } = options

  if (Math.abs(value) >= scientificThreshold) {
    return value.toExponential(decimals)
  }

  let formatted = value.toFixed(decimals)

  if (!trailingZeros) {
    formatted = parseFloat(formatted).toString()
  }

  if (thousandsSeparator) {
    const parts = formatted.split('.')
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparatorSymbol)
    formatted = parts.join(decimalSeparator)
  } else {
    formatted = formatted.replace('.', decimalSeparator)
  }

  if (showPlusSign && value > 0) {
    formatted = `+${formatted}`
  }

  return formatted
}

/**
 * 格式化整数
 * @param value 数值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatInteger(value: number | null | undefined): string {
  return formatNumber(value, { decimals: 0 })
}

/**
 * 格式化浮点数
 * @param value 数值
 * @param decimals 小数位数
 * @returns 格式化后的字符串
 */
export function formatFloat(value: number | null | undefined, decimals: number = 2): string {
  return formatNumber(value, { decimals })
}

/**
 * 格式化带单位的数值
 * @param value 数值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatWithUnit(
  value: number | null | undefined,
  options: UnitFormatOptions = {}
): string {
  const { unit = '', unitPosition = 'after', spaceBetween = true, ...numberOptions } = options

  const formattedNumber = formatNumber(value, numberOptions)

  if (!unit) {
    return formattedNumber
  }

  const space = spaceBetween ? ' ' : ''

  return unitPosition === 'after' ? `${formattedNumber}${space}${unit}` : `${unit}${space}${formattedNumber}`
}

/**
 * 格式化浓度
 * @param concentration 浓度值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatConcentration(
  concentration: number | null | undefined,
  options: ConcentrationFormatOptions = {}
): string {
  if (concentration === null || concentration === undefined || Number.isNaN(concentration)) {
    return '-'
  }

  const { autoUnit = true, unit = 'mg/L', decimals = 4, ...rest } = options

  let finalValue = concentration
  let finalUnit = unit

  if (autoUnit) {
    if (concentration < 0.001) {
      finalValue = concentration * 1000
      finalUnit = 'μg/L'
    } else if (concentration >= 1000) {
      finalValue = concentration / 1000
      finalUnit = 'g/L'
    }
  }

  return formatWithUnit(finalValue, {
    unit: finalUnit,
    decimals,
    ...rest,
  })
}

/**
 * 格式化体积
 * @param volume 体积值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatVolume(
  volume: number | null | undefined,
  options: VolumeFormatOptions = {}
): string {
  if (volume === null || volume === undefined || Number.isNaN(volume)) {
    return '-'
  }

  const { autoUnit = true, unit = 'm³', decimals = 2, ...rest } = options

  let finalValue = volume
  let finalUnit = unit

  if (autoUnit) {
    if (volume < 0.001) {
      finalValue = volume * 1000
      finalUnit = 'L'
    } else if (volume >= 1000000) {
      finalValue = volume / 1000000
      finalUnit = 'km³'
    }
  }

  return formatWithUnit(finalValue, {
    unit: finalUnit,
    decimals,
    ...rest,
  })
}

/**
 * 格式化抽水量
 * @param rate 流量值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatFlowRate(
  rate: number | null | undefined,
  options: UnitFormatOptions = {}
): string {
  const { unit = 'm³/d', decimals = 2, ...rest } = options
  return formatWithUnit(rate, { unit, decimals, ...rest })
}

/**
 * 格式化日期
 * @param date 日期
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatDate(
  date: Date | string | number | null | undefined,
  options: DateFormatOptions = {}
): string {
  if (!date) {
    return '-'
  }

  const { template = 'YYYY-MM-DD HH:mm:ss', relative = false } = options

  const d = dayjs(date)

  if (!d.isValid()) {
    return '-'
  }

  if (relative) {
    return d.fromNow()
  }

  return d.format(template)
}

/**
 * 格式化日期（仅日期）
 * @param date 日期
 * @returns 格式化后的字符串
 */
export function formatDateOnly(date: Date | string | number | null | undefined): string {
  return formatDate(date, { template: 'YYYY-MM-DD' })
}

/**
 * 格式化时间
 * @param date 日期
 * @returns 格式化后的字符串
 */
export function formatTimeOnly(date: Date | string | number | null | undefined): string {
  return formatDate(date, { template: 'HH:mm:ss' })
}

/**
 * 格式化相对时间
 * @param date 日期
 * @returns 格式化后的字符串
 */
export function formatRelativeTime(date: Date | string | number | null | undefined): string {
  return formatDate(date, { relative: true })
}

/**
 * 格式化百分比
 * @param value 数值（0-1或百分比数值）
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatPercentage(
  value: number | null | undefined,
  options: PercentageFormatOptions = {}
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '-'
  }

  const { decimals = 2, showSymbol = true, showSign = false, ...rest } = options

  let displayValue = value
  if (Math.abs(value) <= 1 && value !== 0) {
    displayValue = value * 100
  }

  let formatted = formatNumber(displayValue, { decimals, ...rest })

  if (showSign && displayValue > 0) {
    formatted = `+${formatted}`
  }

  if (showSymbol) {
    formatted = `${formatted}%`
  }

  return formatted
}

/**
 * 格式化坐标
 * @param value 坐标值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatCoordinate(
  value: number | null | undefined,
  options: CoordinateFormatOptions = {}
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '-'
  }

  const { decimals = 6, dms = false, showDirection = false } = options

  if (dms) {
    return decimalToDMS(value, showDirection)
  }

  return formatNumber(value, { decimals, thousandsSeparator: false })
}

/**
 * 将十进制度转换为度分秒
 * @param decimal 十进制度
 * @param showDirection 是否显示方向
 * @returns 度分秒格式字符串
 */
export function decimalToDMS(decimal: number, showDirection: boolean = false): string {
  const abs = Math.abs(decimal)
  const degrees = Math.floor(abs)
  const minutesFloat = (abs - degrees) * 60
  const minutes = Math.floor(minutesFloat)
  const seconds = (minutesFloat - minutes) * 60

  let direction = ''
  if (showDirection) {
    direction = decimal >= 0 ? 'N' : 'S'
  }

  return `${degrees}°${minutes}'${seconds.toFixed(1)}"${direction}`
}

/**
 * 格式化面积
 * @param area 面积值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatArea(
  area: number | null | undefined,
  options: UnitFormatOptions = {}
): string {
  const { unit = 'm²', decimals = 2, ...rest } = options
  return formatWithUnit(area, { unit, decimals, ...rest })
}

/**
 * 格式化质量
 * @param mass 质量值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatMass(
  mass: number | null | undefined,
  options: UnitFormatOptions = {}
): string {
  if (mass === null || mass === undefined || Number.isNaN(mass)) {
    return '-'
  }

  const { autoUnit = true, unit = 'kg', decimals = 3, ...rest } = options

  let finalValue = mass
  let finalUnit = unit

  if (autoUnit) {
    if (mass < 0.001) {
      finalValue = mass * 1000000
      finalUnit = 'mg'
    } else if (mass >= 1000) {
      finalValue = mass / 1000
      finalUnit = 't'
    }
  }

  return formatWithUnit(finalValue, {
    unit: finalUnit,
    decimals,
    ...rest,
  })
}

/**
 * 格式化时间长度
 * @param duration 时长（秒）
 * @returns 格式化后的字符串
 */
export function formatDuration(duration: number | null | undefined): string {
  if (duration === null || duration === undefined || Number.isNaN(duration) || duration < 0) {
    return '-'
  }

  const days = Math.floor(duration / 86400)
  const hours = Math.floor((duration % 86400) / 3600)
  const minutes = Math.floor((duration % 3600) / 60)
  const seconds = Math.floor(duration % 60)

  const parts: string[] = []

  if (days > 0) parts.push(`${days}天`)
  if (hours > 0) parts.push(`${hours}小时`)
  if (minutes > 0) parts.push(`${minutes}分钟`)
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}秒`)

  return parts.join(' ')
}

/**
 * 格式化时间长度（简洁版）
 * @param duration 时长（秒）
 * @returns 格式化后的字符串
 */
export function formatDurationShort(duration: number | null | undefined): string {
  if (duration === null || duration === undefined || Number.isNaN(duration) || duration < 0) {
    return '-'
  }

  if (duration < 60) {
    return `${Math.floor(duration)}s`
  }
  if (duration < 3600) {
    return `${Math.floor(duration / 60)}m`
  }
  if (duration < 86400) {
    return `${Math.floor(duration / 3600)}h`
  }
  return `${Math.floor(duration / 86400)}d`
}

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @param decimals 小数位数
 * @returns 格式化后的字符串
 */
export function formatFileSize(bytes: number | null | undefined, decimals: number = 2): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes) || bytes < 0) {
    return '-'
  }

  if (bytes === 0) {
    return '0 B'
  }

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return `${(bytes / Math.pow(k, i)).toFixed(decimals)} ${sizes[i]}`
}

/**
 * 格式化pH值
 * @param ph pH值
 * @returns 格式化后的字符串
 */
export function formatPH(ph: number | null | undefined): string {
  if (ph === null || ph === undefined || Number.isNaN(ph)) {
    return '-'
  }
  return formatNumber(ph, { decimals: 2, thousandsSeparator: false })
}

/**
 * 格式化温度
 * @param temperature 温度值
 * @param unit 温度单位
 * @returns 格式化后的字符串
 */
export function formatTemperature(
  temperature: number | null | undefined,
  unit: string = '°C'
): string {
  return formatWithUnit(temperature, { unit, decimals: 1, spaceBetween: false })
}

/**
 * 格式化速度
 * @param velocity 速度值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatVelocity(
  velocity: number | null | undefined,
  options: UnitFormatOptions = {}
): string {
  const { unit = 'm/d', decimals = 4, ...rest } = options
  return formatWithUnit(velocity, { unit, decimals, ...rest })
}

/**
 * 格式化渗透率
 * @param permeability 渗透率值
 * @param options 格式化选项
 * @returns 格式化后的字符串
 */
export function formatPermeability(
  permeability: number | null | undefined,
  options: UnitFormatOptions = {}
): string {
  if (permeability === null || permeability === undefined || Number.isNaN(permeability)) {
    return '-'
  }

  const { autoUnit = true, unit = 'm/s', decimals = 8, ...rest } = options

  let finalValue = permeability
  let finalUnit = unit

  if (autoUnit && permeability < 1e-6) {
    finalValue = permeability * 86400
    finalUnit = 'm/d'
  }

  return formatWithUnit(finalValue, {
    unit: finalUnit,
    decimals,
    scientificThreshold: 1e-10,
    ...rest,
  })
}

/**
 * 格式化孔隙度
 * @param porosity 孔隙度值（0-1）
 * @returns 格式化后的字符串
 */
export function formatPorosity(porosity: number | null | undefined): string {
  return formatPercentage(porosity, { decimals: 1 })
}

/**
 * 格式化经度
 * @param longitude 经度值
 * @returns 格式化后的字符串
 */
export function formatLongitude(longitude: number | null | undefined): string {
  if (longitude === null || longitude === undefined || Number.isNaN(longitude)) {
    return '-'
  }

  const direction = longitude >= 0 ? 'E' : 'W'
  return `${formatCoordinate(Math.abs(longitude), { decimals: 6 })} ${direction}`
}

/**
 * 格式化纬度
 * @param latitude 纬度值
 * @returns 格式化后的字符串
 */
export function formatLatitude(latitude: number | null | undefined): string {
  if (latitude === null || latitude === undefined || Number.isNaN(latitude)) {
    return '-'
  }

  const direction = latitude >= 0 ? 'N' : 'S'
  return `${formatCoordinate(Math.abs(latitude), { decimals: 6 })} ${direction}`
}

/**
 * 格式化经纬度坐标对
 * @param longitude 经度
 * @param latitude 纬度
 * @returns 格式化后的字符串
 */
export function formatCoordinates(
  longitude: number | null | undefined,
  latitude: number | null | undefined
): string {
  return `${formatLongitude(longitude)}, ${formatLatitude(latitude)}`
}

/**
 * 格式化三维坐标
 * @param x X坐标
 * @param y Y坐标
 * @param z Z坐标
 * @param decimals 小数位数
 * @returns 格式化后的字符串
 */
export function format3DCoordinates(
  x: number | null | undefined,
  y: number | null | undefined,
  z: number | null | undefined,
  decimals: number = 2
): string {
  return `(${formatCoordinate(x, { decimals })}, ${formatCoordinate(y, { decimals })}, ${formatCoordinate(z, { decimals })})`
}

/**
 * 格式化科学计数法
 * @param value 数值
 * @param decimals 小数位数
 * @returns 格式化后的字符串
 */
export function formatScientific(
  value: number | null | undefined,
  decimals: number = 2
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '-'
  }
  return value.toExponential(decimals)
}

/**
 * 格式化误差值
 * @param error 误差值
 * @param decimals 小数位数
 * @returns 格式化后的字符串
 */
export function formatError(error: number | null | undefined, decimals: number = 4): string {
  if (error === null || error === undefined || Number.isNaN(error)) {
    return '-'
  }

  const absError = Math.abs(error)
  const sign = error > 0 ? '+' : error < 0 ? '-' : ''

  return `${sign}${formatNumber(absError, { decimals })}`
}

/**
 * 格式化范围
 * @param min 最小值
 * @param max 最大值
 * @param decimals 小数位数
 * @returns 格式化后的字符串
 */
export function formatRange(
  min: number | null | undefined,
  max: number | null | undefined,
  decimals: number = 2
): string {
  if (min === null || min === undefined || max === null || max === undefined) {
    return '-'
  }
  return `${formatNumber(min, { decimals })} ~ ${formatNumber(max, { decimals })}`
}
