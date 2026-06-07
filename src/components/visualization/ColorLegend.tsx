import React, { useMemo } from 'react';
import {
  CONCENTRATION_COLOR_STOPS,
  VELOCITY_COLOR_STOPS,
  RISK_HEATMAP_COLOR_STOPS,
} from '@/config/colors';

interface ColorLegendProps {
  type: 'concentration' | 'velocity' | 'risk' | 'temperature' | 'elevation';
  min: number;
  max: number;
  unit?: string;
  title?: string;
  orientation?: 'vertical' | 'horizontal';
}

const ColorLegend: React.FC<ColorLegendProps> = ({
  type,
  min,
  max,
  unit = 'mg/L',
  title,
  orientation = 'vertical',
}) => {
  const colorStops = useMemo(() => {
    switch (type) {
      case 'concentration':
        return CONCENTRATION_COLOR_STOPS;
      case 'velocity':
        return VELOCITY_COLOR_STOPS;
      case 'risk':
        return RISK_HEATMAP_COLOR_STOPS;
      default:
        return CONCENTRATION_COLOR_STOPS;
    }
  }, [type]);

  const gradientStops = useMemo(() => {
    return colorStops
      .map((stop) => `${stop.color} ${stop.value * 100}%`)
      .join(', ');
  }, [colorStops]);

  const labels = useMemo(() => {
    const range = max - min;
    const count = 5;
    return Array.from({ length: count }, (_, i) => {
      const value = min + (range * i) / (count - 1);
      return {
        value,
        label:
          value >= 1000
            ? `${(value / 1000).toFixed(1)}k`
            : value >= 1
            ? value.toFixed(1)
            : value.toFixed(2),
      };
    });
  }, [min, max]);

  const displayTitle =
    title ||
    {
      concentration: '污染物浓度',
      velocity: '地下水流速',
      risk: '风险等级',
      temperature: '温度',
      elevation: '高程',
    }[type];

  if (orientation === 'horizontal') {
    return (
      <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2">
        <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50 shadow-xl">
          <div className="text-sm font-medium text-white mb-2">
            {displayTitle}
          </div>
          <div className="w-80 h-4 rounded" style={{ background: `linear-gradient(to right, ${gradientStops})` }} />
          <div className="flex justify-between mt-1">
            {labels.map((label, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="w-px h-2 bg-slate-600" />
                <span className="text-xs text-slate-400 mt-1">
                  {label.label} {unit}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
      <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50 shadow-xl">
        <div className="text-sm font-medium text-white mb-3 text-center">
          {displayTitle}
        </div>
        <div className="flex gap-3">
          <div className="flex flex-col justify-between py-1">
            {labels.slice().reverse().map((label, idx) => (
              <span key={idx} className="text-xs text-slate-400">
                {label.label}
              </span>
            ))}
          </div>
          <div
            className="w-6 h-48 rounded"
            style={{
              background: `linear-gradient(to bottom, ${gradientStops})`,
            }}
          />
          <div className="flex flex-col justify-between items-start py-1">
            {labels.slice().reverse().map((label, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <div className="w-2 h-px bg-slate-600" />
                <span className="text-xs text-slate-500">{unit}</span>
              </div>
            ))}
          </div>
        </div>

        {type === 'concentration' && (
          <div className="mt-3 pt-3 border-t border-slate-700/50">
            <div className="text-xs text-slate-400 mb-2">风险等级参考</div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-green-500" />
                <span className="text-xs text-slate-300">安全</span>
                <span className="text-xs text-slate-500 ml-auto">{'< 0.1 mg/L'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-yellow-500" />
                <span className="text-xs text-slate-300">关注</span>
                <span className="text-xs text-slate-500 ml-auto">0.1-1 mg/L</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-orange-500" />
                <span className="text-xs text-slate-300">警告</span>
                <span className="text-xs text-slate-500 ml-auto">1-5 mg/L</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-red-600" />
                <span className="text-xs text-slate-300">危险</span>
                <span className="text-xs text-slate-500 ml-auto">{'≥ 5 mg/L'}</span>
              </div>
            </div>
          </div>
        )}

        {type === 'velocity' && (
          <div className="mt-3 pt-3 border-t border-slate-700/50">
            <div className="text-xs text-slate-500">
              流速单位: m/d (米/天)
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ColorLegend;
