/**
 * 二维点坐标
 */
export interface Point2D {
  x: number
  y: number
}

/**
 * 三维点坐标
 */
export interface Point3D extends Point2D {
  z: number
}

/**
 * 边界框
 */
export interface BoundingBox {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ?: number
  maxZ?: number
}

/**
 * 线性插值选项
 */
export interface InterpolationOptions {
  /** 外插方式 */
  extrapolate?: boolean | 'zero' | 'hold'
}

/**
 * 统计结果接口
 */
export interface StatisticsResult {
  /** 最小值 */
  min: number
  /** 最大值 */
  max: number
  /** 总和 */
  sum: number
  /** 平均值 */
  mean: number
  /** 中位数 */
  median: number
  /** 方差 */
  variance: number
  /** 标准差 */
  stdDev: number
  /** 数据个数 */
  count: number
  /** 有效值个数 */
  validCount: number
}

/**
 * 直方图统计结果
 */
export interface HistogramResult {
  /** 区间边界 */
  bins: number[]
  /** 每个区间的计数 */
  counts: number[]
  /** 每个区间的频率 */
  frequencies: number[]
}

/**
 * 矩阵（二维数组）
 */
export type Matrix = number[][]

/**
 * 常量定义
 */
export const EPSILON = 1e-10
export const DEG_TO_RAD = Math.PI / 180
export const RAD_TO_DEG = 180 / Math.PI

/**
 * 检查数值是否接近零
 * @param value 数值
 * @param epsilon 容差
 * @returns 是否接近零
 */
export function isZero(value: number, epsilon: number = EPSILON): boolean {
  return Math.abs(value) < epsilon
}

/**
 * 检查两个数值是否近似相等
 * @param a 数值a
 * @param b 数值b
 * @param epsilon 容差
 * @returns 是否近似相等
 */
export function approxEqual(a: number, b: number, epsilon: number = EPSILON): boolean {
  return Math.abs(a - b) < epsilon
}

/**
 * 数值限制在范围内
 * @param value 数值
 * @param min 最小值
 * @param max 最大值
 * @returns 限制后的数值
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * 线性插值
 * @param x0 起点x
 * @param y0 起点y
 * @param x1 终点x
 * @param y1 终点y
 * @param x 插值点x
 * @param options 插值选项
 * @returns 插值结果
 */
export function linearInterpolate(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x: number,
  options: InterpolationOptions = {}
): number {
  const { extrapolate = true } = options

  if (!extrapolate) {
    if (x < Math.min(x0, x1)) {
      return extrapolate === 'zero' ? 0 : y0
    }
    if (x > Math.max(x0, x1)) {
      return extrapolate === 'zero' ? 0 : y1
    }
  }

  if (isZero(x1 - x0)) {
    return (y0 + y1) / 2
  }

  const t = (x - x0) / (x1 - x0)
  return y0 + t * (y1 - y0)
}

/**
 * 双线性插值
 * @param x x坐标
 * @param y y坐标
 * @param x0 x最小值
 * @param x1 x最大值
 * @param y0 y最小值
 * @param y1 y最大值
 * @param q00 (x0,y0)处的值
 * @param q10 (x1,y0)处的值
 * @param q01 (x0,y1)处的值
 * @param q11 (x1,y1)处的值
 * @returns 插值结果
 */
export function bilinearInterpolate(
  x: number,
  y: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  q00: number,
  q10: number,
  q01: number,
  q11: number
): number {
  const dx = x1 - x0
  const dy = y1 - y0

  if (isZero(dx) || isZero(dy)) {
    return (q00 + q10 + q01 + q11) / 4
  }

  const wx = (x - x0) / dx
  const wy = (y - y0) / dy

  const r0 = q00 * (1 - wx) + q10 * wx
  const r1 = q01 * (1 - wx) + q11 * wx

  return r0 * (1 - wy) + r1 * wy
}

/**
 * 三线性插值
 * @param x x坐标
 * @param y y坐标
 * @param z z坐标
 * @param x0 x最小值
 * @param x1 x最大值
 * @param y0 y最小值
 * @param y1 y最大值
 * @param z0 z最小值
 * @param z1 z最大值
 * @param values 8个顶点的值，顺序: (x0,y0,z0), (x1,y0,z0), (x0,y1,z0), (x1,y1,z0), (x0,y0,z1), (x1,y0,z1), (x0,y1,z1), (x1,y1,z1)
 * @returns 插值结果
 */
export function trilinearInterpolate(
  x: number,
  y: number,
  z: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  values: [number, number, number, number, number, number, number, number]
): number {
  const dx = x1 - x0
  const dy = y1 - y0
  const dz = z1 - z0

  if (isZero(dx) || isZero(dy) || isZero(dz)) {
    return values.reduce((a, b) => a + b, 0) / 8
  }

  const wx = (x - x0) / dx
  const wy = (y - y0) / dy
  const wz = (z - z0) / dz

  const c00 = values[0] * (1 - wx) + values[1] * wx
  const c10 = values[2] * (1 - wx) + values[3] * wx
  const c01 = values[4] * (1 - wx) + values[5] * wx
  const c11 = values[6] * (1 - wx) + values[7] * wx

  const c0 = c00 * (1 - wy) + c10 * wy
  const c1 = c01 * (1 - wy) + c11 * wy

  return c0 * (1 - wz) + c1 * wz
}

/**
 * 一维数组线性插值
 * @param xs x坐标数组
 * @param ys y坐标数组
 * @param x 插值点
 * @param options 插值选项
 * @returns 插值结果
 */
export function interp1(
  xs: number[],
  ys: number[],
  x: number,
  options: InterpolationOptions = {}
): number {
  if (xs.length !== ys.length || xs.length < 2) {
    throw new Error('Invalid input arrays')
  }

  const indices = xs.map((_, i) => i).sort((a, b) => xs[a] - xs[b])
  const sortedXs = indices.map((i) => xs[i])
  const sortedYs = indices.map((i) => ys[i])

  if (x <= sortedXs[0]) {
    return options.extrapolate === 'zero' ? 0 : sortedYs[0]
  }
  if (x >= sortedXs[sortedXs.length - 1]) {
    return options.extrapolate === 'zero' ? 0 : sortedYs[sortedYs.length - 1]
  }

  for (let i = 0; i < sortedXs.length - 1; i++) {
    if (x >= sortedXs[i] && x <= sortedXs[i + 1]) {
      return linearInterpolate(
        sortedXs[i],
        sortedYs[i],
        sortedXs[i + 1],
        sortedYs[i + 1],
        x,
        options
      )
    }
  }

  return NaN
}

/**
 * 样条插值（三次样条）
 * @param xs x坐标数组
 * @param ys y坐标数组
 * @param x 插值点
 * @returns 插值结果
 */
export function splineInterpolate(xs: number[], ys: number[], x: number): number {
  const n = xs.length
  if (n < 3) {
    return interp1(xs, ys, x)
  }

  const indices = xs.map((_, i) => i).sort((a, b) => xs[a] - xs[b])
  const sortedX = indices.map((i) => xs[i])
  const sortedY = indices.map((i) => ys[i])

  const h: number[] = []
  const alpha: number[] = []
  const l: number[] = []
  const mu: number[] = []
  const z: number[] = []
  const c: number[] = []
  const b: number[] = []
  const d: number[] = []

  for (let i = 0; i < n - 1; i++) {
    h[i] = sortedX[i + 1] - sortedX[i]
  }

  for (let i = 1; i < n - 1; i++) {
    alpha[i] = (3 / h[i]) * (sortedY[i + 1] - sortedY[i]) - (3 / h[i - 1]) * (sortedY[i] - sortedY[i - 1])
  }

  l[0] = 1
  mu[0] = 0
  z[0] = 0

  for (let i = 1; i < n - 1; i++) {
    l[i] = 2 * (sortedX[i + 1] - sortedX[i - 1]) - h[i - 1] * mu[i - 1]
    mu[i] = h[i] / l[i]
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i]
  }

  l[n - 1] = 1
  z[n - 1] = 0
  c[n - 1] = 0

  for (let j = n - 2; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1]
    b[j] = (sortedY[j + 1] - sortedY[j]) / h[j] - (h[j] * (c[j + 1] + 2 * c[j])) / 3
    d[j] = (c[j + 1] - c[j]) / (3 * h[j])
  }

  if (x <= sortedX[0]) return sortedY[0]
  if (x >= sortedX[n - 1]) return sortedY[n - 1]

  for (let i = 0; i < n - 1; i++) {
    if (x >= sortedX[i] && x <= sortedX[i + 1]) {
      const dx = x - sortedX[i]
      return sortedY[i] + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx
    }
  }

  return NaN
}

/**
 * 计算数组的基本统计量
 * @param data 数值数组
 * @returns 统计结果
 */
export function computeStatistics(data: number[]): StatisticsResult {
  const validData = data.filter((d) => d !== null && d !== undefined && !Number.isNaN(d))
  const count = data.length
  const validCount = validData.length

  if (validCount === 0) {
    return {
      min: NaN,
      max: NaN,
      sum: 0,
      mean: NaN,
      median: NaN,
      variance: NaN,
      stdDev: NaN,
      count,
      validCount: 0,
    }
  }

  const sum = validData.reduce((a, b) => a + b, 0)
  const mean = sum / validCount
  const sorted = [...validData].sort((a, b) => a - b)
  const min = sorted[0]
  const max = sorted[sorted.length - 1]

  const mid = Math.floor(sorted.length / 2)
  const median =
    sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]

  const variance =
    validData.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / validCount
  const stdDev = Math.sqrt(variance)

  return {
    min,
    max,
    sum,
    mean,
    median,
    variance,
    stdDev,
    count,
    validCount,
  }
}

/**
 * 计算百分位数
 * @param data 数值数组
 * @param percentile 百分位数（0-100）
 * @returns 百分位数结果
 */
export function computePercentile(data: number[], percentile: number): number {
  const validData = data.filter((d) => d !== null && d !== undefined && !Number.isNaN(d))

  if (validData.length === 0) {
    return NaN
  }

  const sorted = [...validData].sort((a, b) => a - b)
  const index = (percentile / 100) * (sorted.length - 1)
  const lower = Math.floor(index)
  const upper = Math.ceil(index)

  if (lower === upper) {
    return sorted[lower]
  }

  const weight = index - lower
  return sorted[lower] * (1 - weight) + sorted[upper] * weight
}

/**
 * 计算直方图
 * @param data 数值数组
 * @param bins 区间数量或区间边界数组
 * @returns 直方图结果
 */
export function computeHistogram(
  data: number[],
  bins: number | number[]
): HistogramResult {
  const validData = data.filter((d) => d !== null && d !== undefined && !Number.isNaN(d))

  if (validData.length === 0) {
    return { bins: [], counts: [], frequencies: [] }
  }

  let binEdges: number[]

  if (Array.isArray(bins)) {
    binEdges = [...bins].sort((a, b) => a - b)
  } else {
    const { min, max } = computeStatistics(validData)
    const binWidth = (max - min) / bins
    binEdges = Array.from({ length: bins + 1 }, (_, i) => min + i * binWidth)
  }

  const counts = new Array(binEdges.length - 1).fill(0)

  for (const value of validData) {
    for (let i = 0; i < binEdges.length - 1; i++) {
      if (value >= binEdges[i] && value < binEdges[i + 1]) {
        counts[i]++
        break
      }
    }
  }

  const total = counts.reduce((a, b) => a + b, 0)
  const frequencies = counts.map((c) => (total > 0 ? c / total : 0))

  return {
    bins: binEdges,
    counts,
    frequencies,
  }
}

/**
 * 计算两点之间的欧氏距离
 * @param p1 点1
 * @param p2 点2
 * @returns 距离
 */
export function distance2D(p1: Point2D, p2: Point2D): number {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * 计算三维两点之间的距离
 * @param p1 点1
 * @param p2 点2
 * @returns 距离
 */
export function distance3D(p1: Point3D, p2: Point3D): number {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  const dz = p2.z - p1.z
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

/**
 * 计算曼哈顿距离
 * @param p1 点1
 * @param p2 点2
 * @returns 距离
 */
export function manhattanDistance(p1: Point2D, p2: Point2D): number {
  return Math.abs(p2.x - p1.x) + Math.abs(p2.y - p1.y)
}

/**
 * 计算两点之间的方位角
 * @param p1 起点
 * @param p2 终点
 * @returns 方位角（度，0-360）
 */
export function azimuth(p1: Point2D, p2: Point2D): number {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  let angle = Math.atan2(dx, dy) * RAD_TO_DEG
  if (angle < 0) angle += 360
  return angle
}

/**
 * 计算三角形面积
 * @param p1 顶点1
 * @param p2 顶点2
 * @param p3 顶点3
 * @returns 面积
 */
export function triangleArea(p1: Point2D, p2: Point2D, p3: Point2D): number {
  return (
    Math.abs(
      (p2.x - p1.x) * (p3.y - p1.y) - (p2.y - p1.y) * (p3.x - p1.x)
    ) / 2
  )
}

/**
 * 计算多边形面积（Shoelace公式）
 * @param points 多边形顶点数组
 * @returns 面积
 */
export function polygonArea(points: Point2D[]): number {
  if (points.length < 3) return 0

  let area = 0
  const n = points.length

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    area += points[i].x * points[j].y
    area -= points[j].x * points[i].y
  }

  return Math.abs(area) / 2
}

/**
 * 计算多边形周长
 * @param points 多边形顶点数组
 * @returns 周长
 */
export function polygonPerimeter(points: Point2D[]): number {
  if (points.length < 2) return 0

  let perimeter = 0
  const n = points.length

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    perimeter += distance2D(points[i], points[j])
  }

  return perimeter
}

/**
 * 计算点是否在多边形内（射线法）
 * @param point 点
 * @param polygon 多边形顶点数组
 * @returns 是否在多边形内
 */
export function pointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
  if (polygon.length < 3) return false

  let inside = false
  const n = polygon.length

  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x
    const yi = polygon[i].y
    const xj = polygon[j].x
    const yj = polygon[j].y

    if (((yi > point.y) !== (yj > point.y)) &&
        (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)) {
      inside = !inside
    }
  }

  return inside
}

/**
 * 计算边界框
 * @param points 点数组
 * @returns 边界框
 */
export function computeBoundingBox(points: Point2D[]): BoundingBox {
  if (points.length === 0) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0 }
  }

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  for (const p of points) {
    minX = Math.min(minX, p.x)
    maxX = Math.max(maxX, p.x)
    minY = Math.min(minY, p.y)
    maxY = Math.max(maxY, p.y)
  }

  return { minX, maxX, minY, maxY }
}

/**
 * 计算三维边界框
 * @param points 三维点数组
 * @returns 三维边界框
 */
export function computeBoundingBox3D(points: Point3D[]): BoundingBox {
  if (points.length === 0) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0 }
  }

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity

  for (const p of points) {
    minX = Math.min(minX, p.x)
    maxX = Math.max(maxX, p.x)
    minY = Math.min(minY, p.y)
    maxY = Math.max(maxY, p.y)
    minZ = Math.min(minZ, p.z)
    maxZ = Math.max(maxZ, p.z)
  }

  return { minX, maxX, minY, maxY, minZ, maxZ }
}

/**
 * 计算边界框体积
 * @param bbox 边界框
 * @returns 体积
 */
export function boundingBoxVolume(bbox: BoundingBox): number {
  const dx = bbox.maxX - bbox.minX
  const dy = bbox.maxY - bbox.minY
  const dz = bbox.maxZ !== undefined && bbox.minZ !== undefined ? bbox.maxZ - bbox.minZ : 1
  return dx * dy * dz
}

/**
 * 矩阵加法
 * @param A 矩阵A
 * @param B 矩阵B
 * @returns 结果矩阵
 */
export function matrixAdd(A: Matrix, B: Matrix): Matrix {
  if (A.length !== B.length || A[0].length !== B[0].length) {
    throw new Error('Matrix dimensions mismatch')
  }

  return A.map((row, i) => row.map((val, j) => val + B[i][j]))
}

/**
 * 矩阵减法
 * @param A 矩阵A
 * @param B 矩阵B
 * @returns 结果矩阵
 */
export function matrixSubtract(A: Matrix, B: Matrix): Matrix {
  if (A.length !== B.length || A[0].length !== B[0].length) {
    throw new Error('Matrix dimensions mismatch')
  }

  return A.map((row, i) => row.map((val, j) => val - B[i][j]))
}

/**
 * 矩阵标量乘法
 * @param A 矩阵
 * @param scalar 标量
 * @returns 结果矩阵
 */
export function matrixScalarMultiply(A: Matrix, scalar: number): Matrix {
  return A.map((row) => row.map((val) => val * scalar))
}

/**
 * 矩阵乘法
 * @param A 矩阵A (m×n)
 * @param B 矩阵B (n×p)
 * @returns 结果矩阵 (m×p)
 */
export function matrixMultiply(A: Matrix, B: Matrix): Matrix {
  const m = A.length
  const n = A[0].length
  const p = B[0].length

  if (B.length !== n) {
    throw new Error('Matrix dimensions mismatch for multiplication')
  }

  const result: Matrix = Array(m)
    .fill(0)
    .map(() => Array(p).fill(0))

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < p; j++) {
      for (let k = 0; k < n; k++) {
        result[i][j] += A[i][k] * B[k][j]
      }
    }
  }

  return result
}

/**
 * 矩阵转置
 * @param A 矩阵
 * @returns 转置矩阵
 */
export function matrixTranspose(A: Matrix): Matrix {
  const m = A.length
  const n = A[0].length
  const result: Matrix = Array(n)
    .fill(0)
    .map(() => Array(m).fill(0))

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      result[j][i] = A[i][j]
    }
  }

  return result
}

/**
 * 计算行列式（2x2或3x3矩阵）
 * @param A 矩阵
 * @returns 行列式值
 */
export function determinant(A: Matrix): number {
  const n = A.length

  if (n === 2) {
    return A[0][0] * A[1][1] - A[0][1] * A[1][0]
  }

  if (n === 3) {
    return (
      A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
      A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
      A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0])
    )
  }

  throw new Error('Determinant only supported for 2x2 and 3x3 matrices')
}

/**
 * 计算向量点积
 * @param v1 向量1
 * @param v2 向量2
 * @returns 点积
 */
export function dotProduct(v1: number[], v2: number[]): number {
  if (v1.length !== v2.length) {
    throw new Error('Vector dimensions mismatch')
  }

  return v1.reduce((sum, val, i) => sum + val * v2[i], 0)
}

/**
 * 计算向量叉积（三维）
 * @param v1 向量1
 * @param v2 向量2
 * @returns 叉积向量
 */
export function crossProduct(v1: number[], v2: number[]): number[] {
  if (v1.length !== 3 || v2.length !== 3) {
    throw new Error('Cross product requires 3D vectors')
  }

  return [
    v1[1] * v2[2] - v1[2] * v2[1],
    v1[2] * v2[0] - v1[0] * v2[2],
    v1[0] * v2[1] - v1[1] * v2[0],
  ]
}

/**
 * 计算向量范数
 * @param v 向量
 * @param p 范数阶数
 * @returns 范数值
 */
export function vectorNorm(v: number[], p: number = 2): number {
  if (p === Infinity) {
    return Math.max(...v.map((x) => Math.abs(x)))
  }

  if (p === 0) {
    return v.filter((x) => x !== 0).length
  }

  return Math.pow(v.reduce((sum, x) => sum + Math.pow(Math.abs(x), p), 0), 1 / p)
}

/**
 * 向量归一化
 * @param v 向量
 * @returns 单位向量
 */
export function normalizeVector(v: number[]): number[] {
  const norm = vectorNorm(v)
  if (isZero(norm)) {
    return v.map(() => 0)
  }
  return v.map((x) => x / norm)
}

/**
 * 角度转弧度
 * @param degrees 角度
 * @returns 弧度
 */
export function degToRad(degrees: number): number {
  return degrees * DEG_TO_RAD
}

/**
 * 弧度转角度
 * @param radians 弧度
 * @returns 角度
 */
export function radToDeg(radians: number): number {
  return radians * RAD_TO_DEG
}

/**
 * 计算对数（支持任意底数）
 * @param x 数值
 * @param base 底数
 * @returns 对数值
 */
export function logBase(x: number, base: number): number {
  return Math.log(x) / Math.log(base)
}

/**
 * 计算质量平衡误差
 * @param inflow 流入量
 * @param outflow 流出量
 * @returns 误差百分比
 */
export function computeMassBalanceError(inflow: number, outflow: number): number {
  if (isZero(inflow) && isZero(outflow)) {
    return 0
  }
  return ((inflow - outflow) / Math.max(Math.abs(inflow), Math.abs(outflow))) * 100
}

/**
 * 计算Courant数
 * @param velocity 速度
 * @param deltaT 时间步长
 * @param deltaX 空间步长
 * @returns Courant数
 */
export function computeCourantNumber(
  velocity: number,
  deltaT: number,
  deltaX: number
): number {
  return (Math.abs(velocity) * deltaT) / deltaX
}

/**
 * 计算Peclet数
 * @param velocity 速度
 * @param deltaX 空间步长
 * @param dispersion 弥散系数
 * @returns Peclet数
 */
export function computePecletNumber(
  velocity: number,
  deltaX: number,
  dispersion: number
): number {
  return (Math.abs(velocity) * deltaX) / dispersion
}

/**
 * 计算达西速度
 * @param hydraulicConductivity 水力传导系数
 * @param hydraulicGradient 水力梯度
 * @returns 达西速度
 */
export function computeDarcyVelocity(
  hydraulicConductivity: number,
  hydraulicGradient: number
): number {
  return hydraulicConductivity * hydraulicGradient
}

/**
 * 计算实际流速
 * @param darcyVelocity 达西速度
 * @param porosity 孔隙度
 * @returns 实际流速
 */
export function computeSeepageVelocity(darcyVelocity: number, porosity: number): number {
  return darcyVelocity / porosity
}

/**
 * 高斯函数
 * @param x x值
 * @param mean 均值
 * @param stdDev 标准差
 * @returns 函数值
 */
export function gaussian(x: number, mean: number = 0, stdDev: number = 1): number {
  return (
    Math.exp(-Math.pow(x - mean, 2) / (2 * Math.pow(stdDev, 2))) /
    (stdDev * Math.sqrt(2 * Math.PI))
  )
}

/**
 * 误差函数近似
 * @param x x值
 * @returns 误差函数值
 */
export function erf(x: number): number {
  const sign = x >= 0 ? 1 : -1
  x = Math.abs(x)

  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const p = 0.3275911

  const t = 1 / (1 + p * x)
  const y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)

  return sign * y
}

/**
 * 正态分布累积分布函数
 * @param x x值
 * @returns 累积概率
 */
export function normalCDF(x: number): number {
  return 0.5 * (1 + erf(x / Math.sqrt(2)))
}

/**
 * 线性回归
 * @param x x值数组
 * @param y y值数组
 * @returns {斜率, 截距, 相关系数}
 */
export function linearRegression(
  x: number[],
  y: number[]
): { slope: number; intercept: number; rSquared: number } {
  if (x.length !== y.length || x.length < 2) {
    throw new Error('Invalid input arrays')
  }

  const n = x.length
  let sumX = 0
  let sumY = 0
  let sumXY = 0
  let sumX2 = 0
  let sumY2 = 0

  for (let i = 0; i < n; i++) {
    sumX += x[i]
    sumY += y[i]
    sumXY += x[i] * y[i]
    sumX2 += x[i] * x[i]
    sumY2 += y[i] * y[i]
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n

  const ssTotal = sumY2 - (sumY * sumY) / n
  const ssResidual = sumY2 - slope * sumXY - intercept * sumY
  const rSquared = 1 - ssResidual / ssTotal

  return { slope, intercept, rSquared }
}

/**
 * 移动平均
 * @param data 数据数组
 * @param windowSize 窗口大小
 * @returns 平滑后的数据
 */
export function movingAverage(data: number[], windowSize: number): number[] {
  if (windowSize <= 0) {
    throw new Error('Window size must be positive')
  }

  if (windowSize === 1) {
    return [...data]
  }

  const result: number[] = []
  const halfWindow = Math.floor(windowSize / 2)

  for (let i = 0; i < data.length; i++) {
    let sum = 0
    let count = 0

    for (let j = i - halfWindow; j <= i + halfWindow; j++) {
      if (j >= 0 && j < data.length) {
        sum += data[j]
        count++
      }
    }

    result.push(sum / count)
  }

  return result
}

/**
 * 指数平滑
 * @param data 数据数组
 * @param alpha 平滑因子（0-1）
 * @returns 平滑后的数据
 */
export function exponentialSmoothing(data: number[], alpha: number): number[] {
  if (alpha <= 0 || alpha > 1) {
    throw new Error('Alpha must be in (0, 1]')
  }

  const result: number[] = []
  let previous = data[0]

  for (let i = 0; i < data.length; i++) {
    const current = alpha * data[i] + (1 - alpha) * previous
    result.push(current)
    previous = current
  }

  return result
}

/**
 * 检测异常值（IQR方法）
 * @param data 数据数组
 * @param threshold 阈值倍数
 * @returns 异常值索引数组
 */
export function detectOutliers(data: number[], threshold: number = 1.5): number[] {
  const validData = data.filter((d) => d !== null && d !== undefined && !Number.isNaN(d))
  const q1 = computePercentile(validData, 25)
  const q3 = computePercentile(validData, 75)
  const iqr = q3 - q1

  const lowerBound = q1 - threshold * iqr
  const upperBound = q3 + threshold * iqr

  const outliers: number[] = []
  for (let i = 0; i < data.length; i++) {
    if (
      data[i] !== null &&
      data[i] !== undefined &&
      !Number.isNaN(data[i]) &&
      (data[i] < lowerBound || data[i] > upperBound)
    ) {
      outliers.push(i)
    }
  }

  return outliers
}

/**
 * 坐标转换 - WGS84转GCJ02（火星坐标系）
 * @param lng 经度
 * @param lat 纬度
 * @returns 转换后的坐标
 */
export function wgs84ToGcj02(lng: number, lat: number): { lng: number; lat: number } {
  const a = 6378245.0
  const ee = 0.00669342162296594323

  if (lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271) {
    return { lng, lat }
  }

  let dLat = transformLat(lng - 105.0, lat - 35.0)
  let dLng = transformLng(lng - 105.0, lat - 35.0)

  const radLat = (lat / 180.0) * Math.PI
  let magic = Math.sin(radLat)
  magic = 1 - ee * magic * magic
  const sqrtMagic = Math.sqrt(magic)

  dLat = (dLat * 180.0) / (((a * (1 - ee)) / (magic * sqrtMagic)) * Math.PI)
  dLng = (dLng * 180.0) / ((a / sqrtMagic) * Math.cos(radLat) * Math.PI)

  return {
    lng: lng + dLng,
    lat: lat + dLat,
  }
}

function transformLat(x: number, y: number): number {
  let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x))
  ret += ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0) / 3.0
  ret += ((20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin((y / 3.0) * Math.PI)) * 2.0) / 3.0
  ret += ((160.0 * Math.sin((y / 12.0) * Math.PI) + 320 * Math.sin((y * Math.PI) / 30.0)) * 2.0) / 3.0
  return ret
}

function transformLng(x: number, y: number): number {
  let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x))
  ret += ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0) / 3.0
  ret += ((20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin((x / 3.0) * Math.PI)) * 2.0) / 3.0
  ret += ((150.0 * Math.sin((x / 12.0) * Math.PI) + 300.0 * Math.sin((x / 30.0) * Math.PI)) * 2.0) / 3.0
  return ret
}
