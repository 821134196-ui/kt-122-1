import {
  BASE_TIP_PERCENT,
  BANKRUPTCY_THRESHOLD,
  FOOD_WASTE_PERCENT,
  SATISFACTION_TO_TIP_MULTIPLIER,
} from "./constants";
import type { ActiveEvent, DailyStats, EconomySnapshot, MenuItem, Order, Staff } from "./types";

export function calculateOrderRevenue(
  menuItem: MenuItem,
  satisfaction: number,
  activeEvent: ActiveEvent | null,
): { revenue: number; tip: number; foodCost: number } {
  const priceMult = activeEvent?.effect.priceMultiplier ?? 1;
  const tipMult = activeEvent?.effect.tipMultiplier ?? 1;
  const revenue = menuItem.price * priceMult;
  const tipPercent = BASE_TIP_PERCENT + (satisfaction - 50) * SATISFACTION_TO_TIP_MULTIPLIER;
  const tip = Math.max(0, revenue * Math.max(0, tipPercent) * tipMult);
  return {
    revenue,
    tip,
    foodCost: menuItem.foodCost,
  };
}

export function calculateDailyWages(staff: Staff[]): number {
  return staff.reduce((sum, s) => sum + s.salary, 0);
}

export function calculateDailyWaste(totalFoodCost: number, wasteMultiplier: number): number {
  return totalFoodCost * FOOD_WASTE_PERCENT * wasteMultiplier;
}

export function calculateNetProfit(economy: EconomySnapshot): number {
  const income = economy.dailyRevenue + economy.dailyTips;
  const expenses =
    economy.dailyFoodCost +
    economy.dailyWages +
    economy.dailyRent +
    economy.dailyWaste +
    economy.dailyFines;
  return income - expenses;
}

export function isBankrupt(money: number): boolean {
  return money <= BANKRUPTCY_THRESHOLD;
}

export function updateDailyStats(
  stats: DailyStats,
  served: number,
  angry: number,
  completed: number,
  satisfaction: number,
  repDelta: number,
): DailyStats {
  const newServed = stats.customersServed + served;
  const newAvg =
    newServed > 0
      ? (stats.avgSatisfaction * stats.customersServed + satisfaction * served) / newServed
      : stats.avgSatisfaction;
  return {
    customersServed: newServed,
    customersAngry: stats.customersAngry + angry,
    ordersCompleted: stats.ordersCompleted + completed,
    avgSatisfaction: newAvg,
    reputationDelta: stats.reputationDelta + repDelta,
  };
}

export function createEmptyEconomy(rentPerDay: number): EconomySnapshot {
  return {
    dailyRevenue: 0,
    dailyTips: 0,
    dailyFoodCost: 0,
    dailyWages: 0,
    dailyRent: rentPerDay,
    dailyWaste: 0,
    dailyFines: 0,
    totalProfit: 0,
  };
}

export function createEmptyDailyStats(): DailyStats {
  return {
    customersServed: 0,
    customersAngry: 0,
    ordersCompleted: 0,
    avgSatisfaction: 0,
    reputationDelta: 0,
  };
}
