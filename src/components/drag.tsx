import { useCallback, useEffect, useRef, useState } from "react";

export interface DragState {
  itemId: string;
  x: number;
  y: number;
}

export interface DropHit {
  itemId: string;
  target: string | null;
}

export function usePointerDrag(onDrop: (hit: DropHit) => void) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const offsetRef = useRef({ dx: 0, dy: 0 });
  const startRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);
  const onDropRef = useRef(onDrop);
  const idRef = useRef<string | null>(null);

  useEffect(() => {
    onDropRef.current = onDrop;
  }, [onDrop]);

  const begin = useCallback((itemId: string) => (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    offsetRef.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    startRef.current = { x: e.clientX, y: e.clientY };
    movedRef.current = false;
    idRef.current = itemId;
    setDrag({
      itemId,
      x: e.clientX - offsetRef.current.dx,
      y: e.clientY - offsetRef.current.dy,
    });
  }, []);

  useEffect(() => {
    if (!drag) return;
    const move = (e: PointerEvent) => {
      if (
        Math.abs(e.clientX - startRef.current.x) > 8 ||
        Math.abs(e.clientY - startRef.current.y) > 8
      ) {
        movedRef.current = true;
      }
      setDrag({
        itemId: drag.itemId,
        x: e.clientX - offsetRef.current.dx,
        y: e.clientY - offsetRef.current.dy,
      });
    };
    const up = (e: PointerEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const zoneEl = el?.closest("[data-drop-zone]") as HTMLElement | null;
      const target = zoneEl ? (zoneEl.dataset.dropZone ?? null) : null;
      setDrag(null);
      if (idRef.current) onDropRef.current({ itemId: idRef.current, target });
      idRef.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [drag]);

  return { drag, begin, movedRef };
}

export function DragGhost({
  drag,
  render,
}: {
  drag: DragState | null;
  render: (itemId: string) => React.ReactNode;
}) {
  if (!drag) return null;
  return (
    <div
      className="pointer-events-none fixed z-[60] -translate-x-1/2 -translate-y-1/2 drop-shadow-2xl"
      style={{ left: drag.x, top: drag.y }}
    >
      {render(drag.itemId)}
    </div>
  );
}
