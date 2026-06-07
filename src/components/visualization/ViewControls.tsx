import React from 'react';
import { Eye, RotateCcw, Move, Layers, Maximize2 } from 'lucide-react';
import type { VisualizationView } from '@/types';
import { useSceneContext } from '@/lib/three/SceneContext';

interface ViewControlsProps {
  currentView: VisualizationView;
  onViewChange: (view: VisualizationView) => void;
}

const ViewControls: React.FC<ViewControlsProps> = ({
  currentView,
  onViewChange,
}) => {
  const { controlsRef, gridCenter, gridSize } = useSceneContext();

  const viewOptions: Array<{
    id: VisualizationView;
    label: string;
    icon: React.ReactNode;
    description: string;
  }> = [
    {
      id: '3d',
      label: '3D视图',
      icon: <Eye size={18} />,
      description: '三维透视视图',
    },
    {
      id: 'topdown',
      label: '俯视图',
      icon: <Layers size={18} />,
      description: '从上往下俯视',
    },
    {
      id: 'slice_x',
      label: 'X剖面',
      icon: <Move size={18} />,
      description: '沿X轴剖切',
    },
    {
      id: 'slice_y',
      label: 'Y剖面',
      icon: <Move size={18} />,
      description: '沿Y轴剖切',
    },
    {
      id: 'slice_z',
      label: 'Z剖面',
      icon: <Move size={18} />,
      description: '沿Z轴剖切',
    },
  ];

  const handleResetView = () => {
    if (controlsRef.current) {
      const distance = Math.max(gridSize.x, gridSize.y, gridSize.z) * 1.5;
      controlsRef.current.object.position.set(
        gridCenter.x + distance * 0.7,
        gridCenter.y - distance * 0.5,
        gridCenter.z + distance * 0.5
      );
      controlsRef.current.target.copy(gridCenter);
      controlsRef.current.update();
    }
    onViewChange('3d');
  };

  const handleFullscreen = () => {
    const container = document.querySelector('.relative.w-full.h-full');
    if (container) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        container.requestFullscreen();
      }
    }
  };

  return (
    <div className="absolute top-4 right-4 flex flex-col gap-2">
      <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl p-2 border border-slate-700/50 shadow-xl">
        <div className="flex flex-col gap-1">
          {viewOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => onViewChange(option.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                currentView === option.id
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
              title={option.description}
            >
              {option.icon}
              <span>{option.label}</span>
            </button>
          ))}
        </div>

        <div className="border-t border-slate-700/50 my-2" />

        <div className="flex flex-col gap-1">
          <button
            onClick={handleResetView}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
            title="重置视角"
          >
            <RotateCcw size={18} />
            <span>重置视角</span>
          </button>

          <button
            onClick={handleFullscreen}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
            title="全屏"
          >
            <Maximize2 size={18} />
            <span>全屏</span>
          </button>
        </div>
      </div>

      <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl p-3 border border-slate-700/50 shadow-xl">
        <div className="text-xs text-slate-400 mb-2">操作提示</div>
        <ul className="text-xs text-slate-500 space-y-1">
          <li>• 左键拖动: 旋转视角</li>
          <li>• 右键拖动: 平移</li>
          <li>• 滚轮: 缩放</li>
          <li>• 双击: 重置视角</li>
        </ul>
      </div>
    </div>
  );
};

export default ViewControls;
