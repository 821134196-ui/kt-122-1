import { useEffect, useRef } from "react";
import { useGameStore } from "@/store/useGameStore";

export function useGameLoop() {
  const tick = useGameStore((s) => s.tick);
  const isPaused = useGameStore((s) => s.isPaused);
  const isBankrupt = useGameStore((s) => s.isBankrupt);
  const isDayEnded = useGameStore((s) => s.isDayEnded);

  const lastTimeRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    function loop(time: number) {
      if (lastTimeRef.current === 0) lastTimeRef.current = time;
      const dt = Math.min(0.05, (time - lastTimeRef.current) / 1000);
      lastTimeRef.current = time;

      if (!isPaused && !isBankrupt && !isDayEnded) {
        tick(dt);
      }
      rafRef.current = requestAnimationFrame(loop);
    }

    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [tick, isPaused, isBankrupt, isDayEnded]);
}
