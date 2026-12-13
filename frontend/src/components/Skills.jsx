import {
  Atom,
  Code,
  Code2,
  Database,
  FileCode2,
  FlaskConical,
  Gauge,
  GitBranch,
  Hexagon,
  LayoutGrid,
  Lock,
  MonitorSmartphone,
  Network,
  Package,
  Plug,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  Wrench,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SKILL_GROUPS } from '../data/portfolioData';

const GROUP_ICONS = {
  frontend: Code2,
  backend: Server,
  tooling: Wrench,
};

const TECH_ICONS = {
  react: Atom,
  javascript: FileCode2,
  vite: Zap,
  html: Code,
  css: LayoutGrid,
  rest: Plug,
  nodejs: Hexagon,
  express: Terminal,
  api: Network,
  validation: ShieldCheck,
  security: Lock,
  database: Database,
  git: GitBranch,
  package: Package,
  env: SlidersHorizontal,
  testing: FlaskConical,
  responsive: MonitorSmartphone,
  performance: Gauge,
};

export default function Skills({ skillGroups = SKILL_GROUPS }) {
  return (
    <section id="skills" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">// Capabilities</span>
          <h2 className="section-title">Engineering across the stack</h2>
          <p className="section-subtitle">
            From responsive React UI components to Node.js and Express backend services, here is the
            toolkit I use to ship production-ready software.
          </p>
        </motion.div>

        <div className="skills-grid">
          {skillGroups.map((group, index) => {
            const GroupIcon = GROUP_ICONS[group.id] || Code2;
            return (
              <motion.article
                key={group.id}
                className="card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, delay: index * 0.08 }}
                whileHover={{ y: -5 }}
              >
                <div className="skill-icon-box" aria-hidden="true">
                  <GroupIcon size={22} />
                </div>
                <h3 className="card-title">{group.title}</h3>
                <p className="card-desc">{group.description}</p>
                <div className="chip-list">
                  {group.items.map((item) => {
                    const label = typeof item === 'string' ? item : item.label;
                    const TechIcon =
                      typeof item === 'object' && item.icon
                        ? TECH_ICONS[item.icon] || Code2
                        : Code2;

                    return (
                      <span key={label} className="chip">
                        <TechIcon className="chip-icon" aria-hidden="true" />
                        <span>{label}</span>
                      </span>
                    );
                  })}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
