import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import AdminPage from './components/AdminPage';
import CvPreviewModal from './components/CvPreviewModal';
import { PROFILE, PROJECTS, SKILL_GROUPS } from './data/portfolioData';

const THEME_STORAGE_KEY = 'portfolio-theme';
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

function isAdminRoute() {
  return window.location.hash === '#admin' || window.location.hash.startsWith('#admin/');
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [isAdminView, setIsAdminView] = useState(isAdminRoute);
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [profile, setProfile] = useState(PROFILE);
  const [skillGroups, setSkillGroups] = useState(SKILL_GROUPS);
  const [projects, setProjects] = useState(PROJECTS);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setIsAdminView(isAdminRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateFromApi() {
      try {
        const [portfolioRes, projectsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/portfolio`),
          fetch(`${API_BASE_URL}/api/projects`),
        ]);

        if (active && portfolioRes.ok) {
          const portfolioJson = await portfolioRes.json();
          if (portfolioJson?.data?.profile) {
            setProfile(portfolioJson.data.profile);
          }
          if (Array.isArray(portfolioJson?.data?.skillGroups)) {
            setSkillGroups(portfolioJson.data.skillGroups);
          }
        }

        if (active && projectsRes.ok) {
          const projectsJson = await projectsRes.json();
          if (Array.isArray(projectsJson?.data)) {
            setProjects(projectsJson.data);
          }
        }
      } catch {
        // Fallback silently to local defaults in portfolioData.js
      }
    }

    hydrateFromApi();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handlePortfolioUpdated = (updated) => {
    if (updated?.profile) setProfile(updated.profile);
    if (Array.isArray(updated?.skillGroups)) setSkillGroups(updated.skillGroups);
  };

  const handleBackToPortfolio = () => {
    window.location.hash = '#home';
    setIsAdminView(false);
  };

  if (isAdminView) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminPage
          theme={theme}
          onToggleTheme={toggleTheme}
          profile={profile}
          skillGroups={skillGroups}
          projects={projects}
          onPortfolioUpdated={handlePortfolioUpdated}
          onProjectsUpdated={setProjects}
          onBackToPortfolio={handleBackToPortfolio}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="page-shell">
        <Navbar
          theme={theme}
          onToggleTheme={toggleTheme}
          profile={profile}
          onOpenCv={() => setCvModalOpen(true)}
        />
        <main>
          <Hero profile={profile} onOpenCv={() => setCvModalOpen(true)} />
          <About profile={profile} onOpenCv={() => setCvModalOpen(true)} />
          <Skills skillGroups={skillGroups} />
          <Projects projects={projects} />
          <ContactForm profile={profile} />
        </main>
        <Footer profile={profile} onOpenCv={() => setCvModalOpen(true)} />
        <CvPreviewModal
          isOpen={cvModalOpen}
          onClose={() => setCvModalOpen(false)}
          cvUrl={profile?.cvUrl || PROFILE.cvUrl}
          fullName={profile?.fullName || PROFILE.fullName}
        />
      </div>
    </MotionConfig>
  );
}
