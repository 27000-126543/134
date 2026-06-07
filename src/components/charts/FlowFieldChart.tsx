import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '@/hooks/useTheme';
import { VELOCITY_COLOR_STOPS } from '@/config/colors';
import { formatNumber } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { Vector3D, GridInfo } from '@/types';

interface FlowFieldChartProps {
  velocityData: Vector3D[][][];
  grid: GridInfo;
  title?: string;
  sliceIndex?: number;
  sliceAxis?: 'x' | 'y' | 'z';
  showStreamlines?: boolean;
  height?: number | string;
  className?: string;
  onVectorClick?: (x: number, y: number, velocity: Vector3D) => void;
}

export default function FlowFieldChart({
  velocityData,
  grid,
  title,
  sliceIndex = 0,
  sliceAxis = 'z',
  showStreamlines = true,
  height = 350,
  className,
  onVectorClick,
}: FlowFieldChartProps) {
  const { isDark } = useTheme();

  const option = useMemo(() => {
    const textColor = isDark ? '#A9B4C2' : '#374151';
    const gridColor = isDark ? 'rgba(169, 180, 194, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = isDark ? '#1B263B' : '#FFFFFF';

    let sliceData: { x: number; y: number; u: number; v: number; speed: number }[] = [];

    if (velocityData && velocityData.length > 0) {
      const { dimensions } = grid;
      const { dx, dy } = grid.spacing;
      const { origin } = grid;

      for (let i = 0; i < dimensions.x; i += 2) {
        for (let j = 0; j < dimensions.y; j += 2) {
          let vec: Vector3D;

          if (sliceAxis === 'z') {
            vec = velocityData[i][j][Math.min(sliceIndex, dimensions.z - 1)];
          } else if (sliceAxis === 'y') {
            vec = velocityData[i][Math.min(sliceIndex, dimensions.y - 1)][j];
          } else {
            vec = velocityData[Math.min(sliceIndex, dimensions.x - 1)][i][j];
          }

          if (vec) {
            const speed = Math.sqrt(vec.x * vec.x + vec.y * vec.y + vec.z * vec.z);
            sliceData.push({
              x: origin.x + i * dx,
              y: origin.y + j * dy,
              u: vec.x,
              v: vec.y,
              speed,
            });
          }
        }
      }
    }

    const maxSpeed = Math.max(...sliceData.map(d => d.speed), 1e-10);
    const colors = VELOCITY_COLOR_STOPS.map(stop => stop.color);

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
        backgroundColor: isDark ? 'rgba(27, 38, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: gridColor,
        textStyle: {
          color: textColor,
        },
        formatter: (params: any) => {
          if (params.componentType === 'series') {
            const data = params.data;
            return `
              <div style="padding: 4px;">
                <div style="margin-bottom: 4px; font-weight: 500;">流速信息</div>
                <div>位置: (${formatNumber(data[0], { decimals: 2 })}, ${formatNumber(data[1], { decimals: 2 })})</div>
                <div>X方向: ${formatNumber(data[2], { decimals: 4 })} m/d</div>
                <div>Y方向: ${formatNumber(data[3], { decimals: 4 })} m/d</div>
                <div>流速: ${formatNumber(data[4], { decimals: 4 })} m/d</div>
              </div>
            `;
          }
          return '';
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
        type: 'value',
        name: 'X (m)',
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
        },
        splitLine: {
          lineStyle: {
            color: gridColor,
          },
        },
      },
      yAxis: {
        type: 'value',
        name: 'Y (m)',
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
        },
        splitLine: {
          lineStyle: {
            color: gridColor,
          },
        },
      },
      visualMap: {
        min: 0,
        max: maxSpeed,
        calculable: true,
        orient: 'vertical',
        right: '2%',
        top: 'center',
        text: ['高', '低'],
        textStyle: {
          color: textColor,
          fontSize: 10,
        },
        inRange: {
          color: colors,
        },
        formatter: (value: number) => formatNumber(value, { decimals: 4 }),
      },
      series: [
        {
          name: '流场矢量',
          type: 'scatter',
          data: sliceData.map(d => [d.x, d.y, d.u, d.v, d.speed]),
          symbol: 'arrow',
          symbolSize: (value: number[], params: any) => {
            const speed = value[4];
            const size = Math.max(8, Math.min(25, (speed / maxSpeed) * 20 + 8));
            return size;
          },
          symbolRotate: (value: number[]) => {
            const angle = Math.atan2(value[3], value[2]) * (180 / Math.PI);
            return -angle;
          },
          itemStyle: {
            color: (params: any) => {
              const speed = params.data[4];
              const ratio = Math.min(1, speed / maxSpeed);
              const colorIndex = Math.floor(ratio * (colors.length - 1));
              return colors[Math.min(colorIndex, colors.length - 1)];
            },
          },
          emphasis: {
            itemStyle: {
              borderColor: '#fff',
              borderWidth: 2,
            },
          },
        },
        {
          name: '背景流速',
          type: 'heatmap',
          data: sliceData.map(d => [d.x, d.y, d.speed]),
          itemStyle: {
            opacity: 0.3,
          },
          emphasis: {
            disabled: true,
          },
        },
      ],
    };
  }, [velocityData, grid, title, sliceIndex, sliceAxis, isDark]);

  const handleEvents = useMemo(() => ({
    click: (params: any) => {
      if (onVectorClick && params.componentType === 'series' && params.seriesName === '流场矢量') {
        const x = params.data[0];
        const y = params.data[1];
        const velocity = { x: params.data[2], y: params.data[3], z: 0 };
        onVectorClick(x, y, velocity);
      }
    },
  }), [onVectorClick]);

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
