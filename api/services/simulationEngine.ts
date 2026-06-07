export interface SimulationConfig {
  gridResolution: { x: number; y: number; z: number }
  simulationPeriod: { start: string; end: string }
  timeStep: number
  flowModel: 'richards' | 'modflow'
  transportModel: 'mt3dms' | 'mt3d'
  dispersionCoefficient: number
  molecularDiffusion: number
  qualityBalanceThreshold: number
  convergenceCriteria: number
  maxIterations: number
}

export interface AquiferLayer {
  id: string
  name: string
  thickness: number
  hydraulicConductivity: number
  porosity: number
  specificYield: number
  lithology: string
}

export interface PollutionSource {
  id: string
  name: string
  type: 'point' | 'non_point' | 'line'
  location: { x: number; y: number; z: number }
  contaminants: Array<{
    id: string
    name: string
    concentration: number
    decayRate: number
  }>
  startDate: string
  endDate: string
  activity: boolean
}

export interface BoundaryCondition {
  id: string
  name: string
  type: 'dirichlet' | 'neumann' | 'cauchy'
  location: { x: number; y: number; z: number }
  value: number
  description?: string
}

export interface GridPoint {
  x: number
  y: number
  z: number
  concentration: number
  velocity: { x: number; y: number; z: number }
  pressure: number
}

export interface TimeStepResult {
  time: number
  grid: GridPoint[][]
  totalMass: number
  massBalanceError: number
}

export interface SimulationProgress {
  currentStep: number
  totalSteps: number
  percentComplete: number
  currentPhase: string
  estimatedTimeRemaining: number
  logs: Array<{
    timestamp: string
    level: 'info' | 'warning' | 'error'
    message: string
    details?: any
  }>
}

export interface SimulationResult {
  timeSeries: TimeStepResult[]
  finalConcentration: GridPoint[][]
  massBalance: {
    initialMass: number
    finalMass: number
    massRemoved: number
    massDecayed: number
    balanceError: number
  }
  riskAssessment: {
    maxConcentration: number
    plumeArea: number
    affectedVolume: number
    riskLevel: 'low' | 'medium' | 'high'
  }
  streamlines: Array<{
    startPoint: { x: number; y: number; z: number }
    points: Array<{ x: number; y: number; z: number }>
    travelTime: number
  }>
}

export interface SimulationCallbacks {
  onProgress: (progress: SimulationProgress) => void
  onComplete: (result: SimulationResult) => void
  onError: (error: Error) => void
}

class SimulationEngine {
  private isRunning = false
  private isPaused = false
  private progress: SimulationProgress | null = null

  async runSimulation(
    config: SimulationConfig,
    layers: AquiferLayer[],
    sources: PollutionSource[],
    boundaries: BoundaryCondition[],
    callbacks: SimulationCallbacks,
  ): Promise<void> {
    this.isRunning = true
    this.isPaused = false

    try {
      const totalSteps = this.calculateTotalSteps(config)
      this.progress = {
        currentStep: 0,
        totalSteps,
        percentComplete: 0,
        currentPhase: 'preprocessing',
        estimatedTimeRemaining: totalSteps * 0.1,
        logs: [],
      }

      this.addLog('info', 'Starting simulation preprocessing')
      callbacks.onProgress(this.progress)

      await this.delay(500)
      this.checkPause()

      const grid = this.initializeGrid(config, layers)
      this.progress.currentPhase = 'meshing'
      this.progress.percentComplete = 5
      this.addLog('info', 'Grid generation completed')
      callbacks.onProgress(this.progress)

      await this.delay(500)
      this.checkPause()

      this.progress.currentPhase = 'flow_calculating'
      this.addLog('info', 'Starting flow calculation')
      const velocityField = this.calculateFlowField(grid, layers, boundaries, config)
      this.progress.percentComplete = 25
      callbacks.onProgress(this.progress)

      this.progress.currentPhase = 'transport_calculating'
      this.addLog('info', 'Starting contaminant transport calculation')

      const timeSeries: TimeStepResult[] = []
      const startTime = Date.now()

      for (let step = 0; step < totalSteps; step++) {
        this.checkPause()

        const time = step * config.timeStep
        const stepResult = this.calculateTimeStep(
          grid,
          velocityField,
          sources,
          config,
          time,
          step,
        )

        timeSeries.push(stepResult)

        this.progress.currentStep = step + 1
        this.progress.percentComplete = 25 + (step / totalSteps) * 50
        this.progress.estimatedTimeRemaining =
          ((Date.now() - startTime) / (step + 1)) * (totalSteps - step - 1) / 1000

        if (step % Math.ceil(totalSteps / 10) === 0) {
          this.addLog('info', `Time step ${step + 1}/${totalSteps} completed`, {
            time,
            massBalanceError: stepResult.massBalanceError,
          })
        }

        callbacks.onProgress(this.progress)
        await this.delay(50)
      }

      this.progress.currentPhase = 'risk_assessing'
      this.progress.percentComplete = 80
      this.addLog('info', 'Performing risk assessment')
      callbacks.onProgress(this.progress)

      await this.delay(500)
      this.checkPause()

      const result = this.assembleResults(timeSeries, config, sources)

      this.progress.percentComplete = 100
      this.addLog('info', 'Simulation completed successfully')
      callbacks.onProgress(this.progress)

      this.isRunning = false
      callbacks.onComplete(result)
    } catch (error) {
      this.isRunning = false
      this.addLog('error', `Simulation failed: ${(error as Error).message}`)
      callbacks.onError(error as Error)
    }
  }

  pause(): void {
    this.isPaused = true
    if (this.progress) {
      this.progress.currentPhase = 'paused'
      this.addLog('info', 'Simulation paused')
    }
  }

  resume(): void {
    this.isPaused = false
    if (this.progress) {
      this.progress.currentPhase = 'flow_calculating'
      this.addLog('info', 'Simulation resumed')
    }
  }

  stop(): void {
    this.isRunning = false
    this.isPaused = false
    if (this.progress) {
      this.addLog('warning', 'Simulation stopped by user')
    }
  }

  getProgress(): SimulationProgress | null {
    return this.progress
  }

  isSimulationRunning(): boolean {
    return this.isRunning
  }

  private calculateTotalSteps(config: SimulationConfig): number {
    const start = new Date(config.simulationPeriod.start).getTime()
    const end = new Date(config.simulationPeriod.end).getTime()
    const duration = (end - start) / (1000 * 60 * 60 * 24)
    return Math.ceil(duration / config.timeStep)
  }

  private initializeGrid(config: SimulationConfig, layers: AquiferLayer[]): GridPoint[][] {
    const grid: GridPoint[][] = []

    for (let x = 0; x < config.gridResolution.x; x++) {
      grid[x] = []
      for (let y = 0; y < config.gridResolution.y; y++) {
        const layerIndex = Math.min(
          Math.floor((y / config.gridResolution.y) * layers.length),
          layers.length - 1,
        )
        grid[x][y] = {
          x: (x / (config.gridResolution.x - 1)) * 1000,
          y: (y / (config.gridResolution.y - 1)) * 1000,
          z: layers[layerIndex].thickness / 2,
          concentration: 0,
          velocity: { x: 0, y: 0, z: 0 },
          pressure: 0,
        }
      }
    }

    return grid
  }

  private calculateFlowField(
    grid: GridPoint[][],
    layers: AquiferLayer[],
    boundaries: BoundaryCondition[],
    config: SimulationConfig,
  ): GridPoint[][] {
    const velocityField = JSON.parse(JSON.stringify(grid))

    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        const layerIndex = Math.min(
          Math.floor((y / grid[x].length) * layers.length),
          layers.length - 1,
        )
        const K = layers[layerIndex].hydraulicConductivity

        velocityField[x][y].velocity.x = K * 0.001 * (1 + Math.sin(x * 0.1))
        velocityField[x][y].velocity.y = K * 0.0005 * (1 + Math.cos(y * 0.1))
        velocityField[x][y].pressure = 10 - y * 0.01
      }
    }

    boundaries.forEach((bc) => {
      const xi = Math.round((bc.location.x / 1000) * (grid.length - 1))
      const yi = Math.round((bc.location.y / 1000) * (grid[0].length - 1))

      if (xi >= 0 && xi < grid.length && yi >= 0 && yi < grid[0].length) {
        if (bc.type === 'dirichlet') {
          velocityField[xi][yi].pressure = bc.value
        } else if (bc.type === 'neumann') {
          velocityField[xi][yi].velocity.x = bc.value
        }
      }
    })

    return velocityField
  }

  private calculateTimeStep(
    grid: GridPoint[][],
    velocityField: GridPoint[][],
    sources: PollutionSource[],
    config: SimulationConfig,
    time: number,
    stepIndex: number,
  ): TimeStepResult {
    const newGrid = JSON.parse(JSON.stringify(grid))
    let totalMass = 0
    const dt = config.timeStep
    const alpha = config.dispersionCoefficient

    sources.forEach((source) => {
      if (!source.activity) return

      const sourceTime = new Date(source.startDate).getTime()
      const endTime = new Date(source.endDate).getTime()
      const currentTime = new Date(source.startDate).getTime() + time * 24 * 60 * 60 * 1000

      if (currentTime < sourceTime || currentTime > endTime) return

      const xi = Math.round((source.location.x / 1000) * (grid.length - 1))
      const yi = Math.round((source.location.y / 1000) * (grid[0].length - 1))

      source.contaminants.forEach((contaminant) => {
        const decay = Math.exp(-contaminant.decayRate * time)
        const concentration = contaminant.concentration * decay

        for (let dx = -2; dx <= 2; dx++) {
          for (let dy = -2; dy <= 2; dy++) {
            const x = xi + dx
            const y = yi + dy
            if (x >= 0 && x < grid.length && y >= 0 && y < grid[0].length) {
              const dist = Math.sqrt(dx * dx + dy * dy)
              const spread = Math.exp(-dist * dist / 8)
              newGrid[x][y].concentration += concentration * spread * 0.1
            }
          }
        }
      })
    })

    for (let x = 1; x < grid.length - 1; x++) {
      for (let y = 1; y < grid[x].length - 1; y++) {
        const vx = velocityField[x][y].velocity.x
        const vy = velocityField[x][y].velocity.y

        const advection =
          -vx * (newGrid[x + 1][y].concentration - newGrid[x - 1][y].concentration) / 2 -
          vy * (newGrid[x][y + 1].concentration - newGrid[x][y - 1].concentration) / 2

        const diffusion =
          alpha *
          (newGrid[x + 1][y].concentration +
            newGrid[x - 1][y].concentration +
            newGrid[x][y + 1].concentration +
            newGrid[x][y - 1].concentration -
            4 * newGrid[x][y].concentration)

        newGrid[x][y].concentration += (advection + diffusion) * dt

        if (newGrid[x][y].concentration < 0) newGrid[x][y].concentration = 0

        totalMass += newGrid[x][y].concentration
      }
    }

    const initialMass = sources.reduce((sum, s) => {
      return sum + s.contaminants.reduce((s2, c) => s2 + c.concentration, 0)
    }, 0) * 1000

    const massBalanceError = Math.abs(totalMass - initialMass) / initialMass

    return {
      time,
      grid: newGrid,
      totalMass,
      massBalanceError,
    }
  }

  private assembleResults(
    timeSeries: TimeStepResult[],
    config: SimulationConfig,
    sources: PollutionSource[],
  ): SimulationResult {
    const finalTimeStep = timeSeries[timeSeries.length - 1]

    let maxConcentration = 0
    let plumeArea = 0
    let affectedVolume = 0

    for (let x = 0; x < finalTimeStep.grid.length; x++) {
      for (let y = 0; y < finalTimeStep.grid[x].length; y++) {
        const conc = finalTimeStep.grid[x][y].concentration
        if (conc > maxConcentration) maxConcentration = conc
        if (conc > 0.001) {
          plumeArea += (1000 / config.gridResolution.x) * (1000 / config.gridResolution.y)
          affectedVolume += (1000 / config.gridResolution.x) * (1000 / config.gridResolution.y) * 5
        }
      }
    }

    let riskLevel: 'low' | 'medium' | 'high' = 'low'
    if (maxConcentration > 1) riskLevel = 'high'
    else if (maxConcentration > 0.1) riskLevel = 'medium'

    const initialMass = sources.reduce((sum, s) => {
      return sum + s.contaminants.reduce((s2, c) => s2 + c.concentration, 0)
    }, 0)

    const finalMass = finalTimeStep.totalMass
    const massDecayed = initialMass - finalMass
    const balanceError = Math.abs(initialMass - finalMass) / initialMass

    const streamlines = this.generateStreamlines(finalTimeStep.grid, config)

    return {
      timeSeries: timeSeries.filter((_, i) => i % Math.ceil(timeSeries.length / 50) === 0),
      finalConcentration: finalTimeStep.grid,
      massBalance: {
        initialMass,
        finalMass,
        massRemoved: 0,
        massDecayed,
        balanceError,
      },
      riskAssessment: {
        maxConcentration,
        plumeArea,
        affectedVolume,
        riskLevel,
      },
      streamlines,
    }
  }

  private generateStreamlines(
    grid: GridPoint[][],
    config: SimulationConfig,
  ): Array<{
    startPoint: { x: number; y: number; z: number }
    points: Array<{ x: number; y: number; z: number }>
    travelTime: number
  }> {
    const streamlines = []
    const numStreamlines = 10

    for (let i = 0; i < numStreamlines; i++) {
      const startX = Math.floor(Math.random() * config.gridResolution.x)
      const startY = Math.floor(Math.random() * config.gridResolution.y)

      if (startX >= grid.length || startY >= grid[0].length) continue

      const points: Array<{ x: number; y: number; z: number }> = []
      let x = startX
      let y = startY
      let travelTime = 0

      points.push({
        x: grid[x][y].x,
        y: grid[x][y].y,
        z: grid[x][y].z,
      })

      for (let step = 0; step < 50; step++) {
        if (x < 0 || x >= grid.length || y < 0 || y >= grid[0].length) break

        const vx = grid[x][y].velocity.x * 100
        const vy = grid[x][y].velocity.y * 100

        if (Math.abs(vx) < 0.001 && Math.abs(vy) < 0.001) break

        x = Math.round(x + vx)
        y = Math.round(y + vy)
        travelTime += 1

        if (x >= 0 && x < grid.length && y >= 0 && y < grid[0].length) {
          points.push({
            x: grid[x][y].x,
            y: grid[x][y].y,
            z: grid[x][y].z,
          })
        }
      }

      if (points.length > 2) {
        streamlines.push({
          startPoint: points[0],
          points,
          travelTime,
        })
      }
    }

    return streamlines
  }

  private checkPause(): void {
    while (this.isPaused && this.isRunning) {
      this.sleep(100)
    }
  }

  private sleep(ms: number): void {
    const start = Date.now()
    while (Date.now() - start < ms) {
      // Busy wait for pause
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const checkPause = setInterval(() => {
        if (!this.isPaused) {
          clearInterval(checkPause)
          setTimeout(resolve, ms)
        }
      }, 50)
    })
  }

  private addLog(level: 'info' | 'warning' | 'error', message: string, details?: any): void {
    if (this.progress) {
      this.progress.logs.push({
        timestamp: new Date().toISOString(),
        level,
        message,
        details,
      })
    }
  }
}

export const simulationEngine = new SimulationEngine()
export default SimulationEngine
