import { CELL_SIZE, CUSTOMER_BASE_MAX_PATIENCE } from "./constants";
import { clamp, distance, generateId, gridToWorld, moveTowards, pickRandom, randomCustomerEmoji, randomCustomerName, randFloat } from "../utils/helpers";
import type { ActiveEvent, Customer, CustomerState, Furniture, Layout, MenuItem, Vec2 } from "./types";

function getSpawnPosition(layout: Layout): Vec2 {
  return {
    x: -20,
    y: (layout.gridHeight * CELL_SIZE) / 2,
  };
}

function getExitPosition(layout: Layout): Vec2 {
  return {
    x: -20,
    y: (layout.gridHeight * CELL_SIZE) / 2,
  };
}

function findAvailableTable(customers: Customer[], layout: Layout): Furniture | null {
  const occupiedTableIds = new Set(
    customers.filter((c) => c.tableId && c.state !== "gone" && c.state !== "leaving_happy" && c.state !== "leaving_angry").map((c) => c.tableId),
  );
  const tables = layout.furniture.filter((f) => f.type === "table");
  const available = tables.filter((t) => !occupiedTableIds.has(t.id));
  return available.length > 0 ? pickRandom(available) : null;
}

export function createCustomer(layout: Layout, activeEvent: ActiveEvent | null): Customer {
  const patienceMult = activeEvent?.effect.maxPatienceMultiplier ?? 1;
  const maxPatience = CUSTOMER_BASE_MAX_PATIENCE * patienceMult * randFloat(0.8, 1.2);
  return {
    id: generateId("cust"),
    name: randomCustomerName(),
    state: "entering",
    patience: maxPatience,
    maxPatience,
    tableId: null,
    satisfaction: 80,
    position: getSpawnPosition(layout),
    targetPosition: null,
    orderId: null,
    spawnTime: 0,
    emoji: randomCustomerEmoji(),
    progress: 0,
  };
}

export function selectRandomMenuItem(unlockedMenuItems: string[], menuItems: MenuItem[]): string {
  const available = menuItems.filter((m) => unlockedMenuItems.includes(m.id));
  const weighted: string[] = [];
  available.forEach((m) => {
    const weight = Math.max(1, Math.floor(100 / Math.max(1, m.price)));
    for (let i = 0; i < weight; i++) weighted.push(m.id);
  });
  return weighted.length > 0 ? pickRandom(weighted) : available[0]?.id ?? "";
}

export function updateCustomer(
  customer: Customer,
  dt: number,
  layout: Layout,
  allCustomers: Customer[],
  ordersMap: Map<string, { status: string; progress: number }>,
  activeEvent: ActiveEvent | null,
): { customer: Customer; shouldCreateOrder: boolean; shouldLeaveAngry: boolean; shouldLeaveHappy: boolean } {
  let shouldCreateOrder = false;
  let shouldLeaveAngry = false;
  let shouldLeaveHappy = false;
  const speed = 60;
  const c = { ...customer };

  if (c.targetPosition) {
    c.position = moveTowards(c.position, c.targetPosition, speed, dt);
    if (distance(c.position, c.targetPosition) < 2) {
      c.position = { ...c.targetPosition };
      c.targetPosition = null;
    }
  }

  switch (c.state) {
    case "entering":
      if (!c.targetPosition) {
        const table = findAvailableTable(allCustomers, layout);
        if (table) {
          c.tableId = table.id;
          c.targetPosition = gridToWorld(table.gridX, table.gridY, CELL_SIZE);
          c.state = "finding_seat";
        } else {
          c.targetPosition = getExitPosition(layout);
          c.state = "leaving_angry";
          c.satisfaction = 30;
        }
      }
      break;

    case "finding_seat":
      if (!c.targetPosition) {
        c.state = "seated";
      }
      break;

    case "seated":
      if (!c.targetPosition) {
        c.state = "ordering";
        shouldCreateOrder = true;
      }
      break;

    case "ordering":
      c.state = "waiting_food";
      break;

    case "waiting_food": {
      const order = c.orderId ? ordersMap.get(c.orderId) : null;
      if (order && order.status === "served") {
        c.state = "eating";
        c.progress = 0;
      }
      c.patience = clamp(c.patience - dt * 4, 0, c.maxPatience);
      if (c.patience <= 0) {
        shouldLeaveAngry = true;
        c.state = "leaving_angry";
        c.satisfaction = 10;
        c.targetPosition = getExitPosition(layout);
      }
      break;
    }

    case "eating": {
      c.progress = (c.progress ?? 0) + dt;
      if (c.progress >= 8) {
        c.state = "waiting_checkout";
      }
      break;
    }

    case "waiting_checkout": {
      const order = c.orderId ? ordersMap.get(c.orderId) : null;
      if (order && order.status === "paid") {
        c.state = "leaving_happy";
        shouldLeaveHappy = true;
        c.targetPosition = getExitPosition(layout);
      }
      c.patience = clamp(c.patience - dt * 2, 0, c.maxPatience);
      if (c.patience <= 0) {
        shouldLeaveAngry = true;
        c.state = "leaving_angry";
        c.targetPosition = getExitPosition(layout);
      }
      break;
    }

    case "leaving_happy":
    case "leaving_angry":
      if (!c.targetPosition) {
        c.targetPosition = getExitPosition(layout);
      }
      if (c.position.x <= -10) {
        c.state = "gone";
      }
      break;
  }

  const satMult = activeEvent?.effect.satisfactionMultiplier ?? 1;
  if (c.state === "waiting_food" || c.state === "seated") {
    c.satisfaction = clamp(c.satisfaction * satMult, 0, 100);
  }

  return { customer: c, shouldCreateOrder, shouldLeaveAngry, shouldLeaveHappy };
}
