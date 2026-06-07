import React, { useRef, useState, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { useSceneContext } from '@/lib/three/SceneContext';

interface TimeSliderProps {
  value: number;
  min: number;
  max: number;
  timeSteps: string[];
  onChange: (value: number) => void;
}

const TimeSlider: React.FC<TimeSliderProps> = ({
  value,
  min,
  max,
  timeSteps,
  onChange,
}) => {
  const { isPlaying, setIsPlaying } = useSceneContext();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(500);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      intervalRef.current = setInterval(() => {
        onChange(((prev: number) => {
          const next = prev + 1;
          return next > max ? min : next;
        }) as any);
      }, playbackSpeed);
    }
  }, [isPlaying, min, max, onChange, playbackSpeed, setIsPlaying]);

  const handleReset = useCallback(() => {
    onChange(min);
  }, [min, onChange]);

  const handleStepForward = useCallback(() => {
    onChange(Math.min(value + 1, max));
  }, [value, max, onChange]);

  const handleStepBackward = useCallback(() => {
    onChange(Math.max(value - 1, min));
  }, [value, min, onChange]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10);
    onChange(newValue);
  };

  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const currentDate = timeSteps[value] || '';
  const progress = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className="absolute bottom-0 left-0 right-0 px-6 py-4 bg-gradient-to-t from-slate-900/95 via-slate-900/90 to-transparent">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-300">时间步长</span>
            <span className="text-lg font-bold text-cyan-400">
              {formatDate(currentDate)}
            </span>
            <span className="text-xs text-slate-500">
              ({value + 1} / {max + 1})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 mr-2">播放速度:</span>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseInt(e.target.value, 10))}
              className="text-xs bg-slate-800 text-slate-300 rounded px-2 py-1 border border-slate-700 focus:outline-none focus:border-cyan-500"
            >
              <option value={1000}>0.5x</option>
              <option value={500}>1x</option>
              <option value={250}>2x</option>
              <option value={100}>5x</option>
            </select>
          </div>
        </div>

        <div className="relative">
          <input
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={handleSliderChange}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            style={{
              background: `linear-gradient(to right, #06b6d4 0%, #06b6d4 ${progress}%, #334155 ${progress}%, #334155 100%)`,
            }}
          />

          <div className="flex justify-between mt-1">
            {timeSteps.length > 0 && (
              <>
                <span className="text-xs text-slate-500">
                  {formatDate(timeSteps[0])}
                </span>
                <span className="text-xs text-slate-500">
                  {formatDate(timeSteps[Math.floor(timeSteps.length / 2)])}
                </span>
                <span className="text-xs text-slate-500">
                  {formatDate(timeSteps[timeSteps.length - 1])}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 mt-4">
          <button
            onClick={handleReset}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="重置"
          >
            <RotateCcw size={18} />
          </button>

          <button
            onClick={handleStepBackward}
            disabled={value <= min}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="上一步"
          >
            <SkipBack size={18} />
          </button>

          <button
            onClick={handlePlayPause}
            className="p-4 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white transition-colors shadow-lg shadow-cyan-500/30"
            title={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
          </button>

          <button
            onClick={handleStepForward}
            disabled={value >= max}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="下一步"
          >
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimeSlider;
