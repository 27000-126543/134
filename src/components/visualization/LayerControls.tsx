import React, { useState } from 'react';
import {
  Layers,
  ChevronDown,
  ChevronUp,
  Droplets,
  Activity,
  MapPin,
  AlertTriangle,
  Grid3X3,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { VisualizationConfig, VisualizationMode } from '@/types';

interface LayerControlsProps {
  config: VisualizationConfig;
  onToggle: (key: keyof VisualizationConfig, value: boolean | number) => void;
}

const LayerControls: React.FC<LayerControlsProps> = ({ config, onToggle }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedMode, setSelectedMode] = useState<VisualizationMode>(config.mode);

  const layerOptions: Array<{
    key: keyof VisualizationConfig;
    label: string;
    icon: React.ReactNode;
    color: string;
    description: string;
  }> = [
    {
      key: 'showStreamlines',
      label: '流线',
      icon: <Activity size={16} />,
      color: 'text-cyan-400',
      description: '显示地下水流线',
    },
    {
      key: 'showGrid',
      label: '网格',
      icon: <Grid3X3 size={16} />,
      color: 'text-slate-400',
      description: '显示计算网格',
    },
    {
      key: 'showWells',
      label: '监测井',
      icon: <MapPin size={16} />,
      color: 'text-yellow-400',
      description: '显示监测井位置',
    },
    {
      key: 'showSources',
      label: '污染源',
      icon: <AlertTriangle size={16} />,
      color: 'text-red-400',
      description: '显示污染源位置',
    },
  ];

  const modeOptions: Array<{
    id: VisualizationMode;
    label: string;
    icon: React.ReactNode;
    description: string;
  }> = [
    {
      id: 'flow',
      label: '流场',
      icon: <Droplets size={16} />,
      description: '仅显示地下水流场',
    },
    {
      id: 'concentration',
      label: '浓度',
      icon: <Activity size={16} />,
      description: '显示污染物浓度分布',
    },
    {
      id: 'risk',
      label: '风险',
      icon: <AlertTriangle size={16} />,
      description: '显示健康风险分布',
    },
    {
      id: 'combined',
      label: '综合',
      icon: <Layers size={16} />,
      description: '综合显示所有要素',
    },
  ];

  const handleModeChange = (mode: VisualizationMode) => {
    setSelectedMode(mode);
    onToggle('mode', mode as any);
  };

  return (
    <div className="absolute top-4 left-4 w-64">
      <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl border border-slate-700/50 shadow-xl overflow-hidden">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-800/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Layers className="text-cyan-400" size={20} />
            <span className="font-medium text-white">图层控制</span>
          </div>
          {isExpanded ? (
            <ChevronUp className="text-slate-400" size={18} />
          ) : (
            <ChevronDown className="text-slate-400" size={18} />
          )}
        </button>

        {isExpanded && (
          <div className="px-4 pb-4 space-y-4">
            <div>
              <div className="text-xs text-slate-400 mb-2 font-medium">可视化模式</div>
              <div className="grid grid-cols-2 gap-2">
                {modeOptions.map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => handleModeChange(mode.id)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg text-xs transition-all ${
                      selectedMode === mode.id
                        ? 'bg-cyan-600/20 border border-cyan-500/50 text-cyan-400'
                        : 'bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:bg-slate-700/50'
                    }`}
                    title={mode.description}
                  >
                    {mode.icon}
                    <span>{mode.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-700/50 pt-4">
              <div className="text-xs text-slate-400 mb-2 font-medium">图层显示</div>
              <div className="space-y-2">
                {layerOptions.map((layer) => (
                  <button
                    key={layer.key}
                    onClick={() =>
                      onToggle(layer.key, !(config[layer.key] as boolean))
                    }
                    className={`w-full flex items-center justify-between p-2 rounded-lg transition-all ${
                      config[layer.key]
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-800/50 text-slate-500'
                    }`}
                    title={layer.description}
                  >
                    <div className="flex items-center gap-2">
                      <span className={layer.color}>{layer.icon}</span>
                      <span className="text-sm">{layer.label}</span>
                    </div>
                    {config[layer.key] ? (
                      <Eye className="text-cyan-400" size={16} />
                    ) : (
                      <EyeOff className="text-slate-600" size={16} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {config.mode === 'concentration' && (
              <div className="border-t border-slate-700/50 pt-4">
                <div className="text-xs text-slate-400 mb-2 font-medium">等值面阈值</div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0.1}
                    max={0.9}
                    step={0.1}
                    value={config.isosurfaceLevel || 0.3}
                    onChange={(e) =>
                      onToggle('isosurfaceLevel', parseFloat(e.target.value))
                    }
                    className="flex-1 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                  <span className="text-xs text-slate-300 w-10 text-right">
                    {config.isosurfaceLevel || 0.3}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LayerControls;
