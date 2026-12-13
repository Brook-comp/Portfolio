import { useEffect, useState } from 'react';
import { ArrowRight, FileText, Mail } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { CV_DATA, PROFILE } from '../data/portfolioData';

const GREETING_PREFIX = 'Hi, I\u2019m ';

export default function Hero({ profile = PROFILE, onOpenCv }) {
  const shouldReduceMotion = useReducedMotion();
  const roles =
    Array.isArray(profile?.typewriterRoles) && profile.typewriterRoles.length > 0
      ? profile.typewriterRoles
      : [profile?.name || PROFILE.name];

  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const currentRole = roles[roleIndex % roles.length] || PROFILE.name;

  useEffect(() => {
    setRoleIndex(0);
    setCharIndex(0);
    setIsDeleting(false);
  }, [roles.join('|')]);

  useEffect(() => {
    if (shouldReduceMotion) {
      return undefined;
    }

    if (!isDeleting && charIndex === currentRole.length) {
      if (roles.length === 1) return undefined;
      const pauseTimer = setTimeout(() => setIsDeleting(true), 2200);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % roles.length);
      return undefined;
    }

    const delay = isDeleting ? 32 : 58;
    const timer = setTimeout(() => {
      setCharIndex((prev) => prev + (isDeleting ? -1 : 1));
    }, delay);

    return () => clearTimeout(timer);
  }, [charIndex, currentRole.length, isDeleting, roles.length, shouldReduceMotion]);

  const displayedRole = shouldReduceMotion ? roles[0] : currentRole.slice(0, charIndex);
  const cvUrl = profile?.cvUrl || PROFILE.cvUrl || CV_DATA.fileUrl;

  return (
    <section id="home" className="hero">
      <div className="container hero-grid">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="status-pill"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
          >
            <span className="status-pulse" aria-hidden="true" />
            <span>{profile?.availability || PROFILE.availability}</span>
          </motion.div>

          <h1 className="hero-title" aria-label={`${GREETING_PREFIX}${roles[0]}`}>
            <span>{GREETING_PREFIX}</span>
            <span className="gradient-text">{displayedRole}</span>
            <motion.span
              className="typewriter-cursor"
              aria-hidden="true"
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
            >
              |
            </motion.span>
          </h1>

          <motion.p
            className="hero-role"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            {profile?.role || PROFILE.role}
          </motion.p>

          <motion.p
            className="hero-bio"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            {profile?.heroSummary || PROFILE.heroSummary}
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
          >
            <a href="#projects" className="btn btn-primary">
              View Projects
              <ArrowRight size={17} />
            </a>
            <a href="#contact" className="btn btn-secondary">
              <Mail size={17} />
              Contact Me
            </a>
            {onOpenCv ? (
              <button type="button" className="btn btn-secondary" onClick={onOpenCv}>
                <FileText size={17} />
                View CV
              </button>
            ) : (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <FileText size={17} />
                View CV
              </a>
            )}
          </motion.div>

          <motion.div
            className="hero-stats"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.55 }}
          >
            {(profile?.stats || PROFILE.stats).map((stat) => (
              <div key={stat.label} className="stat-card">
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-portrait-wrap"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          <motion.div
            className="portrait-glow"
            aria-hidden="true"
            animate={
              shouldReduceMotion
                ? undefined
                : { opacity: [0.65, 1, 0.65], scale: [0.96, 1.04, 0.96] }
            }
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="portrait-ring"
            animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="portrait-inner">
              <img
                src={profile?.photoUrl || PROFILE.photoUrl}
                alt={`${profile?.fullName || PROFILE.fullName} — ${profile?.role || PROFILE.role}`}
                className="portrait-img"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
