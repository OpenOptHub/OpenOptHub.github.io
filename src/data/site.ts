export const site = {
  name: 'OpenOptHub',
  fullName: 'Open Optimization Hub',
  tagline: 'Advancing optimization through open science.',
  mission: 'OpenOptHub is an open research ecosystem dedicated to advancing optimization through open-source software, reproducible experiments, accessible scientific datasets, and interactive research tools.',
  github: 'https://github.com/OpenOptHub',
  repository: 'https://github.com/OpenOptHub/OpenOptHub.github.io',
} as const;

export const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Ecosystem', href: '/ecosystem/' },
  { label: 'Research', href: '/research/' },
  { label: 'About', href: '/about/' },
  { label: 'Contribute', href: '/contribute/' },
] as const;
