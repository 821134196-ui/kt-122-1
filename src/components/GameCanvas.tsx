import { useEffect, useRef, useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { CELL_SIZE } from "@/game/constants";
import { worldToGrid } from "@/utils/helpers";
import type { FurnitureType } from "@/game/types";
import { getAllMenuItems } from "@/game/UpgradeSystem";

const allMenuItems = getAllMenuItems();

const FURNITURE_EMOJI: Record<FurnitureType, string> = {
  table: "🪑",
  chair: "🪑",
  stove: "🔥",
  counter: "🧊",
  register: "💰",
};

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useGameStore();
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);
  const [selectedFurniture, setSelectedFurniture] = useState<FurnitureType | null>("table");
  const animTime = useRef(0);

  const layout = state.layout;
  const canvasWidth = layout.gridWidth * CELL_SIZE;
  const canvasHeight = layout.gridHeight * CELL_SIZE;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number;

    const draw = (time: number) => {
      animTime.current = time / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#FFF3E0";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "rgba(141, 110, 99, 0.15)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= layout.gridWidth; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL_SIZE, 0);
        ctx.lineTo(x * CELL_SIZE, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y <= layout.gridHeight; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL_SIZE);
        ctx.lineTo(canvas.width, y * CELL_SIZE);
        ctx.stroke();
      }

      if (state.isEditMode && hoveredCell && selectedFurniture) {
        const isOccupied = layout.furniture.some(
          (f) => f.gridX === hoveredCell.x && f.gridY === hoveredCell.y,
        );
        ctx.fillStyle = isOccupied ? "rgba(229, 115, 115, 0.35)" : "rgba(129, 199, 132, 0.35)";
        ctx.fillRect(
          hoveredCell.x * CELL_SIZE,
          hoveredCell.y * CELL_SIZE,
          CELL_SIZE,
          CELL_SIZE,
        );
        ctx.strokeStyle = isOccupied ? "#E57373" : "#81C784";
        ctx.lineWidth = 2;
        ctx.strokeRect(
          hoveredCell.x * CELL_SIZE + 1,
          hoveredCell.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2,
        );
      }

      ctx.font = `${CELL_SIZE * 0.6}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      layout.furniture.forEach((f) => {
        const cx = f.gridX * CELL_SIZE + CELL_SIZE / 2;
        const cy = f.gridY * CELL_SIZE + CELL_SIZE / 2;

        if (f.type === "table") {
          ctx.fillStyle = "#8D6E63";
          ctx.beginPath();
          ctx.arc(cx, cy, CELL_SIZE * 0.38, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#6D4C41";
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (f.type === "stove") {
          ctx.fillStyle = "#455A64";
          ctx.fillRect(
            f.gridX * CELL_SIZE + 4,
            f.gridY * CELL_SIZE + 4,
            CELL_SIZE - 8,
            CELL_SIZE - 8,
          );
          const flicker = Math.sin(animTime.current * 8) * 0.1 + 0.9;
          ctx.fillStyle = `rgba(255, 152, 0, ${flicker})`;
          ctx.beginPath();
          ctx.arc(cx, cy, CELL_SIZE * 0.22, 0, Math.PI * 2);
          ctx.fill();
        } else if (f.type === "counter") {
          ctx.fillStyle = "#90A4AE";
          ctx.fillRect(
            f.gridX * CELL_SIZE + 3,
            f.gridY * CELL_SIZE + 8,
            CELL_SIZE - 6,
            CELL_SIZE - 16,
          );
        } else if (f.type === "register") {
          ctx.fillStyle = "#FFCC80";
          ctx.fillRect(
            f.gridX * CELL_SIZE + 6,
            f.gridY * CELL_SIZE + 10,
            CELL_SIZE - 12,
            CELL_SIZE - 20,
          );
        }
        ctx.fillText(FURNITURE_EMOJI[f.type], cx, cy);
      });

      state.orders.forEach((order) => {
        if (order.status === "completed" || order.status === "paid") return;
        const menuItem = allMenuItems.find((m) => m.id === order.menuItemId);
        if (!menuItem) return;
        const table = layout.furniture.find((f) => f.id === order.tableId);
        if (!table) return;
        const cx = table.gridX * CELL_SIZE + CELL_SIZE / 2;
        const cy = table.gridY * CELL_SIZE + 4;

        if (order.status === "served") {
          ctx.font = `${CELL_SIZE * 0.45}px sans-serif`;
          ctx.fillText(menuItem.emoji, cx, cy);
        } else if (order.progress > 0 && order.progress < 100) {
          const barW = CELL_SIZE * 0.7;
          const barH = 5;
          const bx = cx - barW / 2;
          const by = cy - 18;
          ctx.fillStyle = "rgba(0,0,0,0.2)";
          ctx.fillRect(bx, by, barW, barH);
          ctx.fillStyle = order.status === "cooking" ? "#FF8A65" : "#81C784";
          ctx.fillRect(bx, by, barW * (order.progress / 100), barH);
        }
      });

      state.customers.forEach((c) => {
        if (c.state === "gone") return;
        const bob = Math.sin(animTime.current * 4 + c.id.length) * 1.5;
        ctx.font = `${CELL_SIZE * 0.55}px sans-serif`;
        ctx.fillText(c.emoji, c.position.x, c.position.y + bob);

        if (
          c.state === "seated" ||
          c.state === "ordering" ||
          c.state === "waiting_food" ||
          c.state === "waiting_checkout"
        ) {
          const barW = CELL_SIZE * 0.6;
          const barH = 4;
          const bx = c.position.x - barW / 2;
          const by = c.position.y - CELL_SIZE * 0.45;
          const ratio = c.patience / c.maxPatience;
          ctx.fillStyle = "rgba(0,0,0,0.2)";
          ctx.fillRect(bx, by, barW, barH);
          ctx.fillStyle =
            ratio > 0.6 ? "#81C784" : ratio > 0.3 ? "#FFD54F" : "#E57373";
          ctx.fillRect(bx, by, barW * ratio, barH);
        }

        if (c.state === "ordering") {
          ctx.font = `${CELL_SIZE * 0.35}px sans-serif`;
          ctx.fillText("💭", c.position.x + CELL_SIZE * 0.35, c.position.y - CELL_SIZE * 0.3);
        }
      });

      state.staff.forEach((s) => {
        const bob = Math.sin(animTime.current * 5 + s.id.length) * 1;
        ctx.font = `${CELL_SIZE * 0.55}px sans-serif`;
        ctx.fillText(s.avatar, s.position.x, s.position.y + bob);

        if (s.state === "working") {
          const barW = CELL_SIZE * 0.6;
          const barH = 4;
          const bx = s.position.x - barW / 2;
          const by = s.position.y - CELL_SIZE * 0.45;
          ctx.fillStyle = "rgba(0,0,0,0.2)";
          ctx.fillRect(bx, by, barW, barH);
          ctx.fillStyle = "#4FC3F7";
          ctx.fillRect(bx, by, barW * (s.progress / 100), barH);
        }
      });

      ctx.fillStyle = "rgba(255, 138, 101, 0.3)";
      ctx.fillRect(-2, 0, 6, canvas.height);
      ctx.font = "24px sans-serif";
      ctx.fillText("🚪", 15, canvas.height / 2);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [state, layout, hoveredCell, selectedFurniture, canvasWidth, canvasHeight]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!state.isEditMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { gridX, gridY } = worldToGrid(x, y, CELL_SIZE);
    if (selectedFurniture) {
      state.placeFurniture(selectedFurniture, gridX, gridY);
    }
  };

  const handleRightClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!state.isEditMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { gridX, gridY } = worldToGrid(x, y, CELL_SIZE);
    const furniture = layout.furniture.find(
      (f) => f.gridX === gridX && f.gridY === gridY,
    );
    if (furniture) {
      state.removeFurniture(furniture.id);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!state.isEditMode) {
      if (hoveredCell) setHoveredCell(null);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { gridX, gridY } = worldToGrid(x, y, CELL_SIZE);
    if (
      gridX < 0 ||
      gridY < 0 ||
      gridX >= layout.gridWidth ||
      gridY >= layout.gridHeight
    ) {
      setHoveredCell(null);
      return;
    }
    if (
      !hoveredCell ||
      hoveredCell.x !== gridX ||
      hoveredCell.y !== gridY
    ) {
      setHoveredCell({ x: gridX, y: gridY });
    }
  };

  const furnitureOptions: { type: FurnitureType; label: string }[] = [
    { type: "table", label: "🪑 桌子" },
    { type: "stove", label: "🔥 灶台" },
    { type: "counter", label: "🧊 料理台" },
    { type: "register", label: "💰 收银台" },
  ];

  return (
    <div className="flex flex-col items-center gap-3">
      {state.isEditMode && (
        <div className="flex gap-2 flex-wrap justify-center">
          {furnitureOptions.map((opt) => (
            <button
              key={opt.type}
              onClick={() => setSelectedFurniture(opt.type)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedFurniture === opt.type
                  ? "bg-warm-orange text-white shadow-md scale-105"
                  : "bg-white/80 text-wood-700 border border-wood-200 hover:bg-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
          <div className="text-xs text-wood-500 self-center ml-2">
            左键放置 · 右键移除
          </div>
        </div>
      )}
      <div className="relative rounded-2xl shadow-card overflow-hidden border-4 border-wood-600">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          onClick={handleClick}
          onContextMenu={handleRightClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredCell(null)}
          className="block cursor-pointer"
          style={{ imageRendering: "crisp-edges" }}
        />
        {state.isPaused && !state.isEditMode && !state.isDayEnded && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="text-white font-display text-5xl drop-shadow-lg animate-pulse-soft">
              ⏸ 已暂停
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
