import { useGameStore } from "@/store/useGameStore";
import { getAllMenuItems } from "@/game/UpgradeSystem";
import { ClipboardList, Clock } from "lucide-react";

const allMenuItems = getAllMenuItems();

const STATUS_LABEL: Record<string, string> = {
  pending: "⌛ 等待中",
  cooking: "🔥 烹饪中",
  ready: "🍽️ 待上菜",
  served: "😋 用餐中",
  paid: "💵 已结账",
  completed: "✅ 完成",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-gray-100 text-gray-600",
  cooking: "bg-orange-100 text-orange-700",
  ready: "bg-green-100 text-green-700",
  served: "bg-blue-100 text-blue-700",
  paid: "bg-purple-100 text-purple-700",
  completed: "bg-wood-100 text-wood-600",
};

export function OrderPanel() {
  const orders = useGameStore((s) => s.orders);
  const customers = useGameStore((s) => s.customers);

  const activeOrders = orders.filter((o) => o.status !== "completed");

  return (
    <div className="card-panel flex flex-col max-h-full">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-wood-200">
        <ClipboardList className="w-5 h-5 text-warm-orange" />
        <h3 className="font-display text-xl text-wood-800">当前订单</h3>
        <span className="ml-auto bg-warm-orange/10 text-warm-orangeDark text-sm px-2 py-0.5 rounded-full font-bold">
          {activeOrders.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-2 pr-1">
        {activeOrders.length === 0 ? (
          <div className="text-center py-8 text-wood-400 text-sm">
            <Clock className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>暂无订单</p>
          </div>
        ) : (
          activeOrders.map((order) => {
            const menuItem = allMenuItems.find((m) => m.id === order.menuItemId);
            const customer = customers.find((c) => c.id === order.customerId);
            return (
              <div
                key={order.id}
                className="bg-white rounded-lg p-3 border border-wood-100 hover:shadow-sm transition-all animate-fade-in"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">{menuItem?.emoji ?? "🍽️"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-wood-800 truncate">
                      {menuItem?.name ?? "未知菜品"}
                    </div>
                    <div className="text-xs text-wood-500">
                      {customer?.name ?? "顾客"} · ¥{menuItem?.price ?? 0}
                    </div>
                  </div>
                </div>

                <div className="w-full bg-wood-100 rounded-full h-1.5 mb-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      order.progress >= 100
                        ? "bg-mint"
                        : order.status === "cooking"
                          ? "bg-warm-orange"
                          : "bg-wood-400"
                    }`}
                    style={{ width: `${Math.min(100, order.progress)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[order.status] ?? ""}`}
                  >
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                  <span className="text-xs text-wood-400">
                    {order.progress.toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
