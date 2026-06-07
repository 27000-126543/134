import React, { useMemo } from 'react';
import { X, MapPin, AlertTriangle, Droplets, Activity, TrendingUp } from 'lucide-react';
import { useSceneContext } from '@/lib/three/SceneContext';
import { WARNING_COLORS, getConcentrationColor } from '@/config/colors';
import type { Vector3D } from '@/types';

interface WellInfoPopupProps {
  wells?: Array<{
    id: string;
    name: string;
    location: Vector3D;
    screenTop: number;
    screenBottom: number;
    concentration?: number;
    riskLevel?: 'low' | 'medium' | 'high' | 'critical';
    depth?: number;
    diameter?: number;
    constructionDate?: string;
    lastSampleDate?: string;
    contaminants?: Array<{
      name: string;
      concentration: number;
      maxLimit: number;
      unit: string;
    }>;
    timeSeriesData?: Array<{
      date: string;
      concentration: number;
    }>;
  }>;
  sources?: Array<{
    id: string;
    name: string;
    location: Vector3D;
    type: 'point' | 'area' | 'volume';
    contaminantIds: string[];
    massLoading: number;
    startDate: string;
    description?: string;
  }>;
}

const WellInfoPopup: React.FC<WellInfoPopupProps> = ({
  wells = [],
  sources = [],
}) => {
  const { selectedWellId, setSelectedWellId, selectedSourceId, setSelectedSourceId, hoveredObject } = useSceneContext();

  const selectedWell = useMemo(() => {
    if (!selectedWellId) return null;
    return wells.find((w) => w.id === selectedWellId);
  }, [selectedWellId, wells]);

  const selectedSource = useMemo(() => {
    if (!selectedSourceId) return null;
    return sources.find((s) => s.id === selectedSourceId);
  }, [selectedSourceId, sources]);

  const hoveredInfo = useMemo(() => {
    if (!hoveredObject) return null;
    if (hoveredObject.type === 'well') {
      return wells.find((w) => w.id === hoveredObject.id);
    } else if (hoveredObject.type === 'source') {
      return sources.find((s) => s.id === hoveredObject.id);
    }
    return null;
  }, [hoveredObject, wells, sources]);

  const handleClose = () => {
    setSelectedWellId(null);
    setSelectedSourceId(null);
  };

  const riskLevelConfig = {
    low: { label: '低风险', color: 'text-green-400', bg: 'bg-green-500/20', border: 'border-green-500/50' },
    medium: { label: '中风险', color: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500/50' },
    high: { label: '高风险', color: 'text-orange-400', bg: 'bg-orange-500/20', border: 'border-orange-500/50' },
    critical: { label: '极高风险', color: 'text-red-500', bg: 'bg-red-500/20', border: 'border-red-500/50' },
  };

  if (!selectedWell && !selectedSource) {
    if (!hoveredInfo || !hoveredObject) return null;

    return (
      <div
        className="absolute z-50 pointer-events-none"
        style={{
          left: '50%',
          top: '30%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div className="bg-slate-900/95 backdrop-blur-sm rounded-lg px-4 py-2 border border-slate-700/50 shadow-xl">
          <div className="text-sm text-white font-medium">
            {hoveredObject.type === 'well'
              ? (hoveredInfo as typeof wells[0])?.name
              : (hoveredInfo as typeof sources[0])?.name}
          </div>
          <div className="text-xs text-slate-400">
            坐标: ({hoveredObject.position.x.toFixed(1)}, {hoveredObject.position.y.toFixed(1)}, {hoveredObject.position.z.toFixed(1)})
          </div>
        </div>
      </div>
    );
  }

  if (selectedWell) {
    const riskConfig = selectedWell.riskLevel
      ? riskLevelConfig[selectedWell.riskLevel]
      : riskLevelConfig.low;

    return (
      <div className="absolute bottom-32 left-4 z-50 w-80">
        <div className="bg-slate-900/95 backdrop-blur-sm rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-800/50 border-b border-slate-700/50">
            <div className="flex items-center gap-2">
              <MapPin className="text-yellow-400" size={18} />
              <span className="font-medium text-white">{selectedWell.name}</span>
            </div>
            <button
              onClick={handleClose}
              className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-4 space-y-4">
            {selectedWell.riskLevel && (
              <div className={`p-3 rounded-lg ${riskConfig.bg} border ${riskConfig.border}`}>
                <div className="flex items-center gap-2">
                  <AlertTriangle className={riskConfig.color} size={16} />
                  <span className={`text-sm font-medium ${riskConfig.color}`}>
                    {riskConfig.label}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs text-slate-400 font-medium">基本信息</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-500">井深:</span>
                  <span className="text-slate-300 ml-2">
                    {selectedWell.depth || Math.abs(selectedWell.screenBottom - selectedWell.screenTop).toFixed(1)} m
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">直径:</span>
                  <span className="text-slate-300 ml-2">{selectedWell.diameter || 150} mm</span>
                </div>
                <div>
                  <span className="text-slate-500">滤管顶:</span>
                  <span className="text-slate-300 ml-2">{selectedWell.screenTop.toFixed(1)} m</span>
                </div>
                <div>
                  <span className="text-slate-500">滤管底:</span>
                  <span className="text-slate-300 ml-2">{selectedWell.screenBottom.toFixed(1)} m</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">坐标:</span>
                  <span className="text-slate-300 ml-2">
                    ({selectedWell.location.x.toFixed(1)}, {selectedWell.location.y.toFixed(1)}, {selectedWell.location.z.toFixed(1)})
                  </span>
                </div>
              </div>
            </div>

            {selectedWell.concentration !== undefined && (
              <div className="space-y-2">
                <div className="text-xs text-slate-400 font-medium">监测数据</div>
                <div className="p-3 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-300">主要污染物浓度</span>
                    <span
                      className="text-lg font-bold"
                      style={{ color: getConcentrationColor(selectedWell.concentration, 10) }}
                    >
                      {selectedWell.concentration.toFixed(2)} mg/L
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (selectedWell.concentration / 10) * 100)}%`,
                        backgroundColor: getConcentrationColor(selectedWell.concentration, 10),
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedWell.contaminants && selectedWell.contaminants.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs text-slate-400 font-medium">污染物详情</div>
                <div className="space-y-2">
                  {selectedWell.contaminants.map((cont, idx) => (
                    <div key={idx} className="p-2 bg-slate-800/30 rounded-lg">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-300">{cont.name}</span>
                        <span
                          className={`font-medium ${
                            cont.concentration > cont.maxLimit ? 'text-red-400' : 'text-green-400'
                          }`}
                        >
                          {cont.concentration.toFixed(3)} {cont.unit}
                          {cont.concentration > cont.maxLimit && ' (超标)'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        限值: {cont.maxLimit} {cont.unit}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedWell.timeSeriesData && selectedWell.timeSeriesData.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs text-slate-400 font-medium flex items-center gap-2">
                  <TrendingUp size={12} />
                  浓度趋势
                </div>
                <div className="h-20 bg-slate-800/50 rounded-lg p-2">
                  <svg width="100%" height="100%" viewBox="0 0 250 70">
                    <polyline
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="2"
                      points={selectedWell.timeSeriesData
                        .map((d, i) => {
                          const x = (i / (selectedWell.timeSeriesData!.length - 1)) * 240 + 5;
                          const maxVal = Math.max(...selectedWell.timeSeriesData!.map((d) => d.concentration));
                          const y = 65 - (d.concentration / maxVal) * 55;
                          return `${x},${y}`;
                        })
                        .join(' ')}
                    />
                    {selectedWell.timeSeriesData.map((d, i) => {
                      const x = (i / (selectedWell.timeSeriesData!.length - 1)) * 240 + 5;
                      const maxVal = Math.max(...selectedWell.timeSeriesData!.map((d) => d.concentration));
                      const y = 65 - (d.concentration / maxVal) * 55;
                      return (
                        <circle key={i} cx={x} cy={y} r="3" fill="#06b6d4" />
                      );
                    })}
                  </svg>
                </div>
              </div>
            )}

            <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-700/50">
              {selectedWell.constructionDate && (
                <div>建设日期: {selectedWell.constructionDate}</div>
              )}
              {selectedWell.lastSampleDate && (
                <div>最近采样: {selectedWell.lastSampleDate}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedSource) {
    const typeLabels = {
      point: '点源',
      area: '面源',
      volume: '体源',
    };

    return (
      <div className="absolute bottom-32 left-4 z-50 w-80">
        <div className="bg-slate-900/95 backdrop-blur-sm rounded-xl border border-red-700/50 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-red-900/30 border-b border-red-700/50">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-red-400" size={18} />
              <span className="font-medium text-white">{selectedSource.name}</span>
            </div>
            <button
              onClick={handleClose}
              className="p-1 rounded hover:bg-red-900/50 text-slate-400 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <div className="text-xs text-slate-400 font-medium">基本信息</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-500">类型:</span>
                  <span className="text-red-400 ml-2 font-medium">
                    {typeLabels[selectedSource.type]}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">排放量:</span>
                  <span className="text-slate-300 ml-2">
                    {selectedSource.massLoading.toFixed(1)} kg/d
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">排放时间:</span>
                  <span className="text-slate-300 ml-2">
                    {selectedSource.startDate} 起
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">坐标:</span>
                  <span className="text-slate-300 ml-2">
                    ({selectedSource.location.x.toFixed(1)}, {selectedSource.location.y.toFixed(1)}, {selectedSource.location.z.toFixed(1)})
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-slate-400 font-medium flex items-center gap-2">
                <Droplets size={12} />
                排放污染物
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedSource.contaminantIds.map((id, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 text-xs bg-red-500/20 text-red-400 rounded-full border border-red-500/30"
                  >
                    {id}
                  </span>
                ))}
              </div>
            </div>

            {selectedSource.description && (
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <div className="text-xs text-slate-400 mb-1">描述</div>
                <p className="text-sm text-slate-300">{selectedSource.description}</p>
              </div>
            )}

            <div className="p-3 bg-red-900/20 rounded-lg border border-red-700/30">
              <div className="flex items-center gap-2 text-red-400">
                <Activity size={14} />
                <span className="text-sm font-medium">持续排放中</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                需要立即采取控制措施
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default WellInfoPopup;
