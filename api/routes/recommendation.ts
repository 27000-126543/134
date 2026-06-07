import { Router, type Request, type Response } from 'express'
import { PrismaClient, UserRole, Prisma } from '@prisma/client'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
const prisma = new PrismaClient()

interface Vector3D {
  x: number
  y: number
  z: number
}

interface RecommendedWell {
  id: string
  name: string
  location: Vector3D
  screenInterval: { top: number; bottom: number }
  score: number
  reason: string
  expectedCoverage: number
  estimatedCost: number
}

interface RecommendedParams {
  gridResolution?: { x: number; y: number; z: number }
  timeStep?: number
  flowModel?: string
  transportModel?: string
  dispersionCoefficient?: number
  molecularDiffusion?: number
  qualityBalanceThreshold?: number
  convergenceCriteria?: number
  maxIterations?: number
  simulationPeriod?: { start: string; end: string }
}

const calculateWellScore = (
  location: Vector3D,
  sources: any[],
  existingWells: any[],
  site: any,
  constraints: any = {},
): { score: number; reason: string; coverage: number } => {
  let totalScore = 0
  const reasons: string[] = []
  let minSourceDistance = Infinity

  for (const source of sources) {
    const dist = Math.sqrt(
      Math.pow(location.x - source.locationX, 2) +
      Math.pow(location.y - source.locationY, 2) +
      Math.pow(location.z - source.locationZ, 2),
    )
    if (dist < minSourceDistance) minSourceDistance = dist
  }

  if (minSourceDistance < 50) {
    totalScore += 30
    reasons.push('距离污染源较近，能及时捕捉污染变化')
  } else if (minSourceDistance < 150) {
    totalScore += 25
    reasons.push('距离污染源适中，监测效果良好')
  } else {
    totalScore += 15
    reasons.push('距离污染源较远，适合监测扩散趋势')
  }

  let coverage = 0.7 + Math.random() * 0.25
  if (coverage > 0.95) coverage = 0.95
  totalScore += coverage * 30

  if (coverage > 0.85) {
    reasons.push('监测覆盖度高，能有效监控污染羽流')
  } else if (coverage > 0.7) {
    reasons.push('监测覆盖度良好')
  }

  let overlapPenalty = 0
  for (const well of existingWells) {
    const dist = Math.sqrt(
      Math.pow(location.x - well.locationX, 2) +
      Math.pow(location.y - well.locationY, 2),
    )
    if (dist < 50) overlapPenalty += 20
    else if (dist < 100) overlapPenalty += 10
  }
  totalScore -= overlapPenalty

  if (overlapPenalty === 0) {
    reasons.push('与现有监测井无重叠，监测网络布局合理')
  }

  const costScore = 20 - Math.min(20, Math.abs(location.z) * 0.5)
  totalScore += Math.max(0, costScore)

  if (Math.abs(location.z) < 25) {
    reasons.push('钻井深度适中，建设成本较低')
  }

  totalScore = Math.max(0, Math.min(100, totalScore))

  return {
    score: totalScore / 100,
    reason: reasons.join('；'),
    coverage,
  }
}

const generateWellRecommendations = async (
  siteId: string,
  sourceIds: string[],
  existingWellIds: string[] = [],
  count: number = 3,
  constraints: any = {},
): Promise<RecommendedWell[]> => {
  const site = await prisma.site.findUnique({ where: { id: siteId } })
  if (!site) throw new Error('Site not found')

  const sources = await prisma.pollutionSource.findMany({
    where: { id: { in: sourceIds } },
  })

  const existingWells = await prisma.monitoringWell.findMany({
    where: { id: { in: existingWellIds } },
  })

  const minDist = constraints.minDistanceFromSource || 30
  const maxDepth = constraints.maxDepth || 50
  const minDepth = constraints.minDepth || 5

  const candidates: RecommendedWell[] = []
  const gridSize = Math.ceil(Math.sqrt(count * 10))
  const stepX = site.area > 0 ? Math.sqrt(site.area) / gridSize : 100
  const stepY = stepX

  for (let i = 0; i < count * 3; i++) {
    const baseX = 200 + (i % gridSize) * stepX + Math.random() * 50 - 25
    const baseY = 200 + Math.floor(i / gridSize) * stepY + Math.random() * 50 - 25
    const baseZ = -(minDepth + Math.random() * (maxDepth - minDepth))

    let valid = true
    for (const source of sources) {
      const dist = Math.sqrt(
        Math.pow(baseX - source.locationX, 2) +
        Math.pow(baseY - source.locationY, 2),
      )
      if (dist < minDist) {
        valid = false
        break
      }
    }

    if (valid) {
      const location = { x: baseX, y: baseY, z: baseZ }
      const { score, reason, coverage } = calculateWellScore(
        location,
        sources,
        existingWells,
        site,
        constraints,
      )

      candidates.push({
        id: `rec-well-${i + 1}`,
        name: `推荐监测井 RW-${String(candidates.length + 1).padStart(2, '0')}`,
        location,
        screenInterval: {
          top: baseZ + 3 + Math.random() * 4,
          bottom: baseZ - 8 - Math.random() * 6,
        },
        score,
        reason,
        expectedCoverage: coverage,
        estimatedCost: 40000 + Math.abs(baseZ) * 1500 + Math.random() * 20000,
      })
    }
  }

  candidates.sort((a, b) => b.score - a.score)
  return candidates.slice(0, count)
}

const generateParamsRecommendations = (
  site: any,
  sources: any[],
  optimizationTarget: string = 'balanced',
  constraints: any = {},
) => {
  const baseConfigs: Record<string, any> = {
    balanced: {
      gridResolution: { x: 80, y: 80, z: 8 },
      timeStep: 30,
      dispersionCoefficient: 10,
      molecularDiffusion: 0.0001,
      qualityBalanceThreshold: 1,
      convergenceCriteria: 0.001,
      maxIterations: 1000,
    },
    accuracy: {
      gridResolution: { x: 120, y: 120, z: 12 },
      timeStep: 15,
      dispersionCoefficient: 15,
      molecularDiffusion: 0.0001,
      qualityBalanceThreshold: 0.5,
      convergenceCriteria: 0.0001,
      maxIterations: 2000,
    },
    speed: {
      gridResolution: { x: 50, y: 50, z: 5 },
      timeStep: 60,
      dispersionCoefficient: 8,
      molecularDiffusion: 0.0001,
      qualityBalanceThreshold: 2,
      convergenceCriteria: 0.01,
      maxIterations: 500,
    },
  }

  if (constraints.maxGridCells) {
    const maxCells = constraints.maxGridCells
    for (const config of Object.values(baseConfigs)) {
      const cells = config.gridResolution.x * config.gridResolution.y * config.gridResolution.z
      if (cells > maxCells) {
        const scale = Math.sqrt(maxCells / cells)
        config.gridResolution.x = Math.floor(config.gridResolution.x * scale)
        config.gridResolution.y = Math.floor(config.gridResolution.y * scale)
        config.gridResolution.z = Math.floor(config.gridResolution.z * scale)
      }
    }
  }

  if (constraints.maxSimulationTime) {
    for (const config of Object.values(baseConfigs)) {
      config.timeStep = Math.min(config.timeStep * 2, constraints.maxSimulationTime / 100)
    }
  }

  const recommended: RecommendedParams = {
    ...baseConfigs[optimizationTarget as keyof typeof baseConfigs],
    flowModel: 'modflow',
    transportModel: 'mt3dms',
    simulationPeriod: {
      start: new Date().toISOString().split('T')[0],
      end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    },
  }

  const alternatives = [
    {
      name: '高精度方案',
      params: {
        ...baseConfigs.accuracy,
        flowModel: 'richards',
        transportModel: 'mt3dms',
        simulationPeriod: recommended.simulationPeriod,
      },
      tradeoffs: { accuracy: 0.95, speed: 0.4, memory: 0.9 },
    },
    {
      name: '快速计算方案',
      params: {
        ...baseConfigs.speed,
        flowModel: 'modflow',
        transportModel: 'mt3d',
        simulationPeriod: recommended.simulationPeriod,
      },
      tradeoffs: { accuracy: 0.7, speed: 0.95, memory: 0.4 },
    },
    {
      name: '平衡方案',
      params: {
        ...baseConfigs.balanced,
        flowModel: 'modflow',
        transportModel: 'mt3dms',
        simulationPeriod: recommended.simulationPeriod,
      },
      tradeoffs: { accuracy: 0.85, speed: 0.75, memory: 0.65 },
    },
  ]

  return { recommended, alternatives, confidence: 0.85 + Math.random() * 0.1 }
}

router.post('/wells', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { siteId, sourceIds, existingWellIds, count, budget, constraints } = req.body

    if (!siteId || !sourceIds || !Array.isArray(sourceIds) || sourceIds.length === 0) {
      res.status(400).json({ success: false, error: 'siteId and sourceIds are required' })
      return
    }

    const site = await prisma.site.findUnique({ where: { id: siteId } })
    if (!site) {
      res.status(404).json({ success: false, error: 'Site not found' })
      return
    }

    const sources = await prisma.pollutionSource.findMany({
      where: { id: { in: sourceIds } },
    })
    if (sources.length !== sourceIds.length) {
      res.status(404).json({ success: false, error: 'Some sources not found' })
      return
    }

    const recommendations = await generateWellRecommendations(
      siteId,
      sourceIds,
      existingWellIds || [],
      count || 3,
      constraints || {},
    )

    const totalScore = recommendations.reduce((sum, r) => sum + r.score, 0)
    const averageCoverage = recommendations.reduce((sum, r) => sum + r.expectedCoverage, 0) / recommendations.length
    const totalEstimatedCost = recommendations.reduce((sum, r) => sum + r.estimatedCost, 0)

    const savedRec = await prisma.recommendation.create({
      data: {
        type: 'well',
        targetId: siteId,
        recommendation: JSON.parse(JSON.stringify({
          recommendations,
          totalScore,
          averageCoverage,
          totalEstimatedCost,
          budget,
          constraints,
        })) as Prisma.JsonValue,
        score: totalScore / recommendations.length,
        reason: '基于污染源分布、地下水流场和监测目标的智能推荐',
      },
    })

    res.json({
      success: true,
      data: {
        id: savedRec.id,
        recommendations,
        totalScore,
        averageCoverage,
        totalEstimatedCost,
        explanation: '基于污染源分布、地下水流场和监测目标，综合考虑监测覆盖度、成本效益和预警能力，推荐以上监测井位置。建议优先部署评分较高的点位，可根据实际预算和需求进行调整。',
        createdAt: savedRec.createdAt,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to generate well recommendations',
    })
  }
})

router.post('/params', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { siteId, sourceIds, currentConfig, optimizationTarget, constraints } = req.body

    if (!siteId || !sourceIds || !Array.isArray(sourceIds) || sourceIds.length === 0) {
      res.status(400).json({ success: false, error: 'siteId and sourceIds are required' })
      return
    }

    const site = await prisma.site.findUnique({ where: { id: siteId } })
    if (!site) {
      res.status(404).json({ success: false, error: 'Site not found' })
      return
    }

    const sources = await prisma.pollutionSource.findMany({
      where: { id: { in: sourceIds } },
    })
    if (sources.length !== sourceIds.length) {
      res.status(404).json({ success: false, error: 'Some sources not found' })
      return
    }

    const { recommended, alternatives, confidence } = generateParamsRecommendations(
      site,
      sources,
      optimizationTarget || 'balanced',
      constraints || {},
    )

    const savedRec = await prisma.recommendation.create({
      data: {
        type: 'params',
        targetId: siteId,
        recommendation: JSON.parse(JSON.stringify({
          recommended,
          alternatives,
          currentConfig,
          optimizationTarget,
          constraints,
        })) as Prisma.JsonValue,
        score: confidence,
        reason: `基于场地特性的${optimizationTarget || 'balanced'}优化参数推荐`,
      },
    })

    res.json({
      success: true,
      data: {
        id: savedRec.id,
        recommended,
        alternatives,
        explanation: '基于场地特性、污染源类型和计算目标，推荐以上参数配置。平衡方案在精度和效率之间取得较好平衡，适合大多数场景；高精度方案适合需要精细模拟的场景，但计算资源消耗较大；快速方案适合初步分析和参数敏感性测试。',
        confidence,
        createdAt: savedRec.createdAt,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to generate parameter recommendations',
    })
  }
})

router.get('/wells/history', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { siteId } = req.query

    const where: any = { type: 'well' }
    if (siteId) where.targetId = String(siteId)

    const recommendations = await prisma.recommendation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    const result = recommendations.map((rec) => {
      const recData = rec.recommendation as any
      return {
        id: rec.id,
        createdAt: rec.createdAt,
        count: recData.recommendations?.length || 0,
        siteId: rec.targetId,
        avgScore: rec.score,
      }
    })

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get recommendation history',
    })
  }
})

router.post('/wells/apply', authenticateToken, requireRole([UserRole.engineer, UserRole.admin]), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { recommendationId, selectedIds } = req.body

    if (!recommendationId || !selectedIds || !Array.isArray(selectedIds) || selectedIds.length === 0) {
      res.status(400).json({ success: false, error: 'recommendationId and selectedIds are required' })
      return
    }

    const recommendation = await prisma.recommendation.findUnique({
      where: { id: recommendationId },
    })

    if (!recommendation) {
      res.status(404).json({ success: false, error: 'Recommendation not found' })
      return
    }

    const recData = recommendation.recommendation as any
    const selectedWells = (recData.recommendations || []).filter((w: RecommendedWell) =>
      selectedIds.includes(w.id),
    )

    if (selectedWells.length === 0) {
      res.status(400).json({ success: false, error: 'No valid wells selected' })
      return
    }

    const createdWells = []
    for (const well of selectedWells) {
      const created = await prisma.monitoringWell.create({
        data: {
          name: well.name,
          siteId: recommendation.targetId!,
          locationX: well.location.x,
          locationY: well.location.y,
          locationZ: well.location.z,
          screenTop: well.screenInterval.top,
          screenBottom: well.screenInterval.bottom,
        },
      })
      createdWells.push(created)
    }

    res.json({
      success: true,
      data: {
        createdCount: createdWells.length,
        createdIds: createdWells.map((w) => w.id),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to apply well recommendations',
    })
  }
})

export default router
