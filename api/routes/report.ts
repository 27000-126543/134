import { Router, type Request, type Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { authenticateToken, type AuthRequest } from '../middleware/auth.js'
import * as fs from 'fs'
import * as path from 'path'

const router = Router()
const prisma = new PrismaClient()

const REPORTS_DIR = path.join(process.cwd(), 'reports')

if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true })
}

const reportProgress = new Map<string, { progress: number; status: string; error?: string }>()

const reportTemplates = [
  { id: 'tpl-1', name: '标准模拟报告模板', type: 'simulation' },
  { id: 'tpl-2', name: '详细模拟报告模板', type: 'simulation' },
  { id: 'tpl-3', name: '预警统计报告模板', type: 'warning' },
  { id: 'tpl-4', name: '方案对比报告模板', type: 'scheme' },
  { id: 'tpl-5', name: '综合分析报告模板', type: 'comprehensive' },
]

const generateMockReportContent = (type: string, taskId?: string): string => {
  const content: Record<string, string> = {
    simulation: `地下水污染模拟报告
==================

一、项目概述
本报告基于数值模拟结果，对地下水污染情况进行了详细分析。

二、场地概况
- 场地面积：约XX平方米
- 含水层数量：X层
- 监测井数量：X口

三、污染源分析
共识别污染源X处，主要污染物包括：
- 污染物A：浓度范围XX-XX mg/L
- 污染物B：浓度范围XX-XX mg/L

四、模拟结果
1. 流场分析
   - 地下水流向：由XX向XX
   - 平均流速：XX m/d

2. 溶质运移分析
   - 污染羽范围：约XX平方米
   - 最大运移距离：XX m
   - 预测扩散趋势：XX

五、风险评估
- 高风险区域：XX
- 中风险区域：XX
- 低风险区域：XX

六、建议措施
1. 立即启动监测预警系统
2. 考虑实施抽水治理方案
3. 定期进行水质检测

报告生成时间：${new Date().toLocaleString()}`,
    warning: `预警统计报告
==============

一、统计周期
${new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString()} - ${new Date().toLocaleDateString()}

二、预警概况
- 总预警次数：X次
- 高级预警：X次
- 中级预警：X次
- 注意级预警：X次

三、预警趋势
本月预警数量较上月：上升/下降XX%

四、主要预警区域
1. 区域A：X次
2. 区域B：X次
3. 区域C：X次

五、超标污染物统计
1. 污染物A：X次超标
2. 污染物B：X次超标
3. 污染物C：X次超标

六、处理情况
- 已复核：X次
- 待复核：X次
- 误报：X次

七、改进建议
1. 加强重点区域监测频率
2. 核查预警阈值设置合理性
3. 优化预警判定规则

报告生成时间：${new Date().toLocaleString()}`,
    scheme: `治理方案对比报告
================

一、方案概述
本次共对比X种治理方案，包括：
- 方案A：抽水-处理方案
- 方案B：原位修复方案
- 方案C：自然衰减方案

二、方案对比

| 指标 | 方案A | 方案B | 方案C |
|------|-------|-------|-------|
| 治理周期 | 3年 | 5年 | 10年 |
| 总投资 | XX万 | XX万 | XX万 |
| 年运行成本 | XX万 | XX万 | XX万 |
| 去除效率 | 95% | 90% | 75% |
| 环境影响 | 中等 | 低 | 低 |
| 技术成熟度 | 高 | 中 | 高 |

三、推荐方案
综合考虑技术可行性、经济性和治理效果，推荐采用XX方案。

四、实施建议
1. 先开展小范围试验
2. 建立长期监测体系
3. 定期评估治理效果

报告生成时间：${new Date().toLocaleString()}`,
    quality: `质量监控报告
==============

一、数据质量概况
- 总数据量：X条
- 合格数据：X条
- 不合格数据：X条
- 合格率：XX%

二、质量检查项目
1. 质量守恒检查：通过/不通过
2. 收敛性检查：通过/不通过
3. 边界条件检查：通过/不通过
4. 网格质量检查：通过/不通过
5. 数值稳定性检查：通过/不通过

三、问题分析
1. 数据缺失：X处
2. 异常值：X处
3. 时间不连续：X处

四、改进措施
1. 优化数据采集频率
2. 增加数据校验规则
3. 建立数据质量问责机制

报告生成时间：${new Date().toLocaleString()}`,
    comprehensive: `综合分析报告
==============

一、项目背景
XXXX场地地下水污染综合分析报告

二、场地调查结果
2.1 水文地质条件
- 含水层结构：X层
- 地下水埋深：XX m
- 渗透系数：XX m/d

2.2 污染源调查
- 污染源数量：X处
- 污染类型：XX
- 污染程度：严重/中等/轻微

三、数值模拟结果
3.1 流场模拟
3.2 溶质运移模拟
3.3 预测分析

四、风险评估
4.1 健康风险评估
4.2 生态风险评估

五、预警系统建设
5.1 监测网络优化
5.2 预警阈值设定
5.3 预警响应流程

六、治理方案比选
6.1 技术方案对比
6.2 经济分析
6.3 推荐方案

七、实施计划
7.1 第一阶段（0-6个月）：详细调查
7.2 第二阶段（6-12个月）：方案设计
7.3 第三阶段（12-36个月）：工程实施
7.4 第四阶段（36个月后）：长期监测

八、投资估算
- 调查费用：XX万
- 工程费用：XX万
- 监测费用：XX万
- 总投资：XX万

九、结论与建议

报告生成时间：${new Date().toLocaleString()}`,
  }

  return content[type] || content.comprehensive
}

const simulateReportGeneration = async (reportId: string, type: string) => {
  reportProgress.set(reportId, { progress: 0, status: 'generating' })

  const steps = [
    { progress: 10, delay: 300 },
    { progress: 25, delay: 400 },
    { progress: 40, delay: 500 },
    { progress: 55, delay: 400 },
    { progress: 70, delay: 500 },
    { progress: 85, delay: 400 },
    { progress: 100, delay: 300 },
  ]

  for (const step of steps) {
    await new Promise((resolve) => setTimeout(resolve, step.delay))
    const current = reportProgress.get(reportId)
    if (current && current.status !== 'failed') {
      reportProgress.set(reportId, { ...current, progress: step.progress })
    }
  }

  const current = reportProgress.get(reportId)
  if (current && current.status !== 'failed') {
    const content = generateMockReportContent(type)
    const filePath = path.join(REPORTS_DIR, `${reportId}.txt`)
    fs.writeFileSync(filePath, content, 'utf-8')

    await prisma.report.update({
      where: { id: reportId },
      data: {
        status: 'completed',
        filePath,
      },
    })

    reportProgress.set(reportId, { progress: 100, status: 'completed' })
  }
}

router.get('/', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const type = req.query.type as string
    const status = req.query.status as string
    const createdBy = req.query.createdBy as string
    const keyword = req.query.keyword as string
    const startDate = req.query.startDate as string
    const endDate = req.query.endDate as string

    const where: any = {}
    if (type) where.type = type
    if (status) where.status = status
    if (createdBy) where.generatedBy = createdBy
    if (keyword) where.title = { contains: keyword }
    if (startDate) where.generatedAt = { ...where.generatedAt, gte: new Date(startDate) }
    if (endDate) where.generatedAt = { ...where.generatedAt, lte: new Date(endDate) }

    const total = await prisma.report.count({ where })
    const reports = await prisma.report.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { generatedAt: 'desc' },
    })

    const reportsWithProgress = await Promise.all(reports.map(async (report) => {
      const task = report.taskId ? await prisma.simulationTask.findUnique({
        where: { id: report.taskId },
        select: { id: true, name: true, status: true },
      }) : null
      const generator = await prisma.user.findUnique({
        where: { id: report.generatedBy },
        select: { id: true, username: true, fullName: true },
      })
      const progress = reportProgress.get(report.id)
      let fileSize: number | undefined
      if (report.filePath && fs.existsSync(report.filePath)) {
        fileSize = fs.statSync(report.filePath).size
      }
      return {
        ...report,
        task,
        generator,
        progress: progress?.progress || (report.status === 'completed' ? 100 : 0),
        fileSize,
        downloadUrl: report.status === 'completed' ? `/api/reports/${report.id}/download` : undefined,
        errorMessage: progress?.error,
      }
    }))

    res.json({
      success: true,
      data: {
        items: reportsWithProgress,
        total,
        page,
        pageSize,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get report list',
    })
  }
})

router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const report = await prisma.report.findUnique({
      where: { id },
    })

    if (!report) {
      res.status(404).json({ success: false, error: 'Report not found' })
      return
    }

    const task = report.taskId ? await prisma.simulationTask.findUnique({
      where: { id: report.taskId },
      select: { id: true, name: true, status: true },
    }) : null
    const generator = await prisma.user.findUnique({
      where: { id: report.generatedBy },
      select: { id: true, username: true, fullName: true },
    })

    const progress = reportProgress.get(id)
    let fileSize: number | undefined
    if (report.filePath && fs.existsSync(report.filePath)) {
      fileSize = fs.statSync(report.filePath).size
    }

    res.json({
      success: true,
      data: {
        ...report,
        task,
        generator,
        progress: progress?.progress || (report.status === 'completed' ? 100 : 0),
        fileSize,
        downloadUrl: report.status === 'completed' ? `/api/reports/${id}/download` : undefined,
        errorMessage: progress?.error,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get report detail',
    })
  }
})

router.post('/generate', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, type, format, taskId, templateId, sections, includeCharts, includeRawData } = req.body

    if (!name || !type || !format) {
      res.status(400).json({ success: false, error: 'name, type, and format are required' })
      return
    }

    const validTypes = ['simulation', 'warning', 'scheme', 'quality', 'comprehensive']
    if (!validTypes.includes(type)) {
      res.status(400).json({ success: false, error: 'Invalid report type' })
      return
    }

    const validFormats = ['pdf', 'excel', 'word']
    if (!validFormats.includes(format)) {
      res.status(400).json({ success: false, error: 'Invalid report format' })
      return
    }

    if (taskId) {
      const task = await prisma.simulationTask.findUnique({ where: { id: taskId } })
      if (!task) {
        res.status(404).json({ success: false, error: 'Task not found' })
        return
      }
    }

    const report = await prisma.report.create({
      data: {
        title: name,
        type,
        taskId,
        generatedBy: req.user!.id,
        status: 'generating',
      },
    })

    reportProgress.set(report.id, { progress: 0, status: 'generating' })

    setImmediate(() => simulateReportGeneration(report.id, type))

    res.json({
      success: true,
      data: {
        ...report,
        progress: 0,
        format,
        templateId,
        sections,
        includeCharts,
        includeRawData,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create report',
    })
  }
})

router.get('/:id/progress', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const report = await prisma.report.findUnique({ where: { id } })
    if (!report) {
      res.status(404).json({ success: false, error: 'Report not found' })
      return
    }

    const progress = reportProgress.get(id) || {
      progress: report.status === 'completed' ? 100 : 0,
      status: report.status,
      error: undefined,
    }

    res.json({
      success: true,
      data: {
        status: progress.status,
        progress: progress.progress,
        errorMessage: 'error' in progress ? progress.error : undefined,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get report progress',
    })
  }
})

router.get('/:id/download', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const filename = req.query.filename as string

    const report = await prisma.report.findUnique({ where: { id } })
    if (!report) {
      res.status(404).json({ success: false, error: 'Report not found' })
      return
    }

    if (report.status !== 'completed') {
      res.status(400).json({ success: false, error: 'Report not completed yet' })
      return
    }

    if (!report.filePath || !fs.existsSync(report.filePath)) {
      res.status(404).json({ success: false, error: 'Report file not found' })
      return
    }

    const downloadName = filename || `${report.title}.txt`
    res.download(report.filePath, downloadName, (err) => {
      if (err) {
        res.status(500).json({
          success: false,
          error: 'Failed to download report',
        })
      }
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to download report',
    })
  }
})

router.get('/templates', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    res.json({
      success: true,
      data: reportTemplates,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get report templates',
    })
  }
})

router.post('/:id/retry', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const report = await prisma.report.findUnique({ where: { id } })
    if (!report) {
      res.status(404).json({ success: false, error: 'Report not found' })
      return
    }

    await prisma.report.update({
      where: { id },
      data: {
        status: 'generating',
        filePath: null,
      },
    })

    reportProgress.set(id, { progress: 0, status: 'generating' })

    setImmediate(() => simulateReportGeneration(id, report.type))

    const updated = await prisma.report.findUnique({ where: { id } })

    res.json({
      success: true,
      data: {
        ...updated,
        progress: 0,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retry report generation',
    })
  }
})

export default router
