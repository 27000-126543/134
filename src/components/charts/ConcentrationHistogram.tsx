import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { CHART_COLORS, CONCENTRATION_COLOR_STOPS, WARNING_COLORS } from '@/config/colors';
import { formatNumber, formatConcentration, formatPercentage } from '@/utils/formatters';
import { computeHistogram, computeStatistics } from '@/utils/mathUtils';
import { cn } from '@/lib/utils';

interface ConcentrationHistogramProps {
  data: number[];
  title?: string;
  bins?: number;
  logScale?: boolean;
  showStatistics?: boolean;
  threshold?: number;
  unit?: string;
  height?: number | string;
  className?: string;
  onBinClick?: (bin: { min: number; max: number; count: number }) => void;
}

export default function ConcentrationHistogram({
  data,
  title,
  bins = 20,
  logScale = false,
  showStatistics = true,
  threshold,
  unit = 'mg/L',
  height = 350,
  className,
  onBinClick,
}: ConcentrationHistogramProps) {
  const { isDark } = useTheme();

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    const validData = data.filter(d => d !== null && d !== undefined && !Number.isNaN(d) && d > 0);
    const histogram = computeHistogram(validData, bins);
    const statistics = computeStatistics(validData);

    const barData = histogram.counts.map((count, index) => {
      const min = histogram.bins[index];
      const max = histogram.bins[index + 1];
      const mid = (min + max) / 2;
      const exceedsThreshold = threshold !== undefined && mid >= threshold;

      return {
        value: [mid, count],
        itemStyle: {
          color: exceedsThreshold
            ? CONCENTRATION_COLOR_STOPS[CONCENTRATION_COLOR_STOPS.length - 1].color
            : CHART_COLORS.categorical[0],
          opacity: exceedsThreshold ? 1 : 0.8,
        },
      };
    });

    const xAxisMin = histogram.bins[0];
    const xAxisMax = histogram.bins[histogram.bins.length - 1];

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
          type: 'shadow',
        },
        formatter: (params: any) => {
          const param = params[0];
          const index = param.dataIndex;
          const min = histogram.bins[index];
          const max = histogram.bins[index + 1];
          const count = histogram.counts[index];
          const frequency = histogram.frequencies[index];

          return `
            <div style="padding: 4px;">
              <div style="margin-bottom: 4px; font-weight: 500;">
                ${formatNumber(min, { decimals: 4 })} ~ ${formatNumber(max, { decimals: 4 })} ${unit}
              </div>
              <div>样本数: ${formatNumber(count, { decimals: 0 })}</div>
              <div>频率: ${formatPercentage(frequency / 100)}</div>
            </div>
          `;
        },
      },
      grid: {
        left: '8%',
        right: '8%',
        bottom: showStatistics ? '25%' : '15%',
        top: 50,
        containLabel: true,
      },
      xAxis: {
        type: logScale ? 'log' : 'value',
        name: `浓度 (${unit})`,
        nameTextStyle: {
          color: textColor,
          fontSize: 11,
        },
        min: xAxisMin > 0 ? xAxisMin * 0.9 : undefined,
        max: xAxisMax * 1.1,
        axisLine: {
          lineStyle: {
            color: gridColor,
          },
        },
        axisLabel: {
          color: textColor,
          fontSize: 10,
          formatter: (value: number) => formatNumber(value, { decimals: 2 }),
        },
        splitLine: {
          lineStyle: {
            color: gridColor,
          },
        },
      },
      yAxis: {
        type: 'value',
        name: '频数',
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
          },
        },
      },
      series: [
        {
          name: '浓度分布',
          type: 'bar',
          data: barData,
          barWidth: '90%',
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)',
            },
          },
          markLine: threshold !== undefined
            ? {
                silent: true,
                lineStyle: {
                  color: WARNING_COLORS.danger,
                  type: 'dashed',
                  width: 2,
                },
                data: [
                  {
                    xAxis: threshold,
                    label: {
                      formatter: `阈值: ${formatConcentration(threshold)}`,
                      color: WARNING_COLORS.danger,
                      fontSize: 10,
                    },
                  },
                ],
              }
            : undefined,
        },
      ],
      graphic: showStatistics && statistics.validCount > 0
        ? [
            {
              type: 'text',
              left: 'center',
              bottom: 60,
              style: {
                text: `样本数: ${formatNumber(statistics.validCount, { decimals: 0 })}  |  均值: ${formatConcentration(statistics.mean)}  |  中位数: ${formatConcentration(statistics.median)}  |  标准差: ${formatConcentration(statistics.stdDev)}`,
                textAlign: 'center',
                fill: textColor,
                fontSize: 11,
              },
            },
          ]
        : undefined,
    };
  }, [data, title, bins, logScale, showStatistics, threshold, unit, isDark]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onBinClick && params.componentType === 'series') {
        const histogram = computeHistogram(data.filter(d => d !== null && d !== undefined && !Number.isNaN(d) && d > 0), bins);
        const index = params.dataIndex;
        onBinClick({
          min: histogram.bins[index],
          max: histogram.bins[index + 1],
          count: histogram.counts[index],
        });
      }
    },
  }), [data, bins, onBinClick]);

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
