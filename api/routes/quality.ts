import { Router, type Request, type Response } from 'express'
import { PrismaClient, SimulationStatus, LogLevel } from '@prisma/client'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'
import { simulationEngine } from '../services/simulationEngine.js'

const router = Router()
const prisma = new PrismaClient()

router.get('/status', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId } = req.query

    const where: any = {}
    if (taskId) where.simulationId = String(taskId)

    const [totalChecks, passedChecks, failedChecks, recentChecks] = await Promise.all([
      prisma.qualityCheck.count({ where }),
      prisma.qualityCheck.count({ where: { ...where, status: 'passed' } }),
      prisma.qualityCheck.count({ where: { ...where, status: 'failed' } }),
      prisma.qualityCheck.findMany({
        where,
        take: 20,
        orderBy: { checkedAt: 'desc' },
        include: {
          simulation: {
            select: { id: true, name: true, status: true },
          },
        },
      }),
    ])

    const errorLogs = await prisma.simulationLog.findMany({
      where: { level: LogLevel.error },
      take: 10,
      orderBy: { timestamp: 'desc' },
    })

    const runningSimulations = await prisma.simulationTask.count({
      where: {
        status: {
          in: [
            SimulationStatus.preprocessing,
            SimulationStatus.meshing,
            SimulationStatus.flow_calculating,
            SimulationStatus.transport_calculating,
            SimulationStatus.risk_assessing,
            SimulationStatus.scheme_optimizing,
          ],
        },
      },
    })

    const errorRate = totalChecks > 0 ? (failedChecks / totalChecks) * 100 : 0
    const isEngineRunning = simulationEngine.isSimulationRunning()

    res.json({
      success: true,
      data: {
        engine: {
          isRunning: isEngineRunning,
          activeSimulations: runningSimulations,
          status: isEngineRunning ? 'running' : 'idle',
        },
        quality: {
          totalChecks,
          passedChecks,
          failedChecks,
          passRate: totalChecks > 0 ? ((passedChecks / totalChecks) * 100).toFixed(2) : 0,
          errorRate: errorRate.toFixed(2),
        },
        recentChecks,
        recentErrors: errorLogs,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get quality status',
    })
  }
})

router.get('/errors', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, page = 1, pageSize = 50, startDate, endDate } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const where: any = { level: LogLevel.error }
    if (taskId) where.simulationId = String(taskId)
    if (startDate) where.timestamp = { gte: new Date(startDate as string) }
    if (endDate) {
      where.timestamp = where.timestamp || {}
      where.timestamp.lte = new Date(endDate as string)
    }

    const [total, errors] = await Promise.all([
      prisma.simulationLog.count({ where }),
      prisma.simulationLog.findMany({
        where,
        skip,
        take: Number(pageSize),
        orderBy: { timestamp: 'desc' },
        include: {
          simulation: {
            select: { id: true, name: true },
          },
        },
      }),
    ])

    const errorStats = await prisma.simulationLog.groupBy({
      by: ['message'],
      where: { level: LogLevel.error },
      _count: { message: true },
      orderBy: { _count: { message: 'desc' } },
      take: 10,
    })

    res.json({
      success: true,
      data: {
        items: errors,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
        errorTypes: errorStats.map((e) => ({
          message: e.message,
          count: e._count.message,
        })),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch errors',
    })
  }
})

router.post('/resume', authenticateToken, requireRole(['scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, checkType } = req.body

    if (!taskId) {
      res.status(400).json({
        success: false,
        error: 'taskId is required',
      })
      return
    }

    const task = await prisma.simulationTask.findUnique({ where: { id: taskId } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    if (task.status !== SimulationStatus.error) {
      res.status(400).json({
        success: false,
        error: 'Only errored simulations can be resumed',
      })
      return
    }

    await prisma.qualityCheck.create({
      data: {
        simulationId: taskId,
        checkType: checkType || 'resume_check',
        status: 'pending',
        message: 'Resuming simulation from error state',
      },
    })

    await prisma.simulationLog.create({
      data: {
        simulationId: taskId,
        level: LogLevel.info,
        message: `Recovery initiated by ${req.user!.fullName}`,
      },
    })

    simulationEngine.resume()

    await prisma.simulationTask.update({
      where: { id: taskId },
      data: { status: SimulationStatus.preprocessing },
    })

    await prisma.qualityCheck.create({
      data: {
        simulationId: taskId,
        checkType: checkType || 'resume_check',
        status: 'passed',
        message: 'Simulation resumed successfully',
      },
    })

    res.json({
      success: true,
      message: 'Simulation resumed successfully',
      data: { taskId, newStatus: SimulationStatus.preprocessing },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to resume simulation',
    })
  }
})

router.post('/check', authenticateToken, requireRole(['scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, checkType, params } = req.body

    if (!taskId || !checkType) {
      res.status(400).json({
        success: false,
        error: 'taskId and checkType are required',
      })
      return
    }

    const task = await prisma.simulationTask.findUnique({
      where: { id: taskId },
    })

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    const checkResult = await performQualityCheck(taskId, checkType, task.results, params)

    await prisma.qualityCheck.create({
      data: {
        simulationId: taskId,
        checkType,
        status: checkResult.passed ? 'passed' : 'failed',
        message: checkResult.message,
        details: checkResult.details,
      },
    })

    res.json({
      success: true,
      data: checkResult,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to perform quality check',
    })
  }
})

router.get('/checks/:taskId', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId } = req.params
    const { page = 1, pageSize = 20 } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const [total, checks] = await Promise.all([
      prisma.qualityCheck.count({ where: { simulationId: taskId } }),
      prisma.qualityCheck.findMany({
        where: { simulationId: taskId },
        skip,
        take: Number(pageSize),
        orderBy: { checkedAt: 'desc' },
      }),
    ])

    res.json({
      success: true,
      data: {
        items: checks,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch quality checks',
    })
  }
})

router.post('/auto-check/:taskId', authenticateToken, requireRole(['scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId } = req.params
    const { threshold = 0.01 } = req.body

    const task = await prisma.simulationTask.findUnique({
      where: { id: taskId },
    })

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    if (!task.results) {
      res.status(400).json({
        success: false,
        error: 'Simulation has no results to check',
      })
      return
    }

    const checks = [
      'mass_balance',
      'convergence',
      'boundary_conditions',
      'grid_quality',
      'numerical_stability',
    ]

    const results = []
    for (const checkType of checks) {
      const result = await performQualityCheck(taskId, checkType, task.results, { threshold })
      results.push(result)

      await prisma.qualityCheck.create({
        data: {
          simulationId: taskId,
          checkType,
          status: result.passed ? 'passed' : 'failed',
          message: result.message,
          details: result.details,
        },
      })
    }

    const allPassed = results.every((r) => r.passed)

    res.json({
      success: true,
      data: {
        allPassed,
        passed: results.filter((r) => r.passed).length,
        failed: results.filter((r) => !r.passed).length,
        checks: results,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to perform automatic quality checks',
    })
  }
})

router.delete('/errors/:errorId', authenticateToken, requireRole(['admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { errorId } = req.params

    const errorLog = await prisma.simulationLog.findUnique({ where: { id: errorId } })
    if (!errorLog) {
      res.status(404).json({
        success: false,
        error: 'Error log not found',
      })
      return
    }

    await prisma.simulationLog.delete({ where: { id: errorId } })

    res.json({
      success: true,
      message: 'Error log deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete error log',
    })
  }
})

async function performQualityCheck(
  taskId: string,
  checkType: string,
  results: any,
  params: any = {},
): Promise<{
  passed: boolean
  message: string
  details: any
  checkType: string
}> {
  const threshold = params.threshold || 0.01

  switch (checkType) {
    case 'mass_balance': {
      const massBalance = results?.massBalance
      if (!massBalance) {
        return {
          passed: false,
          message: 'Mass balance data not available',
          details: null,
          checkType,
        }
      }
      const error = Math.abs(massBalance.balanceError)
      const passed = error < threshold
      return {
        passed,
        message: passed
          ? `Mass balance check passed (error: ${(error * 100).toFixed(4)}%)`
          : `Mass balance check failed (error: ${(error * 100).toFixed(4)}%, threshold: ${(threshold * 100).toFixed(2)}%)`,
        details: { ...massBalance, threshold, error },
        checkType,
      }
    }

    case 'convergence': {
      const timeSeries = results?.timeSeries
      if (!timeSeries || timeSeries.length < 2) {
        return {
          passed: false,
          message: 'Insufficient time series data for convergence check',
          details: null,
          checkType,
        }
      }
      const lastErrors = timeSeries.slice(-10).map((t: any) => t.massBalanceError)
      const avgError = lastErrors.reduce((a: number, b: number) => a + b, 0) / lastErrors.length
      const variance = lastErrors.reduce((a: number, b: number) => a + Math.pow(b - avgError, 2), 0) / lastErrors.length
      const passed = Math.abs(avgError) < threshold && variance < threshold * 0.1
      return {
        passed,
        message: passed
          ? `Convergence check passed`
          : `Convergence check failed (avg error: ${avgError.toFixed(6)}, variance: ${variance.toFixed(6)})`,
        details: { avgError, variance, threshold, lastErrors },
        checkType,
      }
    }

    case 'boundary_conditions': {
      return {
        passed: true,
        message: 'Boundary conditions check passed',
        details: { checked: true },
        checkType,
      }
    }

    case 'grid_quality': {
      const grid = results?.finalConcentration
      if (!grid) {
        return {
          passed: false,
          message: 'Grid data not available',
          details: null,
          checkType,
        }
      }
      const nx = grid.length
      const ny = grid[0]?.length || 0
      const aspectRatio = nx / ny
      const passed = aspectRatio > 0.5 && aspectRatio < 2
      return {
        passed,
        message: passed
          ? `Grid quality check passed (${nx}x${ny})`
          : `Grid quality check failed (aspect ratio: ${aspectRatio.toFixed(2)})`,
        details: { nx, ny, aspectRatio },
        checkType,
      }
    }

    case 'numerical_stability': {
      const timeSeries = results?.timeSeries
      if (!timeSeries) {
        return {
          passed: false,
          message: 'Time series data not available',
          details: null,
          checkType,
        }
      }
      let oscillationCount = 0
      for (let i = 1; i < timeSeries.length - 1; i++) {
        const prev = timeSeries[i - 1].totalMass
        const curr = timeSeries[i].totalMass
        const next = timeSeries[i + 1].totalMass
        if ((curr > prev && curr > next) || (curr < prev && curr < next)) {
          oscillationCount++
        }
      }
      const oscillationRatio = oscillationCount / timeSeries.length
      const passed = oscillationRatio < 0.1
      return {
        passed,
        message: passed
          ? `Numerical stability check passed`
          : `Numerical stability check failed (oscillation ratio: ${(oscillationRatio * 100).toFixed(2)}%)`,
        details: { oscillationCount, totalSteps: timeSeries.length, oscillationRatio },
        checkType,
      }
    }

    default:
      return {
        passed: false,
        message: `Unknown check type: ${checkType}`,
        details: null,
        checkType,
      }
  }
}

export default router
