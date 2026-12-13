import {
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Languages,
  MapPin,
  Phone,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { CV_DATA, PROFILE } from '../data/portfolioData';

const HIGHLIGHT_ICONS = {
  education: GraduationCap,
  location: MapPin,
  focus: Code2,
};

export default function About({ profile = PROFILE, onOpenCv }) {
  const highlights = profile?.aboutHighlights || PROFILE.aboutHighlights;
  const cvUrl = profile?.cvUrl || PROFILE.cvUrl || CV_DATA.fileUrl;

  return (
    <section id="about" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">// About Me</span>
          <h2 className="section-title">Engineering scalable systems from interface to API</h2>
        </motion.div>

        <div className="about-grid">
          <motion.article
            className="card about-bio-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            whileHover={{ y: -4 }}
          >
            <p className="about-bio-text">{profile?.bio || PROFILE.bio}</p>
          </motion.article>

          <div className="about-highlights">
            {highlights.map((item, index) => {
              const Icon = HIGHLIGHT_ICONS[item.id] || Code2;
              return (
                <motion.article
                  key={item.id || item.label}
                  className="card about-highlight-card"
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.12 + index * 0.08 }}
                  whileHover={{ y: -4 }}
                >
                  <div className="about-highlight-icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <div>
                    <span className="about-highlight-label">{item.label}</span>
                    <p className="about-highlight-value">{item.value}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        <motion.div
          id="cv"
          className="card cv-summary-card"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="cv-summary-header">
            <div className="cv-summary-heading">
              <div className="skill-icon-box cv-header-icon" aria-hidden="true">
                <FileText size={21} />
              </div>
              <div>
                <span className="section-eyebrow" style={{ marginBottom: '0.2rem' }}>
                  // Curriculum Vitae
                </span>
                <h3 className="card-title" style={{ marginBottom: '0.35rem' }}>
                  Resume &amp; Project Experience
                </h3>
                <p className="card-desc" style={{ margin: 0 }}>
                  {CV_DATA.summary}
                </p>
              </div>
            </div>

            <div className="cv-summary-actions">
              {onOpenCv && (
                <button type="button" className="btn btn-primary" onClick={onOpenCv}>
                  <FileText size={16} />
                  <span>View CV</span>
                </button>
              )}
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <ExternalLink size={16} />
                <span>Open PDF</span>
              </a>
              <a
                href={cvUrl}
                download={CV_DATA.downloadName}
                className="btn btn-secondary"
              >
                <Download size={16} />
                <span>Download CV</span>
              </a>
            </div>
          </div>

          <div className="cv-summary-grid">
            <div className="cv-experience-col">
              <div className="cv-col-title">
                <Briefcase size={16} />
                <span>Selected Experience (CV)</span>
              </div>

              <div className="cv-timeline">
                {CV_DATA.experience.map((item) => (
                  <div key={item.title} className="cv-timeline-item">
                    <div className="cv-timeline-top">
                      <strong>{item.title}</strong>
                      <span className="cv-year-badge">{item.year}</span>
                    </div>
                    <span className="cv-stack-line">{item.stack}</span>
                    <p className="cv-timeline-desc">{item.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="cv-details-col">
              <div className="cv-detail-box">
                <div className="cv-col-title">
                  <GraduationCap size={16} />
                  <span>Education</span>
                </div>
                <strong className="cv-detail-main">{CV_DATA.education.degree}</strong>
                <span className="cv-detail-sub">
                  {CV_DATA.education.institution} &middot; {CV_DATA.education.expected}
                </span>
              </div>

              <div className="cv-detail-box">
                <div className="cv-col-title">
                  <Code2 size={16} />
                  <span>CV Core Skills</span>
                </div>
                <div className="chip-list">
                  {CV_DATA.skills.map((skill) => (
                    <span key={skill} className="chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="cv-detail-pair">
                <div className="cv-detail-box">
                  <div className="cv-col-title">
                    <Languages size={16} />
                    <span>Languages</span>
                  </div>
                  <span className="cv-detail-main">{CV_DATA.languages.join(' · ')}</span>
                </div>

                <div className="cv-detail-box">
                  <div className="cv-col-title">
                    <Phone size={16} />
                    <span>Direct Phone</span>
                  </div>
                  <a href="tel:+251990186046" className="cv-detail-main cv-phone-link">
                    {profile?.phone || CV_DATA.contact.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
