import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { CHART_COLORS, CONCENTRATION_COLOR_STOPS } from '@/config/colors';
import type { TimeSeriesPoint } from '@/types';
import { formatNumber } from '@/utils/formatters';
import { cn } from '@/lib/utils';

interface ContaminantData {
  id: string;
  name: string;
  data: TimeSeriesPoint[];
  unit?: string;
  threshold?: number;
}

interface ConcentrationTrendChartProps {
  data: ContaminantData[];
  title?: string;
  showLegend?: boolean;
  showThreshold?: boolean;
  logScale?: boolean;
  height?: number | string;
  className?: string;
  onPointClick?: (contaminant: ContaminantData, point: TimeSeriesPoint) => void;
}

export default function ConcentrationTrendChart({
  data,
  title,
  showLegend = true,
  showThreshold = true,
  logScale = false,
  height = 350,
  className,
  onPointClick,
}: ConcentrationTrendChartProps) {
  const { isDark } = useTheme();

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    const series = data.map((contaminant, index) => ({
      name: contaminant.name,
      type: 'line',
      data: contaminant.data.map(d => d.value),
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
      },
      itemStyle: {
        color: CHART_COLORS.categorical[index % CHART_COLORS.categorical.length],
      },
      areaStyle: {
        opacity: 0.1,
      },
    }));

    const xAxisData = data[0]?.data.map(d => d.timestamp) || [];

    const thresholdSeries = (showThreshold && data[0]?.threshold)
      ? data.map((contaminant, index) => ({
          name: `${contaminant.name}阈值`,
          type: 'line',
          data: new Array(xAxisData.length).fill(contaminant.threshold),
          lineStyle: {
            type: 'dashed',
            width: 1,
            color: CHART_COLORS.categorical[index % CHART_COLORS.categorical.length],
            opacity: 0.6,
          },
          symbol: 'none',
          emphasis: {
            disabled: true,
          },
        }))
      : [];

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
          formatter: (params: any) => {
            const date = params[0]?.axisValue || '';
            let html = `<div style="margin-bottom: 4px; font-weight: 500;">${date}</div>`;
            params.forEach((param: any) => {
              const value = param.value !== undefined && param.value !== null
                ? `${formatNumber(param.value)} ${data[param.seriesIndex]?.unit || 'mg/L'}`
                : '-';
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
              data: data.map(d => d.name),
              top: 40,
              textStyle: {
                color: textColor,
              },
              itemGap: 15,
            }
          : undefined,
        grid: {
          left: '3%',
          right: '4%',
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
        yAxis: {
          type: logScale ? 'log' : 'value',
          name: '浓度 (mg/L)',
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
            fontSize: 11,
            formatter: (value: number) => formatNumber(value),
          },
          splitLine: {
            lineStyle: {
              color: gridColor,
            },
          },
        },
        dataZoom: xAxisData.length > 12
          ? [
              {
                type: 'inside',
                start: 0,
                end: 100,
              },
            ]
          : undefined,
        series: [...series, ...thresholdSeries],
      };
  }, [data, title, showLegend, showThreshold, logScale, isDark]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onPointClick && params.componentType === 'series') {
        const contaminant = data[params.seriesIndex];
        const point = contaminant?.data[params.dataIndex];
        if (contaminant && point) {
          onPointClick(contaminant, point);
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

export type { ContaminantData };
