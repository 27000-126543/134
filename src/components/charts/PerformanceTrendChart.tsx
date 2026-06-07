import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { CHART_COLORS } from '@/config/colors';
import { formatNumber, formatPercentage, formatDurationShort } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { PerformanceMetrics } from '@/types';

interface PerformanceTrendChartProps {
  data: PerformanceMetrics[];
  title?: string;
  showLegend?: boolean;
  height?: number | string;
  className?: string;
  onPointClick?: (metric: PerformanceMetrics, field: keyof PerformanceMetrics) => void;
}

const metricConfig: Record<string, { label: string; unit: string; color: string; yAxisIndex?: number }> = {
  simulationCompletionRate: { label: '模拟完成率', unit: '%', color: CHART_COLORS.categorical[0] },
  averageWarningResponseTime: { label: '预警响应时间', unit: 'min', color: CHART_COLORS.categorical[1], yAxisIndex: 1 },
  schemeConvergenceCount: { label: '方案收敛数', unit: '次', color: CHART_COLORS.categorical[2] },
  qualityErrorRate: { label: '质量误差率', unit: '%', color: CHART_COLORS.categorical[3], yAxisIndex: 1 },
  totalSimulations: { label: '总模拟数', unit: '个', color: CHART_COLORS.categorical[4] },
  warningsCount: { label: '预警数', unit: '个', color: CHART_COLORS.categorical[5] },
  averageOptimizationIterations: { label: '平均优化迭代', unit: '次', color: CHART_COLORS.categorical[6], yAxisIndex: 1 },
};

export default function PerformanceTrendChart({
  data,
  title,
  showLegend = true,
  height = 350,
  className,
  onPointClick,
}: PerformanceTrendChartProps) {
  const { isDark } = useTheme();

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    const metricsToShow = Object.keys(metricConfig) as (keyof PerformanceMetrics)[];

    const series = metricsToShow.map((metric) => {
      const config = metricConfig[metric];
      return {
        name: config.label,
        type: 'line',
        yAxisIndex: config.yAxisIndex || 0,
        data: data.map(d => d[metric] as number),
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: false,
        emphasis: {
          focus: 'series',
          itemStyle: {
            borderWidth: 2,
          },
        },
        lineStyle: {
          width: 2,
          color: config.color,
        },
        itemStyle: {
          color: config.color,
        },
        areaStyle: {
          color: config.color,
          opacity: 0.05,
        },
      };
    });

    const xAxisData = data.map(d => d.date);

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
        trigger: 'axis',
        backgroundColor: isDark ? 'rgba(27, 38, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: gridColor,
        textStyle: {
          color: textColor,
        },
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: gridColor,
          },
        },
        formatter: (params: any) => {
          const date = params[0]?.axisValue || '';
          let html = `<div style="margin-bottom: 8px; font-weight: 500;">${date}</div>`;
          params.forEach((param: any) => {
            const metricKey = metricsToShow[param.seriesIndex];
            const config = metricConfig[metricKey];
            let value = '';
            if (metricKey === 'averageWarningResponseTime') {
              value = formatDurationShort((param.value as number) * 60);
            } else if (metricKey === 'simulationCompletionRate' || metricKey === 'qualityErrorRate') {
              value = formatPercentage(param.value as number);
            } else {
              value = `${formatNumber(param.value as number)} ${config.unit}`;
            }
            html += `<div style="display: flex; align-items: center; gap: 8px; margin: 2px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${param.color};"></span>
              <span>${param.seriesName}:</span>
              <span style="font-weight: 500;">${value}</span>
            </div>`;
          });
          return html;
        },
      },
      legend: showLegend
        ? {
            data: metricsToShow.map(m => metricConfig[m].label),
            top: 40,
            textStyle: {
              color: textColor,
            },
            itemGap: 15,
          }
        : undefined,
      grid: {
        left: '5%',
        right: '8%',
        bottom: '3%',
        top: showLegend ? 80 : 50,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: xAxisData,
        axisLine: {
          lineStyle: {
            color: gridColor,
          },
        },
        axisLabel: {
          color: textColor,
          fontSize: 11,
          rotate: xAxisData.length > 10 ? 45 : 0,
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: [
        {
          type: 'value',
          name: '数量 / 百分比',
          nameTextStyle: {
            color: textColor,
            fontSize: 10,
          },
          axisLine: {
            lineStyle: {
              color: gridColor,
            },
          },
          axisLabel: {
            color: textColor,
            fontSize: 11,
            formatter: (value: number) => formatNumber(value),
          },
          splitLine: {
            lineStyle: {
              color: gridColor,
            },
          },
        },
        {
          type: 'value',
          name: '时间 / 误差',
          nameTextStyle: {
            color: textColor,
            fontSize: 10,
          },
          axisLine: {
            lineStyle: {
              color: gridColor,
            },
          },
          axisLabel: {
            color: textColor,
            fontSize: 11,
            formatter: (value: number) => formatNumber(value),
          },
          splitLine: {
            show: false,
          },
        },
      ],
      dataZoom: xAxisData.length > 12
        ? [
            {
              type: 'inside',
              start: 0,
              end: 100,
            },
          ]
        : undefined,
      series,
    };
  }, [data, title, showLegend, isDark]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onPointClick && params.componentType === 'series') {
        const metric = data[params.dataIndex];
        const field = Object.keys(metricConfig)[params.seriesIndex] as keyof PerformanceMetrics;
        if (metric && field) {
          onPointClick(metric, field);
        }
      }
    },
  }), [data, onPointClick]);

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
