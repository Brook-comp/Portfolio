import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight, Github, Sun, Moon, Shield, FileText, Download } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { CV_DATA, PROFILE } from '../data/portfolioData';

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({
  theme = 'dark',
  onToggleTheme,
  profile = PROFILE,
  onOpenCv,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isDark = theme === 'dark';
  const githubUrl = profile?.github || PROFILE.github;
  const cvUrl = profile?.cvUrl || PROFILE.cvUrl || CV_DATA.fileUrl;

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="navbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <a href="#home" className="brand" aria-label={`${profile?.name || PROFILE.name} — Home`}>
              <img src="/logo.png" alt="Brook logo" className="brand-logo" />
            </a>
          </div>

          <div className="navbar-right">
            <nav className="nav-links" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => (
                <a key={item.href} href={item.href} className="nav-link">
                  {item.label}
                </a>
              ))}
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-link"
                aria-label="Biruk on GitHub"
              >
                <Github size={16} />
                <span>GitHub</span>
              </a>
              <a href="#contact" className="nav-cta">
                Let&apos;s Talk
                <ArrowUpRight size={15} />
              </a>
            </nav>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />

            <motion.aside
              id="mobile-nav-drawer"
              className="nav-drawer nav-drawer--open"
              aria-label="Mobile navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            >
              <div className="drawer-header">
                <a
                  href="#home"
                  className="brand"
                  aria-label="Home"
                  onClick={() => setMenuOpen(false)}
                >
                  <img src="/logo.png" alt="Brook logo" className="brand-logo" style={{ height: '38px', transform: 'none' }} />
                </a>
                <button
                  type="button"
                  className="drawer-close-btn"
                  aria-label="Close navigation menu"
                  onClick={() => setMenuOpen(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="drawer-nav">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="drawer-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                ))}

                <div className="drawer-divider" />

                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="drawer-link drawer-link--icon"
                  onClick={() => setMenuOpen(false)}
                >
                  <Github size={16} />
                  <span>GitHub</span>
                </a>

                {onOpenCv ? (
                  <button
                    type="button"
                    className="drawer-link drawer-link--icon drawer-link-btn"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenCv();
                    }}
                  >
                    <FileText size={16} />
                    <span>View CV</span>
                  </button>
                ) : (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="drawer-link drawer-link--icon"
                    onClick={() => setMenuOpen(false)}
                  >
                    <FileText size={16} />
                    <span>View CV</span>
                  </a>
                )}

                <a
                  href={cvUrl}
                  download={CV_DATA.downloadName}
                  className="drawer-link drawer-link--icon"
                  onClick={() => setMenuOpen(false)}
                >
                  <Download size={16} />
                  <span>Download CV</span>
                </a>

                <a
                  href="#admin"
                  className="drawer-link drawer-link--icon"
                  onClick={() => setMenuOpen(false)}
                >
                  <Shield size={16} />
                  <span>Admin Portal</span>
                </a>

                <a
                  href="#contact"
                  className="drawer-cta"
                  onClick={() => setMenuOpen(false)}
                >
                  Let&apos;s Talk
                  <ArrowUpRight size={15} />
                </a>
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
