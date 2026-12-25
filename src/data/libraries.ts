export const libraries = {
  mealpy: {
    name: 'MEALPY',
    role: 'Metaheuristic algorithms',
    description: 'A Python library of metaheuristic optimization algorithms. MetaBench uses its implementations to run optimizers through a common experimental protocol.',
    logo: '/brand/mealpy.svg',
    docs: 'https://mealpy.readthedocs.io/en/latest/',
    repository: 'https://github.com/thieu1995/mealpy',
  },
  opfunu: {
    name: 'OPFUNU',
    role: 'Benchmark functions',
    description: 'A Python library of numerical optimization benchmark functions. MetaBench uses its function definitions to identify the problems that each optimizer is evaluated on.',
    logo: '/brand/opfunu.svg',
    docs: 'https://opfunu.readthedocs.io/en/latest/',
    repository: 'https://github.com/thieu1995/opfunu',
  },
} as const;
