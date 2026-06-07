import { useGameStore } from "@/store/useGameStore";
import { useGameLoop } from "@/hooks/useGameLoop";
import { HUD } from "@/components/HUD";
import { ControlBar } from "@/components/ControlBar";
import { GameCanvas } from "@/components/GameCanvas";
import { OrderPanel } from "@/components/OrderPanel";
import { StaffPanel } from "@/components/StaffPanel";
import { UpgradePanel } from "@/components/UpgradePanel";
import { DailyReport } from "@/components/DailyReport";

export function GamePage() {
  useGameLoop();
  const isDayEnded = useGameStore((s) => s.isDayEnded);
  const isBankrupt = useGameStore((s) => s.isBankrupt);

  if (isDayEnded || isBankrupt) {
    return <DailyReport />;
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="shrink-0 border-b border-wood-200/60 bg-white/40 backdrop-blur-sm">
        <HUD />
      </div>

      <div className="flex-1 flex overflow-hidden min-h-0">
        <div className="hidden lg:flex flex-col w-64 shrink-0 gap-3 p-3 overflow-y-auto scrollbar-thin border-r border-wood-200/60 bg-white/30">
          <div className="flex-1 min-h-0">
            <OrderPanel />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-4 overflow-auto min-w-0 bg-gradient-to-b from-warm-cream/30 to-orange-50/30">
          <GameCanvas />
        </div>

        <div className="hidden xl:flex flex-col w-72 shrink-0 gap-3 p-3 overflow-y-auto scrollbar-thin border-l border-wood-200/60 bg-white/30">
          <div className="flex-1 min-h-[45%]">
            <StaffPanel />
          </div>
          <div className="flex-1 min-h-[45%]">
            <UpgradePanel />
          </div>
        </div>
      </div>

      <div className="lg:hidden grid grid-cols-2 gap-2 p-2 border-t border-wood-200/60 bg-white/40 max-h-52 overflow-y-auto scrollbar-thin">
        <div className="max-h-48 overflow-hidden">
          <OrderPanel />
        </div>
        <div className="max-h-48 overflow-hidden">
          <StaffPanel />
        </div>
      </div>

      <div className="shrink-0">
        <ControlBar />
      </div>
    </div>
  );
}
