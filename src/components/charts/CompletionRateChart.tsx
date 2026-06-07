import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { CHART_COLORS, WARNING_COLORS } from '@/config/colors';
import { formatPercentage, formatNumber } from '@/utils/formatters';
import { cn } from '@/lib/utils';

interface CompletionItem {
  name: string;
  value: number;
  total?: number;
  color?: string;
  status?: 'completed' | 'in_progress' | 'pending' | 'error';
}

interface CompletionRateChartProps {
  data: CompletionItem | CompletionItem[];
  title?: string;
  showLabel?: boolean;
  showDetail?: boolean;
  height?: number | string;
  className?: string;
  onClick?: (item: CompletionItem) => void;
}

const statusColors: Record<string, string> = {
  completed: WARNING_COLORS.normal,
  in_progress: WARNING_COLORS.attention,
  pending: '#95A5A6',
  error: WARNING_COLORS.danger,
};

export default function CompletionRateChart({
  data,
  title,
  showLabel = true,
  showDetail = true,
  height = 280,
  className,
  onClick,
}: CompletionRateChartProps) {
  const { isDark } = useTheme();

  const items = Array.isArray(data) ? data : [data];

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    const isMultiple = items.length > 1;

    if (isMultiple) {
      const series = items.map((item, index) => {
        const progress = item.total
          ? (item.value / item.total) * 100
          : item.value;
        const color = item.color || (item.status ? statusColors[item.status] : CHART_COLORS.categorical[index % CHART_COLORS.categorical.length]);

        return {
          name: item.name,
          type: 'pie',
          radius: [`${60 - index * 15}%`, `${75 - index * 15}%`],
          center: ['50%', '55%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: backgroundColor,
            borderWidth: 2,
          },
          label: {
            show: false,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          data: [
            {
              value: progress,
              name: item.name,
              itemStyle: { color },
            },
            {
              value: 100 - progress,
              name: '未完成',
              itemStyle: { color: gridColor },
            },
          ],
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
            const item = items[params.seriesIndex];
            if (!item || params.name === '未完成') return '';
            const progress = item.total
              ? (item.value / item.total) * 100
              : item.value;
            return `
              <div style="padding: 4px;">
                <div style="margin-bottom: 4px; font-weight: 500;">${item.name}</div>
                <div>完成: ${formatNumber(item.value)}${item.total ? ` / ${formatNumber(item.total)}` : ''}</div>
                <div>进度: ${formatPercentage(progress / 100)}</div>
              </div>
            `;
          },
        },
        legend: {
          orient: 'horizontal',
          bottom: 10,
          data: items.map(i => i.name),
          textStyle: {
            color: textColor,
            fontSize: 11,
          },
          formatter: (name: string) => {
            const item = items.find(i => i.name === name);
            if (!item) return name;
            const progress = item.total
              ? (item.value / item.total) * 100
              : item.value;
            return `${name} ${formatPercentage(progress / 100)}`;
          },
        },
        series,
      };
    }

    const item = items[0];
    const progress = item.total
      ? (item.value / item.total) * 100
      : item.value;
    const color = item.color || (item.status ? statusColors[item.status] : CHART_COLORS.categorical[0]);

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
          if (params.name === '未完成') return '';
          return `
            <div style="padding: 4px;">
              <div style="margin-bottom: 4px; font-weight: 500;">${item.name}</div>
              <div>完成: ${formatNumber(item.value)}${item.total ? ` / ${formatNumber(item.total)}` : ''}</div>
              <div>进度: ${formatPercentage(progress / 100)}</div>
            </div>
          `;
        },
      },
      series: [
        {
          name: item.name,
          type: 'pie',
          radius: ['60%', '75%'],
          center: ['50%', '55%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: backgroundColor,
            borderWidth: 2,
          },
          label: {
            show: showLabel,
            position: 'center',
            formatter: () => `{a|${formatPercentage(progress / 100)}}\n{b|${item.name}}`,
            rich: {
              a: {
                fontSize: 28,
                fontWeight: 'bold',
                color,
                lineHeight: 36,
              },
              b: {
                fontSize: 12,
                color: textColor,
                lineHeight: 20,
              },
            },
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          data: [
            {
              value: progress,
              name: item.name,
              itemStyle: { color },
            },
            {
              value: 100 - progress,
              name: '未完成',
              itemStyle: { color: gridColor },
            },
          ],
        },
      ],
      graphic: showDetail && item.total
        ? [
            {
              type: 'text',
              left: 'center',
              bottom: 40,
              style: {
                text: `${formatNumber(item.value)} / ${formatNumber(item.total)}`,
                textAlign: 'center',
                fill: textColor,
                fontSize: 12,
              },
            },
          ]
        : undefined,
    };
  }, [items, title, showLabel, showDetail, isDark]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onClick && params.componentType === 'series' && params.name !== '未完成') {
        const item = items[params.seriesIndex];
        if (item) {
          onClick(item);
        }
      }
    },
  }), [items, onClick]);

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

export type { CompletionItem };
