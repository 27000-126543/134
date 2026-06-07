import React, { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { CHART_COLORS } from '@/config/colors';
import { formatNumber, formatPercentage, formatWithUnit } from '@/utils/formatters';
import { computeStatistics } from '@/utils/mathUtils';
import { cn } from '@/lib/utils';
import type { RemediationScheme, SchemeMetrics } from '@/types';

type ChartType = 'radar' | 'line' | 'bar';

interface SchemeCompareChartProps {
  schemes: RemediationScheme[];
  title?: string;
  defaultChartType?: ChartType;
  height?: number | string;
  className?: string;
  onSchemeClick?: (scheme: RemediationScheme) => void;
}

const metricLabels: Record<keyof SchemeMetrics, { label: string; unit: string; max?: number }> = {
  contaminantReduction: { label: '污染物削减率', unit: '%', max: 100 },
  massExtracted: { label: '提取质量', unit: 'kg', max: 20000 },
  plumeAreaReduction: { label: '羽流面积削减', unit: '%', max: 100 },
  concentrationPeakReduction: { label: '浓度峰值削减', unit: '%', max: 100 },
  complianceTime: { label: '达标时间', unit: '天', max: 1500 },
  costPerKgRemoved: { label: '单位处理成本', unit: '元/kg', max: 1000 },
};

export default function SchemeCompareChart({
  schemes,
  title,
  defaultChartType = 'radar',
  height = 350,
  className,
  onSchemeClick,
}: SchemeCompareChartProps) {
  const { isDark } = useTheme();
  const [chartType, setChartType] = useState<ChartType>(defaultChartType);

  const radarIndicator = useMemo(() => {
    return Object.entries(metricLabels).map(([key, config]) => ({
      name: config.label,
      max: config.max || 100,
    }));
  }, []);

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    const schemeSeries = schemes.map((scheme, index) => {
      const color = CHART_COLORS.categorical[index % CHART_COLORS.categorical.length];

      if (chartType === 'radar') {
        const radarData = Object.entries(metricLabels).map(([key, config]) => {
          const value = scheme.metrics[key as keyof SchemeMetrics];
          if (key === 'contaminantReduction') {
            const values = Object.values(value as Record<string, number>);
            return (computeStatistics(values).mean * 100);
          }
          if (typeof value === 'number' && config.max) {
            return key === 'complianceTime' || key === 'costPerKgRemoved'
              ? (1 - value / config.max) * config.max
              : value * (config.max / 100);
          }
          return value as number;
        });

        return {
          name: scheme.name,
          type: 'radar',
          data: [
            {
              value: radarData,
              name: scheme.name,
            },
          ],
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: {
            width: 2,
            color,
          },
          areaStyle: {
            color,
            opacity: scheme.isOptimal ? 0.3 : 0.15,
          },
          itemStyle: {
            color,
          },
        };
      }

      if (chartType === 'line') {
        return {
          name: scheme.name,
          type: 'line',
          data: Object.entries(metricLabels).map(([key, config]) => {
            const value = scheme.metrics[key as keyof SchemeMetrics];
            if (key === 'contaminantReduction') {
              const values = Object.values(value as Record<string, number>);
              const validValues = values.filter(v => typeof v === 'number' && !isNaN(v));
              const mean = validValues.length > 0 ? validValues.reduce((a, b) => a + b, 0) / validValues.length : 0;
              return mean * 100;
            }
            return value as number;
          }),
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            width: 2,
            color,
          },
          itemStyle: {
            color,
          },
        };
      }

      return {
        name: scheme.name,
        type: 'bar',
        data: Object.entries(metricLabels).map(([key, config]) => {
          const value = scheme.metrics[key as keyof SchemeMetrics];
          if (key === 'contaminantReduction') {
            const values = Object.values(value as Record<string, number>);
            const validValues = values.filter(v => typeof v === 'number' && !isNaN(v));
            const mean = validValues.length > 0 ? validValues.reduce((a, b) => a + b, 0) / validValues.length : 0;
            return mean * 100;
          }
          return value as number;
        }),
        itemStyle: {
          color,
          opacity: scheme.isOptimal ? 1 : 0.7,
        },
      };
    });

    const xAxisData = Object.values(metricLabels).map(config => config.label);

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
        trigger: chartType === 'radar' ? 'item' : 'axis',
        backgroundColor: isDark ? 'rgba(27, 38, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: gridColor,
        textStyle: {
          color: textColor,
        },
        formatter: (params: any) => {
          if (chartType === 'radar') {
            const scheme = schemes.find(s => s.name === params.name);
            if (!scheme) return '';
            let html = `<div style="margin-bottom: 8px; font-weight: 500;">${scheme.name}</div>`;
            if (scheme.isOptimal) {
              html += `<div style="color: #2ECC71; margin-bottom: 8px;">★ 推荐方案</div>`;
            }
            Object.entries(metricLabels).forEach(([key, config]) => {
              const value = scheme.metrics[key as keyof SchemeMetrics];
              let displayValue = '';
              if (key === 'contaminantReduction') {
                const values = Object.values(value as Record<string, number>);
                displayValue = formatPercentage(computeStatistics(values).mean);
              } else if (typeof value === 'number') {
                displayValue = key === 'costPerKgRemoved'
                  ? formatWithUnit(value, { unit: '元', decimals: 0 })
                  : key === 'complianceTime'
                  ? `${value} ${config.unit}`
                  : formatPercentage(value);
              }
              html += `<div style="display: flex; justify-content: space-between; gap: 20px; margin: 2px 0;">
                <span>${config.label}:</span>
                <span style="font-weight: 500;">${displayValue}</span>
              </div>`;
            });
            return html;
          }
          return '';
        },
      },
      legend: {
        data: schemes.map(s => s.name),
        top: 40,
        textStyle: {
          color: textColor,
        },
        itemGap: 15,
      },
      grid: chartType !== 'radar'
        ? {
            left: '3%',
            right: '4%',
            bottom: '15%',
            top: 80,
            containLabel: true,
          }
        : {
            left: '5%',
            right: '5%',
            bottom: '5%',
            top: 80,
            containLabel: true,
          },
      xAxis: chartType !== 'radar'
        ? {
            type: 'category',
            data: xAxisData,
            axisLine: {
              lineStyle: {
                color: gridColor,
              },
            },
            axisLabel: {
              color: textColor,
              fontSize: 10,
              rotate: 30,
            },
            axisTick: {
              show: false,
            },
          }
        : undefined,
      yAxis: chartType !== 'radar'
        ? {
            type: 'value',
            axisLine: {
              lineStyle: {
                color: gridColor,
              },
            },
            axisLabel: {
              color: textColor,
              fontSize: 11,
            },
            splitLine: {
              lineStyle: {
                color: gridColor,
              },
            },
          }
        : undefined,
      radar: chartType === 'radar'
        ? {
            indicator: radarIndicator,
            center: ['50%', '55%'],
            radius: '60%',
            splitNumber: 4,
            axisName: {
              color: textColor,
              fontSize: 10,
            },
            splitLine: {
              lineStyle: {
                color: gridColor,
              },
            },
            splitArea: {
              show: true,
              areaStyle: {
                color: ['rgba(0, 0, 0, 0.02)', 'rgba(0, 0, 0, 0.05)'],
              },
            },
            axisLine: {
              lineStyle: {
                color: gridColor,
              },
            },
          }
        : undefined,
      series: schemeSeries,
    };
  }, [schemes, title, chartType, isDark, radarIndicator]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onSchemeClick) {
        const scheme = schemes.find(s => s.name === params.seriesName);
        if (scheme) {
          onSchemeClick(scheme);
        }
      }
    },
  }), [schemes, onSchemeClick]);

  return (
    <div className={cn('w-full rounded-xl border border-dark-700 bg-dark-800 overflow-hidden', className)}>
      <div className="flex justify-end gap-2 p-3 border-b border-dark-700">
        {(['radar', 'line', 'bar'] as ChartType[]).map(type => (
          <button
            key={type}
            onClick={() => setChartType(type)}
            className={cn(
              'px-3 py-1 rounded-lg text-xs font-medium transition-colors',
              chartType === type
                ? 'bg-primary-600 text-white'
                : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
            )}
          >
            {type === 'radar' ? '雷达图' : type === 'line' ? '折线图' : '柱状图'}
          </button>
        ))}
      </div>
      <ReactECharts
        option={option}
        style={{ height: typeof height === 'number' ? height - 44 : height }}
        onEvents={handleEvents}
        opts={{ renderer: 'canvas' }}
      />
    </div>
  );
}
