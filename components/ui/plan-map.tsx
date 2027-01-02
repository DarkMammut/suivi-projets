"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { PointPlan } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n";
import { DrawerPanel } from "./drawer";
import { Card } from "./page";

// Maquette : les points sont gardés dans ce navigateur, et le mode admin n'est pas une sécurité.
const STORAGE_KEY = "plan-points";
const CHANGE_EVENT = "plan-points-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function parsePoints(raw: string | null): PointPlan[] | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return null;
    return value.filter((p) => [p?.operation_id, p?.x, p?.y].every(Number.isFinite));
  } catch {
    return null;
  }
}

export type PlanOperation = { id: number; title: string; cost: string; shortCost: string; href: string };

type Position = { x: number; y: number };
type Draft = Position & { previousId: number | null };

type Props = {
  image: StaticImageData;
  operations: PlanOperation[];
  defaultPoints: PointPlan[];
  labels: Dictionary["plan"];
  common: Dictionary["common"];
};

export function PlanMap({ image, operations, defaultPoints, labels, common }: Props) {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(STORAGE_KEY), () => null);
  const points = useMemo(() => parsePoints(raw) ?? defaultPoints, [raw, defaultPoints]);
  const [admin, setAdmin] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [movingId, setMovingId] = useState<number | null>(null);

  const find = (id: number | null) => operations.find((o) => o.id === id);
  const selected = find(selectedId);

  function save(next: PointPlan[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  function place(operationId: number, { x, y }: Position, previousId: number | null) {
    const others = points.filter((p) => p.operation_id !== operationId && p.operation_id !== previousId);
    save([...others, { operation_id: operationId, x, y }]);
    setSelectedId(operationId);
  }

  function clickPlan(event: React.MouseEvent<HTMLDivElement>) {
    if (!admin) return;
    const box = event.currentTarget.getBoundingClientRect();
    const percent = (value: number) => Math.round(Math.min(100, Math.max(0, value * 100)) * 100) / 100;
    const position = {
      x: percent((event.clientX - box.left) / box.width),
      y: percent((event.clientY - box.top) / box.height),
    };
    if (movingId !== null) {
      place(movingId, position, movingId);
      setMovingId(null);
    } else {
      setDraft({ ...position, previousId: null });
    }
  }

  function toggleAdmin() {
    setAdmin(!admin);
    setMovingId(null);
    setDraft(null);
  }

  const firstFree = operations.find((o) => !points.some((p) => p.operation_id === o.id));

  return (
    <Card
      title={labels.heading}
      actions={
        <button type="button" className={admin ? "button" : "button-secondary"} aria-pressed={admin} onClick={toggleAdmin}>
          {admin ? labels.done : labels.editPlan}
        </button>
      }
    >
      {admin && (
        <p className="notice" role="status">
          {movingId !== null ? labels.moveHelp : labels.adminHelp}
        </p>
      )}
      <div className={`relative overflow-hidden rounded-lg border border-line ${admin ? "cursor-crosshair" : ""}`} onClick={clickPlan}>
        <Image className="block h-auto w-full select-none" src={image} alt={labels.alt} loading="eager" unoptimized />
        {points.map((point) => {
          const operation = find(point.operation_id);
          if (!operation) return null;
          const active = operation.id === selectedId || operation.id === movingId;
          return (
            <button
              key={operation.id}
              type="button"
              className="group absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
              aria-label={`${operation.title} : ${operation.cost}`}
              aria-pressed={active}
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(operation.id);
                setMovingId(null);
                if (admin) setDraft({ x: point.x, y: point.y, previousId: operation.id });
              }}
            >
              <span aria-hidden="true" className={`absolute inset-1 rounded-full border-2 border-white shadow-md group-hover:scale-125 ${active ? "bg-red-600" : "bg-brand-dark"}`} />
              <span aria-hidden="true" className="absolute bottom-full left-1/2 -translate-x-1/2 rounded-md bg-ink px-1.5 py-0.5 text-xs font-bold whitespace-nowrap text-white">
                {operation.shortCost}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 text-sm" aria-live="polite">
        {selected && points.some((p) => p.operation_id === selected.id) ? (
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <strong>{selected.title}</strong>
            <span>
              {labels.cost} : <strong className="tabular-nums">{selected.cost}</strong>
            </span>
            <Link className="link" href={selected.href}>{labels.viewProjects}</Link>
          </p>
        ) : (
          <p className="text-muted">{points.length ? labels.hint : labels.empty}</p>
        )}
      </div>

      {draft && (
        <DrawerPanel
          title={draft.previousId === null ? labels.addPoint : labels.editPoint}
          closeLabel={common.close}
          onClose={() => setDraft(null)}
        >
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              place(Number(new FormData(event.currentTarget).get("operation")), draft, draft.previousId);
              setDraft(null);
            }}
          >
            <p className="notice">{labels.localOnly}</p>
            <label className="flex flex-col gap-1 text-sm font-bold">
              {common.operation}
              <select className="field" name="operation" defaultValue={draft.previousId ?? firstFree?.id}>
                {operations.map((operation) => (
                  <option key={operation.id} value={operation.id}>
                    {operation.title} — {operation.cost}
                    {operation.id !== draft.previousId && points.some((p) => p.operation_id === operation.id) ? ` (${labels.alreadyPlaced})` : ""}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="button">{draft.previousId === null ? common.add : common.save}</button>
              {draft.previousId !== null && (
                <>
                  <button
                    type="button"
                    className="button-secondary"
                    onClick={() => {
                      setMovingId(draft.previousId);
                      setDraft(null);
                    }}
                  >
                    {labels.move}
                  </button>
                  <button
                    type="button"
                    className="button-secondary"
                    onClick={() => {
                      save(points.filter((p) => p.operation_id !== draft.previousId));
                      setDraft(null);
                    }}
                  >
                    {labels.remove}
                  </button>
                </>
              )}
            </div>
          </form>
        </DrawerPanel>
      )}
    </Card>
  );
}
