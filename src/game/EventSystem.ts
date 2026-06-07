import eventsData from "../data/events.json";
import { pickRandom } from "../utils/helpers";
import type { ActiveEvent, GameEvent } from "./types";

const allEvents = eventsData as GameEvent[];

export function rollDailyEvent(): ActiveEvent | null {
  const candidates = allEvents.filter((e) => Math.random() < e.probability);
  if (candidates.length === 0) return null;
  const selected = pickRandom(candidates);
  return {
    ...selected,
    remainingTime: selected.duration,
  };
}

export function updateActiveEvent(event: ActiveEvent, dt: number): ActiveEvent | null {
  const remaining = event.remainingTime - dt;
  if (remaining <= 0) return null;
  return { ...event, remainingTime: remaining };
}

export function getAllEventTemplates(): GameEvent[] {
  return allEvents;
}
