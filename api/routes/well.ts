import { Router, type Request, type Response } from 'express'
import { PrismaClient } from '@prisma/client'
import * as multer from 'multer'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
const prisma = new PrismaClient()
const upload = (multer as any).default({ storage: (multer as any).memoryStorage() })

router.post('/', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { siteId, name, location, screenInterval, measurements } = req.body

    if (!siteId || !name || !location || !screenInterval) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields',
      })
      return
    }

    const site = await prisma.site.findUnique({ where: { id: siteId } })
    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      })
      return
    }

    const well = await prisma.monitoringWell.create({
      data: {
        siteId,
        name,
        locationX: location.x,
        locationY: location.y,
        locationZ: location.z,
        screenTop: screenInterval.top,
        screenBottom: screenInterval.bottom,
        measurements: measurements
          ? {
              create: measurements.map((m: any) => ({
                timestamp: new Date(m.timestamp),
                waterLevel: m.waterLevel,
                temperature: m.temperature,
                ph: m.ph,
                contaminants: {
                  create: m.concentrations
                    ? Object.entries(m.concentrations).map(([contaminantId, concentration]) => ({
                        contaminant: { connect: { id: String(contaminantId) } },
                        concentration: concentration as number,
                      }))
                    : [],
                },
              })),
            }
          : undefined,
      },
      include: {
        measurements: {
          include: {
            contaminants: {
              include: {
                contaminant: true,
              },
            },
          },
        },
      },
    })

    res.status(201).json({
      success: true,
      data: {
        ...well,
        location: { x: well.locationX, y: well.locationY, z: well.locationZ },
        screenInterval: { top: well.screenTop, bottom: well.screenBottom },
        measurements: well.measurements.map((m) => ({
          timestamp: m.timestamp.toISOString(),
          waterLevel: m.waterLevel,
          temperature: m.temperature,
          ph: m.ph,
          concentrations: m.contaminants.reduce((acc: any, mc) => {
            acc[mc.contaminant.id] = mc.concentration
            return acc
          }, {}),
        })),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create monitoring well',
    })
  }
})

router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, pageSize = 20, siteId, search, includeMeasurements } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const where: any = {}
    if (siteId) where.siteId = String(siteId)
    if (search) where.name = { contains: String(search), mode: 'insensitive' }

    const include: any = {
      site: {
        select: { id: true, name: true },
      },
    }

    if (includeMeasurements === 'true') {
      include.measurements = {
        include: {
          contaminants: {
            include: {
              contaminant: true,
            },
          },
        },
        orderBy: { timestamp: 'desc' },
        take: 10,
      }
    }

    const [total, wells] = await Promise.all([
      prisma.monitoringWell.count({ where }),
      prisma.monitoringWell.findMany({
        where,
        skip,
        take: Number(pageSize),
        include,
        orderBy: { createdAt: 'desc' },
      }),
    ])

    const formattedWells = wells.map((well) => ({
      ...well,
      location: { x: well.locationX, y: well.locationY, z: well.locationZ },
      screenInterval: { top: well.screenTop, bottom: well.screenBottom },
      measurements: well.measurements?.map((m) => ({
        timestamp: m.timestamp.toISOString(),
        waterLevel: m.waterLevel,
        temperature: m.temperature,
        ph: m.ph,
        concentrations: m.contaminants?.reduce((acc: any, mc) => {
          acc[mc.contaminant.id] = mc.concentration
          return acc
        }, {}),
      })),
    }))

    res.json({
      success: true,
      data: {
        items: formattedWells,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch monitoring wells',
    })
  }
})

router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const well = await prisma.monitoringWell.findUnique({
      where: { id },
      include: {
        site: {
          select: { id: true, name: true },
        },
        measurements: {
          include: {
            contaminants: {
              include: {
                contaminant: true,
              },
            },
          },
          orderBy: { timestamp: 'desc' },
        },
        simulations: {
          include: {
            simulationTask: {
              select: { id: true, name: true, status: true },
            },
          },
        },
      },
    })

    if (!well) {
      res.status(404).json({
        success: false,
        error: 'Monitoring well not found',
      })
      return
    }

    res.json({
      success: true,
      data: {
        ...well,
        location: { x: well.locationX, y: well.locationY, z: well.locationZ },
        screenInterval: { top: well.screenTop, bottom: well.screenBottom },
        measurements: well.measurements.map((m) => ({
          timestamp: m.timestamp.toISOString(),
          waterLevel: m.waterLevel,
          temperature: m.temperature,
          ph: m.ph,
          concentrations: m.contaminants.reduce((acc: any, mc) => {
            acc[mc.contaminant.id] = mc.concentration
            return acc
          }, {}),
        })),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch monitoring well',
    })
  }
})

router.put('/:id', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, location, screenInterval } = req.body

    const existingWell = await prisma.monitoringWell.findUnique({ where: { id } })
    if (!existingWell) {
      res.status(404).json({
        success: false,
        error: 'Monitoring well not found',
      })
      return
    }

    const updateData: any = {}
    if (name) updateData.name = name
    if (location) {
      updateData.locationX = location.x
      updateData.locationY = location.y
      updateData.locationZ = location.z
    }
    if (screenInterval) {
      updateData.screenTop = screenInterval.top
      updateData.screenBottom = screenInterval.bottom
    }

    const well = await prisma.monitoringWell.update({
      where: { id },
      data: updateData,
    })

    res.json({
      success: true,
      data: {
        ...well,
        location: { x: well.locationX, y: well.locationY, z: well.locationZ },
        screenInterval: { top: well.screenTop, bottom: well.screenBottom },
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update monitoring well',
    })
  }
})

router.delete('/:id', authenticateToken, requireRole(['admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const existingWell = await prisma.monitoringWell.findUnique({ where: { id } })
    if (!existingWell) {
      res.status(404).json({
        success: false,
        error: 'Monitoring well not found',
      })
      return
    }

    await prisma.monitoringWell.delete({ where: { id } })

    res.json({
      success: true,
      message: 'Monitoring well deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete monitoring well',
    })
  }
})

router.post('/import', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), upload.single('file'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { siteId } = req.body
    const file = req.file

    if (!siteId || !file) {
      res.status(400).json({
        success: false,
        error: 'Missing siteId or file',
      })
      return
    }

    const site = await prisma.site.findUnique({ where: { id: siteId } })
    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      })
      return
    }

    const content = file.buffer.toString('utf8')
    const data = JSON.parse(content)

    const wells = Array.isArray(data) ? data : data.wells || []

    const createdWells = []
    for (const wellData of wells) {
      const well = await prisma.monitoringWell.create({
        data: {
          siteId,
          name: wellData.name,
          locationX: wellData.location?.x ?? wellData.x,
          locationY: wellData.location?.y ?? wellData.y,
          locationZ: wellData.location?.z ?? wellData.z ?? 0,
          screenTop: wellData.screenInterval?.top ?? wellData.screenTop ?? 0,
          screenBottom: wellData.screenInterval?.bottom ?? wellData.screenBottom ?? 20,
        },
      })
      createdWells.push(well)
    }

    res.json({
      success: true,
      data: {
        imported: createdWells.length,
        wells: createdWells,
      },
      message: `Successfully imported ${createdWells.length} monitoring wells`,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to import monitoring wells',
    })
  }
})

router.post('/:id/measurements', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { timestamp, waterLevel, temperature, ph, concentrations } = req.body

    const well = await prisma.monitoringWell.findUnique({ where: { id } })
    if (!well) {
      res.status(404).json({
        success: false,
        error: 'Monitoring well not found',
      })
      return
    }

    const measurement = await prisma.measurement.create({
      data: {
        wellId: id,
        timestamp: new Date(timestamp),
        waterLevel,
        temperature,
        ph,
        contaminants: {
          create: concentrations
            ? Object.entries(concentrations).map(([contaminantId, concentration]) => ({
                contaminant: { connect: { id: String(contaminantId) } },
                concentration: concentration as number,
              }))
            : [],
        },
      },
      include: {
        contaminants: {
          include: {
            contaminant: true,
          },
        },
      },
    })

    res.status(201).json({
      success: true,
      data: {
        ...measurement,
        timestamp: measurement.timestamp.toISOString(),
        concentrations: measurement.contaminants.reduce((acc: any, mc) => {
          acc[mc.contaminant.id] = mc.concentration
          return acc
        }, {}),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to add measurement',
    })
  }
})

router.get('/:id/measurements', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { page = 1, pageSize = 50, startDate, endDate, contaminantId } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const well = await prisma.monitoringWell.findUnique({ where: { id } })
    if (!well) {
      res.status(404).json({
        success: false,
        error: 'Monitoring well not found',
      })
      return
    }

    const where: any = { wellId: id }
    if (startDate) where.timestamp = { gte: new Date(startDate as string) }
    if (endDate) {
      where.timestamp = where.timestamp || {}
      where.timestamp.lte = new Date(endDate as string)
    }

    const include: any = {
      contaminants: {
        include: {
          contaminant: true,
        },
      },
    }

    if (contaminantId) {
      include.contaminants.where = { contaminantId: String(contaminantId) }
    }

    const [total, measurements] = await Promise.all([
      prisma.measurement.count({ where }),
      prisma.measurement.findMany({
        where,
        include,
        skip,
        take: Number(pageSize),
        orderBy: { timestamp: 'desc' },
      }),
    ])

    res.json({
      success: true,
      data: {
        items: measurements.map((m) => {
          const mAny = m as any
          return {
            ...m,
            timestamp: m.timestamp.toISOString(),
            concentrations: mAny.contaminants.reduce((acc: Record<string, number>, mc: any) => {
              acc[mc.contaminantId] = mc.concentration
              return acc
            }, {} as Record<string, number>),
          }
        }),
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch measurements',
    })
  }
})

export default router
