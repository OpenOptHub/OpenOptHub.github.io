import { describe, expect, it } from 'vitest';
import { descend, landscapeGeometry, objective } from '../../src/lib/landscape';

describe('illustrative objective surface', () => {
  it('produces deterministic, downhill search traces in the displayed domain', () => {
    const points = descend([-1.42, 0.48]);
    expect(points).toEqual(descend([-1.42, 0.48]));
    expect(points).toHaveLength(57);
    for (const [index, [x, y]] of points.entries()) {
      expect(Math.abs(x)).toBeLessThanOrEqual(3.25);
      expect(Math.abs(y)).toBeLessThanOrEqual(3.25);
      if (index > 0) expect(objective(x, y)).toBeLessThanOrEqual(objective(...points[index - 1]) + 0.000001);
    }
  });

  it('projects finite mesh and trajectory coordinates', () => {
    const { rows, columns, bands, trails } = landscapeGeometry();
    expect(rows.length).toBeGreaterThan(0);
    expect(columns).toHaveLength(rows.length);
    expect(bands).toHaveLength(rows.length - 1);
    expect(trails.length).toBeGreaterThan(1);
    for (const path of [...rows, ...columns, ...bands, ...trails.map(({ path }) => path)]) {
      expect(path).toMatch(/^M-?\d/);
      expect(path).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
});
