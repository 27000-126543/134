import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { RISK_HEATMAP_COLOR_STOPS } from '@/config/colors';
import { formatNumber } from '@/utils/formatters';
import { cn } from '@/lib/utils';

interface RiskHeatmapProps {
  data: number[][];
  title?: string;
  xLabels?: string[];
  yLabels?: string[];
  minValue?: number;
  maxValue?: number;
  unit?: string;
  height?: number | string;
  className?: string;
  onCellClick?: (x: number, y: number, value: number) => void;
}

export default function RiskHeatmap({
  data,
  title,
  xLabels,
  yLabels,
  minValue = 0,
  maxValue = 1,
  unit = '概率',
  height = 350,
  className,
  onCellClick,
}: RiskHeatmapProps) {
  const { isDark } = useTheme();

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    const heatmapData = data.flatMap((row, y) =>
      row.map((value, x) => [x, y, value])
    );

    const xAxisLabels = xLabels || data[0]?.map((_, i) => `X${i + 1}`) || [];
    const yAxisLabels = yLabels || data.map((_, i) => `Y${i + 1}`) || [];

    const visualMapColors = RISK_HEATMAP_COLOR_STOPS.map(stop => stop.color);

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
        position: 'top',
        backgroundColor: isDark ? 'rgba(27, 38, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: gridColor,
        textStyle: {
          color: textColor,
        },
        formatter: (params: any) => {
          const x = params.data[0];
          const y = params.data[1];
          const value = params.data[2];
          return `
            <div style="padding: 4px;">
              <div style="margin-bottom: 4px; font-weight: 500;">
                ${xAxisLabels[x] || `X${x + 1}`}, ${yAxisLabels[y] || `Y${y + 1}`}
              </div>
              <div>
                ${unit}: <span style="font-weight: 500;">${formatNumber(value, { decimals: 4 })}</span>
              </div>
            </div>
          `;
        },
      },
      grid: {
        left: '8%',
        right: '12%',
        bottom: '8%',
        top: 50,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: xAxisLabels,
        axisLine: {
          lineStyle: {
            color: gridColor,
          },
        },
        axisLabel: {
          color: textColor,
          fontSize: 10,
          rotate: xAxisLabels.length > 10 ? 45 : 0,
        },
        axisTick: {
          show: false,
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: ['rgba(0, 0, 0, 0.02)', 'rgba(0, 0, 0, 0.05)'],
          },
        },
      },
      yAxis: {
        type: 'category',
        data: yAxisLabels,
        axisLine: {
          lineStyle: {
            color: gridColor,
          },
        },
        axisLabel: {
          color: textColor,
          fontSize: 10,
        },
        axisTick: {
          show: false,
        },
        splitArea: {
          show: true,
        },
      },
      visualMap: {
        min: minValue,
        max: maxValue,
        calculable: true,
        orient: 'vertical',
        right: '2%',
        top: 'center',
        textStyle: {
          color: textColor,
          fontSize: 10,
        },
        inRange: {
          color: visualMapColors,
        },
        formatter: (value: number) => formatNumber(value, { decimals: 2 }),
      },
      series: [
        {
          name: '风险概率',
          type: 'heatmap',
          data: heatmapData,
          label: {
            show: false,
          },
          emphasis: {
            itemStyle: {
              borderColor: '#fff',
              borderWidth: 2,
            },
          },
        },
      ],
    };
  }, [data, title, xLabels, yLabels, minValue, maxValue, unit, isDark]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onCellClick && params.componentType === 'series') {
        const x = params.data[0];
        const y = params.data[1];
        const value = params.data[2];
        onCellClick(x, y, value);
      }
    },
  }), [onCellClick]);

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
