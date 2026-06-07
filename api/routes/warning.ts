import { Router, type Request, type Response } from 'express'
import { WarningLevel, WarningStatus } from '@prisma/client'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'
import { warningEngine } from '../services/warningEngine.js'

const router = Router()

router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, level, status, contaminantId, startDate, endDate, page = 1, pageSize = 20 } = req.query

    const filters = {
      level: level as WarningLevel | undefined,
      status: status as WarningStatus | undefined,
      contaminantId: contaminantId as string | undefined,
      startDate: startDate as string | undefined,
      endDate: endDate as string | undefined,
      page: Number(page),
      pageSize: Number(pageSize),
    }

    const result = await warningEngine.getWarnings(taskId as string, filters)

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch warnings',
    })
  }
})

router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const result = await warningEngine.getWarnings(undefined, { page: 1, pageSize: 1 })
    const warning = result.items.find((w) => w.id === id)

    if (!warning) {
      res.status(404).json({
        success: false,
        error: 'Warning not found',
      })
      return
    }

    res.json({
      success: true,
      data: warning,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch warning',
    })
  }
})

router.put('/:id/review', authenticateToken, requireRole(['expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { status, comment } = req.body

    if (!status || (status !== WarningStatus.reviewed && status !== WarningStatus.ignored)) {
      res.status(400).json({
        success: false,
        error: 'Invalid status. Must be "reviewed" or "ignored"',
      })
      return
    }

    if (!comment) {
      res.status(400).json({
        success: false,
        error: 'Review comment is required',
      })
      return
    }

    const updatedWarning = await warningEngine.reviewWarning(
      id,
      req.user!.id,
      req.user!.fullName,
      status,
      comment,
    )

    if (!updatedWarning) {
      res.status(404).json({
        success: false,
        error: 'Warning not found',
      })
      return
    }

    res.json({
      success: true,
      data: updatedWarning,
      message: 'Warning reviewed successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to review warning',
    })
  }
})

router.get('/stats/summary', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, startDate, endDate } = req.query

    const stats = await warningEngine.getStats(
      taskId as string,
      startDate as string,
      endDate as string,
    )

    res.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get warning statistics',
    })
  }
})

router.get('/rules/list', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const rules = warningEngine.getRules()

    res.json({
      success: true,
      data: rules,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get warning rules',
    })
  }
})

router.put('/rules/config', authenticateToken, requireRole(['scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { rules } = req.body

    if (!Array.isArray(rules)) {
      res.status(400).json({
        success: false,
        error: 'Rules must be an array',
      })
      return
    }

    warningEngine.setRules(rules)

    res.json({
      success: true,
      message: 'Warning rules updated successfully',
      data: warningEngine.getRules(),
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update warning rules',
    })
  }
})

router.post('/analyze', authenticateToken, requireRole(['expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, data } = req.body

    if (!taskId || !data || !Array.isArray(data)) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: taskId and data array',
      })
      return
    }

    const warnings = await warningEngine.analyzeConcentrationData(taskId, data, true)

    res.json({
      success: true,
      data: {
        analyzed: data.length,
        warningsFound: warnings.length,
        warnings,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to analyze concentration data',
    })
  }
})

export default router
