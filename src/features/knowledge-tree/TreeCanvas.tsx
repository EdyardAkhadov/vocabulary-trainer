import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { Leaf } from './model';
import {
  defaultView, grownPoint, hitLeaf, paintTree, prepareTree, projectPoint, sceneScale, treeGrowth,
  type LeafHit,
} from './renderer';

export type TreeHandle = { focus: (leaf: Leaf) => void; zoom: (factor: number) => void; reset: () => void };
const noFresh = new Set<string>();
const clampZoom = (value: number) => Math.min(32, Math.max(1, value));

export const TreeCanvas = forwardRef<TreeHandle, {
  leaves: Leaf[]; fresh?: Set<string>; matches: Set<string>; selected: string | null;
  label: string; onSelect: (leaf: Leaf) => void;
}>(function TreeCanvas({ leaves, fresh = noFresh, matches, selected, label, onSelect }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 300, h: 400 });
  const [view, setView] = useState(defaultView);
  const hits = useRef<LeafHit[]>([]);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragged = useRef(false), travel = useRef(0);
  const animated = useRef(new Set<string>());
  const prepared = useMemo(() => prepareTree(leaves), [leaves]);
  const growth = treeGrowth(leaves.length), scale = sceneScale(size, view.zoom);

  useImperativeHandle(ref, () => ({
    focus: leaf => {
      const point = grownPoint(leaf, growth);
      const zoom = Math.min(8, Math.max(2, 78 / (leaf.length * sceneScale(size, 1) * growth)));
      // Keep the chosen leaf above the word panel rather than underneath it.
      setView({ x: point.x, y: point.y + size.h * .12 / sceneScale(size, zoom), zoom });
    },
    zoom: factor => setView(v => ({ ...v, zoom: clampZoom(v.zoom * factor) })),
    reset: () => setView(defaultView),
  }), [growth, size]);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const observer = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setSize({ w: Math.max(1, width), h: Math.max(1, height) });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = canvas.current, ctx = node?.getContext('2d');
    if (!node || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(size.w * dpr), height = Math.round(size.h * dpr);
    if (node.width !== width || node.height !== height) { node.width = width; node.height = height; }
    const newlyAdded = leaves.filter(l => fresh.has(l.key) && !animated.current.has(l.key));
    for (const leaf of newlyAdded) animated.current.add(leaf.key);
    const animate = newlyAdded.length > 0 && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const started = performance.now();
    let frame = 0;
    const paint = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hits.current = paintTree(ctx, { size, view, leaves, prepared, matches, selected });
      const elapsed = performance.now() - started;
      if (animate && elapsed < 700) {
        ctx.save(); ctx.strokeStyle = '#2478c9'; ctx.globalAlpha = 1 - elapsed / 700; ctx.lineWidth = 1.5;
        for (const leaf of newlyAdded.slice(0, 100)) {
          const point = projectPoint(leaf, size, view, growth);
          ctx.beginPath(); ctx.arc(point.x, point.y, 12 + elapsed / 25, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore(); frame = requestAnimationFrame(paint);
      }
    };
    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [leaves, fresh, prepared, growth, matches, selected, size, view]);

  return <canvas ref={canvas} role="img" aria-label={label}
    className="h-full w-full touch-none cursor-grab rounded-2xl active:cursor-grabbing"
    onPointerDown={e => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size === 1) { dragged.current = false; travel.current = 0; }
      else dragged.current = true;
    }}
    onPointerMove={e => {
      const old = pointers.current.get(e.pointerId);
      if (!old) return;
      const before = [...pointers.current.values()];
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const dx = e.clientX - old.x, dy = e.clientY - old.y;
      travel.current += Math.hypot(dx, dy);
      if (travel.current > 5) dragged.current = true;
      if (before.length === 2) {
        const after = [...pointers.current.values()];
        const previous = Math.hypot(before[0].x - before[1].x, before[0].y - before[1].y);
        const next = Math.hypot(after[0].x - after[1].x, after[0].y - after[1].y);
        if (previous > 0) setView(v => ({ ...v, zoom: clampZoom(v.zoom * next / previous) }));
      } else setView(v => ({
        ...v, x: Math.max(-200, Math.min(1200, v.x - dx / scale)), y: Math.max(-200, Math.min(1200, v.y - dy / scale)),
      }));
    }}
    onPointerCancel={e => { pointers.current.delete(e.pointerId); dragged.current = true; }}
    onLostPointerCapture={e => pointers.current.delete(e.pointerId)}
    onPointerUp={e => {
      pointers.current.delete(e.pointerId);
      if (dragged.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const hit = hitLeaf(hits.current.filter(h => h.leaves.some(l => matches.has(l.key))), { x: e.clientX - rect.left, y: e.clientY - rect.top });
      if (!hit) return;
      const eligible = hit.leaves.filter(l => matches.has(l.key));
      if (hit.leaves.length === 1) { onSelect(hit.leaves[0]); return; }
      setView(v => ({ x: (hit.x - size.w / 2) / scale + v.x, y: (hit.y - size.h / 2) / scale + v.y, zoom: clampZoom(v.zoom * 2) }));
      if (view.zoom >= 32) onSelect(eligible[0]);
    }}
  />;
});
