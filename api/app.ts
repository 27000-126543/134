/**
 * This is a API server
 */

import * as express from 'express'
import {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import * as cors from 'cors'
import * as path from 'path'
import * as dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import siteRoutes from './routes/site.js'
import sourceRoutes from './routes/source.js'
import wellRoutes from './routes/well.js'
import simulationRoutes from './routes/simulation.js'
import warningRoutes from './routes/warning.js'
import schemeRoutes from './routes/scheme.js'
import approvalRoutes from './routes/approval.js'
import qualityRoutes from './routes/quality.js'
import performanceRoutes from './routes/performance.js'
import recommendationRoutes from './routes/recommendation.js'
import reportRoutes from './routes/report.js'

// for esm mode
const __dirname = path.join(process.cwd(), 'api')

// load env
dotenv.config()

const app: express.Application = (express as any).default()

app.use((cors as any).default())
app.use((express as any).json({ limit: '10mb' }))
app.use((express as any).urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/sites', siteRoutes)
app.use('/api/sources', sourceRoutes)
app.use('/api/wells', wellRoutes)
app.use('/api/simulations', simulationRoutes)
app.use('/api/warnings', warningRoutes)
app.use('/api/schemes', schemeRoutes)
app.use('/api/approvals', approvalRoutes)
app.use('/api/quality', qualityRoutes)
app.use('/api/performance', performanceRoutes)
app.use('/api/recommendations', recommendationRoutes)
app.use('/api/reports', reportRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
