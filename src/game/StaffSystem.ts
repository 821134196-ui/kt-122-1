import staffPoolData from "../data/staffPool.json";
import { CELL_SIZE } from "./constants";
import { distance, gridToWorld, moveTowards } from "../utils/helpers";
import type { Order, Staff, Vec2 } from "./types";

interface StaffPoolEntry {
  id: string;
  name: string;
  role: "chef" | "waiter";
  level: number;
  skill: { speed: number; quality: number };
  salary: number;
  avatar: string;
}

const staffPool = staffPoolData as { chefs: StaffPoolEntry[]; waiters: StaffPoolEntry[] };

export function getAvailableStaffForHire(currentStaffIds: string[]): StaffPoolEntry[] {
  const all = [...staffPool.chefs, ...staffPool.waiters];
  return all.filter((s) => !currentStaffIds.includes(s.id));
}

export function getStaffTemplate(id: string): StaffPoolEntry | null {
  const all = [...staffPool.chefs, ...staffPool.waiters];
  return all.find((s) => s.id === id) ?? null;
}

export function createStaffFromTemplate(template: StaffPoolEntry, kitchenPos: Vec2): Staff {
  return {
    id: template.id,
    name: template.name,
    role: template.role,
    level: template.level,
    skill: { ...template.skill },
    salary: template.salary,
    avatar: template.avatar,
    state: "idle",
    currentTaskId: null,
    position: { ...kitchenPos },
    targetPosition: null,
    progress: 0,
  };
}

export function canAffordStaff(money: number, template: StaffPoolEntry): boolean {
  return money >= template.salary * 2;
}

export function findNearestIdleWaiter(staff: Staff[], target: Vec2): Staff | null {
  const idle = staff.filter((s) => s.role === "waiter" && s.state === "idle");
  if (idle.length === 0) return null;
  let best: Staff | null = null;
  let bestDist = Infinity;
  for (const s of idle) {
    const d = distance(s.position, target);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

export function findNearestIdleChef(staff: Staff[]): Staff | null {
  const idle = staff.filter((s) => s.role === "chef" && s.state === "idle");
  return idle[0] ?? null;
}

export function updateStaffMovement(
  staff: Staff,
  dt: number,
  baseSpeed = 100,
): { staff: Staff; reachedTarget: boolean } {
  let reachedTarget = false;
  const s = { ...staff };
  if (s.targetPosition) {
    const speed = baseSpeed * s.skill.speed;
    s.position = moveTowards(s.position, s.targetPosition, speed, dt);
    if (distance(s.position, s.targetPosition) < 3) {
      s.position = { ...s.targetPosition };
      s.targetPosition = null;
      reachedTarget = true;
    }
  }
  return { staff: s, reachedTarget };
}

export function getKitchenPosition(gridX: number, gridY: number): Vec2 {
  return gridToWorld(gridX, gridY, CELL_SIZE);
}

export type StaffAction =
  | { type: "none" }
  | { type: "take_order"; order: Order; customerPos: Vec2; tableId: string }
  | { type: "cook"; order: Order; kitchenPos: Vec2 }
  | { type: "serve"; order: Order; tablePos: Vec2 }
  | { type: "cleanup"; order: Order; tablePos: Vec2 }
  | { type: "collect_payment"; order: Order; tablePos: Vec2 };
