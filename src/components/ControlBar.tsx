import { Pause, Play, FastForward, Edit3, Flag, Save } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { useSaveSystem } from "@/hooks/useSaveSystem";

interface ControlBarProps {
  onOpenReport?: () => void;
  onOpenEditor?: () => void;
  onOpenStaff?: () => void;
  onOpenUpgrade?: () => void;
}

export function ControlBar({ onOpenEditor }: ControlBarProps) {
  const isPaused = useGameStore((s) => s.isPaused);
  const speedMultiplier = useGameStore((s) => s.speedMultiplier);
  const togglePause = useGameStore((s) => s.togglePause);
  const setSpeed = useGameStore((s) => s.setSpeed);
  const toggleEditMode = useGameStore((s) => s.toggleEditMode);
  const isEditMode = useGameStore((s) => s.isEditMode);
  const isDayEnded = useGameStore((s) => s.isDayEnded);
  const endDay = useGameStore((s) => s.endDay);
  const { saveGame } = useSaveSystem();

  const handleSave = () => {
    saveGame();
  };

  return (
    <div className="w-full flex flex-wrap items-center justify-center gap-2 p-3 bg-white/60 backdrop-blur-sm border-t border-wood-200">
      <button
        onClick={togglePause}
        disabled={isDayEnded}
        className="btn-secondary flex items-center gap-2 disabled:opacity-40"
        title={isPaused ? "继续游戏" : "暂停"}
      >
        {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        {isPaused ? "继续" : "暂停"}
      </button>

      <div className="flex items-center bg-white/80 rounded-lg border border-wood-200 overflow-hidden">
        {[1, 2, 3].map((speed) => (
          <button
            key={speed}
            onClick={() => setSpeed(speed)}
            className={`px-3 py-2 flex items-center gap-1 transition-all ${
              speedMultiplier === speed
                ? "bg-wood-700 text-white"
                : "text-wood-600 hover:bg-wood-50"
            }`}
            title={`${speed}x 速度`}
          >
            {speed > 1 && <FastForward className="w-3 h-3" />}
            <span className="text-sm font-medium">{speed}x</span>
          </button>
        ))}
      </div>

      <button
        onClick={toggleEditMode}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
          isEditMode
            ? "bg-warm-orange text-white shadow-md"
            : "bg-white/80 text-wood-700 border border-wood-200 hover:bg-white"
        }`}
      >
        <Edit3 className="w-4 h-4" />
        布局编辑
      </button>

      <button
        onClick={handleSave}
        className="btn-ghost flex items-center gap-2"
        title="保存游戏"
      >
        <Save className="w-4 h-4" />
        保存
      </button>

      <button
        onClick={endDay}
        disabled={isDayEnded}
        className="btn-primary flex items-center gap-2 disabled:opacity-40"
      >
        <Flag className="w-4 h-4" />
        结束今天
      </button>
    </div>
  );
}
