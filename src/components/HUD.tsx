import { Coins, Clock, Smile, Calendar, AlertTriangle } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { formatMoney, formatTime } from "@/utils/helpers";

export function HUD() {
  const money = useGameStore((s) => s.money);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const reputation = useGameStore((s) => s.reputation);
  const day = useGameStore((s) => s.day);
  const activeEvent = useGameStore((s) => s.activeEvent);
  const isBankrupt = useGameStore((s) => s.isBankrupt);

  const satisfactionEmoji = reputation >= 70 ? "😊" : reputation >= 40 ? "😐" : "😞";
  const moneyColor = money < 0 ? "text-tomato-dark" : "text-wood-800";

  return (
    <div className="w-full flex flex-wrap items-center gap-3 p-3 animate-fade-in">
      <div className="hud-card">
        <Calendar className="w-5 h-5 text-wood-600" />
        <div>
          <div className="text-xs text-wood-500">日期</div>
          <div className="font-bold text-wood-800">第 {day} 天</div>
        </div>
      </div>

      <div className="hud-card">
        <Clock className="w-5 h-5 text-wood-600" />
        <div>
          <div className="text-xs text-wood-500">时间</div>
          <div className="font-bold text-wood-800">{formatTime(timeOfDay)}</div>
        </div>
      </div>

      <div className="hud-card">
        <Coins className="w-5 h-5 text-warm-orange" />
        <div>
          <div className="text-xs text-wood-500">金币</div>
          <div className={`font-bold ${moneyColor}`}>{formatMoney(money)}</div>
        </div>
      </div>

      <div className="hud-card">
        <div className="text-2xl">{satisfactionEmoji}</div>
        <div>
          <div className="text-xs text-wood-500">声望</div>
          <div className="font-bold text-wood-800">{reputation.toFixed(0)}</div>
        </div>
      </div>

      {activeEvent && (
        <div className="hud-card border-warm-orange bg-gradient-to-br from-warm-cream to-orange-50 animate-pulse-soft">
          <AlertTriangle className="w-5 h-5 text-warm-orangeDark" />
          <div>
            <div className="text-xs text-wood-500">{activeEvent.name}</div>
            <div className="font-bold text-warm-orangeDark text-sm">{activeEvent.remainingTime.toFixed(0)}s</div>
          </div>
        </div>
      )}

      {isBankrupt && (
        <div className="hud-card border-tomato bg-gradient-to-br from-red-50 to-red-100">
          <AlertTriangle className="w-5 h-5 text-tomato-dark" />
          <div>
            <div className="text-xs text-tomato-dark">警告</div>
            <div className="font-bold text-tomato-dark">资不抵债！</div>
          </div>
        </div>
      )}
    </div>
  );
}
