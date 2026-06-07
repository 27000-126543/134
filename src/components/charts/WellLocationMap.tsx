import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { CHART_COLORS, LAYER_COLORS } from '@/config/colors';
import { formatNumber, formatCoordinate } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { MonitoringWell, Vector3D } from '@/types';

interface WellData {
  id: string;
  name: string;
  location: Vector3D;
  type: 'monitoring' | 'extraction' | 'injection';
  concentration?: number;
  status?: 'active' | 'inactive' | 'maintenance';
}

interface WellLocationMapProps {
  wells: WellData[];
  boundary?: { minX: number; maxX: number; minY: number; maxY: number };
  title?: string;
  showLabels?: boolean;
  height?: number | string;
  className?: string;
  onWellClick?: (well: WellData) => void;
}

const wellTypeColors: Record<string, string> = {
  monitoring: LAYER_COLORS.monitoringWell,
  extraction: LAYER_COLORS.pumpingWell,
  injection: LAYER_COLORS.injectionWell,
};

const wellTypeSymbols: Record<string, string> = {
  monitoring: 'circle',
  extraction: 'triangle',
  injection: 'diamond',
};

const wellTypeNames: Record<string, string> = {
  monitoring: '监测井',
  extraction: '抽水井',
  injection: '注水井',
};

export default function WellLocationMap({
  wells,
  boundary,
  title,
  showLabels = true,
  height = 350,
  className,
  onWellClick,
}: WellLocationMapProps) {
  const { isDark } = useTheme();

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

    if (boundary) {
      minX = boundary.minX;
      maxX = boundary.maxX;
      minY = boundary.minY;
      maxY = boundary.maxY;
    } else {
      wells.forEach(well => {
        minX = Math.min(minX, well.location.x);
        maxX = Math.max(maxX, well.location.x);
        minY = Math.min(minY, well.location.y);
        maxY = Math.max(maxY, well.location.y);
      });
    }

    const padding = Math.max((maxX - minX) * 0.1, (maxY - minY) * 0.1, 10);
    minX -= padding;
    maxX += padding;
    minY -= padding;
    maxY += padding;

    const wellTypes = Array.from(new Set(wells.map(w => w.type)));

    const series = wellTypes.map(type => {
      const typeWells = wells.filter(w => w.type === type);

      return {
        name: wellTypeNames[type] || type,
        type: 'scatter',
        data: typeWells.map(well => ({
          name: well.name,
          value: [well.location.x, well.location.y, well.concentration || 0, well],
        })),
        symbol: wellTypeSymbols[type] || 'circle',
        symbolSize: (data: any) => {
          const baseSize = 12;
          const conc = data.value[2] || 0;
          return baseSize + Math.min(conc * 5, 15);
        },
        itemStyle: {
          color: wellTypeColors[type] || CHART_COLORS.categorical[0],
          borderColor: '#fff',
          borderWidth: 2,
          opacity: 0.9,
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
            borderWidth: 3,
          },
        },
        label: {
          show: showLabels,
          position: 'top',
          formatter: (params: any) => params.data.name,
          color: textColor,
          fontSize: 10,
        },
      };
    });

    return {
      backgroundColor,
      title: {
        text: title,
        left: 'center',
        top: 10,
        textStyle: {
          color: textColor,
          fontSize: 14,
          fontWeight: 500,
        },
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: isDark ? 'rgba(27, 38, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: gridColor,
        textStyle: {
          color: textColor,
        },
        formatter: (params: any) => {
          const well = params.data.value[3] as WellData;
          if (!well) return '';

          return `
            <div style="padding: 4px;">
              <div style="margin-bottom: 4px; font-weight: 500;">${well.name}</div>
              <div>类型: ${wellTypeNames[well.type] || well.type}</div>
              <div>坐标: (${formatCoordinate(well.location.x)}, ${formatCoordinate(well.location.y)})</div>
              <div>深度: ${formatNumber(well.location.z, { decimals: 2 })} m</div>
              ${well.concentration !== undefined ? `<div>浓度: ${formatNumber(well.concentration, { decimals: 4 })} mg/L</div>` : ''}
              ${well.status ? `<div>状态: ${well.status === 'active' ? '运行中' : well.status === 'inactive' ? '停用' : '维护中'}</div>` : ''}
            </div>
          `;
        },
      },
      legend: {
        data: wellTypes.map(t => wellTypeNames[t] || t),
        top: 40,
        textStyle: {
          color: textColor,
        },
        itemGap: 15,
      },
      grid: {
        left: '8%',
        right: '8%',
        bottom: '8%',
        top: 80,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        name: 'X (m)',
        min: minX,
        max: maxX,
        nameTextStyle: {
          color: textColor,
          fontSize: 11,
        },
        axisLine: {
          lineStyle: {
            color: gridColor,
          },
        },
        axisLabel: {
          color: textColor,
          fontSize: 10,
          formatter: (value: number) => formatNumber(value, { decimals: 0 }),
        },
        splitLine: {
          lineStyle: {
            color: gridColor,
            type: 'dashed',
          },
        },
      },
      yAxis: {
        type: 'value',
        name: 'Y (m)',
        min: minY,
        max: maxY,
        nameTextStyle: {
          color: textColor,
          fontSize: 11,
        },
        axisLine: {
          lineStyle: {
            color: gridColor,
          },
        },
        axisLabel: {
          color: textColor,
          fontSize: 10,
          formatter: (value: number) => formatNumber(value, { decimals: 0 }),
        },
        splitLine: {
          lineStyle: {
            color: gridColor,
            type: 'dashed',
          },
        },
      },
      series,
    };
  }, [wells, boundary, title, showLabels, isDark]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onWellClick && params.componentType === 'series') {
        const well = params.data.value[3] as WellData;
        if (well) {
          onWellClick(well);
        }
      }
    },
  }), [onWellClick]);

  return (
    <div className={cn('w-full rounded-xl border border-dark-700 bg-dark-800 overflow-hidden', className)}>
      <ReactECharts
        option={option}
        style={{ height }}
        onEvents={handleEvents}
        opts={{ renderer: 'canvas' }}
      />
    </div>
  );
}

export type { WellData };
