export interface Project {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  status: 'active' | 'archived';
  logo: { dark: string; light: string };
  preview?: { src: string; width: number; height: number; alt: string };
  website: string;
  repository: string;
  methodology?: string;
  documentation?: string;
  datasets?: string;
  publications?: readonly { title: string; url: string }[];
  featured: boolean;
  order: number;
}

const metaBenchWebsite = 'https://openopthub.github.io/MetaBench/';
const metaBenchResources = `${metaBenchWebsite}metabench/`;

export const metaBench = {
  id: 'metabench',
  name: 'MetaBench',
  subtitle: 'Open Benchmarking for Metaheuristic Optimization',
  description: 'An open, large-scale, and reproducible benchmark repository for metaheuristic optimization algorithms, powered by MEALPY and OPFUNU.',
  category: 'Benchmarking & datasets',
  status: 'active',
  logo: { dark: '/brand/metabench/dark.svg', light: '/brand/metabench/light.svg' },
  preview: {
    src: '/brand/metabench/preview.webp',
    width: 1200,
    height: 750,
    alt: 'MetaBench project website showing its research workspace and pilot release overview',
  },
  website: metaBenchWebsite,
  repository: 'https://github.com/OpenOptHub/MetaBench',
  methodology: `${metaBenchResources}methodology/`,
  documentation: `${metaBenchResources}documentation/`,
  datasets: `${metaBenchResources}datasets/`,
  featured: true,
  order: 10,
} satisfies Project;

export function orderProjects(entries: readonly Project[]): Project[] {
  return [...entries].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

export const projects = orderProjects([metaBench]);
export const featuredProjects = projects.filter(({ featured, status }) => featured && status === 'active');
