// The same curves place the leaves and draw their branches. Never scatter leaves
// in a separate canopy: even a reduced-detail leaf keeps its original attachment.
export type Point = { x: number; y: number };
export type Branch = {
  id: number;
  parent: number | null;
  parentT: number;
  points: [Point, Point, Point, Point];
  width: number;
  tipWidth: number;
};
export type LeafPlacement = Point & {
  branch: number;
  t: number;
  anchor: Point;
  angle: number;
  stem: number;
  length: number;
  breadth: number;
  bend: number;
};

export function hash(value: string) {
  let h = 2166136261;
  for (const char of value) {
    h ^= char.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  // Avalanche: neighboring word IDs should not occupy neighboring twigs.
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  return (h ^ (h >>> 16)) >>> 0;
}

export function onBranch(branch: Branch, t: number): Point {
  const [a, b, c, d] = branch.points;
  const u = 1 - t;
  return {
    x: u ** 3 * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t ** 3 * d.x,
    y: u ** 3 * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t ** 3 * d.y,
  };
}

export function branchAngle(branch: Branch, t: number) {
  const [a, b, c, d] = branch.points;
  const u = 1 - t;
  return Math.atan2(
    3 * u * u * (b.y - a.y) + 6 * u * t * (c.y - b.y) + 3 * t * t * (d.y - c.y),
    3 * u * u * (b.x - a.x) + 6 * u * t * (c.x - b.x) + 3 * t * t * (d.x - c.x),
  );
}

function makeBranches() {
  const branches: Branch[] = [{
    id: 0, parent: null, parentT: 0, width: 38, tipWidth: 5,
    points: [{ x: 500, y: 854 }, { x: 466, y: 684 }, { x: 537, y: 464 }, { x: 493, y: 249 }],
  }];
  const twigs: number[] = [];
  function grow(parent: number, parentT: number, end: Point, width: number, tipWidth: number) {
    const start = onBranch(branches[parent], parentT);
    const dx = end.x - start.x, dy = end.y - start.y;
    const angle = branchAngle(branches[parent], parentT);
    const distance = Math.hypot(dx, dy);
    const branch: Branch = {
      id: branches.length, parent, parentT, width, tipWidth,
      points: [start,
        { x: start.x + Math.cos(angle) * distance * .24 + dx * .14, y: start.y + Math.sin(angle) * distance * .24 + dy * .14 },
        { x: end.x - dx * .1, y: end.y - dy * .30 }, end],
    };
    branches.push(branch);
    return branch;
  }
  const limbs = [
    { t: .30, x: 254, y: 477, side: -1 },
    { t: .39, x: 760, y: 441, side: 1 },
    { t: .56, x: 266, y: 306, side: -1 },
    { t: .65, x: 730, y: 288, side: 1 },
    { t: .85, x: 391, y: 205, side: -1 },
    { t: .97, x: 574, y: 180, side: 1 },
  ];
  limbs.forEach(({ t, x, y, side }, i) => {
    const limb = grow(0, t, { x, y }, 18 - i * 1.8, 2.5);
    const reach = i < 4 ? 1 : .67;
    [.42, .70, .97].forEach((split, j) => {
      const start = onBranch(limb, split);
      const spray = grow(limb.id, split, {
        x: start.x + side * [109, -12, 37][j] * reach,
        y: start.y - [70, 112, 87][j] * reach,
      }, 5.5 - j * .55, 1.2);
      [.43, .72, .97].forEach((at, k) => {
        const base = onBranch(spray, at);
        const twig = grow(spray.id, at, {
          x: base.x + side * [49, -31, 25][k] * reach,
          y: base.y - [39, 52, 39][k] * reach,
        }, 2.1, .45);
        twigs.push(twig.id);
      });
    });
    // Short inward shoots fill the center too, instead of putting all the
    // foliage around the rim of an empty oval.
    const start = onBranch(limb, .38);
    const inner = grow(limb.id, .38, { x: start.x - side * 44 * reach, y: start.y - 83 * reach }, 3.8, .9);
    [.46, .72, .97].forEach((at, k) => {
      const base = onBranch(inner, at);
      const twig = grow(inner.id, at, { x: base.x + side * [29, -26, 11][k] * reach, y: base.y - 33 * reach }, 1.7, .4);
      twigs.push(twig.id);
    });
  });
  return { branches, twigs };
}

export const skeleton = makeBranches();

export function leafPlacement(key: string): LeafPlacement {
  const random = (salt: string) => hash(`${salt}:${key}`) / 4294967296;
  const branch = skeleton.twigs[hash(key) % skeleton.twigs.length];
  const twig = skeleton.branches[branch];
  const t = .28 + random('attachment') * .7;
  const anchor = onBranch(twig, t);
  const side = random('side') < .5 ? -1 : 1;
  const angle = branchAngle(twig, t) + side * (.48 + random('angle') * .68);
  const stem = 9 + random('stem') * 9;
  const length = 59 + random('length') * 22;
  return {
    branch, t, anchor, angle, stem, length,
    breadth: length * (.32 + random('breadth') * .09),
    bend: side * length * .07,
    x: anchor.x + Math.cos(angle) * (stem + length * .48),
    y: anchor.y + Math.sin(angle) * (stem + length * .48),
  };
}

// Only grow branches that support actual words, including every ancestor.
export function occupiedBranches(leaves: LeafPlacement[]) {
  const occupied = new Map<number, number>();
  for (const leaf of leaves) {
    let id: number | null = leaf.branch;
    let end = Math.min(1, leaf.t + .035);
    while (id !== null) {
      if ((occupied.get(id) ?? 0) >= end) break;
      occupied.set(id, end);
      const branch: Branch = skeleton.branches[id];
      end = branch.parentT;
      id = branch.parent;
    }
  }
  return occupied;
}
