import { Router, type Request, type Response } from 'express'
import { PrismaClient, SimulationStatus, Prisma } from '@prisma/client'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'
import { optimizationEngine } from '../services/optimizationEngine.js'

const router = Router()
const prisma = new PrismaClient()

const runningOptimizations = new Map<string, any>()

router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, page = 1, pageSize = 20, isOptimal } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const where: any = {}
    if (taskId) where.taskId = String(taskId)
    if (isOptimal !== undefined) where.isOptimal = isOptimal === 'true'

    const [total, schemes] = await Promise.all([
      prisma.remediationScheme.count({ where }),
      prisma.remediationScheme.findMany({
        where,
        skip,
        take: Number(pageSize),
        include: {
          simulationTask: {
            select: { id: true, name: true, status: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    res.json({
      success: true,
      data: {
        items: schemes,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch remediation schemes',
    })
  }
})

router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    let scheme = await prisma.remediationScheme.findUnique({
      where: { id },
      include: {
        simulationTask: {
          select: { id: true, name: true, status: true, results: true },
        },
      },
    })

    if (!scheme) {
      const engineScheme = optimizationEngine.getScheme(id)
      if (!engineScheme) {
        res.status(404).json({
          success: false,
          error: 'Remediation scheme not found',
        })
        return
      }
      scheme = engineScheme as any
    }

    res.json({
      success: true,
      data: scheme,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch remediation scheme',
    })
  }
})

router.post('/optimize', authenticateToken, requireRole(['expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, config } = req.body

    if (!taskId) {
      res.status(400).json({
        success: false,
        error: 'taskId is required',
      })
      return
    }

    const task = await prisma.simulationTask.findUnique({
      where: { id: taskId },
      select: { results: true, status: true },
    })

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    if (task.status !== SimulationStatus.warning_review &&
        task.status !== SimulationStatus.scheme_optimizing &&
        task.status !== SimulationStatus.engineer_verifying) {
      res.status(400).json({
        success: false,
        error: 'Simulation must be in warning_review or later status for optimization',
      })
      return
    }

    if (!task.results) {
      res.status(400).json({
        success: false,
        error: 'Simulation results not available',
      })
      return
    }

    await prisma.simulationTask.update({
      where: { id: taskId },
      data: { status: SimulationStatus.scheme_optimizing },
    })

    runningOptimizations.set(taskId, { startTime: Date.now() })

    optimizationEngine.optimizeScheme(
      taskId,
      task.results as any,
      config,
      {
        onProgress: (progress) => {
          runningOptimizations.set(taskId, {
            ...runningOptimizations.get(taskId),
            progress,
          })
        },
        onComplete: async (result) => {
          for (const scheme of [result.optimal, ...result.alternatives]) {
            await prisma.remediationScheme.create({
              data: {
                id: scheme.id,
                taskId: scheme.taskId,
                name: scheme.name,
                version: scheme.version,
                extractionWells: JSON.parse(JSON.stringify(scheme.extractionWells)) as Prisma.JsonValue,
                injectionWells: JSON.parse(JSON.stringify(scheme.injectionWells)) as Prisma.JsonValue,
                treatmentFacilities: JSON.parse(JSON.stringify(scheme.treatmentFacilities)) as Prisma.JsonValue,
                estimatedDuration: scheme.estimatedDuration,
                estimatedCost: scheme.estimatedCost,
                metrics: JSON.parse(JSON.stringify(scheme.metrics)) as Prisma.JsonValue,
                isOptimal: scheme.isOptimal,
              },
            })
          }

          await prisma.simulationTask.update({
            where: { id: taskId },
            data: { status: SimulationStatus.engineer_verifying },
          })

          runningOptimizations.delete(taskId)
        },
        onError: async (error) => {
          await prisma.simulationTask.update({
            where: { id: taskId },
            data: { status: SimulationStatus.error },
          })
          runningOptimizations.delete(taskId)
          console.error('Optimization error:', error)
        },
      },
    )

    res.json({
      success: true,
      message: 'Scheme optimization started successfully',
      data: { taskId },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to start scheme optimization',
    })
  }
})

router.get('/optimize/progress', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId } = req.query

    if (!taskId) {
      res.status(400).json({
        success: false,
        error: 'taskId is required',
      })
      return
    }

    const progress = optimizationEngine.getProgress()
    const running = runningOptimizations.get(String(taskId))

    res.json({
      success: true,
      data: {
        isRunning: runningOptimizations.has(String(taskId)),
        progress,
        startTime: running?.startTime,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get optimization progress',
    })
  }
})

router.get('/compare', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { schemeIds } = req.query

    if (!schemeIds) {
      res.status(400).json({
        success: false,
        error: 'schemeIds is required (comma-separated)',
      })
      return
    }

    const ids = String(schemeIds).split(',')

    if (ids.length < 2) {
      res.status(400).json({
        success: false,
        error: 'At least 2 scheme IDs are required for comparison',
      })
      return
    }

    const comparison = optimizationEngine.compareSchemes(ids)

    if (comparison.length === 0) {
      const dbSchemes = await prisma.remediationScheme.findMany({
        where: { id: { in: ids } },
      })

      if (dbSchemes.length < 2) {
        res.status(404).json({
          success: false,
          error: 'Not enough schemes found for comparison',
        })
        return
      }

      dbSchemes.forEach((s) => {
        optimizationEngine['schemes'].set(s.id, s as any)
      })

      const result = optimizationEngine.compareSchemes(ids)

      res.json({
        success: true,
        data: result,
      })
      return
    }

    res.json({
      success: true,
      data: comparison,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to compare schemes',
    })
  }
})

router.post('/:id/select', authenticateToken, requireRole(['expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const scheme = await prisma.remediationScheme.findUnique({ where: { id } })
    if (!scheme) {
      res.status(404).json({
        success: false,
        error: 'Remediation scheme not found',
      })
      return
    }

    await prisma.remediationScheme.updateMany({
      where: { taskId: scheme.taskId },
      data: { isOptimal: false },
    })

    const updatedScheme = await prisma.remediationScheme.update({
      where: { id },
      data: { isOptimal: true },
    })

    res.json({
      success: true,
      message: 'Scheme selected as optimal',
      data: updatedScheme,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to select scheme as optimal',
    })
  }
})

router.post('/optimize/stop', authenticateToken, requireRole(['expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId } = req.body

    if (!taskId) {
      res.status(400).json({
        success: false,
        error: 'taskId is required',
      })
      return
    }

    optimizationEngine.stop()
    runningOptimizations.delete(taskId)

    await prisma.simulationTask.update({
      where: { id: taskId },
      data: { status: SimulationStatus.warning_review },
    })

    res.json({
      success: true,
      message: 'Optimization stopped successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to stop optimization',
    })
  }
})

export default router
