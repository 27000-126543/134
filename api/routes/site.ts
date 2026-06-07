import { Router, type Request, type Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { authenticateToken, requireRole, type AuthRequest } from '../middleware/auth.js'

const router = Router()
const prisma = new PrismaClient()

router.post('/', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, location, area, aquiferCount, layers, boundaryConditions } = req.body

    if (!name || !location || !area || !aquiferCount) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields',
      })
      return
    }

    const site = await prisma.site.create({
      data: {
        name,
        latitude: location.lat,
        longitude: location.lng,
        area,
        aquiferCount,
        createdBy: req.user!.id,
        layers: {
          create: layers?.map((layer: any) => ({
            name: layer.name,
            thickness: layer.thickness,
            hydraulicConductivity: layer.hydraulicConductivity,
            porosity: layer.porosity,
            specificYield: layer.specificYield,
            lithology: layer.lithology,
          })) || [],
        },
        boundaryConditions: {
          create: boundaryConditions?.map((bc: any) => ({
            name: bc.name,
            type: bc.type,
            locationX: bc.location.x,
            locationY: bc.location.y,
            locationZ: bc.location.z,
            value: bc.value,
            description: bc.description,
          })) || [],
        },
      },
      include: {
        layers: true,
        boundaryConditions: true,
      },
    })

    res.status(201).json({
      success: true,
      data: {
        ...site,
        location: { lat: site.latitude, lng: site.longitude },
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create site',
    })
  }
})

router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, pageSize = 20, search } = req.query
    const skip = (Number(page) - 1) * Number(pageSize)

    const where: any = {}
    if (search) {
      where.name = { contains: String(search), mode: 'insensitive' }
    }

    const [total, sites] = await Promise.all([
      prisma.site.count({ where }),
      prisma.site.findMany({
        where,
        skip,
        take: Number(pageSize),
        include: {
          layers: true,
          boundaryConditions: true,
          creator: {
            select: { id: true, fullName: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    const formattedSites = sites.map((site) => ({
      ...site,
      location: { lat: site.latitude, lng: site.longitude },
    }))

    res.json({
      success: true,
      data: {
        items: formattedSites,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sites',
    })
  }
})

router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const site = await prisma.site.findUnique({
      where: { id },
      include: {
        layers: true,
        boundaryConditions: true,
        pollutionSources: {
          include: {
            contaminants: {
              include: {
                contaminant: true,
              },
            },
          },
        },
        monitoringWells: true,
        simulationTasks: {
          select: { id: true, name: true, status: true },
        },
        creator: {
          select: { id: true, fullName: true },
        },
      },
    })

    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      })
      return
    }

    res.json({
      success: true,
      data: {
        ...site,
        location: { lat: site.latitude, lng: site.longitude },
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch site',
    })
  }
})

router.put('/:id', authenticateToken, requireRole(['engineer', 'expert', 'scientist', 'admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, location, area, aquiferCount, layers, boundaryConditions } = req.body

    const existingSite = await prisma.site.findUnique({ where: { id } })
    if (!existingSite) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      })
      return
    }

    const updateData: any = {}
    if (name) updateData.name = name
    if (location) {
      updateData.latitude = location.lat
      updateData.longitude = location.lng
    }
    if (area) updateData.area = area
    if (aquiferCount) updateData.aquiferCount = aquiferCount

    if (layers) {
      await prisma.aquiferLayer.deleteMany({ where: { siteId: id } })
      updateData.layers = {
        create: layers.map((layer: any) => ({
          name: layer.name,
          thickness: layer.thickness,
          hydraulicConductivity: layer.hydraulicConductivity,
          porosity: layer.porosity,
          specificYield: layer.specificYield,
          lithology: layer.lithology,
        })),
      }
    }

    if (boundaryConditions) {
      await prisma.boundaryCondition.deleteMany({ where: { siteId: id } })
      updateData.boundaryConditions = {
        create: boundaryConditions.map((bc: any) => ({
          name: bc.name,
          type: bc.type,
          locationX: bc.location.x,
          locationY: bc.location.y,
          locationZ: bc.location.z,
          value: bc.value,
          description: bc.description,
        })),
      }
    }

    const site = await prisma.site.update({
      where: { id },
      data: updateData,
      include: {
        layers: true,
        boundaryConditions: true,
      },
    })

    res.json({
      success: true,
      data: {
        ...site,
        location: { lat: site.latitude, lng: site.longitude },
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update site',
    })
  }
})

router.delete('/:id', authenticateToken, requireRole(['admin']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const existingSite = await prisma.site.findUnique({ where: { id } })
    if (!existingSite) {
      res.status(404).json({
        success: false,
        error: 'Site not found',
      })
      return
    }

    await prisma.site.delete({ where: { id } })

    res.json({
      success: true,
      message: 'Site deleted successfully',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete site',
    })
  }
})

export default router
