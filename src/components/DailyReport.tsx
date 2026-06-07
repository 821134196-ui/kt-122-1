import { useNavigate } from "react-router-dom";
import { FileText, TrendingUp, TrendingDown, Users, Frown, Smile, DollarSign, ShoppingBag, Users2, Home, Leaf, AlertCircle, ArrowRight } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { calculateNetProfit } from "@/game/EconomySystem";
import { formatMoney } from "@/utils/helpers";
import { useSaveSystem } from "@/hooks/useSaveSystem";
import { useEffect } from "react";

export function DailyReport() {
  const navigate = useNavigate();
  const day = useGameStore((s) => s.day);
  const economy = useGameStore((s) => s.economy);
  const dailyStats = useGameStore((s) => s.dailyStats);
  const money = useGameStore((s) => s.money);
  const isBankrupt = useGameStore((s) => s.isBankrupt);
  const reputation = useGameStore((s) => s.reputation);
  const startNextDay = useGameStore((s) => s.startNextDay);
  const { saveGame } = useSaveSystem();

  const netProfit = calculateNetProfit(economy);
  const income = economy.dailyRevenue + economy.dailyTips;
  const expenses =
    economy.dailyFoodCost +
    economy.dailyWages +
    economy.dailyRent +
    economy.dailyWaste +
    economy.dailyFines;

  useEffect(() => {
    saveGame();
  }, [saveGame]);

  const handleNextDay = () => {
    if (isBankrupt) {
      navigate("/");
      return;
    }
    startNextDay();
  };

  const incomeItems = [
    { icon: DollarSign, label: "菜品收入", value: economy.dailyRevenue, color: "text-mint-dark" },
    { icon: Smile, label: "顾客小费", value: economy.dailyTips, color: "text-yellow-600" },
  ];

  const expenseItems = [
    { icon: ShoppingBag, label: "食材成本", value: economy.dailyFoodCost, color: "text-wood-600" },
    { icon: Users2, label: "员工工资", value: economy.dailyWages, color: "text-blue-600" },
    { icon: Home, label: "店面租金", value: economy.dailyRent, color: "text-purple-600" },
    { icon: Leaf, label: "食材损耗", value: economy.dailyWaste, color: "text-amber-700" },
  ];

  if (economy.dailyFines > 0) {
    expenseItems.push({ icon: AlertCircle, label: "罚款", value: economy.dailyFines, color: "text-tomato-dark" });
  }

  return (
    <div className="w-full h-full flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-panel max-w-2xl w-full animate-bounce-in">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <FileText className="w-7 h-7 text-warm-orange" />
            <h2 className="font-display text-3xl text-wood-800">
              第 {day} 天 · 营业报告
            </h2>
          </div>
          {isBankrupt ? (
            <div className="text-tomato-dark font-medium">
              💸 资金耗尽，餐厅倒闭...
            </div>
          ) : (
            <div className="text-wood-500 text-sm">今日营业已结束，查看收支详情</div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-mint/10 rounded-xl p-3 text-center border border-mint/30">
            <div className="text-xs text-mint-dark mb-1 flex items-center justify-center gap-1">
              <Users className="w-3.5 h-3.5" />
              接待顾客
            </div>
            <div className="font-display text-2xl text-mint-dark">
              {dailyStats.customersServed}
            </div>
          </div>
          <div className="bg-tomato/10 rounded-xl p-3 text-center border border-tomato/30">
            <div className="text-xs text-tomato-dark mb-1 flex items-center justify-center gap-1">
              <Frown className="w-3.5 h-3.5" />
              不满顾客
            </div>
            <div className="font-display text-2xl text-tomato-dark">
              {dailyStats.customersAngry}
            </div>
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-200">
            <div className="text-xs text-blue-700 mb-1 flex items-center justify-center gap-1">
              <Smile className="w-3.5 h-3.5" />
              平均满意度
            </div>
            <div className="font-display text-2xl text-blue-700">
              {dailyStats.avgSatisfaction > 0 ? dailyStats.avgSatisfaction.toFixed(0) : "-"}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <div className="flex items-center gap-1 mb-2 text-mint-dark font-medium text-sm">
              <TrendingUp className="w-4 h-4" />
              收入明细
            </div>
            <div className="space-y-1.5">
              {incomeItems.map((item) => (
                <div key={item.label} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-wood-100">
                  <span className="flex items-center gap-1.5 text-sm text-wood-700">
                    <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                    {item.label}
                  </span>
                  <span className="font-medium text-wood-800">{formatMoney(item.value)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between px-3 py-2 bg-mint/10 rounded-lg border border-mint/30 mt-2">
                <span className="font-medium text-mint-dark">总收入</span>
                <span className="font-bold text-mint-dark">{formatMoney(income)}</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1 mb-2 text-tomato-dark font-medium text-sm">
              <TrendingDown className="w-4 h-4" />
              支出明细
            </div>
            <div className="space-y-1.5">
              {expenseItems.map((item) => (
                <div key={item.label} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-wood-100">
                  <span className="flex items-center gap-1.5 text-sm text-wood-700">
                    <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                    {item.label}
                  </span>
                  <span className="font-medium text-wood-800">{formatMoney(item.value)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between px-3 py-2 bg-tomato/10 rounded-lg border border-tomato/30 mt-2">
                <span className="font-medium text-tomato-dark">总支出</span>
                <span className="font-bold text-tomato-dark">{formatMoney(expenses)}</span>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`rounded-xl p-4 mb-5 text-center border-2 ${
            netProfit >= 0
              ? "bg-gradient-to-br from-green-50 to-emerald-100 border-mint"
              : "bg-gradient-to-br from-red-50 to-orange-100 border-tomato"
          }`}
        >
          <div className="text-sm text-wood-600 mb-1">今日净利润</div>
          <div
            className={`font-display text-4xl ${
              netProfit >= 0 ? "text-mint-dark" : "text-tomato-dark"
            }`}
          >
            {netProfit >= 0 ? "+" : ""}
            {formatMoney(netProfit)}
          </div>
          <div className="text-xs text-wood-500 mt-1">
            声望: {reputation.toFixed(0)} · 当前资金: {formatMoney(money)}
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="btn-ghost"
          >
            返回主菜单
          </button>
          <button onClick={handleNextDay} className="btn-primary flex items-center gap-2">
            {isBankrupt ? "游戏结束" : "进入下一天"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
