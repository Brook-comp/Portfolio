/**
 * Portfolio project data — served by GET /api/projects.
 *
 * Keep this in sync with frontend/src/data/portfolioData.js (PROJECTS).
 * Having a backend copy means the frontend can optionally fetch live data
 * and the data can be extended later (e.g. pulled from a database).
 */

export const PROJECTS = [
  {
    id: 'pulseboard-analytics',
    title: 'PulseBoard Analytics',
    category: 'Full-Stack',
    tagline: 'Real-time SaaS telemetry dashboard with Express API ingestion.',
    description:
      'A dark-mode operational analytics suite built with React and Express. Features live metric filtering, custom SVG trend charts, and an event ingestion pipeline with schema validation.',
    tech: ['React', 'Vite', 'Node.js', 'Express', 'REST API'],
    highlights: [
      'Modular chart widgets with zero-lag client-side filtering',
      'Express ingestion endpoint with structured payload validation',
      'Accessible keyboard navigation and high-contrast dark theme',
    ],
    liveUrl: '#contact',
    repoUrl: 'https://github.com/Brook-Comp',
    featured: true,
  },
  {
    id: 'cloudvault-notes',
    title: 'CloudVault Notes',
    category: 'Full-Stack',
    tagline: 'Encrypted markdown workspace with tag search and instant sync.',
    description:
      'A distraction-free developer knowledge base supporting markdown previews, multi-tag filtering, and REST-backed persistence so notes stay organized across sessions.',
    tech: ['React', 'JavaScript', 'Express', 'JSON Store', 'CSS Modules'],
    highlights: [
      'Instant split-pane markdown preview and code block highlighting',
      'Debounced search across titles, tags, and note contents',
      'Clean CRUD API layer with optimistic UI state updates',
    ],
    liveUrl: '#contact',
    repoUrl: 'https://github.com/Brook-Comp',
    featured: true,
  },
  {
    id: 'devcraft-ui-kit',
    title: 'DevCraft UI Kit',
    category: 'Frontend',
    tagline: 'Reusable dark-mode React component library with cyan design tokens.',
    description:
      'A lightweight collection of accessible form controls, modals, navigation bars, and data cards engineered with CSS custom properties and strict contrast ratios.',
    tech: ['React', 'Vite', 'CSS Variables', 'Lucide Icons', 'A11y'],
    highlights: [
      'Themeable cyan-on-obsidian token system',
      'WCAG-conscious focus rings and ARIA attributes',
      'Tree-shakeable ESM component exports',
    ],
    liveUrl: '#contact',
    repoUrl: 'https://github.com/Brook-Comp',
    featured: true,
  },
  {
    id: 'relay-contact-engine',
    title: 'Relay Contact & Lead API',
    category: 'Backend',
    tagline: 'Hardened Express microservice for contact intake and validation.',
    description:
      'A decoupled Node.js/Express API service engineered to power portfolio and landing-page contact forms with strict CORS rules, payload sanitization, and structured error reporting.',
    tech: ['Node.js', 'Express', 'CORS', 'dotenv', 'File Persistence'],
    highlights: [
      'Field-level validation returning actionable HTTP 400 error maps',
      'Origin allowlisting and JSON body size limits',
      'Zero-dependency persistence with UUID tracking',
    ],
    liveUrl: '#contact',
    repoUrl: 'https://github.com/Brook-Comp',
    featured: true,
  },
];
