import { Github, Linkedin, SendHorizontal, AtSign, Instagram, Shield, FileText, Download } from 'lucide-react';
import { CV_DATA, PROFILE } from '../data/portfolioData';

export default function Footer({ profile = PROFILE, onOpenCv }) {
  const year = new Date().getFullYear();
  const cvUrl = profile?.cvUrl || PROFILE.cvUrl || CV_DATA.fileUrl;

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand-wrap">
          <a href="#home" className="footer-brand" aria-label="Back to home">
            <img src="/logo.png" alt="Brook logo" className="footer-logo" />
          </a>
          <span>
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
          >
            <SendHorizontal size={16} />
            <span>Telegram</span>
          </a>
          <a
            href={profile?.threads || PROFILE.threads}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link footer-icon-link"
            aria-label="Threads"
          >
            <AtSign size={16} />
            <span>Threads</span>
          </a>
          <a
            href={profile?.instagram || PROFILE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link footer-icon-link"
            aria-label="Instagram"
          >
            <Instagram size={16} />
            <span>Instagram</span>
          </a>
          {onOpenCv ? (
            <button
              type="button"
              onClick={onOpenCv}
              className="nav-link footer-icon-link footer-action-btn"
              aria-label="View CV"
            >
              <FileText size={15} />
              <span>View CV</span>
            </button>
          ) : (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link footer-icon-link"
              aria-label="View CV"
            >
              <FileText size={15} />
              <span>View CV</span>
            </a>
          )}
          <a
            href={cvUrl}
            download={CV_DATA.downloadName}
            className="nav-link footer-icon-link"
            aria-label="Download CV"
          >
            <Download size={15} />
            <span>Download CV</span>
          </a>
          <a href="#admin" className="nav-link footer-icon-link" aria-label="Admin Portal">
            <Shield size={15} />
            <span>Admin</span>
          </a>
          <a href="#home" className="nav-link">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
