"use client";
import { useEffect, useState, type RefObject } from "react";
import { fitModeActive, useFitLimit } from "@/lib/use-fit-limit";

/**
 * Client-side pagination for lists the API returns whole (no page/limit support).
 * Shows as many items as fit the panel they sit in (see useFitLimit) and pages through the rest.
 * Pass a ref that sits on the element wrapping the items; each item needs `data-fit-item`
 * (or pass `itemSelector`). On small screens it shows `fallback` items per page.
 */
export function useFitSlice<T>(ref: RefObject<HTMLElement | null>, items: T[], options: { fallback?: number; itemSelector?: string; cacheKey?: string; min?: number } = {}) {
  const [page, setPage] = useState(1);
  const limit = useFitLimit(ref, { fallback: options.fallback ?? 8, min: options.min ?? 2, itemSelector: options.itemSelector, page, setPage, cacheKey: options.cacheKey });
  const pages = Math.max(1, Math.ceil(items.length / limit));
  const current = Math.min(page, pages);
  return { visible: items.slice((current - 1) * limit, current * limit), page: current, pages, setPage, total: items.length };
}

/**
 * For a grid of cards above other content: in fit mode shows `rows` rows of cards, as many per row as fit
 * the grid's width at `minWidth` px per card, and pages through the rest. Below fit mode it shows everything.
 * Deterministic (width based), so it never competes with fitted lists further down the page.
 * Usage: `const [grid, setGrid] = useState<HTMLDivElement | null>(null); const row = useRowSlice(grid, items);`
 * then `<div ref={setGrid} style={row.gridStyle}>`.
 */
export function useRowSlice<T>(element: HTMLElement | null, items: T[], { minWidth = 170, gap = 12, rows = 1 }: { minWidth?: number; gap?: number; rows?: number } = {}) {
  // `element` comes from a callback ref (useState setter): the grid often mounts only after its data loads.
  const [perRow, setPerRow] = useState(0);
  const [page, setPage] = useState(1);
  useEffect(() => {
    if (!element) return;
    const update = () => setPerRow(fitModeActive() ? Math.max(1, Math.floor((element.clientWidth + gap) / (minWidth + gap))) : 0);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    return () => { observer.disconnect(); window.removeEventListener("resize", update); };
  }, [element, gap, minWidth]);
  const size = perRow * rows || items.length || 1;
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pages);
  return { visible: items.slice((current - 1) * size, current * size), page: current, pages, setPage, total: items.length,
    /** Fixed column count for the grid, so a short last page keeps the same card size. */
    gridStyle: perRow ? { gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))` } : undefined };
}

/** Pager for useFitSlice; renders nothing when everything fits on one page. */
export function FitPager({ page, pages, setPage, total, noun = "items" }: { page: number; pages: number; setPage: (page: number) => void; total: number; noun?: string }) {
  if (pages <= 1) return null;
  return <div className="kr-pagination fit-pager"><span>Page {page} of {pages} · {total} {noun}</span><button type="button" className="nv-button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><button type="button" className="nv-button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></div>;
}
