import { Github, Linkedin, SendHorizontal } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

export default function Footer({ profile = PROFILE }) {
  const year = new Date().getFullYear();

  return (
    <footer
      className="footer"
      style={{
        background: '#090d16',
        borderTop: '1px solid #1e293b',
        color: '#94a3b8',
      }}
    >
      <div className="container footer-inner">
        <div className="footer-brand-wrap">
          <a href="#home" className="footer-brand" aria-label="Back to home">
            <img src="/logo.png" alt="Brook logo" className="footer-logo" />
          </a>
          <span style={{ color: '#94a3b8' }}>
            &copy; {year} {profile?.fullName || PROFILE.fullName}. Built with React (Vite) &amp; Node.js/Express.
          </span>
        </div>
        <div className="footer-links">
          <a
            href={profile?.github || PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link footer-icon-link"
            aria-label="GitHub"
            style={{ color: '#94a3b8' }}
          >
            <Github size={16} />
            <span>GitHub</span>
          </a>
          <a
            href={profile?.linkedin || PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link footer-icon-link"
            aria-label="LinkedIn"
            style={{ color: '#94a3b8' }}
          >
            <Linkedin size={16} />
            <span>LinkedIn</span>
          </a>
          <a
            href={profile?.telegram || PROFILE.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link footer-icon-link"
            aria-label="Telegram"
            style={{ color: '#94a3b8' }}
          >
            <SendHorizontal size={16} />
            <span>Telegram</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
