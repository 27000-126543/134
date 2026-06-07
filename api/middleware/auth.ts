import { type Request, type Response, type NextFunction } from 'express'
import * as jwt from 'jsonwebtoken'
import { PrismaClient, type UserRole } from '@prisma/client'

const prisma = new PrismaClient()

export interface AuthRequest extends Request {
  user?: {
    id: string
    username: string
    role: UserRole
    fullName: string
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers['authorization']
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!token) {
    res.status(401).json({
      success: false,
      error: 'Access token required',
    })
    return
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      res.status(403).json({
        success: false,
        error: 'Invalid or expired token',
      })
      return
    }

    req.user = decoded as AuthRequest['user']
    next()
  })
}

export const requireRole = (roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
      })
      return
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      })
      return
    }

    next()
  }
}

export const generateAccessToken = (user: {
  id: string
  username: string
  role: UserRole
  fullName: string
}): string => {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '24h' })
}

export const generateRefreshToken = (user: {
  id: string
  username: string
}): string => {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: '7d',
  })
}

export const verifyRefreshToken = (token: string): Promise<{ id: string; username: string }> => {
  return new Promise((resolve, reject) => {
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) reject(err)
      resolve(decoded as { id: string; username: string })
    })
  })
}

export const getUserFromToken = async (token: string) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string }
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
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
        updatedAt: true,
        lastLoginAt: true,
      },
    })
    return user
  } catch {
    return null
  }
}
