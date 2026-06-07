/**
 * GeoJSON 类型声明
 */
declare namespace GeoJSON {
  type GeoJsonTypes = 'Point' | 'LineString' | 'Polygon' | 'MultiPoint' | 'MultiLineString' | 'MultiPolygon' | 'GeometryCollection' | 'Feature' | 'FeatureCollection'

  interface Position extends Array<number> {}

  interface Point {
    type: 'Point'
    coordinates: Position
  }

  interface LineString {
    type: 'LineString'
    coordinates: Position[]
  }

  interface Polygon {
    type: 'Polygon'
    coordinates: Position[][]
  }

  interface GeometryObject {
    type: GeoJsonTypes
    coordinates?: Position | Position[] | Position[][] | Position[][][]
  }

  interface Feature<G extends GeometryObject = GeometryObject, P = Record<string, unknown>> {
    type: 'Feature'
    geometry: G
    properties: P
    id?: string | number
  }

  interface FeatureCollection<G extends GeometryObject = GeometryObject, P = Record<string, unknown>> {
    type: 'FeatureCollection'
    features: Feature<G, P>[]
  }
}

/**
 * 文件大小单位
 */
export type FileSizeUnit = 'B' | 'KB' | 'MB' | 'GB' | 'TB' | 'PB'

/**
 * 文件格式类型
 */
export type FileFormat = 'csv' | 'excel' | 'json' | 'geojson' | 'txt' | 'pdf' | 'image' | 'shapefile'

/**
 * 文件元数据
 */
export interface FileMetadata {
  /** 文件名 */
  name: string
  /** 文件大小（字节） */
  size: number
  /** 文件类型 */
  type: string
  /** 最后修改时间 */
  lastModified: Date
  /** 文件扩展名 */
  extension: string
  /** MIME类型 */
  mimeType: string
}

/**
 * CSV解析选项
 */
export interface CSVParseOptions {
  /** 分隔符 */
  delimiter?: string
  /** 是否有表头 */
  hasHeader?: boolean
  /** 表头行号 */
  headerRow?: number
  /** 数据起始行 */
  dataStartRow?: number
  /** 编码格式 */
  encoding?: string
  /** 是否跳过空行 */
  skipEmptyLines?: boolean
  /** 日期格式 */
  dateFormat?: string
  /** 自定义列映射 */
  columnMapping?: Record<string, string>
}

/**
 * CSV导出选项
 */
export interface CSVExportOptions {
  /** 分隔符 */
  delimiter?: string
  /** 是否包含表头 */
  includeHeader?: boolean
  /** 编码格式 */
  encoding?: string
  /** 自定义列顺序 */
  columns?: string[]
  /** 列标题映射 */
  headerMap?: Record<string, string>
  /** 日期格式化函数 */
  dateFormatter?: (date: Date) => string
}

/**
 * 导出结果
 */
export interface ExportResult {
  /** 是否成功 */
  success: boolean
  /** 文件路径或Blob */
  data?: Blob | string
  /** 文件名 */
  fileName?: string
  /** 错误信息 */
  error?: string
  /** 导出记录数 */
  recordCount?: number
  /** 文件大小（字节） */
  fileSize?: number
}

/**
 * 文件读取结果
 */
export interface FileReadResult<T = unknown> {
  /** 是否成功 */
  success: boolean
  /** 解析后的数据 */
  data?: T
  /** 元数据 */
  metadata?: FileMetadata
  /** 错误信息 */
  error?: string
  /** 解析警告 */
  warnings?: string[]
}

/**
 * 支持的MIME类型映射
 */
export const MIME_TYPES: Record<string, string> = {
  csv: 'text/csv',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xls: 'application/vnd.ms-excel',
  json: 'application/json',
  geojson: 'application/geo+json',
  txt: 'text/plain',
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  zip: 'application/zip',
  shp: 'application/octet-stream',
  kml: 'application/vnd.google-earth.kml+xml',
}

/**
 * 支持的扩展名列表
 */
export const SUPPORTED_EXTENSIONS: string[] = [
  'csv',
  'xlsx',
  'xls',
  'json',
  'geojson',
  'txt',
  'pdf',
  'png',
  'jpg',
  'jpeg',
  'gif',
  'svg',
  'zip',
  'shp',
  'kml',
]

/**
 * 数据文件扩展名
 */
export const DATA_FILE_EXTENSIONS: string[] = ['csv', 'xlsx', 'xls', 'json', 'geojson', 'txt']

/**
 * 图像文件扩展名
 */
export const IMAGE_FILE_EXTENSIONS: string[] = ['png', 'jpg', 'jpeg', 'gif', 'svg']

/**
 * 单位换算（字节）
 */
const SIZE_UNITS: FileSizeUnit[] = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @param decimals 小数位数
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(bytes: number | null | undefined, decimals: number = 2): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes) || bytes < 0) {
    return '-'
  }

  if (bytes === 0) {
    return '0 B'
  }

  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const unit = SIZE_UNITS[Math.min(i, SIZE_UNITS.length - 1)]
  const value = bytes / Math.pow(k, i)

  return `${value.toFixed(decimals)} ${unit}`
}

/**
 * 解析文件大小字符串为字节数
 * @param sizeString 文件大小字符串
 * @returns 字节数
 */
export function parseFileSize(sizeString: string): number {
  const match = sizeString.match(/^([\d.]+)\s*(B|KB|MB|GB|TB|PB)?$/i)

  if (!match) {
    throw new Error(`Invalid file size format: ${sizeString}`)
  }

  const value = parseFloat(match[1])
  const unit = (match[2] || 'B').toUpperCase() as FileSizeUnit
  const unitIndex = SIZE_UNITS.indexOf(unit)

  if (unitIndex === -1) {
    throw new Error(`Unknown size unit: ${unit}`)
  }

  return value * Math.pow(1024, unitIndex)
}

/**
 * 获取文件扩展名
 * @param fileName 文件名
 * @returns 扩展名（小写，不带点）
 */
export function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.')
  if (lastDot === -1 || lastDot === fileName.length - 1) {
    return ''
  }
  return fileName.substring(lastDot + 1).toLowerCase()
}

/**
 * 获取文件名（不带扩展名）
 * @param fileName 文件名
 * @returns 文件名
 */
export function getFileNameWithoutExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.')
  if (lastDot === -1) {
    return fileName
  }
  return fileName.substring(0, lastDot)
}

/**
 * 获取MIME类型
 * @param extension 扩展名
 * @returns MIME类型
 */
export function getMimeType(extension: string): string {
  const ext = extension.toLowerCase().replace('.', '')
  return MIME_TYPES[ext] || 'application/octet-stream'
}

/**
 * 根据MIME类型获取扩展名
 * @param mimeType MIME类型
 * @returns 扩展名
 */
export function getExtensionFromMimeType(mimeType: string): string {
  const entry = Object.entries(MIME_TYPES).find(([, type]) => type === mimeType)
  return entry ? entry[0] : ''
}

/**
 * 检查是否为支持的文件类型
 * @param fileName 文件名
 * @param allowedExtensions 允许的扩展名列表
 * @returns 是否支持
 */
export function isFileTypeSupported(
  fileName: string,
  allowedExtensions: string[] = SUPPORTED_EXTENSIONS
): boolean {
  const ext = getFileExtension(fileName)
  return allowedExtensions.map((e) => e.toLowerCase()).includes(ext)
}

/**
 * 检查是否为数据文件
 * @param fileName 文件名
 * @returns 是否为数据文件
 */
export function isDataFile(fileName: string): boolean {
  return isFileTypeSupported(fileName, DATA_FILE_EXTENSIONS)
}

/**
 * 检查是否为图像文件
 * @param fileName 文件名
 * @returns 是否为图像文件
 */
export function isImageFile(fileName: string): boolean {
  return isFileTypeSupported(fileName, IMAGE_FILE_EXTENSIONS)
}

/**
 * 生成安全的文件名
 * @param fileName 原始文件名
 * @returns 安全的文件名
 */
export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_{2,}/g, '_')
    .trim()
}

/**
 * 生成带时间戳的文件名
 * @param baseName 基础文件名
 * @param extension 扩展名
 * @returns 带时间戳的文件名
 */
export function generateTimestampedFileName(baseName: string, extension: string): string {
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, '-')
    .replace('T', '_')
    .substring(0, 19)
  const cleanExt = extension.startsWith('.') ? extension : `.${extension}`
  return `${sanitizeFileName(baseName)}_${timestamp}${cleanExt}`
}

/**
 * 读取文件内容为文本
 * @param file 文件对象
 * @param encoding 编码格式
 * @returns 读取结果
 */
export async function readFileAsText(
  file: File,
  encoding: string = 'UTF-8'
): Promise<FileReadResult<string>> {
  return new Promise((resolve) => {
    const reader = new FileReader()

    reader.onload = () => {
      resolve({
        success: true,
        data: reader.result as string,
        metadata: getFileMetadata(file),
      })
    }

    reader.onerror = () => {
      resolve({
        success: false,
        error: reader.error?.message || '文件读取失败',
        metadata: getFileMetadata(file),
      })
    }

    reader.readAsText(file, encoding)
  })
}

/**
 * 读取文件内容为ArrayBuffer
 * @param file 文件对象
 * @returns 读取结果
 */
export async function readFileAsArrayBuffer(file: File): Promise<FileReadResult<ArrayBuffer>> {
  return new Promise((resolve) => {
    const reader = new FileReader()

    reader.onload = () => {
      resolve({
        success: true,
        data: reader.result as ArrayBuffer,
        metadata: getFileMetadata(file),
      })
    }

    reader.onerror = () => {
      resolve({
        success: false,
        error: reader.error?.message || '文件读取失败',
        metadata: getFileMetadata(file),
      })
    }

    reader.readAsArrayBuffer(file)
  })
}

/**
 * 读取文件内容为DataURL
 * @param file 文件对象
 * @returns 读取结果
 */
export async function readFileAsDataURL(file: File): Promise<FileReadResult<string>> {
  return new Promise((resolve) => {
    const reader = new FileReader()

    reader.onload = () => {
      resolve({
        success: true,
        data: reader.result as string,
        metadata: getFileMetadata(file),
      })
    }

    reader.onerror = () => {
      resolve({
        success: false,
        error: reader.error?.message || '文件读取失败',
        metadata: getFileMetadata(file),
      })
    }

    reader.readAsDataURL(file)
  })
}

/**
 * 获取文件元数据
 * @param file 文件对象
 * @returns 文件元数据
 */
export function getFileMetadata(file: File): FileMetadata {
  return {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: new Date(file.lastModified),
    extension: getFileExtension(file.name),
    mimeType: file.type || getMimeType(getFileExtension(file.name)),
  }
}

/**
 * 解析CSV文本
 * @param text CSV文本内容
 * @param options 解析选项
 * @returns 解析结果
 */
export function parseCSV(
  text: string,
  options: CSVParseOptions = {}
): FileReadResult<Record<string, unknown>[]> {
  const {
    delimiter = ',',
    hasHeader = true,
    headerRow = 0,
    dataStartRow = hasHeader ? 1 : 0,
    skipEmptyLines = true,
    columnMapping = {},
  } = options

  const warnings: string[] = []
  const lines = text.split(/\r?\n/)

  if (skipEmptyLines) {
    while (lines.length > 0 && lines[0].trim() === '') {
      lines.shift()
    }
  }

  if (lines.length === 0) {
    return {
      success: false,
      error: 'CSV文件为空',
      warnings,
    }
  }

  let headers: string[] = []

  if (hasHeader) {
    const headerLine = lines[headerRow] || ''
    headers = parseCSVLine(headerLine, delimiter)

    if (Object.keys(columnMapping).length > 0) {
      headers = headers.map((h) => columnMapping[h] || h)
    }

    if (new Set(headers).size !== headers.length) {
      warnings.push('CSV文件中存在重复的列名')
    }
  } else {
    const firstLine = lines[dataStartRow] || ''
    const firstLineColumns = parseCSVLine(firstLine, delimiter).length
    headers = Array.from({ length: firstLineColumns }, (_, i) => `column${i + 1}`)
  }

  const data: Record<string, unknown>[] = []

  for (let i = dataStartRow; i < lines.length; i++) {
    const line = lines[i]

    if (skipEmptyLines && line.trim() === '') {
      continue
    }

    const values = parseCSVLine(line, delimiter)
    const row: Record<string, unknown> = {}

    for (let j = 0; j < headers.length; j++) {
      const value = values[j] ?? ''
      row[headers[j]] = parseValue(value)
    }

    if (values.length !== headers.length) {
      warnings.push(`第${i + 1}行列数与表头不一致`)
    }

    data.push(row)
  }

  if (data.length === 0) {
    return {
      success: false,
      error: 'CSV文件没有数据行',
      warnings,
    }
  }

  return {
    success: true,
    data,
    warnings,
  }
}

/**
 * 解析CSV行
 * @param line CSV行字符串
 * @param delimiter 分隔符
 * @returns 解析后的值数组
 */
function parseCSVLine(line: string, delimiter: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    const nextChar = line[i + 1]

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        current += '"'
        i++
      } else if (char === '"') {
        inQuotes = false
      } else {
        current += char
      }
    } else {
      if (char === '"') {
        inQuotes = true
      } else if (char === delimiter) {
        result.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
  }

  result.push(current.trim())
  return result
}

/**
 * 解析字符串值为合适的类型
 * @param value 字符串值
 * @returns 解析后的值
 */
function parseValue(value: string): unknown {
  const trimmed = value.trim()

  if (trimmed === '' || trimmed === 'null' || trimmed === 'NULL' || trimmed === 'NaN') {
    return null
  }

  if (trimmed === 'true' || trimmed === 'TRUE') {
    return true
  }

  if (trimmed === 'false' || trimmed === 'FALSE') {
    return false
  }

  const num = Number(trimmed)
  if (!Number.isNaN(num) && trimmed !== '') {
    return num
  }

  const dateMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})([T\s](\d{2}):(\d{2})(:(\d{2}))?)?$/
  )
  if (dateMatch) {
    const date = new Date(trimmed)
    if (!Number.isNaN(date.getTime())) {
      return date
    }
  }

  return trimmed
}

/**
 * 导出为CSV
 * @param data 数据数组
 * @param fileName 文件名
 * @param options 导出选项
 * @returns 导出结果
 */
export function exportToCSV(
  data: Record<string, unknown>[],
  fileName: string,
  options: CSVExportOptions = {}
): ExportResult {
  const {
    delimiter = ',',
    includeHeader = true,
    encoding = 'UTF-8',
    columns,
    headerMap = {},
    dateFormatter = (date: Date) => date.toISOString(),
  } = options

  if (!data || data.length === 0) {
    return {
      success: false,
      error: '没有数据可导出',
    }
  }

  const headers = columns || Object.keys(data[0])
  const displayHeaders = headers.map((h) => headerMap[h] || h)

  let csvContent = ''

  if (includeHeader) {
    csvContent += displayHeaders.map((h) => escapeCSVValue(h, delimiter)).join(delimiter) + '\n'
  }

  for (const row of data) {
    const rowValues = headers.map((key) => {
      const value = row[key]
      return formatCSVValue(value, delimiter, dateFormatter)
    })
    csvContent += rowValues.join(delimiter) + '\n'
  }

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: `${getMimeType('csv')};charset=${encoding}` })

  return {
    success: true,
    data: blob,
    fileName: ensureFileExtension(fileName, 'csv'),
    recordCount: data.length,
    fileSize: blob.size,
  }
}

/**
 * 转义CSV值
 * @param value 值
 * @param delimiter 分隔符
 * @returns 转义后的值
 */
function escapeCSVValue(value: string, delimiter: string): string {
  if (value.includes(delimiter) || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

/**
 * 格式化CSV值
 * @param value 值
 * @param delimiter 分隔符
 * @param dateFormatter 日期格式化函数
 * @returns 格式化后的值
 */
function formatCSVValue(
  value: unknown,
  delimiter: string,
  dateFormatter: (date: Date) => string
): string {
  if (value === null || value === undefined) {
    return ''
  }

  if (value instanceof Date) {
    return escapeCSVValue(dateFormatter(value), delimiter)
  }

  if (typeof value === 'object') {
    return escapeCSVValue(JSON.stringify(value), delimiter)
  }

  return escapeCSVValue(String(value), delimiter)
}

/**
 * 导出为JSON
 * @param data 数据
 * @param fileName 文件名
 * @param pretty 是否格式化
 * @returns 导出结果
 */
export function exportToJSON(
  data: unknown,
  fileName: string,
  pretty: boolean = true
): ExportResult {
  try {
    const jsonContent = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)
    const blob = new Blob([jsonContent], { type: getMimeType('json') })

    return {
      success: true,
      data: blob,
      fileName: ensureFileExtension(fileName, 'json'),
      recordCount: Array.isArray(data) ? data.length : 1,
      fileSize: blob.size,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'JSON序列化失败',
    }
  }
}

/**
 * 导出为GeoJSON
 * @param features GeoJSON要素数组
 * @param fileName 文件名
 * @returns 导出结果
 */
export function exportToGeoJSON(
  features: GeoJSON.Feature[],
  fileName: string
): ExportResult {
  const geoJSON: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features,
  }

  return exportToJSON(geoJSON, ensureFileExtension(fileName, 'geojson'))
}

/**
 * 触发浏览器下载
 * @param blob Blob对象
 * @param fileName 文件名
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = sanitizeFileName(fileName)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * 执行导出（下载）
 * @param exportResult 导出结果
 * @returns 是否成功
 */
export function executeExport(exportResult: ExportResult): boolean {
  if (!exportResult.success || !exportResult.data || !exportResult.fileName) {
    return false
  }

  downloadBlob(exportResult.data as Blob, exportResult.fileName)
  return true
}

/**
 * 确保文件名有正确的扩展名
 * @param fileName 文件名
 * @param extension 扩展名
 * @returns 带扩展名的文件名
 */
export function ensureFileExtension(fileName: string, extension: string): string {
  const cleanExt = extension.startsWith('.') ? extension : `.${extension}`
  const currentExt = `.${getFileExtension(fileName)}`

  if (currentExt.toLowerCase() === cleanExt.toLowerCase()) {
    return fileName
  }

  return `${getFileNameWithoutExtension(fileName)}${cleanExt}`
}

/**
 * 转换文件格式
 * @param data 源数据
 * @param sourceFormat 源格式
 * @param targetFormat 目标格式
 * @returns 转换后的数据
 */
export function convertFormat(
  data: unknown,
  sourceFormat: FileFormat,
  targetFormat: FileFormat
): string {
  if (sourceFormat === targetFormat) {
    return typeof data === 'string' ? data : JSON.stringify(data)
  }

  if (targetFormat === 'json') {
    return JSON.stringify(data, null, 2)
  }

  if (targetFormat === 'csv' && Array.isArray(data)) {
    const csvResult = exportToCSV(data, 'export')
    if (csvResult.success && csvResult.data instanceof Blob) {
      return ''
    }
  }

  throw new Error(`不支持从 ${sourceFormat} 转换到 ${targetFormat}`)
}

/**
 * 检查文件大小是否在限制内
 * @param fileSize 文件大小（字节）
 * @param maxSize 最大大小（字节或字符串）
 * @returns 是否在限制内
 */
export function isFileSizeValid(fileSize: number, maxSize: number | string): boolean {
  const maxBytes = typeof maxSize === 'string' ? parseFileSize(maxSize) : maxSize
  return fileSize <= maxBytes
}

/**
 * 计算文件哈希（SHA-256）
 * @param file 文件对象
 * @returns 哈希值
 */
export async function computeFileHash(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * 生成文件预览URL
 * @param file 文件对象
 * @returns 预览URL
 */
export function generateFilePreviewURL(file: File): string | null {
  if (file.type.startsWith('image/') || file.type === 'application/pdf') {
    return URL.createObjectURL(file)
  }
  return null
}

/**
 * 读取Excel文件（需要xlsx库）
 * 注意：此函数需要额外安装xlsx库
 * @param file Excel文件
 * @param sheetName 工作表名称
 * @returns 解析结果
 */
export async function readExcelFile(
  file: File,
  sheetName?: string
): Promise<FileReadResult<Record<string, unknown>[]>> {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const XLSX = await import('xlsx' as string)
    const workbook = XLSX.read(arrayBuffer)
    const sheet = sheetName || workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheet]
    const data = XLSX.utils.sheet_to_json(worksheet) as Record<string, unknown>[]

    return {
      success: true,
      data,
      metadata: getFileMetadata(file),
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Excel文件解析失败，请确保已安装xlsx库',
      metadata: getFileMetadata(file),
    }
  }
}

/**
 * 验证文件完整性
 * @param file 文件对象
 * @param expectedHash 期望的哈希值
 * @returns 是否完整
 */
export async function verifyFileIntegrity(file: File, expectedHash: string): Promise<boolean> {
  try {
    const actualHash = await computeFileHash(file)
    return actualHash.toLowerCase() === expectedHash.toLowerCase()
  } catch {
    return false
  }
}

/**
 * 分割文件名和路径
 * @param filePath 文件路径
 * @returns { directory, fileName }
 */
export function splitFilePath(filePath: string): { directory: string; fileName: string } {
  const lastSlash = filePath.lastIndexOf('/')
  const lastBackslash = filePath.lastIndexOf('\\')
  const separator = Math.max(lastSlash, lastBackslash)

  if (separator === -1) {
    return { directory: '', fileName: filePath }
  }

  return {
    directory: filePath.substring(0, separator),
    fileName: filePath.substring(separator + 1),
  }
}

/**
 * 标准化路径分隔符
 * @param path 路径
 * @returns 标准化后的路径
 */
export function normalizePath(path: string): string {
  return path.replace(/\\/g, '/').replace(/\/{2,}/g, '/')
}

/**
 * 连接路径
 * @param paths 路径段
 * @returns 连接后的路径
 */
export function joinPath(...paths: string[]): string {
  return paths
    .map((p) => p.replace(/^\/+|\/+$/g, ''))
    .filter((p) => p.length > 0)
    .join('/')
}

/**
 * 获取文件类型描述
 * @param extension 扩展名
 * @returns 文件类型描述
 */
export function getFileTypeDescription(extension: string): string {
  const descriptions: Record<string, string> = {
    csv: 'CSV 数据文件',
    xlsx: 'Excel 工作簿',
    xls: 'Excel 97-2003 工作簿',
    json: 'JSON 数据文件',
    geojson: 'GeoJSON 地理数据文件',
    txt: '文本文件',
    pdf: 'PDF 文档',
    png: 'PNG 图像',
    jpg: 'JPEG 图像',
    jpeg: 'JPEG 图像',
    gif: 'GIF 动画',
    svg: 'SVG 矢量图',
    zip: 'ZIP 压缩包',
    shp: 'Shapefile 矢量数据',
    kml: 'KML 地理数据',
  }

  return descriptions[extension.toLowerCase()] || `${extension.toUpperCase()} 文件`
}
