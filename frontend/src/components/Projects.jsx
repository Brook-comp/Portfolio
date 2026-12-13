import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Github, Layers, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { PROJECTS } from '../data/portfolioData';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') && API_BASE_URL) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return trimmed;
}

function ProjectCard({ project, index }) {
  const rawImage = project.image ?? project.photo ?? '';
  const resolvedImage = resolveMediaUrl(rawImage);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedImage]);

  const projectUrl = (project.projectUrl ?? project.liveUrl ?? '').trim();
  const githubUrl = (project.githubUrl ?? project.repoUrl ?? '').trim();
  const isExternalProject = /^https?:\/\//i.test(projectUrl);
  const isExternalGithub = /^https?:\/\//i.test(githubUrl);

  return (
    <motion.article
      layout
      className="card project-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay: index * 0.06 }}
      whileHover={{ y: -5 }}
    >
      {resolvedImage && !imgError ? (
        <div className="project-media">
          <img
            src={resolvedImage}
            alt={`${project.title} screenshot`}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <div className="project-media project-media--fallback" aria-hidden="true">
          <div className="project-media-fallback-inner">
            <div className="project-media-fallback-icon">
              <Layers size={24} />
            </div>
            <span className="project-media-fallback-label">
              {project.category || 'Project'}
            </span>
          </div>
        </div>
      )}

      <div className="project-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
          <Layers size={18} className="project-banner-icon" />
          <h3 className="card-title" style={{ margin: 0 }}>
            {project.title}
          </h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
          {project.featured && (
            <span className="project-featured-badge" title="Featured project">
              <Star size={12} />
              <span>Featured</span>
            </span>
          )}
          <span className="project-category">{project.category}</span>
        </div>
      </div>

      <div className="project-body">
        <p className="project-tagline">{project.tagline}</p>
        <p className="card-desc">{project.description}</p>

        {Array.isArray(project.highlights) && project.highlights.length > 0 && (
          <ul className="project-highlights">
            {project.highlights.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}

        <div className="project-footer">
          <div className="chip-list">
            {(project.tech || []).map((item) => (
              <span key={item} className="chip">
                {item}
              </span>
            ))}
          </div>

          {(githubUrl || projectUrl) && (
            <div className="project-links">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target={isExternalGithub ? '_blank' : undefined}
                  rel={isExternalGithub ? 'noopener noreferrer' : undefined}
                  className="icon-link"
                  aria-label={`View ${project.title} source code on GitHub`}
                >
                  <Github size={15} />
                  <span>Code</span>
                </a>
              )}
              {projectUrl && (
                <a
                  href={projectUrl}
                  target={isExternalProject ? '_blank' : undefined}
                  rel={isExternalProject ? 'noopener noreferrer' : undefined}
                  className="icon-link icon-link--primary"
                  aria-label={`Open ${project.title} live project`}
                >
                  <ExternalLink size={15} />
                  <span>{isExternalProject ? 'Live Project' : 'View Project'}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function Projects({ projects = PROJECTS }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = new Set(projects.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [projects]);

  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : 'All';

  const visibleProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <section id="projects" className="section">
      <div className="container">
        <motion.div
          className="projects-toolbar"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="section-header">
            <span className="section-eyebrow">// Selected Work</span>
            <h2 className="section-title">Featured Projects</h2>
            <p className="section-subtitle">
              Practical full-stack applications, UI kits, and API services crafted with clean code.
            </p>
          </div>

          <div className="filter-group" role="tablist" aria-label="Filter projects by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div layout className="projects-grid">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
