import { create } from "zustand";
import layoutPresets from "../data/layoutPresets.json";
import { BASE_MONEY, BASE_RENT_PER_DAY, BASE_REPUTATION, CELL_SIZE, CUSTOMER_BASE_SPAWN_INTERVAL, DAY_DURATION_SECONDS, REPUTATION_DELTA_ANGRY, REPUTATION_DELTA_HAPPY } from "../game/constants";
import { createCustomer, selectRandomMenuItem, updateCustomer } from "../game/CustomerAI";
import {
  calculateDailyWages,
  calculateDailyWaste,
  calculateNetProfit,
  calculateOrderRevenue,
  createEmptyDailyStats,
  createEmptyEconomy,
  isBankrupt,
  updateDailyStats,
} from "../game/EconomySystem";
import {
  adjustLayoutForGridSize,
  applyEquipmentUpgrade,
  canUnlockMenuItem,
  canUpgradeEquipment,
  getCookSpeedMultiplier,
  getGridSize,
  getWasteMultiplier,
  getAllMenuItems,
  getEquipmentNextCost,
} from "../game/UpgradeSystem";
import {
  canAffordStaff,
  createStaffFromTemplate,
  findNearestIdleChef,
  findNearestIdleWaiter,
  getKitchenPosition,
  getStaffTemplate,
  updateStaffMovement,
} from "../game/StaffSystem";
import { rollDailyEvent, updateActiveEvent } from "../game/EventSystem";
import { clamp, generateId, gridToWorld } from "../utils/helpers";
import type {
  ActiveEvent,
  Customer,
  Furniture,
  FurnitureType,
  GameState,
  GameStore,
  Layout,
  MenuItem,
  Order,
  Staff,
} from "../game/types";

const defaultLayout = (layoutPresets as any).default as Layout;
const allMenuItems = getAllMenuItems();

function createInitialState(): GameState {
  const initialMenuItems = allMenuItems.filter((m) => m.unlockCost === 0).map((m) => m.id);
  const staff = [
    createStaffFromTemplate(
      getStaffTemplate("chef_alex")!,
      getKitchenPosition(8, 2),
    ),
    createStaffFromTemplate(
      getStaffTemplate("waiter_li")!,
      { x: CELL_SIZE * 4, y: CELL_SIZE * 3 },
    ),
  ];
  return {
    day: 1,
    timeOfDay: 0,
    money: BASE_MONEY,
    reputation: BASE_REPUTATION,
    isPaused: true,
    isEditMode: false,
    speedMultiplier: 1,
    isBankrupt: false,
    isDayEnded: false,
    layout: { ...defaultLayout },
    economy: createEmptyEconomy(BASE_RENT_PER_DAY),
    customers: [],
    staff,
    orders: [],
    unlockedMenuItems: initialMenuItems,
    equipmentUpgrades: { stove: 1, fridge: 1, tables: 1 },
    dailyStats: createEmptyDailyStats(),
    activeEvent: null,
    rentPerDay: BASE_RENT_PER_DAY,
    lastCustomerSpawnTime: 0,
  };
}

function getTablePosition(layout: Layout, tableId: string | null) {
  if (!tableId) return { x: 0, y: 0 };
  const table = layout.furniture.find((f) => f.id === tableId);
  if (!table) return { x: 0, y: 0 };
  return gridToWorld(table.gridX, table.gridY, CELL_SIZE);
}

function getKitchenCenterPosition(layout: Layout) {
  const stoves = layout.furniture.filter((f) => f.type === "stove");
  if (stoves.length === 0) return { x: 100, y: 100 };
  const avgX = stoves.reduce((s, f) => s + f.gridX, 0) / stoves.length;
  const avgY = stoves.reduce((s, f) => s + f.gridY, 0) / stoves.length;
  return gridToWorld(avgX, avgY, CELL_SIZE);
}

function getCounterPosition(layout: Layout) {
  const counter = layout.furniture.find((f) => f.type === "counter" || f.type === "register");
  if (!counter) return { x: 50, y: 150 };
  return gridToWorld(counter.gridX, counter.gridY, CELL_SIZE);
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialState(),

  startNewGame: () => {
    set(createInitialState());
  },

  loadGame: (state: GameState) => {
    try {
      set(state);
      return true;
    } catch {
      return false;
    }
  },

  tick: (dt: number) => {
    const state = get();
    if (state.isPaused || state.isBankrupt || state.isDayEnded) return;

    const speed = state.speedMultiplier;
    const realDt = dt * speed;

    let newTimeOfDay = state.timeOfDay + (realDt / DAY_DURATION_SECONDS) * 100;
    let isDayEnded = state.isDayEnded;
    if (newTimeOfDay >= 100) {
      newTimeOfDay = 100;
      isDayEnded = true;
    }

    let activeEvent: ActiveEvent | null = state.activeEvent
      ? updateActiveEvent(state.activeEvent, realDt)
      : null;
    if (!activeEvent && !state.activeEvent && Math.random() < realDt * 0.005) {
      activeEvent = rollDailyEvent();
    }

    let newCustomers: Customer[] = [...state.customers];
    let newOrders: Order[] = [...state.orders];
    let newStaff: Staff[] = [...state.staff];
    let newMoney = state.money;
    let newEconomy = { ...state.economy };
    let newDailyStats = { ...state.dailyStats };
    let newReputation = state.reputation;

    const spawnInterval = CUSTOMER_BASE_SPAWN_INTERVAL / (activeEvent?.effect.customerSpawnRateMultiplier ?? 1);
    let lastSpawn = state.lastCustomerSpawnTime + realDt;
    if (lastSpawn >= spawnInterval && newTimeOfDay < 95) {
      lastSpawn = 0;
      if (newCustomers.filter((c) => c.state !== "gone").length < 15) {
        newCustomers.push(createCustomer(state.layout, activeEvent));
      }
    }

    const ordersMap = new Map<string, { status: string; progress: number }>();
    newOrders.forEach((o) => ordersMap.set(o.id, { status: o.status, progress: o.progress }));

    const customerUpdates: Customer[] = [];
    for (const c of newCustomers) {
      if (c.state === "gone") continue;
      const result = updateCustomer(c, realDt, state.layout, newCustomers, ordersMap, activeEvent);
      customerUpdates.push(result.customer);

      if (result.shouldCreateOrder && !result.customer.orderId) {
        const menuItemId = selectRandomMenuItem(state.unlockedMenuItems, allMenuItems);
        const newOrder: Order = {
          id: generateId("order"),
          customerId: result.customer.id,
          menuItemId,
          status: "pending",
          progress: 0,
          assignedChefId: null,
          assignedWaiterId: null,
          createdAt: state.timeOfDay,
          tableId: result.customer.tableId,
        };
        newOrders.push(newOrder);
        customerUpdates[customerUpdates.length - 1] = {
          ...customerUpdates[customerUpdates.length - 1],
          orderId: newOrder.id,
        };
      }

      if (result.shouldLeaveHappy) {
        const order = newOrders.find((o) => o.customerId === result.customer.id);
        const menuItem = allMenuItems.find((m) => m.id === order?.menuItemId);
        if (order && menuItem && order.status !== "completed") {
          const rev = calculateOrderRevenue(menuItem, result.customer.satisfaction, activeEvent);
          newMoney += rev.revenue + rev.tip;
          newEconomy.dailyRevenue += rev.revenue;
          newEconomy.dailyTips += rev.tip;
          newEconomy.dailyFoodCost += rev.foodCost;
          const orderIdx = newOrders.findIndex((o) => o.id === order.id);
          if (orderIdx >= 0) newOrders[orderIdx] = { ...order, status: "completed" };
          newDailyStats = updateDailyStats(newDailyStats, 1, 0, 1, result.customer.satisfaction, REPUTATION_DELTA_HAPPY);
          newReputation = clamp(newReputation + REPUTATION_DELTA_HAPPY, 0, 100);
          if (activeEvent?.effect.reputationBonus) {
            newReputation = clamp(newReputation + activeEvent.effect.reputationBonus * 0.1, 0, 100);
          }
        }
      }

      if (result.shouldLeaveAngry) {
        const fine = activeEvent?.effect.angryCustomerFine ?? 0;
        newMoney -= fine;
        newEconomy.dailyFines += fine;
        newDailyStats = updateDailyStats(newDailyStats, 0, 1, 0, result.customer.satisfaction, REPUTATION_DELTA_ANGRY);
        newReputation = clamp(newReputation + REPUTATION_DELTA_ANGRY, 0, 100);
      }
    }
    newCustomers = customerUpdates.filter((c) => c.state !== "gone");

    const kitchenPos = getKitchenCenterPosition(state.layout);
    const counterPos = getCounterPosition(state.layout);
    const staffUpdates: Staff[] = [];
    for (let i = 0; i < newStaff.length; i++) {
      let s = { ...newStaff[i] };
      let reachedTarget = false;
      if (s.targetPosition) {
        const moveResult = updateStaffMovement(s, realDt);
        s = moveResult.staff;
        reachedTarget = moveResult.reachedTarget;
      }

      if (s.role === "chef") {
        if (s.state === "idle") {
          const pendingOrder = newOrders.find(
            (o) => o.status === "pending" && !o.assignedChefId,
          );
          if (pendingOrder) {
            s.targetPosition = kitchenPos;
            s.currentTaskId = pendingOrder.id;
            s.state = "moving";
            const orderIdx = newOrders.findIndex((o) => o.id === pendingOrder.id);
            if (orderIdx >= 0) {
              newOrders[orderIdx] = { ...pendingOrder, assignedChefId: s.id, status: "cooking" };
            }
          }
        } else if (s.state === "moving" && reachedTarget) {
          s.state = "working";
          s.progress = 0;
        } else if (s.state === "working") {
          const order = newOrders.find((o) => o.id === s.currentTaskId);
          const menuItem = allMenuItems.find((m) => m.id === order?.menuItemId);
          if (order && menuItem) {
            const cookSpeed = getCookSpeedMultiplier(state.equipmentUpgrades) * s.skill.speed;
            s.progress += (realDt / menuItem.cookTime) * 100 * cookSpeed;
            const orderIdx = newOrders.findIndex((o) => o.id === order.id);
            if (orderIdx >= 0) {
              newOrders[orderIdx] = { ...newOrders[orderIdx], progress: s.progress };
            }
            if (s.progress >= 100) {
              if (orderIdx >= 0) {
                newOrders[orderIdx] = { ...newOrders[orderIdx], status: "ready", progress: 100 };
              }
              s.state = "idle";
              s.currentTaskId = null;
              s.progress = 0;
            }
          } else {
            s.state = "idle";
            s.currentTaskId = null;
          }
        }
      } else if (s.role === "waiter") {
        if (s.state === "idle") {
          const readyOrder = newOrders.find(
            (o) => o.status === "ready" && !o.assignedWaiterId,
          );
          if (readyOrder) {
            s.targetPosition = kitchenPos;
            s.currentTaskId = readyOrder.id;
            s.state = "moving";
            const orderIdx = newOrders.findIndex((o) => o.id === readyOrder.id);
            if (orderIdx >= 0) {
              newOrders[orderIdx] = { ...readyOrder, assignedWaiterId: s.id };
            }
          } else {
            const paidOrder = newOrders.find(
              (o) => o.status === "served" && !o.assignedWaiterId,
            );
            if (paidOrder) {
              const tablePos = getTablePosition(state.layout, paidOrder.tableId);
              s.targetPosition = tablePos;
              s.currentTaskId = paidOrder.id;
              s.state = "moving";
              const orderIdx = newOrders.findIndex((o) => o.id === paidOrder.id);
              if (orderIdx >= 0) {
                newOrders[orderIdx] = { ...paidOrder, assignedWaiterId: s.id };
              }
            } else {
              const seatedCustomer = newCustomers.find(
                (c) => c.state === "ordering" && c.orderId,
              );
              if (seatedCustomer) {
                const tablePos = getTablePosition(state.layout, seatedCustomer.tableId);
                const nearest = findNearestIdleWaiter(newStaff, tablePos);
                if (nearest?.id === s.id) {
                  s.targetPosition = tablePos;
                  s.currentTaskId = seatedCustomer.orderId;
                  s.state = "moving";
                }
              }
            }
          }
        } else if (s.state === "moving" && reachedTarget) {
          const order = newOrders.find((o) => o.id === s.currentTaskId);
          if (order) {
            if (order.status === "ready") {
              const tablePos = getTablePosition(state.layout, order.tableId);
              s.targetPosition = tablePos;
            } else if (order.status === "served") {
              const orderIdx = newOrders.findIndex((o) => o.id === order.id);
              if (orderIdx >= 0) {
                newOrders[orderIdx] = { ...order, status: "paid", assignedWaiterId: null };
              }
              s.state = "idle";
              s.currentTaskId = null;
            } else {
              s.state = "working";
              s.progress = 0;
            }
          } else {
            s.state = "idle";
            s.currentTaskId = null;
          }
        } else if (s.state === "working") {
          s.progress += realDt * 50;
          if (s.progress >= 100) {
            const order = newOrders.find((o) => o.id === s.currentTaskId);
            if (order && order.status === "cooking") {
              const orderIdx = newOrders.findIndex((o) => o.id === order.id);
              if (orderIdx >= 0) {
                newOrders[orderIdx] = { ...order, status: "served", progress: 100, assignedWaiterId: null };
              }
            }
            s.state = "idle";
            s.currentTaskId = null;
            s.progress = 0;
          }
        }
      }
      staffUpdates.push(s);
    }
    newStaff = staffUpdates;

    const bankrupt = isBankrupt(newMoney);

    set({
      timeOfDay: newTimeOfDay,
      customers: newCustomers,
      orders: newOrders,
      staff: newStaff,
      money: newMoney,
      economy: newEconomy,
      dailyStats: newDailyStats,
      reputation: newReputation,
      activeEvent,
      lastCustomerSpawnTime: lastSpawn,
      isDayEnded,
      isBankrupt: bankrupt,
    });
  },

  togglePause: () => {
    set((s) => ({ isPaused: !s.isPaused }));
  },

  setSpeed: (speed: number) => {
    set({ speedMultiplier: clamp(speed, 1, 3) });
  },

  toggleEditMode: () => {
    set((s) => ({ isEditMode: !s.isEditMode, isPaused: true }));
  },

  placeFurniture: (type: FurnitureType, gridX: number, gridY: number) => {
    const state = get();
    const { maxTables } = getGridSize(state.equipmentUpgrades);
    if (
      gridX < 0 ||
      gridY < 0 ||
      gridX >= state.layout.gridWidth ||
      gridY >= state.layout.gridHeight
    ) {
      return false;
    }
    const occupied = state.layout.furniture.some(
      (f) => f.gridX === gridX && f.gridY === gridY,
    );
    if (occupied) return false;
    const currentTables = state.layout.furniture.filter((f) => f.type === "table").length;
    if (type === "table" && currentTables >= maxTables) return false;
    const newFurniture: Furniture = {
      id: generateId(type),
      type,
      gridX,
      gridY,
      level: 1,
    };
    set({
      layout: {
        ...state.layout,
        furniture: [...state.layout.furniture, newFurniture],
      },
    });
    return true;
  },

  removeFurniture: (id: string) => {
    set((s) => ({
      layout: {
        ...s.layout,
        furniture: s.layout.furniture.filter((f) => f.id !== id),
      },
    }));
    return true;
  },

  endDay: () => {
    const state = get();
    const wasteMult = getWasteMultiplier(state.equipmentUpgrades);
    const wages = calculateDailyWages(state.staff);
    const waste = calculateDailyWaste(state.economy.dailyFoodCost, wasteMult);
    const economy = {
      ...state.economy,
      dailyWages: wages,
      dailyWaste: waste,
    };
    const netProfit = calculateNetProfit(economy);
    economy.totalProfit = netProfit;
    const newMoney = state.money - wages - waste;
    const bankrupt = isBankrupt(newMoney);
    set({
      isDayEnded: true,
      isPaused: true,
      economy,
      money: newMoney,
      isBankrupt: bankrupt,
    });
  },

  startNextDay: () => {
    const state = get();
    const { gridWidth, gridHeight } = getGridSize(state.equipmentUpgrades);
    const layout = adjustLayoutForGridSize(state.layout, gridWidth, gridHeight);
    set({
      day: state.day + 1,
      timeOfDay: 0,
      isDayEnded: false,
      isPaused: false,
      customers: [],
      orders: [],
      economy: createEmptyEconomy(state.rentPerDay),
      dailyStats: createEmptyDailyStats(),
      activeEvent: null,
      lastCustomerSpawnTime: 0,
      layout,
      staff: state.staff.map((s) => ({
        ...s,
        state: "idle" as const,
        currentTaskId: null,
        targetPosition: null,
        progress: 0,
      })),
    });
  },

  hireStaff: (staffId: string) => {
    const state = get();
    const template = getStaffTemplate(staffId);
    if (!template) return false;
    if (state.staff.some((s) => s.id === staffId)) return false;
    if (!canAffordStaff(state.money, template)) return false;
    const kitchenPos = getKitchenCenterPosition(state.layout);
    const newStaff = createStaffFromTemplate(template, kitchenPos);
    set({
      staff: [...state.staff, newStaff],
      money: state.money - template.salary,
      economy: {
        ...state.economy,
        dailyWages: state.economy.dailyWages + template.salary,
      },
    });
    return true;
  },

  fireStaff: (staffId: string) => {
    set((s) => ({
      staff: s.staff.filter((st) => st.id !== staffId),
    }));
  },

  upgradeEquipment: (equipmentId: string) => {
    const state = get();
    if (!canUpgradeEquipment(state.money, state.equipmentUpgrades, equipmentId)) {
      return false;
    }
    const cost = getEquipmentNextCost(state.equipmentUpgrades, equipmentId);
    if (cost === null) return false;
    const newUpgrades = applyEquipmentUpgrade(state.equipmentUpgrades, equipmentId);
    const { gridWidth, gridHeight } = getGridSize(newUpgrades);
    const newLayout = adjustLayoutForGridSize(state.layout, gridWidth, gridHeight);
    set({
      equipmentUpgrades: newUpgrades,
      money: state.money - cost,
      layout: newLayout,
    });
    return true;
  },

  unlockMenuItem: (menuItemId: string) => {
    const state = get();
    if (!canUnlockMenuItem(state.money, state.unlockedMenuItems, menuItemId)) return false;
    const item = allMenuItems.find((m) => m.id === menuItemId);
    if (!item) return false;
    set({
      unlockedMenuItems: [...state.unlockedMenuItems, menuItemId],
      money: state.money - item.unlockCost,
    });
    return true;
  },

  resetDailyEconomy: () => {
    set((s) => ({
      economy: createEmptyEconomy(s.rentPerDay),
      dailyStats: createEmptyDailyStats(),
    }));
  },
}));
