import { branchAngle, onBranch, occupiedBranches, skeleton, type Branch, type Point } from './geometry.ts';
import { indexLeaves, stageIndex, visibleLeaves, type Leaf } from './model.ts';

export type TreeView = { x: number; y: number; zoom: number };
export type TreeSize = { w: number; h: number };
export type LeafHit = Point & { length: number; breadth: number; angle: number; leaves: Leaf[] };
export const defaultView: TreeView = { x: 500, y: 500, zoom: 1 };
export const sceneScale = (size: TreeSize, zoom: number) => Math.min(size.w / 1050, size.h / 1000) * .96 * zoom;
export const treeGrowth = (count: number) => [.28, .55, .65, .76, .86, .94, 1][stageIndex(count)];
export const grownPoint = (p: Point, growth: number) => ({ x: 500 + (p.x - 500) * growth, y: 854 + (p.y - 854) * growth });
export const prepareTree = (leaves: Leaf[]) => ({ grid: indexLeaves(leaves), occupied: occupiedBranches(leaves) });

export function projectPoint(p: Point, size: TreeSize, view: TreeView, growth: number): Point {
  const point = grownPoint(p, growth), scale = sceneScale(size, view.zoom);
  return { x: (point.x - view.x) * scale + size.w / 2, y: (point.y - view.y) * scale + size.h / 2 };
}

function tint(color: string, target: string, amount: number) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  const rgb = [1, 3, 5].map(i => Math.round(channel(color, i) * (1 - amount) + channel(target, i) * amount));
  return `rgb(${rgb.join(',')})`;
}

function drawBranch(ctx: CanvasRenderingContext2D, branch: Branch, end: number, scale: number) {
  const sides: [Point[], Point[]] = [[], []];
  // A tapered outline, rather than round-capped sticks. Sampled once per branch,
  // not per word; the branch skeleton is bounded independently of word count.
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = end * i / steps, p = onBranch(branch, t), angle = branchAngle(branch, t);
    const radius = Math.max(.55 / scale, (branch.width * (1 - t) ** 1.25 + branch.tipWidth) / 2);
    sides[0].push({ x: p.x - Math.sin(angle) * radius, y: p.y + Math.cos(angle) * radius });
    sides[1].push({ x: p.x + Math.sin(angle) * radius, y: p.y - Math.cos(angle) * radius });
  }
  ctx.beginPath();
  sides[0].forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  const tip = onBranch(branch, end), angle = branchAngle(branch, end);
  const radius = Math.max(.55 / scale, (branch.width * (1 - end) ** 1.25 + branch.tipWidth) / 2);
  const other = sides[1][steps];
  ctx.quadraticCurveTo(tip.x + Math.cos(angle) * radius, tip.y + Math.sin(angle) * radius, other.x, other.y);
  for (const p of sides[1].reverse()) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  // Use one world-space bark gradient so overlapping forks have no cut seams.
  const bark = ctx.createLinearGradient(410, 860, 650, 100);
  bark.addColorStop(0, '#806046'); bark.addColorStop(.45, '#a48058'); bark.addColorStop(1, '#745941');
  ctx.fillStyle = bark; ctx.fill();
  if (branch.width > 6) {
    ctx.strokeStyle = '#e2c49b66'; ctx.lineWidth = branch.width * .10; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 18; i++) {
      const t = end * (.09 + .91 * i / 18), p = onBranch(branch, t), angle = branchAngle(branch, t);
      const offset = branch.width * (1 - t) * .17;
      const x = p.x + Math.sin(angle) * offset, y = p.y - Math.cos(angle) * offset;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function leafOutline(ctx: CanvasRenderingContext2D, length: number, breadth: number, bend: number) {
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * .20, -breadth * .77, length * .67, -breadth * .64 + bend, length, bend);
  ctx.bezierCurveTo(length * .69, breadth * .63 + bend, length * .22, breadth * .69, 0, 0);
  ctx.closePath();
}

function drawLeaf(ctx: CanvasRenderingContext2D, leaf: Leaf, size: TreeSize, view: TreeView, growth: number, active: boolean, selected: boolean): LeafHit {
  const scale = sceneScale(size, view.zoom) * growth;
  const anchor = projectPoint(leaf.anchor, size, view, growth);
  const length = leaf.length * scale, breadth = leaf.breadth * scale, stem = leaf.stem * scale, bend = leaf.bend * scale;
  const point = projectPoint(leaf, size, view, growth);
  ctx.save(); ctx.translate(anchor.x, anchor.y); ctx.rotate(leaf.angle);
  ctx.globalAlpha = active ? 1 : .16;
  ctx.lineCap = 'round';
  // A petiole runs from the exact point on the twig into the blade's midrib.
  ctx.strokeStyle = '#7d8060'; ctx.lineWidth = Math.max(.75, Math.min(2.3, scale * 1.5));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(stem * .58, -bend * .18, stem + length * .16, 0); ctx.stroke();
  ctx.translate(stem, 0);
  leafOutline(ctx, length, breadth, bend);
  const color = leaf.topics[0].color;
  const shade = (base: string) => {
    const gradient = ctx.createLinearGradient(0, -breadth * .6, 0, breadth * .6);
    gradient.addColorStop(0, tint(base, '#f4f2d4', .38));
    gradient.addColorStop(.48, tint(base, '#ffffff', .10));
    gradient.addColorStop(.52, base);
    gradient.addColorStop(1, tint(base, '#233e39', .3));
    return gradient;
  };
  ctx.fillStyle = shade(color); ctx.fill();
  if (leaf.topics.length > 1) {
    ctx.save(); ctx.clip();
    leaf.topics.forEach((topic, i) => {
      ctx.fillStyle = shade(topic.color);
      ctx.fillRect(length * i / leaf.topics.length, -breadth, length / leaf.topics.length + .5, breadth * 2);
    });
    ctx.restore();
  }
  ctx.strokeStyle = selected ? '#23649a' : tint(color, '#28483c', .32);
  ctx.lineWidth = selected ? 2 : Math.max(.45, Math.min(1, scale * .8)); ctx.stroke();
  // The curved central vein and paired side veins remain readable on a phone.
  ctx.strokeStyle = '#fff5d5b5'; ctx.lineWidth = Math.max(.55, Math.min(1.4, length * .016));
  ctx.beginPath(); ctx.moveTo(-stem * .15, 0); ctx.quadraticCurveTo(length * .55, -breadth * .035, length * .94, bend * .90); ctx.stroke();
  if (length > 12) {
    ctx.strokeStyle = '#fff9dc65'; ctx.lineWidth = Math.max(.4, Math.min(1, length * .009));
    for (const at of [.28, .48, .68]) {
      const y = bend * at * at;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(length * at, y);
        ctx.quadraticCurveTo(length * (at + .1), y + side * breadth * .14, length * (at + .14), y + side * breadth * .35 * (1 - at * .5)); ctx.stroke();
      }
    }
  }
  ctx.restore();
  if (selected) {
    ctx.save(); ctx.strokeStyle = '#23649a'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.ellipse(point.x, point.y, length * .61 + 5, breadth * .68 + 5, leaf.angle, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  if (leaf.learned && active && length >= 27) {
    ctx.save(); ctx.translate(point.x, point.y); ctx.fillStyle = '#fffef0';
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#386346'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2.5, 0); ctx.lineTo(-.5, 2); ctx.lineTo(3, -2); ctx.stroke(); ctx.restore();
  }
  return { ...point, length, breadth, angle: leaf.angle, leaves: [leaf] };
}

export function paintTree(ctx: CanvasRenderingContext2D, options: {
  size: TreeSize; view: TreeView; leaves: Leaf[]; prepared: ReturnType<typeof prepareTree>;
  matches: Set<string>; selected: string | null;
}): LeafHit[] {
  const { size, view, leaves, prepared, matches, selected } = options;
  const scale = sceneScale(size, view.zoom), growth = treeGrowth(leaves.length);
  ctx.clearRect(0, 0, size.w, size.h);
  const sky = ctx.createLinearGradient(0, 0, 0, size.h);
  sky.addColorStop(0, '#f7faf6'); sky.addColorStop(.66, '#f5f6ec'); sky.addColorStop(1, '#e9efdd');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, size.w, size.h);
  // A quiet ground shadow establishes a place for the tree without a colored
  // canopy blob or decorations that could be mistaken for word leaves.
  const ground = projectPoint({ x: 500, y: 873 }, size, view, growth);
  const soilWidth = 205 * scale * Math.max(.5, growth);
  const shadow = ctx.createRadialGradient(ground.x, ground.y, 0, ground.x, ground.y, soilWidth);
  shadow.addColorStop(0, '#bdc99b66'); shadow.addColorStop(1, '#bdc99b00');
  ctx.save(); ctx.translate(ground.x, ground.y); ctx.scale(1, .13); ctx.translate(-ground.x, -ground.y);
  ctx.fillStyle = shadow; ctx.fillRect(ground.x - soilWidth, ground.y - soilWidth, soilWidth * 2, soilWidth * 2); ctx.restore();
  ctx.save(); ctx.translate(size.w / 2, size.h / 2); ctx.scale(scale, scale); ctx.translate(-view.x, -view.y);
  ctx.translate(500, 854); ctx.scale(growth, growth); ctx.translate(-500, -854);
  // Roots taper into the ground; no blunt, cut-off end of the trunk.
  ctx.fillStyle = '#89684a'; ctx.beginPath(); ctx.moveTo(484, 830);
  ctx.bezierCurveTo(481, 851, 463, 864, 444, 871); ctx.quadraticCurveTo(478, 868, 496, 857);
  ctx.quadraticCurveTo(516, 869, 549, 870); ctx.bezierCurveTo(526, 861, 514, 851, 514, 830); ctx.closePath(); ctx.fill();
  const occupied = leaves.length ? prepared.occupied : new Map([[0, .65]]);
  for (const branch of skeleton.branches) {
    const end = occupied.get(branch.id);
    if (end !== undefined) drawBranch(ctx, branch, end, scale * growth);
  }
  if (!leaves.length) {
    const bud = onBranch(skeleton.branches[0], .65);
    ctx.translate(bud.x, bud.y); ctx.rotate(-.25); ctx.fillStyle = '#809969';
    ctx.beginPath(); ctx.moveTo(0, 7); ctx.bezierCurveTo(-18, -2, -14, -23, 0, -31); ctx.bezierCurveTo(13, -17, 14, -3, 0, 7); ctx.fill();
  }
  ctx.restore();

  const left = view.x - size.w / (2 * scale), top = view.y - size.h / (2 * scale);
  // Include the entire blade, not just its center, at the viewport edge.
  const margin = 105;
  const visible = visibleLeaves(prepared.grid,
    500 + (left - 500) / growth - margin, 854 + (top - 854) / growth - margin,
    500 + (left + size.w / scale - 500) / growth + margin, 854 + (top + size.h / scale - 854) / growth + margin);
  const groups = new Map<string, { leaf: Leaf; members: Leaf[] }>();
  const cell = Math.max(7, 10 - view.zoom * .18);
  for (const leaf of visible) {
    if (leaf.key === selected) continue;
    const p = projectPoint(leaf, size, view, growth);
    const key = visible.length < 250 ? leaf.key : `${Math.floor(p.x / cell)},${Math.floor(p.y / cell)}`;
    const group = groups.get(key);
    if (group) {
      group.members.push(leaf);
      if (!matches.has(group.leaf.key) && matches.has(leaf.key)) group.leaf = leaf;
    } else groups.set(key, { leaf, members: [leaf] });
  }
  const hits: LeafHit[] = [];
  // Draw each representative at its REAL branch attachment. Never average the
  // screen positions of a cluster: that was what made leaves float in midair.
  for (const { leaf, members } of [...groups.values()].sort((a, b) => a.leaf.y - b.leaf.y)) {
    const hit = drawLeaf(ctx, leaf, size, view, growth, matches.has(leaf.key), false);
    hit.leaves = members; hits.push(hit);
  }
  const picked = leaves.find(l => l.key === selected);
  if (picked) hits.push(drawLeaf(ctx, picked, size, view, growth, true, true));
  return hits;
}

export function hitLeaf(hits: LeafHit[], point: Point): LeafHit | undefined {
  for (let i = hits.length - 1; i >= 0; i--) {
    const hit = hits[i], dx = point.x - hit.x, dy = point.y - hit.y;
    const along = dx * Math.cos(hit.angle) + dy * Math.sin(hit.angle);
    const across = -dx * Math.sin(hit.angle) + dy * Math.cos(hit.angle);
    if ((along / Math.max(18, hit.length * .6)) ** 2 + (across / Math.max(15, hit.breadth * .65)) ** 2 <= 1) return hit;
  }
}
