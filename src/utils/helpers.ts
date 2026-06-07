import { CUSTOMER_EMOJIS, CUSTOMER_NAMES } from "@/game/constants";
import type { Vec2 } from "@/game/types";

export function generateId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomCustomerName(): string {
  return pickRandom(CUSTOMER_NAMES);
}

export function randomCustomerEmoji(): string {
  return pickRandom(CUSTOMER_EMOJIS);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function distance(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function moveTowards(current: Vec2, target: Vec2, speed: number, dt: number): Vec2 {
  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 0.01) return { ...target };
  const step = Math.min(dist, speed * dt);
  return {
    x: current.x + (dx / dist) * step,
    y: current.y + (dy / dist) * step,
  };
}

export function gridToWorld(gridX: number, gridY: number, cellSize: number): Vec2 {
  return {
    x: gridX * cellSize + cellSize / 2,
    y: gridY * cellSize + cellSize / 2,
  };
}

export function worldToGrid(x: number, y: number, cellSize: number): { gridX: number; gridY: number } {
  return {
    gridX: Math.floor(x / cellSize),
    gridY: Math.floor(y / cellSize),
  };
}

export function formatMoney(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  return `${sign}¥${Math.abs(amount).toFixed(0)}`;
}

export function formatTime(timeOfDayPercent: number): string {
  const startHour = 10;
  const endHour = 22;
  const totalHours = endHour - startHour;
  const totalMinutes = totalHours * 60 * timeOfDayPercent;
  const hours = Math.floor(totalMinutes / 60) + startHour;
  const mins = Math.floor(totalMinutes % 60);
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
}
