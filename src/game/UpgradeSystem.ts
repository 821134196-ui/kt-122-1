import equipmentData from "../data/equipment.json";
import menuItemsData from "../data/menuItems.json";
import type { Furniture, Layout, MenuItem } from "./types";

export interface EquipmentLevelData {
  level: number;
  upgradeCost: number;
  cookSpeedMultiplier?: number;
  wasteMultiplier?: number;
  gridWidth?: number;
  gridHeight?: number;
  maxTables?: number;
}

export interface EquipmentData {
  id: string;
  name: string;
  emoji: string;
  description: string;
  levels: EquipmentLevelData[];
}

const typedEquipment = equipmentData as Record<string, EquipmentData>;
const typedMenuItems = menuItemsData as MenuItem[];

export function getAllEquipment(): Record<string, EquipmentData> {
  return typedEquipment;
}

export function getEquipmentData(id: string): EquipmentData | null {
  return typedEquipment[id] ?? null;
}

export function getEquipmentCurrentLevel(
  equipmentUpgrades: Record<string, number>,
  equipmentId: string,
): number {
  return equipmentUpgrades[equipmentId] ?? 1;
}

export function getEquipmentNextCost(
  equipmentUpgrades: Record<string, number>,
  equipmentId: string,
): number | null {
  const data = getEquipmentData(equipmentId);
  if (!data) return null;
  const currentLevel = getEquipmentCurrentLevel(equipmentUpgrades, equipmentId);
  const nextLevel = data.levels.find((l) => l.level === currentLevel + 1);
  return nextLevel?.upgradeCost ?? null;
}

export function canUpgradeEquipment(
  money: number,
  equipmentUpgrades: Record<string, number>,
  equipmentId: string,
): boolean {
  const nextCost = getEquipmentNextCost(equipmentUpgrades, equipmentId);
  return nextCost !== null && money >= nextCost;
}

export function applyEquipmentUpgrade(
  equipmentUpgrades: Record<string, number>,
  equipmentId: string,
): Record<string, number> {
  const current = getEquipmentCurrentLevel(equipmentUpgrades, equipmentId);
  return {
    ...equipmentUpgrades,
    [equipmentId]: current + 1,
  };
}

export function getCookSpeedMultiplier(equipmentUpgrades: Record<string, number>): number {
  const level = getEquipmentCurrentLevel(equipmentUpgrades, "stove");
  const data = getEquipmentData("stove");
  const levelData = data?.levels.find((l) => l.level === level);
  return levelData?.cookSpeedMultiplier ?? 1;
}

export function getWasteMultiplier(equipmentUpgrades: Record<string, number>): number {
  const level = getEquipmentCurrentLevel(equipmentUpgrades, "fridge");
  const data = getEquipmentData("fridge");
  const levelData = data?.levels.find((l) => l.level === level);
  return levelData?.wasteMultiplier ?? 1;
}

export function getGridSize(equipmentUpgrades: Record<string, number>): {
  gridWidth: number;
  gridHeight: number;
  maxTables: number;
} {
  const level = getEquipmentCurrentLevel(equipmentUpgrades, "tables");
  const data = getEquipmentData("tables");
  const levelData = data?.levels.find((l) => l.level === level);
  return {
    gridWidth: levelData?.gridWidth ?? 10,
    gridHeight: levelData?.gridHeight ?? 6,
    maxTables: levelData?.maxTables ?? 4,
  };
}

export function getAllMenuItems(): MenuItem[] {
  return typedMenuItems;
}

export function getLockedMenuItems(unlocked: string[]): MenuItem[] {
  return typedMenuItems.filter((m) => !unlocked.includes(m.id));
}

export function canUnlockMenuItem(
  money: number,
  unlocked: string[],
  menuItemId: string,
): boolean {
  const item = typedMenuItems.find((m) => m.id === menuItemId);
  if (!item) return false;
  if (unlocked.includes(menuItemId)) return false;
  return money >= item.unlockCost;
}

export function adjustLayoutForGridSize(layout: Layout, gridWidth: number, gridHeight: number): Layout {
  const validFurniture: Furniture[] = layout.furniture.filter(
    (f) => f.gridX < gridWidth && f.gridY < gridHeight,
  );
  return {
    ...layout,
    gridWidth,
    gridHeight,
    furniture: validFurniture,
  };
}
