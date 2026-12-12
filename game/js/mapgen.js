// The branching map of rooms: twelve floors of choices, then the boss.
//
// The map runs left to right (floor = column) so the whole run fits a
// wide screen at a glance: where you are, where you have been, and the
// two or three doors the sea is offering you next.

export const MAP_FLOORS = 12;
export const MAP_LANES = 4;

export const NODE_TYPES = {
  combat: { label: 'Combat', icon: 'swords', hue: 14 },
  elite: { label: 'Elite', icon: 'skull', hue: 350 },
  rest: { label: 'Rest', icon: 'campfire', hue: 32 },
  shop: { label: 'Shop', icon: 'coin', hue: 48 },
  event: { label: 'Event', icon: 'question', hue: 275 },
  treasure: { label: 'Treasure', icon: 'chest', hue: 42 },
  boss: { label: 'BOSS', icon: 'eye', hue: 265 },
  start: { label: 'Shore', icon: 'lantern', hue: 190 },
};

/** Roll a room type for a floor, honouring the run's pacing rules. */
function rollNodeType(random, floor) {
  if (floor === 1) return 'combat';
  if (floor === MAP_FLOORS) return 'rest'; // breathe before the boss
  const weights = [
    ['combat', 46],
    ['event', 16],
    ['rest', floor >= 4 ? 11 : 4],
    ['shop', floor >= 3 ? 10 : 3],
    ['elite', floor >= 4 ? 12 : 2],
    ['treasure', 5],
  ];
  return random.pickWeighted(weights);
}

/**
 * Generate the map graph. Nodes: { id, floor, lane, type, next: [ids] }.
 * Floor 0 is the shore (start), floors 1..12 are rooms, floor 13 the boss.
 * Every node is reachable and every path can reach the boss.
 */
export function generateMap(random) {
  const nodes = [];
  const byFloor = [];

  const start = { id: 'f0-l1', floor: 0, lane: 1.5, type: 'start', next: [] };
  nodes.push(start);
  byFloor.push([start]);

  for (let floor = 1; floor <= MAP_FLOORS; floor++) {
    const laneCount = floor === MAP_FLOORS ? 2 : random.nextInt(3, MAP_LANES);
    const lanes = random.sample([0, 1, 2, 3], laneCount).sort((a, b) => a - b);
    const column = lanes.map((lane) => {
      const node = {
        id: `f${floor}-l${lane}`,
        floor,
        lane,
        type: rollNodeType(random, floor),
        next: [],
      };
      nodes.push(node);
      return node;
    });
    // Guarantee variety: a mid-run shop and at least one elite exist.
    if (floor === 6 && !column.some((n) => n.type === 'shop')) column[0].type = 'shop';
    if (floor === 9 && !column.some((n) => n.type === 'elite')) column[column.length - 1].type = 'elite';
    byFloor.push(column);
  }

  const boss = { id: 'boss', floor: MAP_FLOORS + 1, lane: 1.5, type: 'boss', next: [] };
  nodes.push(boss);
  byFloor.push([boss]);

  // Wire each column to the next: every node gets 1-2 exits to nearby
  // lanes, then repair any orphan so no room is a dead decoration.
  for (let floor = 0; floor < byFloor.length - 1; floor++) {
    const here = byFloor[floor];
    const there = byFloor[floor + 1];
    for (const node of here) {
      const sorted = [...there].sort(
        (a, b) => Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane),
      );
      const exits = new Set([sorted[0].id]);
      if (sorted[1] && random.chance(0.55)) exits.add(sorted[1].id);
      if (sorted[2] && random.chance(0.18)) exits.add(sorted[2].id);
      node.next = [...exits];
    }
    for (const target of there) {
      const hasParent = here.some((node) => node.next.includes(target.id));
      if (!hasParent) {
        const nearest = [...here].sort(
          (a, b) => Math.abs(a.lane - target.lane) - Math.abs(b.lane - target.lane),
        )[0];
        nearest.next.push(target.id);
      }
    }
  }

  return { nodes, byFloor, startId: start.id, bossId: boss.id };
}

export function mapNodeById(map, nodeId) {
  return map.nodes.find((node) => node.id === nodeId) ?? null;
}

/** Nodes the player may move to from where they stand. */
export function reachableNextNodes(map, currentNodeId) {
  const current = mapNodeById(map, currentNodeId);
  if (!current) return [];
  return current.next.map((id) => mapNodeById(map, id)).filter(Boolean);
}

/** Screen position (percent) of a node inside the map panel. */
export function nodePositionPercent(node) {
  const x = 4 + (node.floor / (MAP_FLOORS + 1)) * 92;
  const y = 14 + (node.lane / (MAP_LANES - 1)) * 68;
  return { x, y };
}

/** Count room types on the map (used by tests and the run summary). */
export function countNodeTypes(map) {
  const counts = {};
  for (const node of map.nodes) counts[node.type] = (counts[node.type] ?? 0) + 1;
  return counts;
}
