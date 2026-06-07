export type CustomerState =
  | "entering"
  | "finding_seat"
  | "seated"
  | "ordering"
  | "waiting_food"
  | "eating"
  | "waiting_checkout"
  | "leaving_happy"
  | "leaving_angry"
  | "gone";

export type StaffRole = "chef" | "waiter";
export type StaffState = "idle" | "moving" | "working";

export type OrderStatus =
  | "pending"
  | "cooking"
  | "ready"
  | "served"
  | "paid"
  | "completed";

export type FurnitureType = "table" | "chair" | "stove" | "counter" | "register";

export interface Vec2 {
  x: number;
  y: number;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  foodCost: number;
  cookTime: number;
  unlockCost: number;
  emoji: string;
}

export interface Furniture {
  id: string;
  type: FurnitureType;
  gridX: number;
  gridY: number;
  level: number;
}

export interface Layout {
  gridWidth: number;
  gridHeight: number;
  furniture: Furniture[];
}

export interface Customer {
  id: string;
  name: string;
  state: CustomerState;
  patience: number;
  maxPatience: number;
  tableId: string | null;
  satisfaction: number;
  position: Vec2;
  targetPosition: Vec2 | null;
  orderId: string | null;
  spawnTime: number;
  emoji: string;
  progress: number;
}

export interface StaffSkill {
  speed: number;
  quality: number;
}

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
  level: number;
  skill: StaffSkill;
  salary: number;
  avatar: string;
  state: StaffState;
  currentTaskId: string | null;
  position: Vec2;
  targetPosition: Vec2 | null;
  progress: number;
}

export interface Order {
  id: string;
  customerId: string;
  menuItemId: string;
  status: OrderStatus;
  progress: number;
  assignedChefId: string | null;
  assignedWaiterId: string | null;
  createdAt: number;
  tableId: string | null;
}

export interface EconomySnapshot {
  dailyRevenue: number;
  dailyTips: number;
  dailyFoodCost: number;
  dailyWages: number;
  dailyRent: number;
  dailyWaste: number;
  dailyFines: number;
  totalProfit: number;
}

export interface DailyStats {
  customersServed: number;
  customersAngry: number;
  ordersCompleted: number;
  avgSatisfaction: number;
  reputationDelta: number;
}

export interface EventEffect {
  customerSpawnRateMultiplier?: number;
  maxPatienceMultiplier?: number;
  satisfactionMultiplier?: number;
  reputationBonus?: number;
  angryCustomerFine?: number;
  priceMultiplier?: number;
  tipMultiplier?: number;
  cookSpeedMultiplier?: number;
}

export interface GameEvent {
  id: string;
  type: string;
  name: string;
  description: string;
  duration: number;
  probability: number;
  effect: EventEffect;
  remainingTime?: number;
}

export interface ActiveEvent extends GameEvent {
  remainingTime: number;
}

export interface GameState {
  day: number;
  timeOfDay: number;
  money: number;
  reputation: number;
  isPaused: boolean;
  isEditMode: boolean;
  speedMultiplier: number;
  isBankrupt: boolean;
  isDayEnded: boolean;
  layout: Layout;
  economy: EconomySnapshot;
  customers: Customer[];
  staff: Staff[];
  orders: Order[];
  unlockedMenuItems: string[];
  equipmentUpgrades: Record<string, number>;
  dailyStats: DailyStats;
  activeEvent: ActiveEvent | null;
  rentPerDay: number;
  lastCustomerSpawnTime: number;
}

export interface GameStoreActions {
  startNewGame: () => void;
  loadGame: (state: GameState) => boolean;
  tick: (deltaTime: number) => void;
  togglePause: () => void;
  setSpeed: (speed: number) => void;
  toggleEditMode: () => void;
  placeFurniture: (type: FurnitureType, gridX: number, gridY: number) => boolean;
  removeFurniture: (id: string) => boolean;
  endDay: () => void;
  startNextDay: () => void;
  hireStaff: (staffId: string) => boolean;
  fireStaff: (staffId: string) => void;
  upgradeEquipment: (equipmentId: string) => boolean;
  unlockMenuItem: (menuItemId: string) => boolean;
  resetDailyEconomy: () => void;
}

export type GameStore = GameState & GameStoreActions;
