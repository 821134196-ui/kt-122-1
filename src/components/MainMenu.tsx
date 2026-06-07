import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChefHat, Play, FolderOpen, Trash2 } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { useSaveSystem } from "@/hooks/useSaveSystem";

export function MainMenu() {
  const navigate = useNavigate();
  const startNewGame = useGameStore((s) => s.startNewGame);
  const { loadSavedGame, hasSave, deleteSave } = useSaveSystem();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleNewGame = () => {
    if (hasSave()) {
      setShowConfirm(true);
    } else {
      startNewGame();
      navigate("/game");
    }
  };

  const handleConfirmNew = () => {
    startNewGame();
    navigate("/game");
    setShowConfirm(false);
  };

  const handleLoadGame = () => {
    if (loadSavedGame()) {
      navigate("/game");
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 text-8xl opacity-20 animate-float-slow">🍜</div>
        <div className="absolute top-20 right-20 text-7xl opacity-15 animate-float-slow" style={{ animationDelay: "1s" }}>🍔</div>
        <div className="absolute bottom-20 left-1/4 text-7xl opacity-15 animate-float-slow" style={{ animationDelay: "0.5s" }}>🍕</div>
        <div className="absolute bottom-32 right-1/3 text-8xl opacity-20 animate-float-slow" style={{ animationDelay: "1.5s" }}>🍣</div>
        <div className="absolute top-1/3 right-10 text-6xl opacity-10 animate-float-slow" style={{ animationDelay: "2s" }}>☕</div>
      </div>

      <div className="relative z-10 text-center mb-12 animate-bounce-in">
        <div className="flex items-center justify-center gap-4 mb-4">
          <ChefHat className="w-16 h-16 text-warm-orange drop-shadow-lg" />
          <h1 className="font-display text-7xl text-wood-800 drop-shadow-md tracking-wider">
            美味小厨
          </h1>
        </div>
        <p className="text-wood-600 text-xl font-body">餐厅经营模拟 · 打造你的美食帝国</p>
      </div>

      <div className="relative z-10 flex flex-col gap-5 w-72 animate-fade-in" style={{ animationDelay: "0.2s" }}>
        <button
          onClick={handleNewGame}
          className="btn-primary flex items-center justify-center gap-3 text-xl"
        >
          <Play className="w-6 h-6" />
          开始新游戏
        </button>

        <button
          onClick={handleLoadGame}
          disabled={!hasSave()}
          className="btn-secondary flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          <FolderOpen className="w-5 h-5" />
          读取存档
          {!hasSave() && <span className="text-xs opacity-70">(无存档)</span>}
        </button>

        {hasSave() && (
          <button
            onClick={deleteSave}
            className="btn-ghost flex items-center justify-center gap-2 text-tomato-dark border-tomato/50 hover:border-tomato"
          >
            <Trash2 className="w-4 h-4" />
            删除存档
          </button>
        )}
      </div>

      <div className="absolute bottom-6 text-wood-500 text-sm font-body">
        提示：经营你的餐厅，雇佣员工，升级设备，成为美食大亨！
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="card-panel p-8 max-w-md animate-bounce-in">
            <h3 className="font-display text-2xl text-wood-800 mb-4">确认开始新游戏？</h3>
            <p className="text-wood-600 mb-6">当前存档将会被覆盖，进度无法恢复。</p>
            <div className="flex gap-3 justify-end">
              <button className="btn-ghost" onClick={() => setShowConfirm(false)}>
                取消
              </button>
              <button className="btn-primary" onClick={handleConfirmNew}>
                确认开始
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
