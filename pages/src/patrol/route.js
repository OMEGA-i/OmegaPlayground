// Waypoints sit inside the inspected aisle. The extra space beyond the collision
// envelope allows the tracker to round a corner before its pelvis reaches it.
const within = (x, y) => Math.abs(x) <= 8.77 && y >= -9.2 && y <= 9.8;
const distance = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
const RING_NODES = [
  ["hub_c", 0, 0, 0],
  ["hub_n", 0, 8.6, 0],
  ["hub_s", 0, -8.6, 0],
  ["hub_e", 8.56, 0, 0],
  ["hub_w", -8.56, 0, 0],
  ["cor_ne", 8.56, 8.6, 0],
  ["cor_se", 8.56, -8.6, 0],
  ["cor_nw", -8.56, 8.6, 0],
  ["cor_sw", -8.56, -8.6, 0],
];
function blocked(a, b, racks) {
  return racks.some(([, x, y, hx, hy]) => {
    let lo = 0,
      hi = 1;
    for (const [start, end, min, max] of [
      [a[1], b[1], x - hx - 0.65, x + hx + 0.65],
      [a[2], b[2], y - hy - 0.65, y + hy + 0.65],
    ]) {
      const d = end - start;
      if (Math.abs(d) < 1e-9) {
        if (start < min || start > max) return false;
        continue;
      }
      const p = (min - start) / d,
        q = (max - start) / d;
      lo = Math.max(lo, Math.min(p, q));
      hi = Math.min(hi, Math.max(p, q));
    }
    return lo <= hi;
  });
}
export function allowed(node, racks) {
  return within(node[1], node[2]) && !blocked(node, node, racks);
}
export function plan(stops, layout) {
  const dock = layout.route.find((n) => n[0] === "dock"),
    rawVia = [...layout.route.filter((n) => n[3] === 0), ...RING_NODES],
    via = [];
  for (const cand of rawVia) {
    if (!via.some((v) => distance(v, cand) < 0.2)) via.push(cand);
  }
  let current = dock;
  const result = [];
  for (const end of [...stops, dock]) {
    const mid = via.filter((v) => distance(v, current) > 0.25 && distance(v, end) > 0.25);
    const nodes = [current, ...mid, end],
      last = nodes.length - 1,
      cost = nodes.map(() => Infinity),
      prev = [],
      open = new Set(nodes.keys());
    cost[0] = 0;
    while (open.size) {
      const i = [...open].reduce((a, b) => (cost[a] < cost[b] ? a : b));
      if (!Number.isFinite(cost[i]) || i === last) break;
      open.delete(i);
      for (const j of open) {
        const next = cost[i] + distance(nodes[i], nodes[j]);
        if (next < cost[j] && !blocked(nodes[i], nodes[j], layout.racks)) {
          cost[j] = next;
          prev[j] = i;
        }
      }
    }
    if (!Number.isFinite(cost[last])) return null;
    const leg = [];
    for (let j = last; j !== 0; j = prev[j]) leg.unshift(nodes[j]);
    result.push(...leg);
    current = end;
  }
  return result;
}
