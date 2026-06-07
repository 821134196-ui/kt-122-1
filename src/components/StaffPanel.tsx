import { useState } from "react";
import { Users, UserPlus, UserMinus, Star, Zap } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { getAvailableStaffForHire } from "@/game/StaffSystem";
import { formatMoney } from "@/utils/helpers";

export function StaffPanel() {
  const staff = useGameStore((s) => s.staff);
  const money = useGameStore((s) => s.money);
  const hireStaff = useGameStore((s) => s.hireStaff);
  const fireStaff = useGameStore((s) => s.fireStaff);
  const [showHire, setShowHire] = useState(false);

  const currentIds = staff.map((s) => s.id);
  const available = getAvailableStaffForHire(currentIds);

  return (
    <div className="card-panel flex flex-col max-h-full">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-wood-200">
        <Users className="w-5 h-5 text-wood-600" />
        <h3 className="font-display text-xl text-wood-800">员工</h3>
        <button
          onClick={() => setShowHire(!showHire)}
          className="ml-auto flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-mint/20 text-mint-dark hover:bg-mint/30 transition-all"
        >
          <UserPlus className="w-3.5 h-3.5" />
          雇佣
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-2 pr-1">
        {staff.length === 0 ? (
          <div className="text-center py-6 text-wood-400 text-sm">
            <Users className="w-8 h-8 mx-auto mb-1 opacity-50" />
            暂无员工
          </div>
        ) : (
          staff.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-lg p-2.5 border border-wood-100 hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{s.avatar}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-medium text-wood-800 truncate">{s.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-wood-100 text-wood-600">
                      {s.role === "chef" ? "厨师" : "服务员"} Lv.{s.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-wood-500 mt-0.5">
                    <span className="flex items-center gap-0.5">
                      <Zap className="w-3 h-3" />
                      速度 {(s.skill.speed * 100).toFixed(0)}%
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Star className="w-3 h-3" />
                      质量 {(s.skill.quality * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => fireStaff(s.id)}
                  className="p-1.5 rounded-lg hover:bg-tomato/10 text-wood-400 hover:text-tomato-dark transition-all"
                  title="解雇"
                >
                  <UserMinus className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs">
                <span className="text-wood-500">日薪: {formatMoney(s.salary)}</span>
                <span
                  className={`px-1.5 py-0.5 rounded ${
                    s.state === "idle"
                      ? "bg-gray-100 text-gray-600"
                      : s.state === "working"
                        ? "bg-mint/20 text-mint-dark"
                        : "bg-blue-100 text-blue-600"
                  }`}
                >
                  {s.state === "idle" ? "空闲" : s.state === "working" ? "工作中" : "移动中"}
                </span>
              </div>
            </div>
          ))
        )}

        {showHire && (
          <div className="pt-2 mt-2 border-t border-wood-100 space-y-2 animate-fade-in">
            <div className="text-xs text-wood-500 font-medium mb-1">可雇佣员工</div>
            {available.length === 0 ? (
              <div className="text-center py-4 text-wood-400 text-xs">
                所有员工已被雇佣
              </div>
            ) : (
              available.map((candidate) => {
                const canAfford = money >= candidate.salary * 2;
                return (
                  <div
                    key={candidate.id}
                    className={`bg-white rounded-lg p-2.5 border ${
                      canAfford ? "border-mint/30 hover:border-mint" : "border-gray-200 opacity-60"
                    } transition-all`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{candidate.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-wood-800 text-sm">
                          {candidate.name}
                        </div>
                        <div className="text-[11px] text-wood-500">
                          {candidate.role === "chef" ? "厨师" : "服务员"} Lv.{candidate.level} · 速度 {(candidate.skill.speed * 100).toFixed(0)}%
                        </div>
                      </div>
                      <button
                        disabled={!canAfford}
                        onClick={() => hireStaff(candidate.id)}
                        className="text-xs px-2.5 py-1 rounded-lg bg-mint text-white hover:bg-mint-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition-all"
                      >
                        {formatMoney(candidate.salary)}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
