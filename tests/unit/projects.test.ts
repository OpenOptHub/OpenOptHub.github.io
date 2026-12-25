import { describe, expect, it } from 'vitest';
import { libraries } from '../../src/data/libraries';
import { getProjectCoverage } from '../../src/data/project-coverage';
import { featuredProjects, metaBench, orderProjects, projects } from '../../src/data/projects';

describe('project registry', () => {
  it('features MetaBench as the first active project and links to the existing site', () => {
    expect(projects[0].id).toBe('metabench');
    expect(featuredProjects[0]).toMatchObject({ name: 'MetaBench', status: 'active' });
    expect(metaBench.website).toBe('https://openopthub.github.io/MetaBench/');
    expect(metaBench.repository).toBe('https://github.com/OpenOptHub/MetaBench');
    expect(metaBench.methodology).toBe(`${metaBench.website}metabench/methodology/`);
    expect(metaBench.datasets).toBe(`${metaBench.website}metabench/datasets/`);
  });

  it('keeps ecosystem libraries outside the project registry', () => {
    const projectNames = projects.map((entry) => entry.name);
    expect(new Set(projectNames).size).toBe(projects.length);
    expect(new Set(projects.map(({ id }) => id)).size).toBe(projects.length);
    for (const library of Object.values(libraries)) expect(projectNames).not.toContain(library.name);
  });

  it('uses stable ordering when adding projects', () => {
    const entries = [{ ...metaBench, id: 'later', order: 20 }, metaBench, { ...metaBench, id: 'a-project' }];
    expect(orderProjects(entries).map(({ id }) => id)).toEqual(['a-project', 'metabench', 'later']);
    expect(entries[0].id).toBe('later');
  });
});

describe('published coverage snapshots', () => {
  it('reads verifiable release scope and metrics from a checked-in snapshot', () => {
    const coverage = getProjectCoverage(metaBench.id);
    expect(coverage).toBeDefined();
    expect(coverage?.source).toContain(metaBench.datasets);
    expect(coverage?.source).toContain(`release=${coverage?.release}`);
    expect(coverage?.figures.every(({ value }) => Number.isInteger(value) && value >= 0)).toBe(true);
  });

  it('treats missing or incomplete upstream coverage as unavailable', () => {
    expect(getProjectCoverage(metaBench.id, {})).toBeUndefined();
    expect(getProjectCoverage(metaBench.id, {
      './metadata/metabench.json': { release: 'unverified', figures: [{ value: -1, label: 'trials' }] },
    })).toBeUndefined();
    expect(getProjectCoverage('without-a-snapshot')).toBeUndefined();
  });
});
