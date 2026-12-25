import { z } from 'astro/zod';

const snapshots = import.meta.glob<unknown>('./metadata/*.json', { eager: true, import: 'default' });
const snapshotSchema = z.object({
  release: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  scope: z.string().min(1),
  published: z.iso.date(),
  source: z.url({ protocol: /^https$/ }),
  figures: z.array(z.object({ value: z.int().nonnegative(), label: z.string().min(1) })).min(1).max(4),
});

export function getProjectCoverage(projectId: string, files = snapshots) {
  const parsed = snapshotSchema.safeParse(files[`./metadata/${projectId}.json`]);
  return parsed.data;
}
