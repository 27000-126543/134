import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { CHART_COLORS, RISK_HEATMAP_COLOR_STOPS } from '@/config/colors';
import { formatNumber, formatDate, formatPercentage } from '@/utils/formatters';
import { cn } from '@/lib/utils';

interface CalendarData {
  date: string;
  value: number;
}

interface CalendarHeatmapProps {
  data: CalendarData[];
  title?: string;
  year?: number;
  minValue?: number;
  maxValue?: number;
  unit?: string;
  height?: number | string;
  className?: string;
  onDayClick?: (date: string, value: number) => void;
}

export default function CalendarHeatmap({
  data,
  title,
  year,
  minValue = 0,
  maxValue,
  unit = '次',
  height = 200,
  className,
  onDayClick,
}: CalendarHeatmapProps) {
  const { isDark } = useTheme();

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    const currentYear = year || new Date().getFullYear();
    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear, 11, 31);

    const values = data.map(d => d.value);
    const computedMax = maxValue !== undefined ? maxValue : Math.max(...values, 1);

    const colors = RISK_HEATMAP_COLOR_STOPS.map(stop => stop.color);

    const chartData = data.map(d => [d.date, d.value]);

    return {
      backgroundColor,
      title: {
        text: title || `${currentYear}年热力日历`,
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
          const date = params.data[0];
          const value = params.data[1];
          return `
            <div style="padding: 4px;">
              <div style="margin-bottom: 4px; font-weight: 500;">${formatDate(date, { template: 'YYYY-MM-DD' })}</div>
              <div>数值: ${formatNumber(value)} ${unit}</div>
            </div>
          `;
        },
      },
      visualMap: {
        min: minValue,
        max: computedMax,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: 10,
        text: ['高', '低'],
        textStyle: {
          color: textColor,
          fontSize: 10,
        },
        inRange: {
          color: colors,
        },
        formatter: (value: number) => formatNumber(value, { decimals: 0 }),
      },
      calendar: {
        top: 50,
        left: '5%',
        right: '5%',
        cellSize: ['auto', 12],
        range: [startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]],
        itemStyle: {
          borderWidth: 2,
          borderColor: backgroundColor,
          borderRadius: 2,
        },
        yearLabel: {
          show: false,
        },
        monthLabel: {
          nameMap: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
          color: textColor,
          fontSize: 10,
        },
        dayLabel: {
          firstDay: 1,
          nameMap: ['日', '一', '二', '三', '四', '五', '六'],
          color: textColor,
          fontSize: 9,
        },
        splitLine: {
          show: false,
        },
      },
      series: [
        {
          name: '日历热力图',
          type: 'heatmap',
          coordinateSystem: 'calendar',
          data: chartData,
          emphasis: {
            itemStyle: {
              borderColor: '#fff',
              borderWidth: 2,
            },
          },
        },
      ],
    };
  }, [data, title, year, minValue, maxValue, unit, isDark]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onDayClick && params.componentType === 'series') {
        const date = params.data[0];
        const value = params.data[1];
        onDayClick(date, value);
      }
    },
  }), [onDayClick]);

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

export type { CalendarData };
