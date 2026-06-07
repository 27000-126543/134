/**
 * RGB颜色接口
 */
export interface RGB {
  r: number
  g: number
  b: number
}

/**
 * RGBA颜色接口
 */
export interface RGBA extends RGB {
  a: number
}

/**
 * HSL颜色接口
 */
export interface HSL {
  h: number
  s: number
  l: number
}

/**
 * HSLA颜色接口
 */
export interface HSLA extends HSL {
  a: number
}

/**
 * 颜色停止点接口
 */
export interface ColorStop {
  value: number
  color: string
}

/**
 * 色阶生成选项
 */
export interface ColorScaleOptions {
  /** 颜色空间 */
  colorSpace?: 'rgb' | 'hsl' | 'lab'
  /** 插值方式 */
  interpolation?: 'linear' | 'smooth'
}

/**
 * Hex颜色转RGB
 * @param hex Hex颜色字符串
 * @returns RGB颜色对象
 */
export function hexToRgb(hex: string): RGB {
  let h = hex.replace('#', '')

  if (h.length === 3) {
    h = h.split('').map((c) => c + c).join('')
  }

  if (h.length !== 6) {
    throw new Error('Invalid hex color format')
  }

  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)

  return { r, g, b }
}

/**
 * RGB转Hex颜色
 * @param rgb RGB颜色对象
 * @returns Hex颜色字符串
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const clamped = Math.max(0, Math.min(255, Math.round(n)))
    return clamped.toString(16).padStart(2, '0')
  }

  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`
}

/**
 * RGB转RGBA
 * @param rgb RGB颜色对象
 * @param alpha 透明度
 * @returns RGBA颜色对象
 */
export function rgbToRgba(rgb: RGB, alpha: number = 1): RGBA {
  return { ...rgb, a: Math.max(0, Math.min(1, alpha)) }
}

/**
 * RGBA转RGB字符串
 * @param rgba RGBA颜色对象
 * @returns CSS rgba()字符串
 */
export function rgbaToString(rgba: RGBA): string {
  return `rgba(${Math.round(rgba.r)}, ${Math.round(rgba.g)}, ${Math.round(rgba.b)}, ${rgba.a})`
}

/**
 * RGB转HSL
 * @param rgb RGB颜色对象
 * @returns HSL颜色对象
 */
export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

/**
 * HSL转RGB
 * @param hsl HSL颜色对象
 * @returns RGB颜色对象
 */
export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360
  const s = hsl.s / 100
  const l = hsl.l / 100

  let r: number
  let g: number
  let b: number

  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  }
}

/**
 * 线性插值两个颜色
 * @param color1 起始颜色
 * @param color2 结束颜色
 * @param t 插值因子（0-1）
 * @returns 插值后的颜色字符串
 */
export function interpolateColor(color1: string, color2: string, t: number): string {
  const clampedT = Math.max(0, Math.min(1, t))
  const rgb1 = hexToRgb(color1)
  const rgb2 = hexToRgb(color2)

  const r = rgb1.r + (rgb2.r - rgb1.r) * clampedT
  const g = rgb1.g + (rgb2.g - rgb1.g) * clampedT
  const b = rgb1.b + (rgb2.b - rgb1.b) * clampedT

  return rgbToHex({ r, g, b })
}

/**
 * 在HSL空间插值颜色
 * @param color1 起始颜色
 * @param color2 结束颜色
 * @param t 插值因子（0-1）
 * @returns 插值后的颜色字符串
 */
export function interpolateColorHSL(color1: string, color2: string, t: number): string {
  const clampedT = Math.max(0, Math.min(1, t))
  const hsl1 = rgbToHsl(hexToRgb(color1))
  const hsl2 = rgbToHsl(hexToRgb(color2))

  let h: number
  let deltaH = hsl2.h - hsl1.h

  if (deltaH > 180) {
    deltaH -= 360
  } else if (deltaH < -180) {
    deltaH += 360
  }

  h = (hsl1.h + deltaH * clampedT + 360) % 360
  const s = hsl1.s + (hsl2.s - hsl1.s) * clampedT
  const l = hsl1.l + (hsl2.l - hsl1.l) * clampedT

  return rgbToHex(hslToRgb({ h, s, l }))
}

/**
 * 调整颜色透明度
 * @param color 颜色字符串
 * @param alpha 透明度（0-1）
 * @returns rgba格式颜色字符串
 */
export function setAlpha(color: string, alpha: number): string {
  const rgb = hexToRgb(color)
  const clampedAlpha = Math.max(0, Math.min(1, alpha))
  return rgbaToString({ ...rgb, a: clampedAlpha })
}

/**
 * 获取颜色的透明度
 * @param color 颜色字符串
 * @returns 透明度值
 */
export function getAlpha(color: string): number {
  if (color.startsWith('rgba(')) {
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+),?\s*([\d.]+)?\)/)
    if (match && match[4]) {
      return parseFloat(match[4])
    }
  }
  return 1
}

/**
 * 调整颜色亮度
 * @param color 颜色字符串
 * @param amount 调整量（-100到100）
 * @returns 调整后的颜色字符串
 */
export function adjustBrightness(color: string, amount: number): string {
  const rgb = hexToRgb(color)
  const clamp = (value: number) => Math.max(0, Math.min(255, value))

  if (amount >= 0) {
    return rgbToHex({
      r: clamp(rgb.r + (255 - rgb.r) * (amount / 100)),
      g: clamp(rgb.g + (255 - rgb.g) * (amount / 100)),
      b: clamp(rgb.b + (255 - rgb.b) * (amount / 100)),
    })
  } else {
    return rgbToHex({
      r: clamp(rgb.r * (1 + amount / 100)),
      g: clamp(rgb.g * (1 + amount / 100)),
      b: clamp(rgb.b * (1 + amount / 100)),
    })
  }
}

/**
 * 调整颜色饱和度
 * @param color 颜色字符串
 * @param amount 调整量（-100到100）
 * @returns 调整后的颜色字符串
 */
export function adjustSaturation(color: string, amount: number): string {
  const hsl = rgbToHsl(hexToRgb(color))
  const newSaturation = Math.max(0, Math.min(100, hsl.s + amount))
  return rgbToHex(hslToRgb({ ...hsl, s: newSaturation }))
}

/**
 * 调整颜色色相
 * @param color 颜色字符串
 * @param degrees 色相旋转角度（-360到360）
 * @returns 调整后的颜色字符串
 */
export function adjustHue(color: string, degrees: number): string {
  const hsl = rgbToHsl(hexToRgb(color))
  const newHue = (hsl.h + degrees + 360) % 360
  return rgbToHex(hslToRgb({ ...hsl, h: newHue }))
}

/**
 * 获取互补色
 * @param color 颜色字符串
 * @returns 互补色字符串
 */
export function getComplementaryColor(color: string): string {
  return adjustHue(color, 180)
}

/**
 * 获取相似色（色相偏移30度）
 * @param color 颜色字符串
 * @returns 相似色数组
 */
export function getAnalogousColors(color: string): string[] {
  return [adjustHue(color, -30), color, adjustHue(color, 30)]
}

/**
 * 获取三角色（色相偏移120度）
 * @param color 颜色字符串
 * @returns 三角色数组
 */
export function getTriadicColors(color: string): string[] {
  return [color, adjustHue(color, 120), adjustHue(color, 240)]
}

/**
 * 获取颜色的灰度值
 * @param color 颜色字符串
 * @returns 灰度值（0-255）
 */
export function getLuminance(color: string): number {
  const rgb = hexToRgb(color)
  return 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b
}

/**
 * 判断颜色是亮色系还是暗色系
 * @param color 颜色字符串
 * @returns true表示亮色，false表示暗色
 */
export function isLightColor(color: string): boolean {
  return getLuminance(color) > 128
}

/**
 * 根据背景色获取对比度文本颜色
 * @param backgroundColor 背景色
 * @returns 文本颜色（黑或白）
 */
export function getContrastColor(backgroundColor: string): string {
  return isLightColor(backgroundColor) ? '#000000' : '#FFFFFF'
}

/**
 * 生成色阶（渐变色数组）
 * @param startColor 起始颜色
 * @param endColor 结束颜色
 * @param stops 停止点数量
 * @param options 生成选项
 * @returns 颜色数组
 */
export function generateColorScale(
  startColor: string,
  endColor: string,
  stops: number,
  options: ColorScaleOptions = {}
): string[] {
  const { colorSpace = 'rgb', interpolation = 'linear' } = options

  if (stops < 2) {
    return [startColor, endColor]
  }

  const colors: string[] = []

  for (let i = 0; i < stops; i++) {
    const t = i / (stops - 1)
    const factor = interpolation === 'smooth' ? smoothStep(t) : t

    if (colorSpace === 'hsl') {
      colors.push(interpolateColorHSL(startColor, endColor, factor))
    } else {
      colors.push(interpolateColor(startColor, endColor, factor))
    }
  }

  return colors
}

/**
 * 从颜色停止点生成渐变色阶
 * @param colorStops 颜色停止点数组
 * @param stops 输出停止点数量
 * @param options 生成选项
 * @returns 颜色数组
 */
export function generateColorScaleFromStops(
  colorStops: ColorStop[],
  stops: number,
  options: ColorScaleOptions = {}
): string[] {
  if (colorStops.length < 2) {
    throw new Error('At least two color stops are required')
  }

  const sortedStops = [...colorStops].sort((a, b) => a.value - b.value)
  const { colorSpace = 'rgb', interpolation = 'linear' } = options

  const colors: string[] = []

  for (let i = 0; i < stops; i++) {
    const t = i / (stops - 1)
    let lower = sortedStops[0]
    let upper = sortedStops[sortedStops.length - 1]

    for (let j = 0; j < sortedStops.length - 1; j++) {
      if (t >= sortedStops[j].value && t <= sortedStops[j + 1].value) {
        lower = sortedStops[j]
        upper = sortedStops[j + 1]
        break
      }
    }

    const range = upper.value - lower.value
    const localT = range > 0 ? (t - lower.value) / range : 0
    const factor = interpolation === 'smooth' ? smoothStep(localT) : localT

    if (colorSpace === 'hsl') {
      colors.push(interpolateColorHSL(lower.color, upper.color, factor))
    } else {
      colors.push(interpolateColor(lower.color, upper.color, factor))
    }
  }

  return colors
}

/**
 * 根据数值获取色阶中的颜色
 * @param value 数值
 * @param colorStops 颜色停止点
 * @param options 选项
 * @returns 颜色字符串
 */
export function getColorFromScale(
  value: number,
  colorStops: ColorStop[],
  options: ColorScaleOptions = {}
): string {
  if (colorStops.length === 0) {
    return '#000000'
  }

  if (colorStops.length === 1) {
    return colorStops[0].color
  }

  const sortedStops = [...colorStops].sort((a, b) => a.value - b.value)
  const { colorSpace = 'rgb', interpolation = 'linear' } = options

  if (value <= sortedStops[0].value) {
    return sortedStops[0].color
  }

  if (value >= sortedStops[sortedStops.length - 1].value) {
    return sortedStops[sortedStops.length - 1].color
  }

  for (let i = 0; i < sortedStops.length - 1; i++) {
    if (value >= sortedStops[i].value && value <= sortedStops[i + 1].value) {
      const range = sortedStops[i + 1].value - sortedStops[i].value
      const t = range > 0 ? (value - sortedStops[i].value) / range : 0
      const factor = interpolation === 'smooth' ? smoothStep(t) : t

      if (colorSpace === 'hsl') {
        return interpolateColorHSL(sortedStops[i].color, sortedStops[i + 1].color, factor)
      } else {
        return interpolateColor(sortedStops[i].color, sortedStops[i + 1].color, factor)
      }
    }
  }

  return sortedStops[sortedStops.length - 1].color
}

/**
 * 生成浓度色阶
 * @param stops 停止点数量
 * @param useLog 是否使用对数刻度
 * @returns 颜色数组
 */
export function generateConcentrationScale(stops: number, useLog: boolean = false): string[] {
  const baseStops: ColorStop[] = [
    { value: 0, color: '#00FFCC' },
    { value: 0.2, color: '#00CC85' },
    { value: 0.4, color: '#66E64D' },
    { value: 0.6, color: '#FFFF00' },
    { value: 0.75, color: '#FF9933' },
    { value: 0.85, color: '#FF3300' },
    { value: 1, color: '#990000' },
  ]

  if (useLog) {
    const logStops = baseStops.map((stop) => ({
      ...stop,
      value: stop.value === 0 ? 0 : Math.log10(stop.value * 9 + 1),
    }))
    return generateColorScaleFromStops(logStops, stops)
  }

  return generateColorScaleFromStops(baseStops, stops)
}

/**
 * 生成热力图色阶
 * @param stops 停止点数量
 * @returns 颜色数组
 */
export function generateHeatmapScale(stops: number): string[] {
  const heatmapStops: ColorStop[] = [
    { value: 0, color: '#FFFFFF' },
    { value: 0.2, color: '#B3D9FF' },
    { value: 0.4, color: '#4DA6FF' },
    { value: 0.5, color: '#FFD700' },
    { value: 0.6, color: '#FFAA00' },
    { value: 0.8, color: '#FF5500' },
    { value: 1, color: '#CC0000' },
  ]

  return generateColorScaleFromStops(heatmapStops, stops)
}

/**
 * 生成发散色阶（正负值）
 * @param stops 停止点数量
 * @returns 颜色数组
 */
export function generateDivergingScale(stops: number): string[] {
  const divergingStops: ColorStop[] = [
    { value: 0, color: '#053061' },
    { value: 0.2, color: '#2166AC' },
    { value: 0.4, color: '#4393C3' },
    { value: 0.5, color: '#F7F7F7' },
    { value: 0.6, color: '#F4A582' },
    { value: 0.8, color: '#D6604D' },
    { value: 1, color: '#67001F' },
  ]

  return generateColorScaleFromStops(divergingStops, stops)
}

/**
 * 生成彩虹色阶
 * @param stops 停止点数量
 * @returns 颜色数组
 */
export function generateRainbowScale(stops: number): string[] {
  const colors: string[] = []

  for (let i = 0; i < stops; i++) {
    const hue = (i / stops) * 360
    colors.push(rgbToHex(hslToRgb({ h: hue, s: 100, l: 50 })))
  }

  return colors
}

/**
 * 混合两种颜色
 * @param color1 颜色1
 * @param color2 颜色2
 * @param ratio 混合比例（0-1）
 * @returns 混合后的颜色
 */
export function mixColors(color1: string, color2: string, ratio: number = 0.5): string {
  return interpolateColor(color1, color2, ratio)
}

/**
 * 颜色减淡
 * @param color 颜色
 * @param amount 减淡量（0-1）
 * @returns 减淡后的颜色
 */
export function lightenColor(color: string, amount: number): string {
  return adjustBrightness(color, amount * 100)
}

/**
 * 颜色加深
 * @param color 颜色
 * @param amount 加深量（0-1）
 * @returns 加深后的颜色
 */
export function darkenColor(color: string, amount: number): string {
  return adjustBrightness(color, -amount * 100)
}

/**
 * 颜色变灰
 * @param color 颜色
 * @param amount 灰度程度（0-1）
 * @returns 变灰后的颜色
 */
export function desaturateColor(color: string, amount: number): string {
  return adjustSaturation(color, -amount * 100)
}

/**
 * 颜色增强
 * @param color 颜色
 * @param amount 增强程度（0-1）
 * @returns 增强后的颜色
 */
export function saturateColor(color: string, amount: number): string {
  return adjustSaturation(color, amount * 100)
}

/**
 * 反转颜色
 * @param color 颜色
 * @returns 反转后的颜色
 */
export function invertColor(color: string): string {
  const rgb = hexToRgb(color)
  return rgbToHex({
    r: 255 - rgb.r,
    g: 255 - rgb.g,
    b: 255 - rgb.b,
  })
}

/**
 * 计算两个颜色之间的色差（欧氏距离）
 * @param color1 颜色1
 * @param color2 颜色2
 * @returns 色差
 */
export function colorDifference(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1)
  const rgb2 = hexToRgb(color2)

  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
      Math.pow(rgb1.g - rgb2.g, 2) +
      Math.pow(rgb1.b - rgb2.b, 2)
  )
}

/**
 * 平滑阶跃函数
 * @param t 输入值（0-1）
 * @returns 平滑后的值
 */
function smoothStep(t: number): number {
  return t * t * (3 - 2 * t)
}

/**
 * 将CSS颜色字符串解析为RGBA
 * @param color CSS颜色字符串
 * @returns RGBA颜色对象
 */
export function parseColor(color: string): RGBA {
  if (color.startsWith('#')) {
    const rgb = hexToRgb(color)
    return { ...rgb, a: 1 }
  }

  if (color.startsWith('rgb(') || color.startsWith('rgba(')) {
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+),?\s*([\d.]+)?\)/)
    if (match) {
      return {
        r: parseInt(match[1]),
        g: parseInt(match[2]),
        b: parseInt(match[3]),
        a: match[4] ? parseFloat(match[4]) : 1,
      }
    }
  }

  if (color.startsWith('hsl(') || color.startsWith('hsla(')) {
    const match = color.match(/hsla?\((\d+),\s*(\d+)%,\s*(\d+)%,?\s*([\d.]+)?\)/)
    if (match) {
      const rgb = hslToRgb({
        h: parseInt(match[1]),
        s: parseInt(match[2]),
        l: parseInt(match[3]),
      })
      return {
        ...rgb,
        a: match[4] ? parseFloat(match[4]) : 1,
      }
    }
  }

  throw new Error(`Unsupported color format: ${color}`)
}

/**
 * 判断颜色是否有效
 * @param color 颜色字符串
 * @returns 是否有效
 */
export function isValidColor(color: string): boolean {
  try {
    parseColor(color)
    return true
  } catch {
    return false
  }
}

/**
 * 生成随机颜色
 * @param saturation 饱和度（0-100）
 * @param lightness 亮度（0-100）
 * @returns 随机颜色字符串
 */
export function generateRandomColor(saturation: number = 70, lightness: number = 50): string {
  const hue = Math.floor(Math.random() * 360)
  return rgbToHex(hslToRgb({ h: hue, s: saturation, l: lightness }))
}

/**
 * 生成调色板
 * @param baseColor 基础颜色
 * @param count 颜色数量
 * @returns 调色板颜色数组
 */
export function generatePalette(baseColor: string, count: number): string[] {
  const colors: string[] = []
  const baseHSL = rgbToHsl(hexToRgb(baseColor))

  for (let i = 0; i < count; i++) {
    const lightness = 20 + (i / (count - 1)) * 60
    colors.push(rgbToHex(hslToRgb({ ...baseHSL, l: lightness })))
  }

  return colors
}

/**
 * 获取颜色的暖度
 * @param color 颜色字符串
 * @returns 暖度值（-1到1，负数冷，正数暖）
 */
export function getColorWarmth(color: string): number {
  const rgb = hexToRgb(color)
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  return (r - b) * 0.5 + (r - g) * 0.25 + (g - b) * 0.25
}
