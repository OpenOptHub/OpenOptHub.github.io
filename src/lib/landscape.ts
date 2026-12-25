export type Point = readonly [number, number];

const extent = 3.25;
const lobes = [
  { x: -1.68, y: -0.55, sx: 1.07, sy: 1.21, amplitude: 2.45 },
  { x: 0.32, y: -2.13, sx: 0.98, sy: 0.78, amplitude: 1.65 },
  { x: 2.04, y: 1.12, sx: 0.92, sy: 1.13, amplitude: 1.95 },
  { x: -1.76, y: 2.32, sx: 1.1, sy: 0.84, amplitude: 1.12 },
  { x: 0.28, y: 0.94, sx: 1.13, sy: 1.08, amplitude: -1.72 },
  { x: 2.01, y: -1.65, sx: 0.97, sy: 0.96, amplitude: -1.04 },
];

export function objective(x: number, y: number): number {
  const baseline = 0.045 * (x * x + y * y) + 0.15 * Math.sin(2.1 * x - 0.8 * y) * Math.cos(0.6 * x + 1.6 * y);
  return lobes.reduce((height, lobe) => {
    const distance = ((x - lobe.x) / lobe.sx) ** 2 + ((y - lobe.y) / lobe.sy) ** 2;
    return height + lobe.amplitude * Math.exp(-distance);
  }, baseline);
}

function constrain(value: number): number {
  return Math.max(-extent, Math.min(extent, value));
}

export function descend(start: Point, iterations = 56): Point[] {
  const epsilon = 0.006;
  const step = 0.07;
  let [x, y] = start;
  const points: Point[] = [[x, y]];
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const dx = (objective(x + epsilon, y) - objective(x - epsilon, y)) / (2 * epsilon);
    const dy = (objective(x, y + epsilon) - objective(x, y - epsilon)) / (2 * epsilon);
    x = constrain(x - step * dx);
    y = constrain(y - step * dy);
    points.push([x, y]);
  }
  return points;
}

function project(x: number, y: number, height = objective(x, y)): Point {
  return [320 + 61 * (0.83 * x - 0.56 * y), 211 + 28 * (0.56 * x + 0.83 * y) - 46 * height];
}

function svgPath(points: Point[]): string {
  return points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
}

function coordinates(intervals: number): number[] {
  return Array.from({ length: intervals + 1 }, (_, index) => -extent + 2 * extent * index / intervals);
}

export function landscapeGeometry() {
  const series = coordinates(34);
  const rows = coordinates(29).map((y) => series.map((x) => project(x, y)));
  const columns = coordinates(29).map((x) => svgPath(series.map((y) => project(x, y))));
  const bands = rows.slice(1).map((row, index) => `${svgPath([...rows[index], ...row.toReversed()])}Z`);
  const floor = coordinates(9).flatMap((t) => [
    svgPath([project(t, -extent, -1.49), project(t, extent, -1.49)]),
    svgPath([project(-extent, t, -1.49), project(extent, t, -1.49)]),
  ]);
  const startingPoints: Point[] = [[-1.42, 0.48], [2.78, -0.53], [1.73, 2.83], [-0.88, -2.46]];
  const trails = startingPoints.map((start, index) => {
    const points = descend(start).map(([x, y]) => project(x, y, objective(x, y) + 0.045));
    return {
      path: svgPath(points),
      start: points[0],
      end: points[points.length - 1],
      sample: points[5 + index * 2],
      duration: 7.4 + index * 1.1,
    };
  });
  return { rows: rows.map(svgPath), columns, bands, floor, trails };
}
