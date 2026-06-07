import { z } from 'zod'

/**
 * 校验结果接口
 */
export interface ValidationResult {
  /** 是否通过校验 */
  valid: boolean
  /** 错误信息列表 */
  errors: string[]
  /** 警告信息列表 */
  warnings: string[]
}

/**
 * 参数校验选项
 */
export interface ValidationOptions {
  /** 是否允许为空 */
  allowEmpty?: boolean
  /** 是否严格模式 */
  strict?: boolean
  /** 自定义校验函数 */
  customValidator?: (value: unknown) => boolean | string
}

/**
 * 坐标校验选项
 */
export interface CoordinateValidationOptions {
  /** 最小经度 */
  minLongitude?: number
  /** 最大经度 */
  maxLongitude?: number
  /** 最小纬度 */
  minLatitude?: number
  /** 最大纬度 */
  maxLatitude?: number
  /** 最小高程 */
  minElevation?: number
  /** 最大高程 */
  maxElevation?: number
}

/**
 * 水文地质参数校验选项
 */
export interface HydroGeoParameterValidationOptions {
  /** 最小渗透率 (m/s) */
  minPermeability?: number
  /** 最大渗透率 (m/s) */
  maxPermeability?: number
  /** 最小孔隙度 */
  minPorosity?: number
  /** 最大孔隙度 */
  maxPorosity?: number
  /** 最小水力梯度 */
  minHydraulicGradient?: number
  /** 最大水力梯度 */
  maxHydraulicGradient?: number
}

/**
 * 模拟参数校验选项
 */
export interface SimulationParameterValidationOptions {
  /** 最小时间步长 (天) */
  minTimeStep?: number
  /** 最大时间步长 (天) */
  maxTimeStep?: number
  /** 最小迭代次数 */
  minIterations?: number
  /** 最大迭代次数 */
  maxIterations?: number
  /** 最小收敛准则 */
  minConvergence?: number
  /** 最大收敛准则 */
  maxConvergence?: number
}

/**
 * 文件校验选项
 */
export interface FileValidationOptions {
  /** 允许的文件类型 */
  allowedTypes?: string[]
  /** 最大文件大小 (字节) */
  maxSize?: number
  /** 最小文件大小 (字节) */
  minSize?: number
  /** 允许的扩展名 */
  allowedExtensions?: string[]
}

/**
 * 数值范围校验选项
 */
export interface RangeValidationOptions {
  /** 最小值 */
  min?: number
  /** 最大值 */
  max?: number
  /** 是否包含最小值 */
  inclusiveMin?: boolean
  /** 是否包含最大值 */
  inclusiveMax?: boolean
}

/**
 * 字符串校验选项
 */
export interface StringValidationOptions {
  /** 最小长度 */
  minLength?: number
  /** 最大长度 */
  maxLength?: number
  /** 正则表达式模式 */
  pattern?: RegExp
  /** 是否允许空白 */
  allowWhitespace?: boolean
}

/**
 * 邮箱校验正则
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * 手机号校验正则（中国大陆）
 */
const PHONE_REGEX = /^1[3-9]\d{9}$/

/**
 * 身份证号校验正则（中国大陆）
 */
const ID_CARD_REGEX = /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/

/**
 * 经纬度校验正则
 */
const COORDINATE_REGEX = /^-?\d+\.?\d*$/

/**
 * 日期字符串格式正则
 */
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}(\s\d{2}:\d{2}:\d{2})?$/

/**
 * 创建校验结果
 * @param valid 是否通过
 * @param errors 错误列表
 * @param warnings 警告列表
 * @returns 校验结果
 */
export function createValidationResult(
  valid: boolean,
  errors: string[] = [],
  warnings: string[] = []
): ValidationResult {
  return { valid, errors, warnings }
}

/**
 * 校验必填值
 * @param value 待校验值
 * @param fieldName 字段名
 * @returns 校验结果
 */
export function validateRequired(value: unknown, fieldName: string): ValidationResult {
  if (value === null || value === undefined || value === '') {
    return createValidationResult(false, [`${fieldName}不能为空`])
  }
  if (typeof value === 'string' && value.trim() === '') {
    return createValidationResult(false, [`${fieldName}不能为空`])
  }
  return createValidationResult(true)
}

/**
 * 校验数值类型
 * @param value 待校验值
 * @param fieldName 字段名
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateNumber(
  value: unknown,
  fieldName: string,
  options: RangeValidationOptions & ValidationOptions = {}
): ValidationResult {
  const { allowEmpty = false, min, max, inclusiveMin = true, inclusiveMax = true } = options

  if (value === null || value === undefined || value === '') {
    return createValidationResult(allowEmpty, allowEmpty ? [] : [`${fieldName}不能为空`])
  }

  const num = Number(value)

  if (Number.isNaN(num)) {
    return createValidationResult(false, [`${fieldName}必须是有效的数值`])
  }

  const errors: string[] = []

  if (min !== undefined) {
    if (inclusiveMin ? num < min : num <= min) {
      errors.push(`${fieldName}必须${inclusiveMin ? '≥' : '>'}${min}`)
    }
  }

  if (max !== undefined) {
    if (inclusiveMax ? num > max : num >= max) {
      errors.push(`${fieldName}必须${inclusiveMax ? '≤' : '<'}${max}`)
    }
  }

  return createValidationResult(errors.length === 0, errors)
}

/**
 * 校验整数
 * @param value 待校验值
 * @param fieldName 字段名
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateInteger(
  value: unknown,
  fieldName: string,
  options: RangeValidationOptions & ValidationOptions = {}
): ValidationResult {
  const numberResult = validateNumber(value, fieldName, options)

  if (!numberResult.valid) {
    return numberResult
  }

  const num = Number(value)
  if (!Number.isInteger(num)) {
    return createValidationResult(false, [`${fieldName}必须是整数`])
  }

  return numberResult
}

/**
 * 校验正数值
 * @param value 待校验值
 * @param fieldName 字段名
 * @returns 校验结果
 */
export function validatePositive(value: unknown, fieldName: string): ValidationResult {
  return validateNumber(value, fieldName, { min: 0, inclusiveMin: false })
}

/**
 * 校验非负数值
 * @param value 待校验值
 * @param fieldName 字段名
 * @returns 校验结果
 */
export function validateNonNegative(value: unknown, fieldName: string): ValidationResult {
  return validateNumber(value, fieldName, { min: 0 })
}

/**
 * 校验字符串
 * @param value 待校验值
 * @param fieldName 字段名
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateString(
  value: unknown,
  fieldName: string,
  options: StringValidationOptions & ValidationOptions = {}
): ValidationResult {
  const { allowEmpty = false, minLength, maxLength, pattern, allowWhitespace = true } = options

  if (value === null || value === undefined || value === '') {
    return createValidationResult(allowEmpty, allowEmpty ? [] : [`${fieldName}不能为空`])
  }

  if (typeof value !== 'string') {
    return createValidationResult(false, [`${fieldName}必须是字符串类型`])
  }

  const str = value.trim()
  const errors: string[] = []

  if (!allowWhitespace && /\s/.test(value)) {
    errors.push(`${fieldName}不能包含空白字符`)
  }

  if (minLength !== undefined && str.length < minLength) {
    errors.push(`${fieldName}长度不能少于${minLength}个字符`)
  }

  if (maxLength !== undefined && str.length > maxLength) {
    errors.push(`${fieldName}长度不能超过${maxLength}个字符`)
  }

  if (pattern && !pattern.test(str)) {
    errors.push(`${fieldName}格式不正确`)
  }

  return createValidationResult(errors.length === 0, errors)
}

/**
 * 校验邮箱地址
 * @param email 邮箱地址
 * @returns 校验结果
 */
export function validateEmail(email: unknown): ValidationResult {
  if (email === null || email === undefined || email === '') {
    return createValidationResult(false, ['邮箱地址不能为空'])
  }

  if (typeof email !== 'string') {
    return createValidationResult(false, ['邮箱地址必须是字符串类型'])
  }

  if (!EMAIL_REGEX.test(email)) {
    return createValidationResult(false, ['邮箱地址格式不正确'])
  }

  return createValidationResult(true)
}

/**
 * 校验手机号码
 * @param phone 手机号码
 * @returns 校验结果
 */
export function validatePhone(phone: unknown): ValidationResult {
  if (phone === null || phone === undefined || phone === '') {
    return createValidationResult(false, ['手机号码不能为空'])
  }

  const phoneStr = String(phone)

  if (!PHONE_REGEX.test(phoneStr)) {
    return createValidationResult(false, ['手机号码格式不正确'])
  }

  return createValidationResult(true)
}

/**
 * 校验身份证号
 * @param idCard 身份证号
 * @returns 校验结果
 */
export function validateIdCard(idCard: unknown): ValidationResult {
  if (idCard === null || idCard === undefined || idCard === '') {
    return createValidationResult(false, ['身份证号不能为空'])
  }

  const idCardStr = String(idCard)

  if (!ID_CARD_REGEX.test(idCardStr)) {
    return createValidationResult(false, ['身份证号格式不正确'])
  }

  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']

  let sum = 0
  for (let i = 0; i < 17; i++) {
    sum += parseInt(idCardStr[i]) * weights[i]
  }

  const checkCode = checkCodes[sum % 11]
  if (idCardStr[17].toUpperCase() !== checkCode) {
    return createValidationResult(false, ['身份证号校验码不正确'])
  }

  return createValidationResult(true)
}

/**
 * 校验日期格式
 * @param date 日期
 * @param fieldName 字段名
 * @returns 校验结果
 */
export function validateDate(date: unknown, fieldName: string = '日期'): ValidationResult {
  if (date === null || date === undefined || date === '') {
    return createValidationResult(false, [`${fieldName}不能为空`])
  }

  const dateStr = String(date)

  if (!DATE_REGEX.test(dateStr)) {
    return createValidationResult(false, [`${fieldName}格式不正确，请使用YYYY-MM-DD或YYYY-MM-DD HH:mm:ss格式`])
  }

  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) {
    return createValidationResult(false, [`${fieldName}不是有效的日期`])
  }

  return createValidationResult(true)
}

/**
 * 校验经度
 * @param longitude 经度值
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateLongitude(
  longitude: unknown,
  options: CoordinateValidationOptions = {}
): ValidationResult {
  const { minLongitude = -180, maxLongitude = 180 } = options

  const result = validateNumber(longitude, '经度', {
    min: minLongitude,
    max: maxLongitude,
  })

  if (!result.valid) {
    return result
  }

  if (!COORDINATE_REGEX.test(String(longitude))) {
    return createValidationResult(false, ['经度格式不正确'])
  }

  return result
}

/**
 * 校验纬度
 * @param latitude 纬度值
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateLatitude(
  latitude: unknown,
  options: CoordinateValidationOptions = {}
): ValidationResult {
  const { minLatitude = -90, maxLatitude = 90 } = options

  const result = validateNumber(latitude, '纬度', {
    min: minLatitude,
    max: maxLatitude,
  })

  if (!result.valid) {
    return result
  }

  if (!COORDINATE_REGEX.test(String(latitude))) {
    return createValidationResult(false, ['纬度格式不正确'])
  }

  return result
}

/**
 * 校验高程
 * @param elevation 高程值
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateElevation(
  elevation: unknown,
  options: CoordinateValidationOptions = {}
): ValidationResult {
  const { minElevation = -10000, maxElevation = 10000 } = options

  return validateNumber(elevation, '高程', {
    min: minElevation,
    max: maxElevation,
  })
}

/**
 * 校验三维坐标
 * @param x X坐标
 * @param y Y坐标
 * @param z Z坐标
 * @param options 校验选项
 * @returns 校验结果
 */
export function validate3DCoordinate(
  x: unknown,
  y: unknown,
  z: unknown,
  options: CoordinateValidationOptions = {}
): ValidationResult {
  const { minLongitude, maxLongitude, minLatitude, maxLatitude, minElevation, maxElevation } = options

  const xResult = validateNumber(x, 'X坐标', { min: minLongitude, max: maxLongitude })
  const yResult = validateNumber(y, 'Y坐标', { min: minLatitude, max: maxLatitude })
  const zResult = validateNumber(z, 'Z坐标', { min: minElevation, max: maxElevation })

  const errors = [...xResult.errors, ...yResult.errors, ...zResult.errors]
  const warnings = [...xResult.warnings, ...yResult.warnings, ...zResult.warnings]

  return createValidationResult(errors.length === 0, errors, warnings)
}

/**
 * 校验浓度值
 * @param concentration 浓度值
 * @param fieldName 字段名
 * @returns 校验结果
 */
export function validateConcentration(
  concentration: unknown,
  fieldName: string = '浓度'
): ValidationResult {
  return validateNonNegative(concentration, fieldName)
}

/**
 * 校验渗透率
 * @param permeability 渗透率值
 * @param options 校验选项
 * @returns 校验结果
 */
export function validatePermeability(
  permeability: unknown,
  options: HydroGeoParameterValidationOptions = {}
): ValidationResult {
  const { minPermeability = 1e-12, maxPermeability = 1e-1 } = options

  return validateNumber(permeability, '渗透率', {
    min: minPermeability,
    max: maxPermeability,
  })
}

/**
 * 校验孔隙度
 * @param porosity 孔隙度值
 * @param options 校验选项
 * @returns 校验结果
 */
export function validatePorosity(
  porosity: unknown,
  options: HydroGeoParameterValidationOptions = {}
): ValidationResult {
  const { minPorosity = 0.01, maxPorosity = 0.8 } = options

  return validateNumber(porosity, '孔隙度', {
    min: minPorosity,
    max: maxPorosity,
  })
}

/**
 * 校验pH值
 * @param ph pH值
 * @returns 校验结果
 */
export function validatePH(ph: unknown): ValidationResult {
  return validateNumber(ph, 'pH值', { min: 0, max: 14 })
}

/**
 * 校验温度
 * @param temperature 温度值
 * @returns 校验结果
 */
export function validateTemperature(temperature: unknown): ValidationResult {
  return validateNumber(temperature, '温度', { min: -50, max: 100 })
}

/**
 * 校验时间步长
 * @param timeStep 时间步长
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateTimeStep(
  timeStep: unknown,
  options: SimulationParameterValidationOptions = {}
): ValidationResult {
  const { minTimeStep = 0.001, maxTimeStep = 1000 } = options

  return validatePositive(timeStep, '时间步长')
}

/**
 * 校验迭代次数
 * @param iterations 迭代次数
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateIterations(
  iterations: unknown,
  options: SimulationParameterValidationOptions = {}
): ValidationResult {
  const { minIterations = 1, maxIterations = 10000 } = options

  return validateInteger(iterations, '迭代次数', {
    min: minIterations,
    max: maxIterations,
  })
}

/**
 * 校验收敛准则
 * @param convergence 收敛准则
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateConvergence(
  convergence: unknown,
  options: SimulationParameterValidationOptions = {}
): ValidationResult {
  const { minConvergence = 1e-10, maxConvergence = 1e-1 } = options

  return validateNumber(convergence, '收敛准则', {
    min: minConvergence,
    max: maxConvergence,
  })
}

/**
 * 校验文件
 * @param file 文件对象
 * @param options 校验选项
 * @returns 校验结果
 */
export function validateFile(
  file: File | null | undefined,
  options: FileValidationOptions = {}
): ValidationResult {
  const { allowedTypes = [], maxSize = 10 * 1024 * 1024, minSize = 0, allowedExtensions = [] } = options

  if (!file) {
    return createValidationResult(false, ['请选择文件'])
  }

  const errors: string[] = []
  const warnings: string[] = []

  if (file.size < minSize) {
    errors.push(`文件大小不能小于${minSize}字节`)
  }

  if (file.size > maxSize) {
    errors.push(`文件大小不能超过${Math.round(maxSize / 1024 / 1024)}MB`)
  }

  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    errors.push(`不支持的文件类型: ${file.type}`)
  }

  if (allowedExtensions.length > 0) {
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!extension || !allowedExtensions.includes(extension)) {
      errors.push(`不支持的文件扩展名，请上传${allowedExtensions.join(', ')}格式文件`)
    }
  }

  return createValidationResult(errors.length === 0, errors, warnings)
}

/**
 * 校验CSV数据格式
 * @param data 数据数组
 * @param requiredColumns 必填列名
 * @returns 校验结果
 */
export function validateCSVData(
  data: Record<string, unknown>[],
  requiredColumns: string[]
): ValidationResult {
  if (!data || data.length === 0) {
    return createValidationResult(false, ['CSV文件为空或没有数据行'])
  }

  const errors: string[] = []
  const warnings: string[] = []

  const headers = Object.keys(data[0])
  const missingColumns = requiredColumns.filter((col) => !headers.includes(col))

  if (missingColumns.length > 0) {
    errors.push(`缺少必填列: ${missingColumns.join(', ')}`)
  }

  if (data.length < 10) {
    warnings.push('数据行数较少，可能影响模拟精度')
  }

  return createValidationResult(errors.length === 0, errors, warnings)
}

/**
 * 校验时间序列数据
 * @param data 时间序列数据
 * @returns 校验结果
 */
export function validateTimeSeries(
  data: Array<{ time: number | string; value: number }>
): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!data || data.length === 0) {
    return createValidationResult(false, ['时间序列数据为空'])
  }

  if (data.length < 3) {
    warnings.push('时间序列数据点过少，建议至少3个数据点')
  }

  for (let i = 0; i < data.length; i++) {
    const { time, value } = data[i]

    if (time === null || time === undefined || time === '') {
      errors.push(`第${i + 1}行缺少时间戳`)
    }

    if (typeof value !== 'number' || Number.isNaN(value)) {
      errors.push(`第${i + 1}行数值无效`)
    }

    if (i > 0) {
      const prevTime = new Date(String(data[i - 1].time)).getTime()
      const currTime = new Date(String(time)).getTime()
      if (currTime <= prevTime) {
        errors.push(`第${i + 1}行时间戳必须大于前一行`)
      }
    }
  }

  return createValidationResult(errors.length === 0, errors, warnings)
}

/**
 * 校验数组
 * @param value 待校验值
 * @param fieldName 字段名
 * @param minLength 最小长度
 * @param maxLength 最大长度
 * @returns 校验结果
 */
export function validateArray(
  value: unknown,
  fieldName: string,
  minLength: number = 0,
  maxLength: number = Infinity
): ValidationResult {
  if (!Array.isArray(value)) {
    return createValidationResult(false, [`${fieldName}必须是数组类型`])
  }

  if (value.length < minLength) {
    return createValidationResult(false, [`${fieldName}至少需要${minLength}个元素`])
  }

  if (value.length > maxLength) {
    return createValidationResult(false, [`${fieldName}最多只能有${maxLength}个元素`])
  }

  return createValidationResult(true)
}

/**
 * 校验布尔值
 * @param value 待校验值
 * @param fieldName 字段名
 * @returns 校验结果
 */
export function validateBoolean(value: unknown, fieldName: string): ValidationResult {
  if (typeof value !== 'boolean') {
    return createValidationResult(false, [`${fieldName}必须是布尔类型`])
  }
  return createValidationResult(true)
}

/**
 * 校验枚举值
 * @param value 待校验值
 * @param enumObj 枚举对象
 * @param fieldName 字段名
 * @returns 校验结果
 */
export function validateEnum<T extends Record<string, string>>(
  value: unknown,
  enumObj: T,
  fieldName: string
): ValidationResult {
  const validValues = Object.values(enumObj)

  if (!validValues.includes(value as string)) {
    return createValidationResult(false, [
      `${fieldName}必须是以下值之一: ${validValues.join(', ')}`,
    ])
  }

  return createValidationResult(true)
}

/**
 * 组合多个校验结果
 * @param results 校验结果数组
 * @returns 组合后的校验结果
 */
export function combineValidationResults(results: ValidationResult[]): ValidationResult {
  const errors = results.flatMap((r) => r.errors)
  const warnings = results.flatMap((r) => r.warnings)
  return createValidationResult(errors.length === 0, errors, warnings)
}

/**
 * Zod校验方案 - 水文地质参数
 */
export const hydroGeoParameterSchema = z.object({
  permeability: z.number().min(1e-12).max(1e-1),
  porosity: z.number().min(0.01).max(0.8),
  hydraulicConductivity: z.number().min(1e-10).max(1e-1),
  storativity: z.number().min(1e-6).max(0.5).optional(),
  dispersivityLongitudinal: z.number().min(0).max(100).optional(),
  dispersivityTransverse: z.number().min(0).max(10).optional(),
})

/**
 * Zod校验方案 - 坐标点
 */
export const coordinateSchema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number().optional(),
})

/**
 * Zod校验方案 - 浓度数据
 */
export const concentrationDataSchema = z.object({
  time: z.union([z.string(), z.number()]),
  concentration: z.number().min(0),
  wellId: z.string().optional(),
})

/**
 * Zod校验方案 - 监测井数据
 */
export const monitoringWellSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  longitude: z.number().min(-180).max(180),
  latitude: z.number().min(-90).max(90),
  elevation: z.number(),
  depth: z.number().min(0),
  screenTop: z.number(),
  screenBottom: z.number(),
})

/**
 * Zod校验方案 - 污染源数据
 */
export const pollutionSourceSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  type: z.string(),
  longitude: z.number().min(-180).max(180),
  latitude: z.number().min(-90).max(90),
  depth: z.number(),
  contaminant: z.string(),
  concentration: z.number().min(0),
  startTime: z.string(),
  endTime: z.string().optional(),
  massRate: z.number().min(0).optional(),
})

/**
 * 使用Zod进行校验
 * @param schema Zod校验方案
 * @param data 待校验数据
 * @returns 校验结果
 */
export function validateWithZod<T>(schema: z.ZodSchema<T>, data: unknown): ValidationResult {
  const result = schema.safeParse(data)

  if (result.success) {
    return createValidationResult(true)
  }

  const errors = result.error.issues.map(
    (issue) => `${issue.path.join('.')}: ${issue.message}`
  )

  return createValidationResult(false, errors)
}
