import { Router, type Request, type Response } from 'express'
import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'
import {
  generateAccessToken,
  generateRefreshToken,
  authenticateToken,
  verifyRefreshToken,
  getUserFromToken,
  type AuthRequest,
} from '../middleware/auth.js'

const router = Router()
const prisma = new PrismaClient()

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password, role, fullName, phone, department } = req.body

    if (!username || !email || !password || !role || !fullName) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields',
      })
      return
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    })

    if (existingUser) {
      res.status(400).json({
        success: false,
        error: 'Username or email already exists',
      })
      return
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        role,
        fullName,
        phone,
        department,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        fullName: true,
        phone: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
    })

    const accessToken = generateAccessToken({
      id: user.id,
      username: user.username,
      role: user.role,
      fullName: user.fullName,
    })

    const refreshToken = generateRefreshToken({
      id: user.id,
      username: user.username,
    })

    res.status(201).json({
      success: true,
      data: {
        user,
        accessToken,
        refreshToken,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Registration failed',
    })
  }
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      res.status(400).json({
        success: false,
        error: 'Username and password are required',
      })
      return
    }

    const user = await prisma.user.findUnique({
      where: { username },
    })

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials or account disabled',
      })
      return
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash)

    if (!validPassword) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      })
      return
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    })

    const accessToken = generateAccessToken({
      id: user.id,
      username: user.username,
      role: user.role,
      fullName: user.fullName,
    })

    const refreshToken = generateRefreshToken({
      id: user.id,
      username: user.username,
    })

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          fullName: user.fullName,
          phone: user.phone,
          department: user.department,
          isActive: user.isActive,
          createdAt: user.createdAt,
          lastLoginAt: user.lastLoginAt,
        },
        accessToken,
        refreshToken,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Login failed',
    })
  }
})

router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body

    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: 'Refresh token required',
      })
      return
    }

    const decoded = await verifyRefreshToken(refreshToken)
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    })

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        error: 'Invalid refresh token',
      })
      return
    }

    const accessToken = generateAccessToken({
      id: user.id,
      username: user.username,
      role: user.role,
      fullName: user.fullName,
    })

    res.json({
      success: true,
      data: { accessToken },
    })
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Invalid or expired refresh token',
    })
  }
})

router.post('/logout', (req: Request, res: Response): void => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  })
})

router.get('/user', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : ''

    const user = await getUserFromToken(token)

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      })
      return
    }

    res.json({
      success: true,
      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get user info',
    })
  }
})

export default router
