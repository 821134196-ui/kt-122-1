import { useCallback } from "react";
import { SAVE_KEY } from "@/game/constants";
import { useGameStore } from "@/store/useGameStore";
import type { GameState } from "@/game/types";

const TRANSIENT_KEYS = new Set<string>([]);

export function useSaveSystem() {
  const gameState = useGameStore((s) => s as GameState);
  const loadGame = useGameStore((s) => s.loadGame);
  const startNewGame = useGameStore((s) => s.startNewGame);

  const serialize = useCallback((state: GameState): string => {
    const serializable: Partial<GameState> = { ...state };
    TRANSIENT_KEYS.forEach((k) => {
      delete (serializable as any)[k];
    });
    return JSON.stringify(serializable);
  }, []);

  const deserialize = useCallback((json: string): GameState | null => {
    try {
      return JSON.parse(json) as GameState;
    } catch {
      return null;
    }
  }, []);

  const saveGame = useCallback(() => {
    try {
      const data = serialize(gameState);
      localStorage.setItem(SAVE_KEY, data);
      return true;
    } catch {
      return false;
    }
  }, [gameState, serialize]);

  const loadSavedGame = useCallback((): boolean => {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const state = deserialize(raw);
    if (!state) return false;
    return loadGame(state);
  }, [deserialize, loadGame]);

  const hasSave = useCallback((): boolean => {
    return !!localStorage.getItem(SAVE_KEY);
  }, []);

  const deleteSave = useCallback(() => {
    localStorage.removeItem(SAVE_KEY);
    startNewGame();
  }, [startNewGame]);

  return { saveGame, loadSavedGame, hasSave, deleteSave };
}
