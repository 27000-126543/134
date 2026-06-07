import { Router, type Request, type Response } from 'express'
import { PrismaClient, SimulationStatus, LogLevel, Prisma } from '@prisma/client'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'
import { simulationEngine } from '../services/simulationEngine.js'
import { warningEngine } from '../services/warningEngine.js'

const router = Router()
const prisma = new PrismaClient()

const runningSimulations = new Map<string, any>()

router.post('/', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, siteParamsId, pollutionSources, monitoringWells, config } = req.body

    if (!name || !siteParamsId || !pollutionSources || !config) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields',
      })
      return
    }

    const site = await prisma.site.findUnique({ where: { id: siteParamsId } })
    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      })
      return
    }

    const task = await prisma.simulationTask.create({
      data: {
        name,
        status: SimulationStatus.pending,
        siteParamsId,
        config,
        createdBy: req.user!.id,
        sources: {
          create: pollutionSources.map((sourceId: string) => ({
            pollutionSource: { connect: { id: sourceId } },
          })),
        },
        wells: monitoringWells
          ? {
              create: monitoringWells.map((wellId: string) => ({
                monitoringWell: { connect: { id: wellId } },
              })),
            }
          : undefined,
      },
      include: {
        sources: {
          include: {
            pollutionSource: true,
          },
        },
        wells: {
          include: {
            monitoringWell: true,
          },
        },
      },
    })

    res.status(201).json({
      success: true,
      data: task,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create simulation task',
    })
  }
})

router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, pageSize = 20, status, siteParamsId, search } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const where: any = {}
    if (status) where.status = status as SimulationStatus
    if (siteParamsId) where.siteParamsId = String(siteParamsId)
    if (search) where.name = { contains: String(search), mode: 'insensitive' }

    const [total, tasks] = await Promise.all([
      prisma.simulationTask.count({ where }),
      prisma.simulationTask.findMany({
        where,
        skip,
        take: Number(pageSize),
        include: {
          site: {
            select: { id: true, name: true },
          },
          sources: {
            include: {
              pollutionSource: {
                select: { id: true, name: true },
              },
            },
          },
          wells: {
            include: {
              monitoringWell: {
                select: { id: true, name: true },
              },
            },
          },
          creator: {
            select: { id: true, fullName: true },
          },
          _count: {
            select: {
              warnings: true,
              schemes: true,
              logs: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    res.json({
      success: true,
      data: {
        items: tasks,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch simulation tasks',
    })
  }
})

router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({
      where: { id },
      include: {
        site: {
          include: {
            layers: true,
            boundaryConditions: true,
          },
        },
        sources: {
          include: {
            pollutionSource: {
              include: {
                contaminants: {
                  include: {
                    contaminant: true,
                  },
                },
              },
            },
          },
        },
        wells: {
          include: {
            monitoringWell: true,
          },
        },
        creator: {
          select: { id: true, fullName: true },
        },
        warnings: true,
        schemes: true,
        approval: true,
        qualityChecks: true,
      },
    })

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    res.json({
      success: true,
      data: task,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch simulation task',
    })
  }
})

router.put('/:id/config', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, config, pollutionSources, monitoringWells } = req.body

    const task = await prisma.simulationTask.findUnique({ where: { id } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    if (task.status !== SimulationStatus.pending && task.status !== SimulationStatus.error) {
      res.status(400).json({
        success: false,
        error: 'Cannot modify running or completed simulation',
      })
      return
    }

    const updateData: any = {}
    if (name) updateData.name = name
    if (config) updateData.config = config

    if (pollutionSources) {
      await prisma.simulationTaskSource.deleteMany({ where: { simulationTaskId: id } })
      updateData.sources = {
        create: pollutionSources.map((sourceId: string) => ({
          pollutionSource: { connect: { id: sourceId } },
        })),
      }
    }

    if (monitoringWells) {
      await prisma.simulationTaskWell.deleteMany({ where: { simulationTaskId: id } })
      updateData.wells = {
        create: monitoringWells.map((wellId: string) => ({
          monitoringWell: { connect: { id: wellId } },
        })),
      }
    }

    const updatedTask = await prisma.simulationTask.update({
      where: { id },
      data: updateData,
    })

    res.json({
      success: true,
      data: updatedTask,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update simulation task',
    })
  }
})

router.post('/:id/start', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({
      where: { id },
      include: {
        site: {
          include: {
            layers: true,
            boundaryConditions: true,
          },
        },
        sources: {
          include: {
            pollutionSource: {
              include: {
                contaminants: {
                  include: {
                    contaminant: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    if (task.status === SimulationStatus.preprocessing ||
        task.status === SimulationStatus.meshing ||
        task.status === SimulationStatus.flow_calculating ||
        task.status === SimulationStatus.transport_calculating ||
        task.status === SimulationStatus.risk_assessing) {
      res.status(400).json({
        success: false,
        error: 'Simulation is already running',
      })
      return
    }

    await prisma.simulationTask.update({
      where: { id },
      data: { status: SimulationStatus.preprocessing },
    })

    await prisma.simulationLog.create({
      data: {
        simulationId: id,
        level: LogLevel.info,
        message: 'Simulation started by ' + req.user!.fullName,
      },
    })

    const layers = task.site.layers.map((layer) => ({
      id: layer.id,
      name: layer.name,
      thickness: layer.thickness,
      hydraulicConductivity: layer.hydraulicConductivity,
      porosity: layer.porosity,
      specificYield: layer.specificYield,
      lithology: layer.lithology,
    }))

    const sources = task.sources.map((s) => ({
      id: s.pollutionSource.id,
      name: s.pollutionSource.name,
      type: s.pollutionSource.type as 'point' | 'non_point' | 'line',
      location: {
        x: s.pollutionSource.locationX,
        y: s.pollutionSource.locationY,
        z: s.pollutionSource.locationZ,
      },
      contaminants: s.pollutionSource.contaminants.map((sc) => ({
        id: sc.contaminant.id,
        name: sc.contaminant.name,
        concentration: sc.concentration,
        decayRate: sc.contaminant.decayRate,
      })),
      startDate: s.pollutionSource.startDate.toISOString(),
      endDate: s.pollutionSource.endDate.toISOString(),
      activity: s.pollutionSource.activity,
    }))

    const boundaries = task.site.boundaryConditions.map((bc) => ({
      id: bc.id,
      name: bc.name,
      type: bc.type as 'dirichlet' | 'neumann' | 'cauchy',
      location: { x: bc.locationX, y: bc.locationY, z: bc.locationZ },
      value: bc.value,
      description: bc.description || undefined,
    }))

    const config = task.config as any

    runningSimulations.set(id, { task, startTime: Date.now() })

    simulationEngine.runSimulation(
      config,
      layers,
      sources,
      boundaries,
      {
        onProgress: async (progress) => {
          await prisma.simulationTask.update({
            where: { id },
            data: {
              progress: JSON.parse(JSON.stringify(progress)) as Prisma.JsonValue,
              status: progress.currentPhase as SimulationStatus,
            },
          })
        },
        onComplete: async (result) => {
          await prisma.simulationTask.update({
            where: { id },
            data: {
              status: SimulationStatus.warning_review,
              results: JSON.parse(JSON.stringify(result)) as Prisma.JsonValue,
            },
          })

          const contaminants = task.sources.flatMap((s) =>
            s.pollutionSource.contaminants.map((sc) => ({
              id: sc.contaminant.id,
              name: sc.contaminant.name,
              threshold: sc.contaminant.threshold,
            })),
          )

          await warningEngine.analyzeSimulationResults(id, result, contaminants)

          await prisma.simulationLog.create({
            data: {
              simulationId: id,
              level: LogLevel.info,
              message: 'Simulation completed successfully',
            },
          })

          runningSimulations.delete(id)
        },
        onError: async (error) => {
          await prisma.simulationTask.update({
            where: { id },
            data: { status: SimulationStatus.error },
          })

          await prisma.simulationLog.create({
            data: {
              simulationId: id,
              level: LogLevel.error,
              message: `Simulation failed: ${error.message}`,
            },
          })

          runningSimulations.delete(id)
        },
      },
    )

    res.json({
      success: true,
      message: 'Simulation started successfully',
      data: { taskId: id },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to start simulation',
    })
  }
})

router.post('/:id/pause', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({ where: { id } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    simulationEngine.pause()

    await prisma.simulationTask.update({
      where: { id },
      data: { pausedAt: new Date() },
    })

    await prisma.simulationLog.create({
      data: {
        simulationId: id,
        level: LogLevel.warning,
        message: 'Simulation paused by ' + req.user!.fullName,
      },
    })

    res.json({
      success: true,
      message: 'Simulation paused successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to pause simulation',
    })
  }
})

router.post('/:id/resume', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({ where: { id } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    simulationEngine.resume()

    await prisma.simulationLog.create({
      data: {
        simulationId: id,
        level: LogLevel.info,
        message: 'Simulation resumed by ' + req.user!.fullName,
      },
    })

    res.json({
      success: true,
      message: 'Simulation resumed successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to resume simulation',
    })
  }
})

router.post('/:id/rollback', authenticateToken, requireRole(['expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { rollbackTo } = req.body

    const task = await prisma.simulationTask.findUnique({ where: { id } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    simulationEngine.stop()

    await prisma.simulationTask.update({
      where: { id },
      data: {
        status: SimulationStatus.rollback,
        rollbackTo: rollbackTo || 'pending',
        results: null,
        progress: null,
      },
    })

    await prisma.warning.deleteMany({ where: { taskId: id } })
    await prisma.remediationScheme.deleteMany({ where: { taskId: id } })

    await prisma.simulationLog.create({
      data: {
        simulationId: id,
        level: LogLevel.warning,
        message: `Simulation rolled back${rollbackTo ? ` to ${rollbackTo}` : ''} by ` + req.user!.fullName,
      },
    })

    runningSimulations.delete(id)

    res.json({
      success: true,
      message: 'Simulation rolled back successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to rollback simulation',
    })
  }
})

router.get('/:id/progress', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({
      where: { id },
      select: { progress: true, status: true },
    })

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    const engineProgress = simulationEngine.getProgress()

    res.json({
      success: true,
      data: {
        status: task.status,
        progress: engineProgress || task.progress,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get simulation progress',
    })
  }
})

router.get('/:id/results', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({
      where: { id },
      select: { results: true, status: true },
    })

    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    if (task.status !== SimulationStatus.completed &&
        task.status !== SimulationStatus.warning_review &&
        task.status !== SimulationStatus.scheme_optimizing &&
        task.status !== SimulationStatus.engineer_verifying &&
        task.status !== SimulationStatus.supervisor_approving) {
      res.status(400).json({
        success: false,
        error: 'Simulation results not available yet',
      })
      return
    }

    res.json({
      success: true,
      data: task.results,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get simulation results',
    })
  }
})

router.get('/:id/logs', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { page = 1, pageSize = 100, level } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const where: any = { simulationId: id }
    if (level) where.level = level as LogLevel

    const [total, logs] = await Promise.all([
      prisma.simulationLog.count({ where }),
      prisma.simulationLog.findMany({
        where,
        skip,
        take: Number(pageSize),
        orderBy: { timestamp: 'desc' },
      }),
    ])

    res.json({
      success: true,
      data: {
        items: logs,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get simulation logs',
    })
  }
})

router.post('/:id/verify', authenticateToken, requireRole(['expert', 'scientist']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({ where: { id } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    if (task.status !== SimulationStatus.warning_review) {
      res.status(400).json({
        success: false,
        error: 'Simulation must be in warning_review status for verification',
      })
      return
    }

    await prisma.simulationTask.update({
      where: { id },
      data: { status: SimulationStatus.engineer_verifying },
    })

    await prisma.simulationLog.create({
      data: {
        simulationId: id,
        level: LogLevel.info,
        message: 'Engineer verification started by ' + req.user!.fullName,
      },
    })

    res.json({
      success: true,
      message: 'Simulation sent for engineer verification',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to start engineer verification',
    })
  }
})

router.post('/:id/approve', authenticateToken, requireRole(['scientist', 'supervisor']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({ where: { id } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    if (task.status !== SimulationStatus.engineer_verifying) {
      res.status(400).json({
        success: false,
        error: 'Simulation must be in engineer_verifying status for supervisor approval',
      })
      return
    }

    await prisma.simulationTask.update({
      where: { id },
      data: { status: SimulationStatus.supervisor_approving },
    })

    await prisma.simulationLog.create({
      data: {
        simulationId: id,
        level: LogLevel.info,
        message: 'Supervisor approval started by ' + req.user!.fullName,
      },
    })

    res.json({
      success: true,
      message: 'Simulation sent for supervisor approval',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to start supervisor approval',
    })
  }
})

router.delete('/:id', authenticateToken, requireRole(['admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const task = await prisma.simulationTask.findUnique({ where: { id } })
    if (!task) {
      res.status(404).json({
        success: false,
        error: 'Simulation task not found',
      })
      return
    }

    simulationEngine.stop()
    runningSimulations.delete(id)

    await prisma.simulationTask.delete({ where: { id } })

    res.json({
      success: true,
      message: 'Simulation task deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete simulation task',
    })
  }
})

export default router
