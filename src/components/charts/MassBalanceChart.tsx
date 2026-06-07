import React, { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { CHART_COLORS } from '@/config/colors';
import { formatNumber, formatPercentage, formatMass } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { MassBalanceReport } from '@/types';

type ChartType = 'pie' | 'bar';

interface MassBalanceChartProps {
  data: MassBalanceReport;
  title?: string;
  defaultChartType?: ChartType;
  height?: number | string;
  className?: string;
}

interface MassItem {
  name: string;
  value: number;
  color: string;
}

export default function MassBalanceChart({
  data,
  title,
  defaultChartType = 'pie',
  height = 350,
  className,
}: MassBalanceChartProps) {
  const { isDark } = useTheme();
  const [chartType, setChartType] = useState<ChartType>(defaultChartType);

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    const massItems: MassItem[] = [
      { name: '流入质量', value: data.massIn, color: CHART_COLORS.categorical[0] },
      { name: '流出质量', value: data.massOut, color: CHART_COLORS.categorical[1] },
      { name: '储存质量', value: data.massStored, color: CHART_COLORS.categorical[2] },
    ];

    if (chartType === 'pie') {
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
            return `
              <div style="padding: 4px;">
                <div style="margin-bottom: 4px; font-weight: 500;">${params.name}</div>
                <div>质量: ${formatMass(params.value)} kg</div>
                <div>占比: ${formatPercentage(params.percent / 100)}</div>
              </div>
            `;
          },
        },
        legend: {
          orient: 'horizontal',
          bottom: 10,
          textStyle: {
            color: textColor,
          },
        },
        series: [
          {
            name: '质量平衡',
            type: 'pie',
            radius: ['40%', '65%'],
            center: ['50%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: backgroundColor,
              borderWidth: 2,
            },
            label: {
              show: true,
              position: 'outer',
              color: textColor,
              formatter: '{b}: {d}%',
              fontSize: 11,
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 14,
                fontWeight: 'bold',
              },
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)',
              },
            },
            data: massItems.map(item => ({
              value: item.value,
              name: item.name,
              itemStyle: {
                color: item.color,
              },
            })),
          },
        ],
        graphic: [
          {
            type: 'text',
            left: 'center',
            top: '45%',
            style: {
              text: `总误差: ${formatPercentage(data.errorPercentage, { decimals: 4 })}%`,
              textAlign: 'center',
              fill: data.isWithinThreshold ? '#2ECC71' : '#E74C3C',
              fontSize: 12,
              fontWeight: 500,
            },
          },
        ],
      };
    }

    const barData = [
      {
        name: '流入',
        value: data.massIn,
        color: CHART_COLORS.categorical[0],
      },
      {
        name: '流出',
        value: data.massOut,
        color: CHART_COLORS.categorical[1],
      },
      {
        name: '储存',
        value: data.massStored,
        color: CHART_COLORS.categorical[2],
      },
    ];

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
          let html = `<div style="padding: 4px;">`;
          params.forEach((param: any) => {
            html += `
              <div style="margin-bottom: 4px; font-weight: 500;">${param.name}</div>
              <div>质量: ${formatMass(param.value)}</div>
            `;
          });
          html += `</div>`;
          return html;
        },
      },
      grid: {
        left: '10%',
        right: '10%',
        bottom: '15%',
        top: 50,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: barData.map(d => d.name),
        axisLine: {
          lineStyle: {
            color: gridColor,
          },
        },
        axisLabel: {
          color: textColor,
          fontSize: 11,
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: 'value',
        name: '质量 (kg)',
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
      series: [
        {
          name: '质量',
          type: 'bar',
          data: barData.map(d => ({
            value: d.value,
            itemStyle: {
              color: d.color,
              borderRadius: [4, 4, 0, 0],
            },
          })),
          barWidth: '50%',
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)',
            },
          },
        },
      ],
      graphic: [
        {
          type: 'text',
          right: 20,
          bottom: 20,
          style: {
            text: `误差: ${formatPercentage(data.errorPercentage, { decimals: 4 })}%\n${data.isWithinThreshold ? '✓ 合格' : '✗ 不合格'}`,
            fill: data.isWithinThreshold ? '#2ECC71' : '#E74C3C',
            fontSize: 12,
            fontWeight: 500,
          },
        },
      ],
    };
  }, [data, title, chartType, isDark]);

  return (
    <div className={cn('w-full rounded-xl border border-dark-700 bg-dark-800 overflow-hidden', className)}>
      <div className="flex justify-end gap-2 p-3 border-b border-dark-700">
        {(['pie', 'bar'] as ChartType[]).map(type => (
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
            {type === 'pie' ? '饼图' : '柱状图'}
          </button>
        ))}
      </div>
      <ReactECharts
        option={option}
        style={{ height: typeof height === 'number' ? height - 44 : height }}
        opts={{ renderer: 'canvas' }}
      />
    </div>
  );
}
