import { PrismaClient, WarningLevel, WarningStatus } from '@prisma/client'

const prisma = new PrismaClient()

export interface ConcentrationData {
  x: number
  y: number
  z: number
  concentration: number
  contaminantId: string
  contaminantName: string
  threshold: number
}

export interface WarningRule {
  id: string
  name: string
  contaminantId: string
  level: WarningLevel
  thresholdMultiplier: number
  durationMinutes: number
  enabled: boolean
}

export interface WarningResult {
  id: string
  taskId: string
  level: WarningLevel
  contaminantId: string
  contaminantName: string
  concentration: number
  threshold: number
  location: { x: number; y: number; z: number }
  timestamp: string
  status: WarningStatus
  message: string
}

export interface WarningStats {
  total: number
  pending: number
  reviewed: number
  ignored: number
  byLevel: {
    attention: number
    warning: number
    critical: number
  }
}

const DEFAULT_RULES: WarningRule[] = [
  {
    id: 'rule-attention',
    name: 'Attention Level Threshold',
    contaminantId: 'all',
    level: WarningLevel.attention,
    thresholdMultiplier: 0.5,
    durationMinutes: 0,
    enabled: true,
  },
  {
    id: 'rule-warning',
    name: 'Warning Level Threshold',
    contaminantId: 'all',
    level: WarningLevel.warning,
    thresholdMultiplier: 1.0,
    durationMinutes: 60,
    enabled: true,
  },
  {
    id: 'rule-critical',
    name: 'Critical Level Threshold',
    contaminantId: 'all',
    level: WarningLevel.critical,
    thresholdMultiplier: 2.0,
    durationMinutes: 30,
    enabled: true,
  },
]

class WarningEngine {
  private rules: WarningRule[] = DEFAULT_RULES
  private recentReadings: Map<string, Array<{ concentration: number; timestamp: Date }>> = new Map()

  setRules(rules: WarningRule[]): void {
    this.rules = rules.filter((r) => r.enabled)
  }

  getRules(): WarningRule[] {
    return [...this.rules]
  }

  async analyzeConcentrationData(
    taskId: string,
    data: ConcentrationData[],
    persistWarnings = true,
  ): Promise<WarningResult[]> {
    const warnings: WarningResult[] = []
    const now = new Date()

    for (const point of data) {
      for (const rule of this.rules) {
        if (rule.contaminantId !== 'all' && rule.contaminantId !== point.contaminantId) {
          continue
        }

        const threshold = point.threshold * rule.thresholdMultiplier

        if (point.concentration > threshold) {
          const readingKey = `${taskId}-${point.contaminantId}-${Math.round(point.x)}-${Math.round(point.y)}-${rule.id}`
          const recent = this.recentReadings.get(readingKey) || []

          recent.push({ concentration: point.concentration, timestamp: now })

          const cutoffTime = new Date(now.getTime() - rule.durationMinutes * 60 * 1000)
          const recentInWindow = recent.filter((r) => r.timestamp > cutoffTime)

          this.recentReadings.set(readingKey, recentInWindow)

          const sustainedExceedance =
            rule.durationMinutes === 0 ||
            recentInWindow.filter((r) => r.concentration > threshold).length >=
              Math.ceil(rule.durationMinutes / 15)

          if (sustainedExceedance) {
            const existingWarning = await prisma.warning.findFirst({
              where: {
                taskId,
                contaminantId: point.contaminantId,
                locationX: Math.round(point.x * 100) / 100,
                locationY: Math.round(point.y * 100) / 100,
                locationZ: Math.round(point.z * 100) / 100,
                level: rule.level,
                status: WarningStatus.pending,
              },
            })

            if (!existingWarning) {
              const warning: WarningResult = {
                id: `warning-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                taskId,
                level: rule.level,
                contaminantId: point.contaminantId,
                contaminantName: point.contaminantName,
                concentration: point.concentration,
                threshold: threshold,
                location: { x: point.x, y: point.y, z: point.z },
                timestamp: now.toISOString(),
                status: WarningStatus.pending,
                message: this.generateWarningMessage(point, rule, threshold),
              }

              if (persistWarnings) {
                await this.persistWarning(warning)
              }

              warnings.push(warning)
            }
          }
        }
      }
    }

    return warnings
  }

  async analyzeSimulationResults(
    taskId: string,
    simulationResults: {
      timeSeries: Array<{
        time: number
        grid: Array<Array<{ x: number; y: number; z: number; concentration: number }>>
      }>
    },
    contaminants: Array<{ id: string; name: string; threshold: number }>,
  ): Promise<WarningResult[]> {
    const warnings: WarningResult[] = []

    const lastTimeStep = simulationResults.timeSeries[simulationResults.timeSeries.length - 1]
    const grid = lastTimeStep.grid

    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        const cell = grid[x][y]

        for (const contaminant of contaminants) {
          const concentrationData: ConcentrationData = {
            x: cell.x,
            y: cell.y,
            z: cell.z,
            concentration: cell.concentration,
            contaminantId: contaminant.id,
            contaminantName: contaminant.name,
            threshold: contaminant.threshold,
          }

          const cellWarnings = await this.analyzeConcentrationData(
            taskId,
            [concentrationData],
            false,
          )

          warnings.push(...cellWarnings)
        }
      }
    }

    const uniqueWarnings = this.deduplicateWarnings(warnings)

    for (const warning of uniqueWarnings) {
      await this.persistWarning(warning)
    }

    return uniqueWarnings
  }

  async getWarnings(taskId?: string, filters?: {
    level?: WarningLevel
    status?: WarningStatus
    contaminantId?: string
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }): Promise<{ items: WarningResult[]; total: number }> {
    const where: any = {}

    if (taskId) where.taskId = taskId
    if (filters?.level) where.level = filters.level
    if (filters?.status) where.status = filters.status
    if (filters?.contaminantId) where.contaminantId = filters.contaminantId
    if (filters?.startDate) where.timestamp = { gte: new Date(filters.startDate) }
    if (filters?.endDate) {
      where.timestamp = where.timestamp || {}
      where.timestamp.lte = new Date(filters.endDate)
    }

    const page = filters?.page || 1
    const pageSize = filters?.pageSize || 20
    const skip = (page - 1) * pageSize

    const [total, warnings] = await Promise.all([
      prisma.warning.count({ where }),
      prisma.warning.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { timestamp: 'desc' },
      }),
    ])

    const items: WarningResult[] = warnings.map((w) => ({
      id: w.id,
      taskId: w.taskId,
      level: w.level as WarningLevel,
      contaminantId: w.contaminantId,
      contaminantName: w.contaminantName,
      concentration: w.concentration,
      threshold: w.threshold,
      location: { x: w.locationX, y: w.locationY, z: w.locationZ },
      timestamp: w.timestamp.toISOString(),
      status: w.status as WarningStatus,
      message: w.reviewComment || '',
    }))

    return { items, total }
  }

  async reviewWarning(
    warningId: string,
    userId: string,
    userName: string,
    status: WarningStatus,
    comment: string,
  ): Promise<WarningResult | null> {
    const warning = await prisma.warning.findUnique({
      where: { id: warningId },
    })

    if (!warning) return null

    const updated = await prisma.warning.update({
      where: { id: warningId },
      data: {
        status,
        reviewedBy: userId,
        reviewedAt: new Date(),
        reviewComment: comment,
      },
    })

    return {
      id: updated.id,
      taskId: updated.taskId,
      level: updated.level as WarningLevel,
      contaminantId: updated.contaminantId,
      contaminantName: updated.contaminantName,
      concentration: updated.concentration,
      threshold: updated.threshold,
      location: { x: updated.locationX, y: updated.locationY, z: updated.locationZ },
      timestamp: updated.timestamp.toISOString(),
      status: updated.status as WarningStatus,
      message: updated.reviewComment || '',
    }
  }

  async getStats(taskId?: string, startDate?: string, endDate?: string): Promise<WarningStats> {
    const where: any = {}

    if (taskId) where.taskId = taskId
    if (startDate) where.timestamp = { gte: new Date(startDate) }
    if (endDate) {
      where.timestamp = where.timestamp || {}
      where.timestamp.lte = new Date(endDate)
    }

    const [total, pending, reviewed, ignored, byLevel] = await Promise.all([
      prisma.warning.count({ where }),
      prisma.warning.count({ where: { ...where, status: WarningStatus.pending } }),
      prisma.warning.count({ where: { ...where, status: WarningStatus.reviewed } }),
      prisma.warning.count({ where: { ...where, status: WarningStatus.ignored } }),
      prisma.warning.groupBy({
        by: ['level'],
        where,
        _count: true,
      }),
    ])

    const levelCounts = {
      attention: 0,
      warning: 0,
      critical: 0,
    }

    byLevel.forEach((item) => {
      const level = item.level as WarningLevel
      if (level in levelCounts) {
        levelCounts[level] = item._count
      }
    })

    return {
      total,
      pending,
      reviewed,
      ignored,
      byLevel: levelCounts,
    }
  }

  private async persistWarning(warning: WarningResult): Promise<void> {
    try {
      await prisma.warning.create({
        data: {
          id: warning.id,
          taskId: warning.taskId,
          level: warning.level,
          contaminantId: warning.contaminantId,
          contaminantName: warning.contaminantName,
          concentration: warning.concentration,
          threshold: warning.threshold,
          locationX: warning.location.x,
          locationY: warning.location.y,
          locationZ: warning.location.z,
          timestamp: new Date(warning.timestamp),
          status: warning.status,
        },
      })
    } catch (error) {
      console.error('Failed to persist warning:', error)
    }
  }

  private generateWarningMessage(
    point: ConcentrationData,
    rule: WarningRule,
    threshold: number,
  ): string {
    const exceedPercentage = ((point.concentration - threshold) / threshold) * 100

    const levelMessages: Record<WarningLevel, string> = {
      [WarningLevel.attention]: `Attention: ${point.contaminantName} concentration is elevated`,
      [WarningLevel.warning]: `Warning: ${point.contaminantName} exceeds threshold`,
      [WarningLevel.critical]: `CRITICAL: ${point.contaminantName} significantly exceeds threshold`,
    }

    return `${levelMessages[rule.level]}. Measured: ${point.concentration.toFixed(4)} mg/L, Threshold: ${threshold.toFixed(4)} mg/L, Exceedance: ${exceedPercentage.toFixed(1)}% at location (${point.x.toFixed(0)}, ${point.y.toFixed(0)}, ${point.z.toFixed(1)})`
  }

  private deduplicateWarnings(warnings: WarningResult[]): WarningResult[] {
    const seen = new Set<string>()
    const unique: WarningResult[] = []

    const sorted = [...warnings].sort((a, b) => {
      const levelOrder: Record<WarningLevel, number> = {
        [WarningLevel.critical]: 0,
        [WarningLevel.warning]: 1,
        [WarningLevel.attention]: 2,
      }
      return levelOrder[a.level] - levelOrder[b.level]
    })

    for (const warning of sorted) {
      const key = `${warning.taskId}-${warning.contaminantId}-${Math.round(warning.location.x / 50) * 50}-${Math.round(warning.location.y / 50) * 50}-${warning.level}`

      if (!seen.has(key)) {
        seen.add(key)
        unique.push(warning)
      }
    }

    return unique
  }

  clearCache(): void {
    this.recentReadings.clear()
  }
}

export const warningEngine = new WarningEngine()
export default WarningEngine
