import { Router, type Request, type Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
const prisma = new PrismaClient()

router.post('/', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { siteId, name, type, location, contaminants, startDate, endDate, activity } = req.body

    if (!siteId || !name || !type || !location || !contaminants || !startDate || !endDate) {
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

    const source = await prisma.pollutionSource.create({
      data: {
        siteId,
        name,
        type,
        locationX: location.x,
        locationY: location.y,
        locationZ: location.z,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        activity: activity !== undefined ? activity : true,
        contaminants: {
          create: contaminants.map((c: any) => {
            if (c.contaminantId) {
              return {
                contaminant: {
                  connect: { id: c.contaminantId },
                },
                concentration: c.concentration,
              }
            }
            return {
              contaminant: {
                create: {
                  name: c.name,
                  casNumber: c.casNumber,
                  initialConcentration: c.initialConcentration,
                  solubility: c.solubility,
                  density: c.density,
                  decayRate: c.decayRate,
                  threshold: c.threshold,
                },
              },
              concentration: c.concentration,
            }
          }),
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
        ...source,
        location: { x: source.locationX, y: source.locationY, z: source.locationZ },
        contaminants: source.contaminants.map((sc) => ({
          ...sc.contaminant,
          concentration: sc.concentration,
        })),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create pollution source',
    })
  }
})

router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, pageSize = 20, siteId, type, activity, search } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const where: any = {}
    if (siteId) where.siteId = String(siteId)
    if (type) where.type = String(type)
    if (activity !== undefined) where.activity = activity === 'true'
    if (search) where.name = { contains: String(search), mode: 'insensitive' }

    const [total, sources] = await Promise.all([
      prisma.pollutionSource.count({ where }),
      prisma.pollutionSource.findMany({
        where,
        skip,
        take: Number(pageSize),
        include: {
          site: {
            select: { id: true, name: true },
          },
          contaminants: {
            include: {
              contaminant: true,
            },
          },
        },
        orderBy: { id: 'desc' },
      }),
    ])

    const formattedSources = sources.map((source) => ({
      ...source,
      location: { x: source.locationX, y: source.locationY, z: source.locationZ },
      contaminants: source.contaminants.map((sc) => ({
        ...sc.contaminant,
        concentration: sc.concentration,
      })),
    }))

    res.json({
      success: true,
      data: {
        items: formattedSources,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pollution sources',
    })
  }
})

router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const source = await prisma.pollutionSource.findUnique({
      where: { id },
      include: {
        site: {
          select: { id: true, name: true },
        },
        contaminants: {
          include: {
            contaminant: true,
          },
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

    if (!source) {
      res.status(404).json({
        success: false,
        error: 'Pollution source not found',
      })
      return
    }

    res.json({
      success: true,
      data: {
        ...source,
        location: { x: source.locationX, y: source.locationY, z: source.locationZ },
        contaminants: source.contaminants.map((sc) => ({
          ...sc.contaminant,
          concentration: sc.concentration,
        })),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pollution source',
    })
  }
})

router.put('/:id', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, type, location, contaminants, startDate, endDate, activity } = req.body

    const existingSource = await prisma.pollutionSource.findUnique({ where: { id } })
    if (!existingSource) {
      res.status(404).json({
        success: false,
        error: 'Pollution source not found',
      })
      return
    }

    const updateData: any = {}
    if (name) updateData.name = name
    if (type) updateData.type = type
    if (location) {
      updateData.locationX = location.x
      updateData.locationY = location.y
      updateData.locationZ = location.z
    }
    if (startDate) updateData.startDate = new Date(startDate)
    if (endDate) updateData.endDate = new Date(endDate)
    if (activity !== undefined) updateData.activity = activity

    if (contaminants) {
      await prisma.pollutionSourceContaminant.deleteMany({ where: { pollutionSourceId: id } })
      updateData.contaminants = {
        create: contaminants.map((c: any) => {
          if (c.contaminantId) {
            return {
              contaminant: {
                connect: { id: c.contaminantId },
              },
              concentration: c.concentration,
            }
          }
          return {
            contaminant: {
              create: {
                name: c.name,
                casNumber: c.casNumber,
                initialConcentration: c.initialConcentration,
                solubility: c.solubility,
                density: c.density,
                decayRate: c.decayRate,
                threshold: c.threshold,
              },
            },
            concentration: c.concentration,
          }
        }),
      }
    }

    const source = await prisma.pollutionSource.update({
      where: { id },
      data: updateData,
      include: {
        contaminants: {
          include: {
            contaminant: true,
          },
        },
      },
    })

    res.json({
      success: true,
      data: {
        ...source,
        location: { x: source.locationX, y: source.locationY, z: source.locationZ },
        contaminants: source.contaminants.map((sc) => ({
          ...sc.contaminant,
          concentration: sc.concentration,
        })),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update pollution source',
    })
  }
})

router.delete('/:id', authenticateToken, requireRole(['admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const existingSource = await prisma.pollutionSource.findUnique({ where: { id } })
    if (!existingSource) {
      res.status(404).json({
        success: false,
        error: 'Pollution source not found',
      })
      return
    }

    await prisma.pollutionSource.delete({ where: { id } })

    res.json({
      success: true,
      message: 'Pollution source deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete pollution source',
    })
  }
})

router.get('/contaminants/list', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const contaminants = await prisma.contaminant.findMany({
      orderBy: { name: 'asc' },
    })

    res.json({
      success: true,
      data: contaminants,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch contaminants',
    })
  }
})

export default router
