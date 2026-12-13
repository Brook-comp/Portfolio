export const PROFILE = {
  shortName: 'Biruk',
  name: 'Biruk Mehabaw',
  fullName: 'Biruk Mehabaw',
  role: 'Full-Stack Web Developer & 4th-Year Computer Engineering Student at Bahir Dar University',
  typewriterRoles: [
    'Biruk Mehabaw',
    'a Full-Stack Web Developer',
    'a Computer Engineering Student',
  ],
  heroSummary:
    'I design and build scalable web applications, management systems, and RESTful APIs—turning complex real-world problems into fast, intuitive digital products.',
  bio: 'I am a fourth-year Computer Engineering student at Bahir Dar University (Bahir Dar Institute of Technology – BiT) based in Bahir Dar, Ethiopia. My focus is full-stack web development, where I architect end-to-end systems using React, Next.js, TypeScript, Java Spring Boot, Node.js, PHP, and SQL databases (MySQL & PostgreSQL). From building multi-tenant school management platforms and university faculty attendance trackers to backend delivery systems and national exam preparation apps, I enjoy engineering clean interfaces paired with reliable, secure backend infrastructure. Alongside software development, I explore UI/UX design and 3D modeling in Blender.',
  location: 'Bahir Dar, Ethiopia',
  email: 'birukmehabaw12@gmail.com',
  github: 'https://github.com/Brook-Comp',
  linkedin: 'https://www.linkedin.com/in/biruk-mehabaw-735296414/',
  telegram: 'https://t.me/Buracus_1100',
  threads: 'https://www.threads.com/@b.r.o.o.k.1.2',
  instagram: 'https://www.instagram.com/b.r.o.o.k.1.2/',
  availability: 'Available for freelance & full-time roles',
  photoUrl: '/biruk-photo.webp',
  phone: '+251 990 186 046',
  cvUrl: '/cv/Biruk-Mehabaw-CV.pdf',
  stats: [
    { label: 'Core Stack', value: 'React + Node' },
    { label: 'Architecture', value: 'REST APIs' },
    { label: 'Focus', value: 'Clean UI/UX' },
  ],
    aboutHighlights: [
    {
      id: 'education',
      label: 'Education',
      value: 'B.Sc. in Computer Engineering, Bahir Dar University – BiT',
    },
    {
      id: 'location',
      label: 'Location',
      value: 'Bahir Dar, Ethiopia',
    },
    {
      id: 'focus',
      label: 'Core Focus',
      value: 'Full-Stack Web & API Engineering',
    },
  ],
};

export const CV_DATA = {
  fileUrl: '/cv/Biruk-Mehabaw-CV.pdf',
  downloadName: 'Biruk-Mehabaw-CV.pdf',
  headline: '4th-Year Computer Engineering Student',
  summary:
    '4th-year Computer Engineering student at Bahir Dar Institute of Technology (BiT) seeking a software development internship. Experienced in full-stack web development using Next.js, Java Spring Boot, PHP, and MySQL.',
  education: {
    degree: 'B.Sc. in Computer Engineering',
    institution: 'Bahir Dar University (BiT)',
    expected: 'Expected 2027',
  },
  contact: {
    phone: '+251 990 186 046',
    email: 'birukmehabaw12@gmail.com',
    location: 'Bahir Dar, Ethiopia',
  },
  skills: ['React', 'JavaScript', 'Next.js', 'Java', 'Spring Boot', 'MySQL', 'PostgreSQL'],
  languages: ['English', 'Amharic'],
  experience: [
    {
      title: 'Multi-Tenant School Management System',
      year: '2026',
      stack: 'Next.js, TypeScript, Prisma ORM, MySQL',
      summary:
        'Built a school platform with Admin, Teacher, and Student portals, gradebooks, and analytics.',
    },
    {
      title: 'Attendance Management System',
      year: '2026',
      stack: 'HTML, CSS, JS, PHP, MySQL',
      summary:
        "Collaborated on a web attendance system for BiT's FECE to record attendance and generate reports.",
    },
    {
      title: 'Beverage Ordering & Delivery System (BOADMS)',
      year: '2026',
      stack: 'Java Spring Boot, JPA, JWT, MySQL',
      summary:
        'Developed backend REST APIs for auth, order flow, inventory, and payment checks.',
    },
  ],
};

export const SKILL_GROUPS = [
  {
    id: 'frontend',
    title: 'Frontend Engineering',
    description: 'Responsive, accessible interfaces with component-driven architecture.',
    items: [
      { label: 'React', icon: 'react' },
      { label: 'JavaScript (ES2024)', icon: 'javascript' },
      { label: 'Vite', icon: 'vite' },
      { label: 'HTML5', icon: 'html' },
      { label: 'CSS3 / Grid & Flex', icon: 'css' },
      { label: 'REST Integration', icon: 'rest' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & APIs',
    description: 'Predictable HTTP services, validation pipelines, and persistent storage.',
    items: [
      { label: 'Node.js', icon: 'nodejs' },
      { label: 'Express.js', icon: 'express' },
      { label: 'RESTful API Design', icon: 'api' },
      { label: 'Input Validation', icon: 'validation' },
      { label: 'CORS & Security', icon: 'security' },
      { label: 'JSON / SQL Storage', icon: 'database' },
    ],
  },
  {
    id: 'tooling',
    title: 'Workflow & Tooling',
    description: 'Modern developer workflows built for reliability and fast iteration.',
    items: [
      { label: 'Git & GitHub', icon: 'git' },
      { label: 'npm / Vite Bundling', icon: 'package' },
      { label: 'Environment Config', icon: 'env' },
      { label: 'Postman / API Testing', icon: 'testing' },
      { label: 'Responsive Design', icon: 'responsive' },
      { label: 'Performance Tuning', icon: 'performance' },
    ],
  },
];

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
    accent: 'from-cyan',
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
    accent: 'from-teal',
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
    accent: 'from-sky',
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
    accent: 'from-cyan',
  },
];
