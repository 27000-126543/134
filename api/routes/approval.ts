import { Router, type Request, type Response } from 'express'
import { PrismaClient, ApprovalStatus, ApprovalStepStatus, SimulationStatus } from '@prisma/client'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
const prisma = new PrismaClient()

router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId, status, engineerId, supervisorId, startDate, endDate, page = 1, pageSize = 20 } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const where: any = {}
    if (taskId) where.taskId = String(taskId)
    if (status) where.status = status as ApprovalStatus
    if (engineerId) where.engineerVerification = { is: { userId: String(engineerId) } }
    if (supervisorId) where.supervisorApproval = { is: { userId: String(supervisorId) } }
    if (startDate) where.createdAt = { gte: new Date(startDate as string) }
    if (endDate) {
      where.createdAt = where.createdAt || {}
      where.createdAt.lte = new Date(endDate as string)
    }

    const [total, approvals] = await Promise.all([
      prisma.approvalRecord.count({ where }),
      prisma.approvalRecord.findMany({
        where,
        skip,
        take: Number(pageSize),
        include: {
          simulationTask: {
            select: { id: true, name: true, status: true, createdBy: true },
          },
          engineerVerification: {
            include: {
              user: {
                select: { id: true, fullName: true, role: true },
              },
            },
          },
          supervisorApproval: {
            include: {
              user: {
                select: { id: true, fullName: true, role: true },
              },
            },
          },
          history: {
            orderBy: { performedAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    res.json({
      success: true,
      data: {
        items: approvals,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch approvals',
    })
  }
})

router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const approval = await prisma.approvalRecord.findUnique({
      where: { id },
      include: {
        simulationTask: {
          include: {
            site: { select: { id: true, name: true } },
            schemes: { where: { isOptimal: true } },
          },
        },
        engineerVerification: {
          include: {
            user: {
              select: { id: true, fullName: true, role: true },
            },
          },
        },
        supervisorApproval: {
          include: {
            user: {
              select: { id: true, fullName: true, role: true },
            },
          },
        },
        history: {
          orderBy: { performedAt: 'desc' },
        },
      },
    })

    if (!approval) {
      res.status(404).json({
        success: false,
        error: 'Approval record not found',
      })
      return
    }

    res.json({
      success: true,
      data: approval,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch approval record',
    })
  }
})

router.post('/:id/engineer/action', authenticateToken, requireRole(['expert', 'scientist']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { status, comments, attachments } = req.body

    if (!status || (status !== ApprovalStepStatus.approved && status !== ApprovalStepStatus.rejected)) {
      res.status(400).json({
        success: false,
        error: 'Invalid status. Must be "approved" or "rejected"',
      })
      return
    }

    const approval = await prisma.approvalRecord.findUnique({ where: { id } })
    if (!approval) {
      res.status(404).json({
        success: false,
        error: 'Approval record not found',
      })
      return
    }

    if (approval.status !== ApprovalStatus.pending &&
        approval.status !== ApprovalStatus.rejected) {
      res.status(400).json({
        success: false,
        error: 'This approval has already been processed',
      })
      return
    }

    const task = await prisma.simulationTask.findUnique({ where: { id: approval.taskId } })
    if (task?.status !== SimulationStatus.engineer_verifying) {
      res.status(400).json({
        success: false,
        error: 'Simulation must be in engineer_verifying status',
      })
      return
    }

    const newStatus = status === ApprovalStepStatus.approved
      ? ApprovalStatus.engineer_approved
      : ApprovalStatus.rejected

    const approvalStep = await prisma.approvalStep.create({
      data: {
        recordId: id,
        userId: req.user!.id,
        userName: req.user!.fullName,
        status,
        comments,
        attachments: attachments ? JSON.parse(JSON.stringify(attachments)) : undefined,
        stepType: 'engineer',
      },
    })

    const updatedApproval = await prisma.approvalRecord.update({
      where: { id },
      data: {
        status: newStatus,
        engineerVerificationId: approvalStep.id,
        history: {
          create: {
            action: `Engineer ${status}`,
            performedBy: req.user!.id,
            comments,
            oldStatus: approval.status,
            newStatus,
          },
        },
      },
      include: {
        engineerVerification: true,
        history: true,
      },
    })

    const taskStatus = status === ApprovalStepStatus.approved
      ? SimulationStatus.supervisor_approving
      : SimulationStatus.error

    await prisma.simulationTask.update({
      where: { id: approval.taskId },
      data: { status: taskStatus },
    })

    res.json({
      success: true,
      data: updatedApproval,
      message: `Engineer ${status} successfully`,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to process engineer action',
    })
  }
})

router.post('/:id/supervisor/action', authenticateToken, requireRole(['supervisor']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { status, comments, attachments } = req.body

    if (!status || (status !== ApprovalStepStatus.approved && status !== ApprovalStepStatus.rejected)) {
      res.status(400).json({
        success: false,
        error: 'Invalid status. Must be "approved" or "rejected"',
      })
      return
    }

    const approval = await prisma.approvalRecord.findUnique({ where: { id } })
    if (!approval) {
      res.status(404).json({
        success: false,
        error: 'Approval record not found',
      })
      return
    }

    if (approval.status !== ApprovalStatus.engineer_approved) {
      res.status(400).json({
        success: false,
        error: 'Approval must be in engineer_approved status for supervisor action',
      })
      return
    }

    const task = await prisma.simulationTask.findUnique({ where: { id: approval.taskId } })
    if (task?.status !== SimulationStatus.supervisor_approving) {
      res.status(400).json({
        success: false,
        error: 'Simulation must be in supervisor_approving status',
      })
      return
    }

    const newStatus = status === ApprovalStepStatus.approved
      ? ApprovalStatus.approved
      : ApprovalStatus.rejected

    const taskStatus = status === ApprovalStepStatus.approved
      ? SimulationStatus.completed
      : SimulationStatus.error

    const now = new Date()

    const approvalStep = await prisma.approvalStep.create({
      data: {
        recordId: id,
        userId: req.user!.id,
        userName: req.user!.fullName,
        status,
        comments,
        attachments: attachments ? JSON.parse(JSON.stringify(attachments)) : undefined,
        stepType: 'supervisor',
      },
    })

    const updatedApproval = await prisma.approvalRecord.update({
      where: { id },
      data: {
        status: newStatus,
        notifiedToExecution: status === ApprovalStepStatus.approved,
        executionNotifiedAt: status === ApprovalStepStatus.approved ? now : undefined,
        supervisorApprovalId: approvalStep.id,
        history: {
          create: {
            action: `Supervisor ${status}`,
            performedBy: req.user!.id,
            comments,
            oldStatus: approval.status,
            newStatus,
          },
        },
      },
      include: {
        supervisorApproval: true,
        history: true,
      },
    })

    await prisma.simulationTask.update({
      where: { id: approval.taskId },
      data: { status: taskStatus },
    })

    res.json({
      success: true,
      data: updatedApproval,
      message: `Supervisor ${status} successfully`,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to process supervisor action',
    })
  }
})

router.get('/history/:taskId', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId } = req.params

    const approval = await prisma.approvalRecord.findUnique({
      where: { taskId },
      include: {
        history: {
          orderBy: { performedAt: 'desc' },
        },
      },
    })

    if (!approval) {
      res.status(404).json({
        success: false,
        error: 'Approval record not found for this task',
      })
      return
    }

    res.json({
      success: true,
      data: approval.history,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch approval history',
    })
  }
})

router.get('/stats/summary', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate } = req.query

    const where: any = {}
    if (startDate) where.createdAt = { gte: new Date(startDate as string) }
    if (endDate) {
      where.createdAt = where.createdAt || {}
      where.createdAt.lte = new Date(endDate as string)
    }

    const [
      total,
      pending,
      engineerApproved,
      approved,
      rejected,
      completedRecords,
    ] = await Promise.all([
      prisma.approvalRecord.count({ where }),
      prisma.approvalRecord.count({ where: { ...where, status: ApprovalStatus.pending } }),
      prisma.approvalRecord.count({ where: { ...where, status: ApprovalStatus.engineer_approved } }),
      prisma.approvalRecord.count({ where: { ...where, status: ApprovalStatus.approved } }),
      prisma.approvalRecord.count({ where: { ...where, status: ApprovalStatus.rejected } }),
      prisma.approvalRecord.findMany({
        where: {
          ...where,
          status: { in: [ApprovalStatus.approved, ApprovalStatus.rejected] },
          history: { some: {} },
        },
        include: {
          history: {
            orderBy: { performedAt: 'asc' },
            take: 1,
          },
        },
      }),
    ])

    let averageApprovalTime = 0
    if (completedRecords.length > 0) {
      const totalTime = completedRecords.reduce((sum, record) => {
        if (record.history.length > 0) {
          return sum + (record.createdAt.getTime() - record.history[0].performedAt.getTime())
        }
        return sum
      }, 0)
      averageApprovalTime = totalTime / completedRecords.length / (1000 * 60 * 60)
    }

    res.json({
      success: true,
      data: {
        total,
        pending,
        engineerApproved,
        approved,
        rejected,
        averageApprovalTime,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get approval statistics',
    })
  }
})

router.post('/:id/notify-execution', authenticateToken, requireRole(['supervisor']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const approval = await prisma.approvalRecord.findUnique({ where: { id } })
    if (!approval) {
      res.status(404).json({
        success: false,
        error: 'Approval record not found',
      })
      return
    }

    if (approval.status !== ApprovalStatus.approved) {
      res.status(400).json({
        success: false,
        error: 'Approval must be fully approved before notifying execution',
      })
      return
    }

    const updatedApproval = await prisma.approvalRecord.update({
      where: { id },
      data: {
        notifiedToExecution: true,
        executionNotifiedAt: new Date(),
        history: {
          create: {
            action: 'Execution notified',
            performedBy: req.user!.id,
            oldStatus: approval.status,
            newStatus: approval.status,
          },
        },
      },
    })

    res.json({
      success: true,
      data: updatedApproval,
      message: 'Execution team notified successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to notify execution team',
    })
  }
})

router.post('/:taskId/initiate', authenticateToken, requireRole(['expert', 'scientist']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { taskId } = req.params

    const task = await prisma.simulationTask.findUnique({ where: { id: taskId } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    const existingApproval = await prisma.approvalRecord.findUnique({ where: { taskId } })
    if (existingApproval) {
      res.status(400).json({
        success: false,
        error: 'An approval record already exists for this task',
      })
      return
    }

    const approval = await prisma.approvalRecord.create({
      data: {
        taskId,
        status: ApprovalStatus.pending,
        history: {
          create: {
            action: 'Approval initiated',
            performedBy: req.user!.id,
            newStatus: ApprovalStatus.pending,
          },
        },
      },
      include: {
        history: true,
      },
    })

    res.status(201).json({
      success: true,
      data: approval,
      message: 'Approval process initiated successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to initiate approval process',
    })
  }
})

export default router
