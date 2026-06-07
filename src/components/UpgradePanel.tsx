import { useState } from "react";
import { TrendingUp, ChefHat, UtensilsCrossed, Store, ChevronUp, Lock } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import {
  canUnlockMenuItem,
  canUpgradeEquipment,
  getAllEquipment,
  getAllMenuItems,
  getEquipmentCurrentLevel,
  getEquipmentNextCost,
  getGridSize,
} from "@/game/UpgradeSystem";
import { formatMoney } from "@/utils/helpers";

type Tab = "equipment" | "menu" | "store";

export function UpgradePanel() {
  const money = useGameStore((s) => s.money);
  const unlocked = useGameStore((s) => s.unlockedMenuItems);
  const upgrades = useGameStore((s) => s.equipmentUpgrades);
  const upgradeEquipment = useGameStore((s) => s.upgradeEquipment);
  const unlockMenuItem = useGameStore((s) => s.unlockMenuItem);
  const [tab, setTab] = useState<Tab>("equipment");

  const equipment = getAllEquipment();
  const menuItems = getAllMenuItems();
  const lockedMenu = menuItems.filter((m) => !unlocked.includes(m.id));
  const gridSize = getGridSize(upgrades);

  const tabs: { id: Tab; label: string; icon: typeof TrendingUp }[] = [
    { id: "equipment", label: "设备", icon: ChefHat },
    { id: "menu", label: "菜单", icon: UtensilsCrossed },
    { id: "store", label: "扩张", icon: Store },
  ];

  return (
    <div className="card-panel flex flex-col max-h-full">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-wood-200">
        <TrendingUp className="w-5 h-5 text-mint-dark" />
        <h3 className="font-display text-xl text-wood-800">升级</h3>
      </div>

      <div className="flex gap-1 mb-3 bg-wood-50 rounded-lg p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-xs font-medium transition-all ${
              tab === t.id
                ? "bg-white text-wood-800 shadow-sm"
                : "text-wood-500 hover:text-wood-700"
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-2 pr-1">
        {tab === "equipment" && (
          <>
            {Object.values(equipment)
              .filter((e) => e.id !== "tables")
              .map((eq) => {
                const level = getEquipmentCurrentLevel(upgrades, eq.id);
                const nextCost = getEquipmentNextCost(upgrades, eq.id);
                const canUpgrade = canUpgradeEquipment(money, upgrades, eq.id);
                return (
                  <div
                    key={eq.id}
                    className="bg-white rounded-lg p-3 border border-wood-100 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{eq.emoji}</span>
                      <div className="flex-1">
                        <div className="font-medium text-wood-800 text-sm">
                          {eq.name} <span className="text-wood-500">Lv.{level}</span>
                        </div>
                        <div className="text-[11px] text-wood-500">{eq.description}</div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex gap-1">
                        {Array.from({ length: eq.levels.length }).map((_, i) => (
                          <div
                            key={i}
                            className={`w-3 h-3 rounded-sm ${
                              i < level ? "bg-warm-orange" : "bg-wood-100"
                            }`}
                          />
                        ))}
                      </div>
                      <button
                        disabled={!canUpgrade}
                        onClick={() => upgradeEquipment(eq.id)}
                        className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-mint text-white hover:bg-mint-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition-all"
                      >
                        {nextCost !== null ? (
                          <>
                            <ChevronUp className="w-3 h-3" />
                            {formatMoney(nextCost)}
                          </>
                        ) : (
                          "满级"
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
          </>
        )}

        {tab === "menu" && (
          <>
            {unlocked.map((id) => {
              const item = menuItems.find((m) => m.id === id);
              if (!item) return null;
              return (
                <div
                  key={id}
                  className="bg-white rounded-lg p-2.5 border border-wood-100 flex items-center gap-2"
                >
                  <span className="text-2xl">{item.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-wood-800 text-sm">{item.name}</div>
                    <div className="text-[11px] text-wood-500">
                      售价 {formatMoney(item.price)} · 成本 {formatMoney(item.foodCost)}
                    </div>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-mint/20 text-mint-dark">
                    已解锁
                  </span>
                </div>
              );
            })}
            {lockedMenu.length === 0 ? (
              <div className="text-center py-4 text-wood-400 text-xs">所有菜品已解锁 🎉</div>
            ) : (
              lockedMenu.map((item) => {
                const canUnlock = canUnlockMenuItem(money, unlocked, item.id);
                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-lg p-2.5 border ${
                      canUnlock ? "border-mint/30" : "border-gray-200"
                    } flex items-center gap-2 transition-all`}
                  >
                    <span className="text-2xl opacity-60">{item.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-wood-700 text-sm">{item.name}</div>
                      <div className="text-[11px] text-wood-500">
                        售价 {formatMoney(item.price)} · 成本 {formatMoney(item.foodCost)}
                      </div>
                    </div>
                    <button
                      disabled={!canUnlock}
                      onClick={() => unlockMenuItem(item.id)}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-warm-orange text-white hover:bg-warm-orangeDark disabled:bg-gray-300 disabled:cursor-not-allowed transition-all"
                    >
                      <Lock className="w-3 h-3" />
                      {formatMoney(item.unlockCost)}
                    </button>
                  </div>
                );
              })
            )}
          </>
        )}

        {tab === "store" && (
          <div className="bg-white rounded-lg p-3 border border-wood-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🏪</span>
              <div className="flex-1">
                <div className="font-medium text-wood-800 text-sm">
                  店面规模 <span className="text-wood-500">Lv.{upgrades.tables}</span>
                </div>
                <div className="text-[11px] text-wood-500">
                  {gridSize.gridWidth}×{gridSize.gridHeight} 网格 · 最多 {gridSize.maxTables} 张桌子
                </div>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-sm ${
                      i < upgrades.tables ? "bg-mint" : "bg-wood-100"
                    }`}
                  />
                ))}
              </div>
              <button
                disabled={!canUpgradeEquipment(money, upgrades, "tables")}
                onClick={() => upgradeEquipment("tables")}
                className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-mint text-white hover:bg-mint-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition-all"
              >
                {getEquipmentNextCost(upgrades, "tables") !== null ? (
                  <>
                    <ChevronUp className="w-3 h-3" />
                    {formatMoney(getEquipmentNextCost(upgrades, "tables")!)}
                  </>
                ) : (
                  "最大"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
