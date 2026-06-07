export interface ExtractionWell {
  id: string
  name: string
  location: { x: number; y: number; z: number }
  pumpingRate: number
  screenInterval: { top: number; bottom: number }
}

export interface InjectionWell {
  id: string
  name: string
  location: { x: number; y: number; z: number }
  injectionRate: number
  waterQuality: string
}

export interface TreatmentFacility {
  id: string
  name: string
  type: string
  capacity: number
  efficiency: number
}

export interface SchemeMetrics {
  contaminantReduction: { [key: string]: number }
  massExtracted: number
  plumeAreaReduction: number
  concentrationPeakReduction: number
  complianceTime: number
  costPerKgRemoved: number
}

export interface RemediationScheme {
  id: string
  taskId: string
  name: string
  version: number
  extractionWells: ExtractionWell[]
  injectionWells: InjectionWell[]
  treatmentFacilities: TreatmentFacility[]
  estimatedDuration: number
  estimatedCost: number
  metrics: SchemeMetrics
  isOptimal: boolean
  createdAt: string
}

export interface SimulationResult {
  finalConcentration: Array<Array<{
    x: number
    y: number
    z: number
    concentration: number
    velocity: { x: number; y: number; z: number }
    pressure: number
  }>>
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

export interface OptimizationConfig {
  maxWells: number
  maxPumpingRate: number
  minPumpingRate: number
  targetConcentration: number
  costPerWell: number
  costPerCubeWater: number
  treatmentCostPerKg: number
  maxIterations: number
  populationSize: number
  mutationRate: number
  crossoverRate: number
}

export interface OptimizationProgress {
  iteration: number
  totalIterations: number
  bestFitness: number
  currentBest: RemediationScheme | null
  logs: Array<{
    timestamp: string
    level: 'info' | 'warning' | 'error'
    message: string
    details?: any
  }>
}

export interface OptimizationCallbacks {
  onProgress: (progress: OptimizationProgress) => void
  onComplete: (result: { optimal: RemediationScheme; alternatives: RemediationScheme[] }) => void
  onError: (error: Error) => void
}

const DEFAULT_CONFIG: OptimizationConfig = {
  maxWells: 8,
  maxPumpingRate: 100,
  minPumpingRate: 10,
  targetConcentration: 0.01,
  costPerWell: 50000,
  costPerCubeWater: 0.5,
  treatmentCostPerKg: 100,
  maxIterations: 50,
  populationSize: 20,
  mutationRate: 0.2,
  crossoverRate: 0.7,
}

class OptimizationEngine {
  private isRunning = false
  private progress: OptimizationProgress | null = null
  private schemes: Map<string, RemediationScheme> = new Map()

  async optimizeScheme(
    taskId: string,
    simulationResult: SimulationResult,
    config: Partial<OptimizationConfig> = {},
    callbacks: OptimizationCallbacks,
  ): Promise<void> {
    this.isRunning = true

    const fullConfig = { ...DEFAULT_CONFIG, ...config }

    try {
      this.progress = {
        iteration: 0,
        totalIterations: fullConfig.maxIterations,
        bestFitness: Infinity,
        currentBest: null,
        logs: [],
      }

      this.addLog('info', 'Starting optimization engine')
      this.addLog('info', `Config: ${JSON.stringify(fullConfig)}`)
      callbacks.onProgress(this.progress)

      await this.delay(300)

      const candidateLocations = this.identifyCandidateLocations(simulationResult)
      this.addLog('info', `Identified ${candidateLocations.length} candidate well locations`)

      let population = this.initializePopulation(
        taskId,
        candidateLocations,
        fullConfig,
        simulationResult,
      )

      for (let iteration = 0; iteration < fullConfig.maxIterations; iteration++) {
        if (!this.isRunning) break

        this.progress.iteration = iteration + 1

        const evaluatedPopulation = population.map((scheme) =>
          this.evaluateFitness(scheme, simulationResult, fullConfig),
        )

        evaluatedPopulation.sort((a, b) => a.metrics.costPerKgRemoved - b.metrics.costPerKgRemoved)

        const bestScheme = evaluatedPopulation[0]
        this.progress.bestFitness = bestScheme.metrics.costPerKgRemoved
        this.progress.currentBest = bestScheme

        if (iteration % 5 === 0) {
          this.addLog('info', `Iteration ${iteration + 1}/${fullConfig.maxIterations}`, {
            bestCost: bestScheme.metrics.costPerKgRemoved,
            massExtracted: bestScheme.metrics.massExtracted,
            numWells: bestScheme.extractionWells.length,
          })
        }

        callbacks.onProgress(this.progress)

        if (iteration < fullConfig.maxIterations - 1) {
          population = this.evolvePopulation(
            evaluatedPopulation,
            candidateLocations,
            fullConfig,
            simulationResult,
            taskId,
          )
        }

        await this.delay(200)
      }

      const finalPopulation = population.map((scheme) =>
        this.evaluateFitness(scheme, simulationResult, fullConfig),
      )
      finalPopulation.sort((a, b) => a.metrics.costPerKgRemoved - b.metrics.costPerKgRemoved)

      const optimalScheme = { ...finalPopulation[0], isOptimal: true, version: 1 }
      const alternatives = finalPopulation.slice(1, 4).map((s, i) => ({
        ...s,
        isOptimal: false,
        version: i + 2,
      }))

      this.schemes.set(optimalScheme.id, optimalScheme)
      alternatives.forEach((s) => this.schemes.set(s.id, s))

      this.addLog('info', 'Optimization completed successfully', {
        optimalCost: optimalScheme.metrics.costPerKgRemoved,
        alternatives: alternatives.length,
      })
      callbacks.onProgress(this.progress)

      this.isRunning = false
      callbacks.onComplete({ optimal: optimalScheme, alternatives })
    } catch (error) {
      this.isRunning = false
      this.addLog('error', `Optimization failed: ${(error as Error).message}`)
      callbacks.onError(error as Error)
    }
  }

  compareSchemes(
    schemeIds: string[],
  ): Array<{ scheme: RemediationScheme; comparison: { [key: string]: number } }> {
    const schemes = schemeIds.map((id) => this.schemes.get(id)).filter(Boolean) as RemediationScheme[]

    if (schemes.length === 0) return []

    const metrics = ['estimatedCost', 'massExtracted', 'plumeAreaReduction', 'complianceTime', 'costPerKgRemoved']

    return schemes.map((scheme) => {
      const comparison: { [key: string]: number } = {}

      metrics.forEach((metric) => {
        const values = schemes.map((s) => {
          if (metric === 'costPerKgRemoved') return s.metrics.costPerKgRemoved
          if (metric === 'massExtracted') return s.metrics.massExtracted
          if (metric === 'plumeAreaReduction') return s.metrics.plumeAreaReduction
          if (metric === 'complianceTime') return s.metrics.complianceTime
          return s[metric as keyof RemediationScheme] as number
        })

        const max = Math.max(...values)
        const min = Math.min(...values)
        const current =
          metric === 'costPerKgRemoved'
            ? scheme.metrics.costPerKgRemoved
            : metric === 'massExtracted'
              ? scheme.metrics.massExtracted
              : metric === 'plumeAreaReduction'
                ? scheme.metrics.plumeAreaReduction
                : metric === 'complianceTime'
                  ? scheme.metrics.complianceTime
                  : (scheme[metric as keyof RemediationScheme] as number)

        if (max === min) {
          comparison[metric] = 1
        } else {
          if (metric === 'estimatedCost' || metric === 'complianceTime' || metric === 'costPerKgRemoved') {
            comparison[metric] = (max - current) / (max - min)
          } else {
            comparison[metric] = (current - min) / (max - min)
          }
        }
      })

      return { scheme, comparison }
    })
  }

  getProgress(): OptimizationProgress | null {
    return this.progress
  }

  getScheme(schemeId: string): RemediationScheme | undefined {
    return this.schemes.get(schemeId)
  }

  getSchemesByTask(taskId: string): RemediationScheme[] {
    return Array.from(this.schemes.values()).filter((s) => s.taskId === taskId)
  }

  stop(): void {
    this.isRunning = false
  }

  private identifyCandidateLocations(
    simulationResult: SimulationResult,
  ): Array<{ x: number; y: number; z: number; concentration: number }> {
    const candidates: Array<{ x: number; y: number; z: number; concentration: number }> = []
    const grid = simulationResult.finalConcentration

    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        const cell = grid[x][y]
        if (cell.concentration > 0.1) {
          candidates.push({
            x: cell.x,
            y: cell.y,
            z: cell.z,
            concentration: cell.concentration,
          })
        }
      }
    }

    candidates.sort((a, b) => b.concentration - a.concentration)
    return candidates.slice(0, 20)
  }

  private initializePopulation(
    taskId: string,
    candidates: Array<{ x: number; y: number; z: number; concentration: number }>,
    config: OptimizationConfig,
    simulationResult: SimulationResult,
  ): RemediationScheme[] {
    const population: RemediationScheme[] = []

    for (let i = 0; i < config.populationSize; i++) {
      const numWells = Math.floor(Math.random() * (config.maxWells - 2)) + 2
      const selectedCandidates = this.randomSample(candidates, numWells)

      const extractionWells: ExtractionWell[] = selectedCandidates.map((c, idx) => ({
        id: `well-ext-${Date.now()}-${i}-${idx}`,
        name: `Extraction Well ${idx + 1}`,
        location: { x: c.x, y: c.y, z: c.z },
        pumpingRate: Math.random() * (config.maxPumpingRate - config.minPumpingRate) + config.minPumpingRate,
        screenInterval: { top: 0, bottom: 20 },
      }))

      const scheme: RemediationScheme = {
        id: `scheme-${Date.now()}-${i}`,
        taskId,
        name: `Scheme v${i + 1}`,
        version: i + 1,
        extractionWells,
        injectionWells: [],
        treatmentFacilities: [
          {
            id: `treat-${Date.now()}-${i}`,
            name: 'Treatment Plant',
            type: 'activated_carbon',
            capacity: extractionWells.reduce((sum, w) => sum + w.pumpingRate, 0),
            efficiency: 0.95,
          },
        ],
        estimatedDuration: 365,
        estimatedCost: 0,
        metrics: {
          contaminantReduction: {},
          massExtracted: 0,
          plumeAreaReduction: 0,
          concentrationPeakReduction: 0,
          complianceTime: 0,
          costPerKgRemoved: 0,
        },
        isOptimal: false,
        createdAt: new Date().toISOString(),
      }

      population.push(this.evaluateFitness(scheme, simulationResult, config))
    }

    return population
  }

  private evaluateFitness(
    scheme: RemediationScheme,
    simulationResult: SimulationResult,
    config: OptimizationConfig,
  ): RemediationScheme {
    const totalPumpingRate = scheme.extractionWells.reduce((sum, w) => sum + w.pumpingRate, 0)
    const captureZoneRadius = Math.sqrt(totalPumpingRate / (Math.PI * 0.001))

    let capturedMass = 0
    let plumeArea = simulationResult.riskAssessment.plumeArea
    let maxConcentration = simulationResult.riskAssessment.maxConcentration

    const grid = simulationResult.finalConcentration
    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        const cell = grid[x][y]

        let captured = false
        for (const well of scheme.extractionWells) {
          const dist = Math.sqrt(
            Math.pow(cell.x - well.location.x, 2) + Math.pow(cell.y - well.location.y, 2),
          )
          if (dist < captureZoneRadius) {
            captured = true
            break
          }
        }

        if (captured && cell.concentration > config.targetConcentration) {
          const cellArea = (1000 / grid.length) * (1000 / grid[0].length)
          const cellMass = cell.concentration * cellArea * 5 * 1000

          capturedMass += cellMass * 0.8
          plumeArea -= cellArea * 0.9
          maxConcentration = Math.max(maxConcentration * 0.9, config.targetConcentration)
        }
      }
    }

    const wellCost = scheme.extractionWells.length * config.costPerWell
    const pumpingCost =
      totalPumpingRate * 24 * 365 * config.costPerCubeWater * scheme.estimatedDuration / 365
    const treatmentCost = capturedMass * config.treatmentCostPerKg
    const totalCost = wellCost + pumpingCost + treatmentCost

    const initialMass = simulationResult.massBalance.initialMass
    const massExtracted = Math.min(capturedMass, initialMass * 0.95)

    const timeToCompliance =
      maxConcentration <= config.targetConcentration
        ? scheme.estimatedDuration / 2
        : scheme.estimatedDuration *
          (1 + Math.log(maxConcentration / config.targetConcentration))

    return {
      ...scheme,
      estimatedCost: totalCost,
      metrics: {
        contaminantReduction: {
          'Total Contaminant': (massExtracted / initialMass) * 100,
        },
        massExtracted,
        plumeAreaReduction:
          ((simulationResult.riskAssessment.plumeArea - Math.max(plumeArea, 0)) /
            simulationResult.riskAssessment.plumeArea) *
          100,
        concentrationPeakReduction:
          ((simulationResult.riskAssessment.maxConcentration - maxConcentration) /
            simulationResult.riskAssessment.maxConcentration) *
          100,
        complianceTime: timeToCompliance,
        costPerKgRemoved: massExtracted > 0 ? totalCost / massExtracted : Infinity,
      },
    }
  }

  private evolvePopulation(
    population: RemediationScheme[],
    candidates: Array<{ x: number; y: number; z: number; concentration: number }>,
    config: OptimizationConfig,
    simulationResult: SimulationResult,
    taskId: string,
  ): RemediationScheme[] {
    const newPopulation: RemediationScheme[] = []
    const eliteCount = Math.floor(config.populationSize * 0.1)

    for (let i = 0; i < eliteCount; i++) {
      newPopulation.push({ ...population[i], id: `scheme-${Date.now()}-elite-${i}` })
    }

    while (newPopulation.length < config.populationSize) {
      const parent1 = this.tournamentSelection(population)
      const parent2 = this.tournamentSelection(population)

      let offspring =
        Math.random() < config.crossoverRate
          ? this.crossover(parent1, parent2, taskId)
          : { ...parent1, id: `scheme-${Date.now()}-clone-${newPopulation.length}` }

      if (Math.random() < config.mutationRate) {
        offspring = this.mutate(offspring, candidates, config, taskId)
      }

      newPopulation.push(this.evaluateFitness(offspring, simulationResult, config))
    }

    return newPopulation
  }

  private tournamentSelection(population: RemediationScheme[], tournamentSize = 3): RemediationScheme {
    const tournament: RemediationScheme[] = []
    for (let i = 0; i < tournamentSize; i++) {
      const idx = Math.floor(Math.random() * population.length)
      tournament.push(population[idx])
    }
    tournament.sort((a, b) => a.metrics.costPerKgRemoved - b.metrics.costPerKgRemoved)
    return tournament[0]
  }

  private crossover(
    parent1: RemediationScheme,
    parent2: RemediationScheme,
    taskId: string,
  ): RemediationScheme {
    const allWells = [...parent1.extractionWells, ...parent2.extractionWells]
    const uniqueWells = Array.from(new Map(allWells.map((w) => [w.name, w])).values())
    const numWells = Math.floor((parent1.extractionWells.length + parent2.extractionWells.length) / 2)
    const selectedWells = this.randomSample(uniqueWells, Math.min(numWells, uniqueWells.length))

    return {
      id: `scheme-${Date.now()}-cross-${Math.random().toString(36).substr(2, 9)}`,
      taskId,
      name: `Cross Scheme`,
      version: 0,
      extractionWells: selectedWells.map((w, i) => ({ ...w, id: `well-ext-cross-${i}`, name: `Extraction Well ${i + 1}` })),
      injectionWells: Math.random() > 0.5 ? parent1.injectionWells : parent2.injectionWells,
      treatmentFacilities: Math.random() > 0.5 ? parent1.treatmentFacilities : parent2.treatmentFacilities,
      estimatedDuration: (parent1.estimatedDuration + parent2.estimatedDuration) / 2,
      estimatedCost: 0,
      metrics: {
        contaminantReduction: {},
        massExtracted: 0,
        plumeAreaReduction: 0,
        concentrationPeakReduction: 0,
        complianceTime: 0,
        costPerKgRemoved: 0,
      },
      isOptimal: false,
      createdAt: new Date().toISOString(),
    }
  }

  private mutate(
    scheme: RemediationScheme,
    candidates: Array<{ x: number; y: number; z: number; concentration: number }>,
    config: OptimizationConfig,
    taskId: string,
  ): RemediationScheme {
    const mutated = {
      ...scheme,
      id: `scheme-${Date.now()}-mut-${Math.random().toString(36).substr(2, 9)}`,
      taskId,
      extractionWells: [...scheme.extractionWells],
    }

    const mutationType = Math.random()

    if (mutationType < 0.3 && mutated.extractionWells.length < config.maxWells) {
      const newCandidate = candidates[Math.floor(Math.random() * candidates.length)]
      mutated.extractionWells.push({
        id: `well-ext-mut-${Date.now()}`,
        name: `Extraction Well ${mutated.extractionWells.length + 1}`,
        location: { x: newCandidate.x, y: newCandidate.y, z: newCandidate.z },
        pumpingRate:
          Math.random() * (config.maxPumpingRate - config.minPumpingRate) + config.minPumpingRate,
        screenInterval: { top: 0, bottom: 20 },
      })
    } else if (mutationType < 0.6 && mutated.extractionWells.length > 1) {
      const removeIdx = Math.floor(Math.random() * mutated.extractionWells.length)
      mutated.extractionWells.splice(removeIdx, 1)
    } else if (mutated.extractionWells.length > 0) {
      const idx = Math.floor(Math.random() * mutated.extractionWells.length)
      mutated.extractionWells[idx] = {
        ...mutated.extractionWells[idx],
        pumpingRate:
          Math.max(
            config.minPumpingRate,
            Math.min(
              config.maxPumpingRate,
              mutated.extractionWells[idx].pumpingRate * (0.8 + Math.random() * 0.4),
            ),
          ),
      }
    }

    return mutated
  }

  private randomSample<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count)
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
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

export const optimizationEngine = new OptimizationEngine()
export default OptimizationEngine
