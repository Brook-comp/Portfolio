/**
 * Default seed data for backend/data/portfolio.json.
 * Mirrors frontend/src/data/portfolioData.js defaults.
 */

export const DEFAULT_PORTFOLIO = {
  profile: {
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
  },
  skillGroups: [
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
  ],
};
