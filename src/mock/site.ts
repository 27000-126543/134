import type {
  SiteParams,
  AquiferLayer,
  BoundaryCondition,
  PollutionSource,
  Contaminant,
  MonitoringWell,
  Measurement,
  PaginatedResponse,
} from '../types';

const lithologyTypes = ['粉质黏土', '粉砂', '细砂', '中砂', '粗砂', '砾石', '砂岩', '灰岩', '花岗岩'];

export const mockSites: SiteParams[] = [
  {
    id: 'site-001',
    name: '化工园区A区',
    location: { lat: 31.2304, lng: 121.4737 },
    area: 500000,
    aquiferCount: 3,
    layers: [
      {
        id: 'layer-001',
        name: '第一层含水层（浅层）',
        thickness: 15,
        hydraulicConductivity: 5.2e-4,
        porosity: 0.35,
        specificYield: 0.15,
        lithology: '细砂',
      },
      {
        id: 'layer-002',
        name: '第二层含水层（中层）',
        thickness: 25,
        hydraulicConductivity: 3.8e-5,
        porosity: 0.28,
        specificYield: 0.12,
        lithology: '粉质黏土',
      },
      {
        id: 'layer-003',
        name: '第三层含水层（深层）',
        thickness: 40,
        hydraulicConductivity: 1.2e-3,
        porosity: 0.38,
        specificYield: 0.18,
        lithology: '中砂',
      },
    ],
    boundaryConditions: [
      {
        id: 'bc-001',
        name: '东侧河流边界',
        type: 'dirichlet',
        location: { x: 500, y: 250, z: -20 },
        value: 45.5,
        description: '定水头边界，河流常年水位45.5m',
      },
      {
        id: 'bc-002',
        name: '西侧隔水边界',
        type: 'neumann',
        location: { x: 0, y: 250, z: -20 },
        value: 0,
        description: '隔水边界，流量为0',
      },
    ],
    createdAt: '2024-01-10T10:00:00Z',
    createdBy: 'user-002',
  },
  {
    id: 'site-002',
    name: '居住区B地块',
    location: { lat: 31.2456, lng: 121.4892 },
    area: 200000,
    aquiferCount: 2,
    layers: [
      {
        id: 'layer-004',
        name: '第一层含水层',
        thickness: 12,
        hydraulicConductivity: 8.5e-4,
        porosity: 0.32,
        specificYield: 0.14,
        lithology: '粉砂',
      },
      {
        id: 'layer-005',
        name: '第二层含水层',
        thickness: 30,
        hydraulicConductivity: 6.2e-5,
        porosity: 0.25,
        specificYield: 0.10,
        lithology: '粉质黏土',
      },
    ],
    boundaryConditions: [
      {
        id: 'bc-003',
        name: '北部补给边界',
        type: 'cauchy',
        location: { x: 200, y: 400, z: -15 },
        value: 1.2e-6,
        description: '降水入渗补给',
      },
    ],
    createdAt: '2024-02-15T14:30:00Z',
    createdBy: 'user-002',
  },
  {
    id: 'site-003',
    name: '工业遗址C区',
    location: { lat: 31.2201, lng: 121.4612 },
    area: 800000,
    aquiferCount: 4,
    layers: [
      {
        id: 'layer-006',
        name: '第一层（填土层）',
        thickness: 5,
        hydraulicConductivity: 2.5e-3,
        porosity: 0.40,
        specificYield: 0.20,
        lithology: '杂填土',
      },
      {
        id: 'layer-007',
        name: '第二层含水层',
        thickness: 18,
        hydraulicConductivity: 4.5e-4,
        porosity: 0.35,
        specificYield: 0.15,
        lithology: '细砂',
      },
      {
        id: 'layer-008',
        name: '第三层隔水层',
        thickness: 8,
        hydraulicConductivity: 1.0e-8,
        porosity: 0.20,
        specificYield: 0.05,
        lithology: '黏土',
      },
      {
        id: 'layer-009',
        name: '第四层含水层',
        thickness: 35,
        hydraulicConductivity: 8.0e-4,
        porosity: 0.36,
        specificYield: 0.16,
        lithology: '中砂',
      },
    ],
    boundaryConditions: [
      {
        id: 'bc-004',
        name: '南部地下水开采区',
        type: 'neumann',
        location: { x: 400, y: 0, z: -30 },
        value: -500,
        description: '地下水开采，流量500m³/d',
      },
    ],
    createdAt: '2024-01-20T09:00:00Z',
    createdBy: 'user-003',
  },
  {
    id: 'site-004',
    name: '农田D区',
    location: { lat: 31.2567, lng: 121.5023 },
    area: 1500000,
    aquiferCount: 2,
    layers: [
      {
        id: 'layer-010',
        name: '耕作层',
        thickness: 2,
        hydraulicConductivity: 3.5e-4,
        porosity: 0.45,
        specificYield: 0.25,
        lithology: '壤土',
      },
      {
        id: 'layer-011',
        name: '潜水含水层',
        thickness: 10,
        hydraulicConductivity: 6.8e-4,
        porosity: 0.38,
        specificYield: 0.18,
        lithology: '粉砂',
      },
    ],
    boundaryConditions: [
      {
        id: 'bc-005',
        name: '农田灌溉补给',
        type: 'cauchy',
        location: { x: 300, y: 300, z: -5 },
        value: 2.5e-6,
        description: '灌溉回渗补给',
      },
    ],
    createdAt: '2024-03-01T11:00:00Z',
    createdBy: 'user-003',
  },
  {
    id: 'site-005',
    name: '加油站E区',
    location: { lat: 31.2189, lng: 121.4789 },
    area: 100000,
    aquiferCount: 3,
    layers: [
      {
        id: 'layer-012',
        name: '表层填土',
        thickness: 3,
        hydraulicConductivity: 1.2e-3,
        porosity: 0.42,
        specificYield: 0.22,
        lithology: '素填土',
      },
      {
        id: 'layer-013',
        name: '第一层含水层',
        thickness: 12,
        hydraulicConductivity: 5.8e-4,
        porosity: 0.36,
        specificYield: 0.16,
        lithology: '细砂',
      },
      {
        id: 'layer-014',
        name: '第二层含水层',
        thickness: 20,
        hydraulicConductivity: 2.2e-4,
        porosity: 0.30,
        specificYield: 0.12,
        lithology: '粉质黏土',
      },
    ],
    boundaryConditions: [
      {
        id: 'bc-006',
        name: '东侧道路排水沟',
        type: 'dirichlet',
        location: { x: 500, y: 200, z: -10 },
        value: 38.2,
        description: '排水沟定水头边界',
      },
    ],
    createdAt: '2024-02-10T16:00:00Z',
    createdBy: 'user-002',
  },
  {
    id: 'site-006',
    name: '垃圾填埋场F区',
    location: { lat: 31.1987, lng: 121.4456 },
    area: 1200000,
    aquiferCount: 3,
    layers: [
      {
        id: 'layer-015',
        name: '填埋覆盖层',
        thickness: 2,
        hydraulicConductivity: 1.0e-9,
        porosity: 0.30,
        specificYield: 0.08,
        lithology: '压实黏土',
      },
      {
        id: 'layer-016',
        name: '第一层含水层',
        thickness: 15,
        hydraulicConductivity: 4.2e-4,
        porosity: 0.34,
        specificYield: 0.14,
        lithology: '粉砂',
      },
      {
        id: 'layer-017',
        name: '第二层含水层',
        thickness: 25,
        hydraulicConductivity: 6.5e-4,
        porosity: 0.37,
        specificYield: 0.17,
        lithology: '细砂',
      },
    ],
    boundaryConditions: [
      {
        id: 'bc-007',
        name: '防渗衬层边界',
        type: 'neumann',
        location: { x: 250, y: 250, z: -2 },
        value: 0,
        description: '人工防渗衬层，零流量边界',
      },
    ],
    createdAt: '2024-01-25T10:30:00Z',
    createdBy: 'user-002',
  },
  {
    id: 'site-007',
    name: '新城区G区',
    location: { lat: 31.2678, lng: 121.5134 },
    area: 3000000,
    aquiferCount: 4,
    layers: [
      {
        id: 'layer-018',
        name: '第一层含水层（浅层）',
        thickness: 8,
        hydraulicConductivity: 7.2e-4,
        porosity: 0.33,
        specificYield: 0.15,
        lithology: '粉砂',
      },
      {
        id: 'layer-019',
        name: '第一层隔水层',
        thickness: 6,
        hydraulicConductivity: 5.0e-8,
        porosity: 0.22,
        specificYield: 0.06,
        lithology: '粉质黏土',
      },
      {
        id: 'layer-020',
        name: '第二层含水层（中层）',
        thickness: 20,
        hydraulicConductivity: 3.5e-4,
        porosity: 0.32,
        specificYield: 0.13,
        lithology: '细砂',
      },
      {
        id: 'layer-021',
        name: '第三层含水层（深层）',
        thickness: 45,
        hydraulicConductivity: 1.5e-3,
        porosity: 0.40,
        specificYield: 0.20,
        lithology: '粗砂',
      },
    ],
    boundaryConditions: [
      {
        id: 'bc-008',
        name: '区域地下水流动',
        type: 'dirichlet',
        location: { x: 0, y: 500, z: -40 },
        value: 52.8,
        description: '区域地下水流场边界',
      },
    ],
    createdAt: '2024-04-10T08:00:00Z',
    createdBy: 'user-003',
  },
];

export const mockSources: PollutionSource[] = [
  {
    id: 'source-001',
    name: '化工厂A1储罐区',
    type: 'point',
    location: { x: 200, y: 200, z: -5 },
    contaminants: [
      {
        id: 'cont-001',
        name: '三氯乙烯',
        casNumber: '79-01-6',
        initialConcentration: 125.5,
        solubility: 1100,
        density: 1.46,
        decayRate: 3.5e-4,
        threshold: 0.07,
      },
      {
        id: 'cont-002',
        name: '四氯乙烯',
        casNumber: '127-18-4',
        initialConcentration: 45.2,
        solubility: 150,
        density: 1.62,
        decayRate: 1.2e-4,
        threshold: 0.04,
      },
    ],
    startDate: '2018-01-01',
    endDate: '2022-06-30',
    activity: false,
  },
  {
    id: 'source-002',
    name: '化工厂A2生产车间',
    type: 'non-point',
    location: { x: 280, y: 250, z: -3 },
    contaminants: [
      {
        id: 'cont-001',
        name: '三氯乙烯',
        casNumber: '79-01-6',
        initialConcentration: 25.8,
        solubility: 1100,
        density: 1.46,
        decayRate: 3.5e-4,
        threshold: 0.07,
      },
    ],
    startDate: '2019-03-01',
    endDate: '2021-12-31',
    activity: false,
  },
  {
    id: 'source-003',
    name: '金属表面处理车间',
    type: 'point',
    location: { x: 150, y: 180, z: -4 },
    contaminants: [
      {
        id: 'cont-008',
        name: '铬(VI)',
        casNumber: '18540-29-9',
        initialConcentration: 8.5,
        solubility: 80000,
        density: 2.70,
        decayRate: 0,
        threshold: 0.05,
      },
    ],
    startDate: '2015-01-01',
    endDate: '2020-08-15',
    activity: false,
  },
  {
    id: 'source-004',
    name: '焦化厂储罐区',
    type: 'point',
    location: { x: 180, y: 220, z: -6 },
    contaminants: [
      {
        id: 'cont-003',
        name: '苯',
        casNumber: '71-43-2',
        initialConcentration: 85.3,
        solubility: 1780,
        density: 0.876,
        decayRate: 2.8e-3,
        threshold: 0.01,
      },
      {
        id: 'cont-004',
        name: '甲苯',
        casNumber: '108-88-3',
        initialConcentration: 125.7,
        solubility: 535,
        density: 0.867,
        decayRate: 3.2e-3,
        threshold: 0.7,
      },
      {
        id: 'cont-005',
        name: '乙苯',
        casNumber: '100-41-4',
        initialConcentration: 45.2,
        solubility: 152,
        density: 0.867,
        decayRate: 2.5e-3,
        threshold: 0.3,
      },
    ],
    startDate: '2010-01-01',
    endDate: '2018-11-30',
    activity: false,
  },
  {
    id: 'source-005',
    name: '煤焦油堆放场',
    type: 'non-point',
    location: { x: 220, y: 180, z: -2 },
    contaminants: [
      {
        id: 'cont-007',
        name: '苯并[a]芘',
        casNumber: '50-32-8',
        initialConcentration: 0.15,
        solubility: 0.0038,
        density: 1.35,
        decayRate: 1.5e-5,
        threshold: 0.01,
      },
    ],
    startDate: '2008-01-01',
    endDate: '2016-06-30',
    activity: false,
  },
  {
    id: 'source-006',
    name: '农田农药施用区',
    type: 'non-point',
    location: { x: 300, y: 300, z: 0 },
    contaminants: [
      {
        id: 'cont-009',
        name: '莠去津',
        casNumber: '1912-24-9',
        initialConcentration: 2.8,
        solubility: 33,
        density: 1.19,
        decayRate: 8.5e-5,
        threshold: 0.002,
      },
    ],
    startDate: '2015-01-01',
    endDate: '',
    activity: true,
  },
  {
    id: 'source-007',
    name: '加油站储油罐区',
    type: 'point',
    location: { x: 320, y: 260, z: -8 },
    contaminants: [
      {
        id: 'cont-006',
        name: '总石油烃',
        casNumber: '8002-05-9',
        initialConcentration: 250.0,
        solubility: 5,
        density: 0.85,
        decayRate: 1.2e-4,
        threshold: 0.5,
      },
    ],
    startDate: '2019-08-15',
    endDate: '2023-02-28',
    activity: false,
  },
  {
    id: 'source-008',
    name: '垃圾填埋场渗滤液',
    type: 'non-point',
    location: { x: 250, y: 250, z: -5 },
    contaminants: [
      {
        id: 'cont-010',
        name: '氨氮',
        casNumber: '14798-03-9',
        initialConcentration: 150.0,
        solubility: 1000000,
        density: 0.73,
        decayRate: 5.5e-4,
        threshold: 0.5,
      },
      {
        id: 'cont-011',
        name: 'COD',
        casNumber: '',
        initialConcentration: 850.0,
        solubility: 1000000,
        density: 1.0,
        decayRate: 3.2e-4,
        threshold: 30,
      },
    ],
    startDate: '2010-01-01',
    endDate: '',
    activity: true,
  },
];

export const mockWells: MonitoringWell[] = [
  {
    id: 'well-001',
    name: 'MW-A1',
    location: { x: 150, y: 150, z: -20 },
    screenInterval: { top: -15, bottom: -25 },
    measurements: Array.from({ length: 12 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 42.5 + Math.sin(i * 0.5) * 1.5,
        concentrations: { 'cont-001': 0.05 + Math.random() * 0.02, 'cont-002': 0.02 + Math.random() * 0.01 },
        temperature: 16.5 + Math.random() * 1.5,
        ph: 7.2 + Math.random() * 0.3,
      };
    }),
  },
  {
    id: 'well-002',
    name: 'MW-A2',
    location: { x: 250, y: 200, z: -18 },
    screenInterval: { top: -12, bottom: -22 },
    measurements: Array.from({ length: 12 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 43.0 + Math.sin(i * 0.5 + 0.3) * 1.2,
        concentrations: { 'cont-001': 0.58 + Math.random() * 0.1, 'cont-002': 0.12 + Math.random() * 0.03 },
        temperature: 16.8 + Math.random() * 1.2,
        ph: 7.1 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-003',
    name: 'MW-A3',
    location: { x: 350, y: 280, z: -15 },
    screenInterval: { top: -10, bottom: -20 },
    measurements: Array.from({ length: 12 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 44.2 + Math.sin(i * 0.5 + 0.6) * 1.0,
        concentrations: { 'cont-001': 0.08 + Math.random() * 0.02, 'cont-002': 0.03 + Math.random() * 0.01 },
        temperature: 17.0 + Math.random() * 1.0,
        ph: 7.3 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-004',
    name: 'MW-B1',
    location: { x: 120, y: 140, z: -15 },
    screenInterval: { top: -10, bottom: -18 },
    measurements: Array.from({ length: 8 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 38.5 + Math.sin(i * 0.4) * 1.0,
        concentrations: { 'cont-008': 0.045 + Math.random() * 0.01 },
        temperature: 16.2 + Math.random() * 1.5,
        ph: 7.4 + Math.random() * 0.3,
      };
    }),
  },
  {
    id: 'well-005',
    name: 'MW-B2',
    location: { x: 200, y: 200, z: -12 },
    screenInterval: { top: -8, bottom: -15 },
    measurements: Array.from({ length: 8 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 39.2 + Math.sin(i * 0.4 + 0.5) * 0.8,
        concentrations: { 'cont-008': 0.02 + Math.random() * 0.005 },
        temperature: 16.5 + Math.random() * 1.0,
        ph: 7.5 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-006',
    name: 'MW-C1',
    location: { x: 180, y: 160, z: -22 },
    screenInterval: { top: -18, bottom: -25 },
    measurements: Array.from({ length: 10 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 35.8 + Math.sin(i * 0.3) * 1.2,
        concentrations: { 'cont-003': 1.25 + Math.random() * 0.3, 'cont-004': 0.85 + Math.random() * 0.2, 'cont-005': 0.28 + Math.random() * 0.05 },
        temperature: 16.0 + Math.random() * 1.5,
        ph: 6.8 + Math.random() * 0.3,
      };
    }),
  },
  {
    id: 'well-007',
    name: 'MW-C2',
    location: { x: 250, y: 200, z: -20 },
    screenInterval: { top: -15, bottom: -22 },
    measurements: Array.from({ length: 10 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 36.5 + Math.sin(i * 0.3 + 0.4) * 1.0,
        concentrations: { 'cont-003': 0.15 + Math.random() * 0.05, 'cont-004': 0.12 + Math.random() * 0.03, 'cont-005': 0.05 + Math.random() * 0.01 },
        temperature: 16.2 + Math.random() * 1.2,
        ph: 6.9 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-008',
    name: 'MW-C3',
    location: { x: 320, y: 240, z: -18 },
    screenInterval: { top: -12, bottom: -20 },
    measurements: Array.from({ length: 10 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 37.2 + Math.sin(i * 0.3 + 0.8) * 0.8,
        concentrations: { 'cont-003': 0.01 + Math.random() * 0.005, 'cont-004': 0.008 + Math.random() * 0.002 },
        temperature: 16.5 + Math.random() * 1.0,
        ph: 7.0 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-009',
    name: 'MW-C4',
    location: { x: 150, y: 120, z: -25 },
    screenInterval: { top: -20, bottom: -28 },
    measurements: Array.from({ length: 10 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 34.8 + Math.sin(i * 0.3 + 0.2) * 1.5,
        concentrations: { 'cont-007': 0.008 + Math.random() * 0.002 },
        temperature: 15.8 + Math.random() * 1.5,
        ph: 6.7 + Math.random() * 0.3,
      };
    }),
  },
  {
    id: 'well-010',
    name: 'MW-D1',
    location: { x: 200, y: 200, z: -8 },
    screenInterval: { top: -4, bottom: -10 },
    measurements: Array.from({ length: 6 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 28.5 + Math.sin(i * 0.6) * 2.0,
        concentrations: { 'cont-009': 2.5 + Math.random() * 0.5 },
        temperature: 18.0 + Math.random() * 3.0,
        ph: 6.5 + Math.random() * 0.5,
      };
    }),
  },
  {
    id: 'well-011',
    name: 'MW-D2',
    location: { x: 350, y: 300, z: -6 },
    screenInterval: { top: -3, bottom: -8 },
    measurements: Array.from({ length: 6 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 29.2 + Math.sin(i * 0.6 + 0.5) * 1.5,
        concentrations: { 'cont-009': 0.8 + Math.random() * 0.2 },
        temperature: 18.5 + Math.random() * 2.5,
        ph: 6.6 + Math.random() * 0.4,
      };
    }),
  },
  {
    id: 'well-012',
    name: 'MW-E1',
    location: { x: 300, y: 250, z: -22 },
    screenInterval: { top: -18, bottom: -25 },
    measurements: Array.from({ length: 12 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 35.2 + Math.sin(i * 0.4) * 1.2,
        concentrations: { 'cont-006': 15.8 + Math.random() * 3.0 },
        temperature: 16.5 + Math.random() * 1.5,
        ph: 7.0 + Math.random() * 0.3,
      };
    }),
  },
  {
    id: 'well-013',
    name: 'MW-E2',
    location: { x: 350, y: 280, z: -20 },
    screenInterval: { top: -15, bottom: -22 },
    measurements: Array.from({ length: 12 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 35.8 + Math.sin(i * 0.4 + 0.3) * 1.0,
        concentrations: { 'cont-006': 2.3 + Math.random() * 0.5 },
        temperature: 16.8 + Math.random() * 1.2,
        ph: 7.1 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-014',
    name: 'MW-E3',
    location: { x: 400, y: 320, z: -18 },
    screenInterval: { top: -12, bottom: -20 },
    measurements: Array.from({ length: 12 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 36.5 + Math.sin(i * 0.4 + 0.6) * 0.8,
        concentrations: { 'cont-006': 0.3 + Math.random() * 0.1 },
        temperature: 17.0 + Math.random() * 1.0,
        ph: 7.2 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-015',
    name: 'MW-F1',
    location: { x: 250, y: 250, z: -15 },
    screenInterval: { top: -10, bottom: -18 },
    measurements: Array.from({ length: 6 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i);
      return {
        timestamp: date.toISOString(),
        waterLevel: 32.5 + Math.sin(i * 0.5) * 1.5,
        concentrations: { 'cont-010': 85.2 + Math.random() * 15.0, 'cont-011': 420.5 + Math.random() * 80.0 },
        temperature: 17.5 + Math.random() * 2.0,
        ph: 6.2 + Math.random() * 0.5,
      };
    }),
  },
  {
    id: 'well-016',
    name: 'MW-G1',
    location: { x: 100, y: 100, z: -35 },
    screenInterval: { top: -30, bottom: -40 },
    measurements: Array.from({ length: 4 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i * 3);
      return {
        timestamp: date.toISOString(),
        waterLevel: 50.2 + Math.sin(i * 0.5) * 0.8,
        concentrations: {},
        temperature: 15.5 + Math.random() * 1.0,
        ph: 7.6 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-017',
    name: 'MW-G2',
    location: { x: 300, y: 200, z: -30 },
    screenInterval: { top: -25, bottom: -35 },
    measurements: Array.from({ length: 4 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i * 3);
      return {
        timestamp: date.toISOString(),
        waterLevel: 51.0 + Math.sin(i * 0.5 + 0.3) * 0.6,
        concentrations: {},
        temperature: 15.8 + Math.random() * 0.8,
        ph: 7.5 + Math.random() * 0.2,
      };
    }),
  },
  {
    id: 'well-018',
    name: 'MW-G3',
    location: { x: 500, y: 400, z: -45 },
    screenInterval: { top: -40, bottom: -50 },
    measurements: Array.from({ length: 4 }, (_, i) => {
      const date = new Date('2024-01-01');
      date.setMonth(date.getMonth() + i * 3);
      return {
        timestamp: date.toISOString(),
        waterLevel: 52.5 + Math.sin(i * 0.5 + 0.6) * 0.5,
        concentrations: {},
        temperature: 15.2 + Math.random() * 0.8,
        ph: 7.7 + Math.random() * 0.1,
      };
    }),
  },
];

export function mockGetSiteList(
  page: number = 1,
  pageSize: number = 10
): PaginatedResponse<SiteParams> {
  const total = mockSites.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    items: mockSites.slice(start, end),
    total,
    page,
    pageSize,
  };
}

export function mockGetSiteDetail(siteId: string): SiteParams | undefined {
  return mockSites.find(s => s.id === siteId);
}

export function mockGetSources(siteId?: string): PollutionSource[] {
  if (siteId) {
    return mockSources.filter(s => {
      const site = mockSites.find(site => site.id === siteId);
      if (!site) return false;
      return true;
    });
  }
  return mockSources;
}

export function mockGetSourceDetail(sourceId: string): PollutionSource | undefined {
  return mockSources.find(s => s.id === sourceId);
}

export function mockGetWells(siteId?: string): MonitoringWell[] {
  if (siteId) {
    return mockWells.filter(w => {
      const site = mockSites.find(site => site.id === siteId);
      if (!site) return false;
      return true;
    });
  }
  return mockWells;
}

export function mockGetWellDetail(wellId: string): MonitoringWell | undefined {
  return mockWells.find(w => w.id === wellId);
}

export function mockGetWellMeasurements(wellId: string): Measurement[] {
  const well = mockWells.find(w => w.id === wellId);
  return well?.measurements || [];
}

export function mockGetAquiferLayers(siteId: string): AquiferLayer[] {
  const site = mockSites.find(s => s.id === siteId);
  return site?.layers || [];
}

export function mockGetBoundaryConditions(siteId: string): BoundaryCondition[] {
  const site = mockSites.find(s => s.id === siteId);
  return site?.boundaryConditions || [];
}

export function mockGetContaminants(sourceId?: string): Contaminant[] {
  if (sourceId) {
    const source = mockSources.find(s => s.id === sourceId);
    return source?.contaminants || [];
  }
  const contaminants: Contaminant[] = [];
  const seenIds = new Set<string>();
  mockSources.forEach(s => {
    s.contaminants.forEach(c => {
      if (!seenIds.has(c.id)) {
        seenIds.add(c.id);
        contaminants.push(c);
      }
    });
  });
  return contaminants;
}

export function mockGetLithologyTypes(): string[] {
  return [...lithologyTypes];
}
