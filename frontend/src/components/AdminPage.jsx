import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  Github,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Moon,
  Plus,
  RefreshCw,
  Save,
  Sliders,
  Star,
  Sun,
  Trash2,
  Edit3,
  Layers,
  Upload,
  X,
} from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const SESSION_STORAGE_KEY = 'portfolio-admin-session';

const SKILL_ICON_OPTIONS = [
  'react',
  'javascript',
  'vite',
  'html',
  'css',
  'rest',
  'nodejs',
  'express',
  'api',
  'validation',
  'security',
  'database',
  'git',
  'package',
  'env',
  'testing',
  'responsive',
  'performance',
  'code',
];

const EMPTY_PROJECT_FORM = {
  id: '',
  title: '',
  category: 'Full-Stack',
  tagline: '',
  description: '',
  techText: '',
  highlightsText: '',
  githubUrl: 'https://github.com/Brook-Comp',
  projectUrl: '',
  image: '',
  featured: true,
};

const ACCEPTED_IMAGE_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.jpe',
  '.jfif',
  '.webp',
  '.gif',
  '.avif',
  '.svg',
  '.svgz',
  '.bmp',
  '.dib',
  '.ico',
  '.cur',
  '.tif',
  '.tiff',
  '.heic',
  '.heif',
  '.jxl',
  '.apng',
  '.jp2',
  '.j2k',
  '.tga',
  '.psd',
  '.raw',
  '.cr2',
  '.nef',
  '.dng',
];

function isValidClientImageFile(file) {
  if (!file) return false;
  if (typeof file.type === 'string' && file.type.toLowerCase().startsWith('image/')) {
    return true;
  }
  const lowerName = String(file.name || '').toLowerCase();
  return ACCEPTED_IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
}

function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') && API_BASE_URL) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return trimmed;
}

function ProjectThumb({ image, title }) {
  const [hasError, setHasError] = useState(false);
  const src = resolveMediaUrl(image);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div className="admin-project-thumb admin-project-thumb--fallback" aria-hidden="true">
        <ImageIcon size={20} />
        <span>No Photo</span>
      </div>
    );
  }

  return (
    <div className="admin-project-thumb">
      <img src={src} alt={`${title} preview`} onError={() => setHasError(true)} />
    </div>
  );
}

function formatTimestamp(iso) {
  if (!iso) return 'Unknown date';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function safeParseJson(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export default function AdminPage({
  theme = 'dark',
  onToggleTheme,
  profile,
  skillGroups,
  projects,
  onPortfolioUpdated,
  onProjectsUpdated,
  onBackToPortfolio,
}) {
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [adminUsername, setAdminUsername] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(Boolean(token));
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState('overview');
  const [banner, setBanner] = useState({ type: 'idle', text: '' });

  // Messages state
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageFilter, setMessageFilter] = useState('all');

  // Portfolio & Skills editor draft state
  const [profileDraft, setProfileDraft] = useState(() => ({
    ...profile,
    typewriterRolesText: Array.isArray(profile?.typewriterRoles)
      ? profile.typewriterRoles.join('\n')
      : profile?.name || '',
  }));
  const [skillsDraft, setSkillsDraft] = useState(() => structuredClone(skillGroups || []));
  const [isSavingPortfolio, setIsSavingPortfolio] = useState(false);

  // Project manager form state
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [isSavingProject, setIsSavingProject] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoPreviewError, setPhotoPreviewError] = useState(false);
  const fileInputRef = useRef(null);

  const isDark = theme === 'dark';

  const authHeaders = useCallback(
    (extra = {}) => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...extra,
    }),
    [token]
  );

  const loadMessages = useCallback(
    async (overrideToken = token) => {
      if (!overrideToken) return;
      setMessagesLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/messages`, {
          headers: { Authorization: `Bearer ${overrideToken}` },
        });
        const data = await safeParseJson(res);
        if (res.ok && Array.isArray(data?.data)) {
          setMessages(data.data);
        }
      } catch {
        // Keep existing state if request fails
      } finally {
        setMessagesLoading(false);
      }
    },
    [token]
  );

  const verifyExistingSession = useCallback(
    async (savedToken) => {
      if (!savedToken) {
        setIsCheckingAuth(false);
        return;
      }

      setIsCheckingAuth(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/verify`, {
          headers: { Authorization: `Bearer ${savedToken}` },
        });
        if (!res.ok) {
          setIsUnlocked(false);
          setToken('');
          try {
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
          } catch {
            // Ignore
          }
          return;
        }
        const data = await safeParseJson(res);
        setAdminUsername(data?.username || 'admin');
        setIsUnlocked(true);
        await loadMessages(savedToken);
      } catch {
        setIsUnlocked(false);
      } finally {
        setIsCheckingAuth(false);
      }
    },
    [loadMessages]
  );

  const handleLogin = useCallback(
    async (username, password) => {
      const cleanUser = username.trim();
      if (!cleanUser || !password) {
        setAuthError('Please enter both your username and password.');
        return;
      }

      setIsCheckingAuth(true);
      setAuthError('');

      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password }),
        });
        const data = await safeParseJson(res);

        if (!data) {
          setIsUnlocked(false);
          setAuthError(
            'Could not reach the backend Express API on port 5000. Run "cd backend; npm run dev" and try again.'
          );
          return;
        }

        if (!res.ok || !data.token) {
          setIsUnlocked(false);
          setAuthError(data.message || 'Invalid username or password.');
          return;
        }

        setToken(data.token);
        setAdminUsername(data.username || cleanUser);
        setIsUnlocked(true);
        setPasswordInput('');
        try {
          sessionStorage.setItem(SESSION_STORAGE_KEY, data.token);
        } catch {
          // Ignore
        }
        await loadMessages(data.token);
      } catch {
        setAuthError('Could not connect to backend API. Ensure Express is running on port 5000.');
      } finally {
        setIsCheckingAuth(false);
      }
    },
    [loadMessages]
  );

  useEffect(() => {
    if (token && !isUnlocked) {
      verifyExistingSession(token);
    } else {
      setIsCheckingAuth(false);
    }
    // Run once on mount if a session token was cached in sessionStorage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setProfileDraft({
      ...profile,
      typewriterRolesText: Array.isArray(profile?.typewriterRoles)
        ? profile.typewriterRoles.join('\n')
        : profile?.name || '',
    });
  }, [profile]);

  useEffect(() => {
    setSkillsDraft(structuredClone(skillGroups || []));
  }, [skillGroups]);

  const handleLock = () => {
    setIsUnlocked(false);
    setToken('');
    setAdminUsername('');
    setPasswordInput('');
    setMessages([]);
    setBanner({ type: 'idle', text: '' });
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  // ── Portfolio & Skills Handlers ──────────────────────────────────────────────
  const handleProfileField = (field, value) => {
    setProfileDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleHighlightChange = (index, field, value) => {
    setProfileDraft((prev) => {
      const next = [...(prev.aboutHighlights || [])];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, aboutHighlights: next };
    });
  };

  const handleAddSkillGroup = () => {
    setSkillsDraft((prev) => [
      ...prev,
      {
        id: `group-${Date.now()}`,
        title: 'New Category',
        description: 'Describe this capability group.',
        items: [{ label: 'New Skill', icon: 'code' }],
      },
    ]);
  };

  const handleRemoveSkillGroup = (groupIndex) => {
    setSkillsDraft((prev) => prev.filter((_, idx) => idx !== groupIndex));
  };

  const handleSkillGroupField = (groupIndex, field, value) => {
    setSkillsDraft((prev) =>
      prev.map((group, idx) => (idx === groupIndex ? { ...group, [field]: value } : group))
    );
  };

  const handleAddSkillItem = (groupIndex) => {
    setSkillsDraft((prev) =>
      prev.map((group, idx) =>
        idx === groupIndex
          ? { ...group, items: [...(group.items || []), { label: '', icon: 'code' }] }
          : group
      )
    );
  };

  const handleSkillItemChange = (groupIndex, itemIndex, field, value) => {
    setSkillsDraft((prev) =>
      prev.map((group, idx) => {
        if (idx !== groupIndex) return group;
        const nextItems = (group.items || []).map((item, i) => {
          if (i !== itemIndex) return item;
          const normalized = typeof item === 'string' ? { label: item, icon: 'code' } : item;
          return { ...normalized, [field]: value };
        });
        return { ...group, items: nextItems };
      })
    );
  };

  const handleRemoveSkillItem = (groupIndex, itemIndex) => {
    setSkillsDraft((prev) =>
      prev.map((group, idx) =>
        idx === groupIndex
          ? { ...group, items: (group.items || []).filter((_, i) => i !== itemIndex) }
          : group
      )
    );
  };

  const handleSavePortfolio = async (event) => {
    event.preventDefault();
    setIsSavingPortfolio(true);
    setBanner({ type: 'idle', text: '' });

    const typewriterRoles = profileDraft.typewriterRolesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      profile: {
        ...profileDraft,
        typewriterRoles: typewriterRoles.length > 0 ? typewriterRoles : [profileDraft.name],
      },
      skillGroups: skillsDraft,
    };
    delete payload.profile.typewriterRolesText;

    try {
      const res = await fetch(`${API_BASE_URL}/api/portfolio`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await safeParseJson(res);

      if (!res.ok) {
        setBanner({
          type: 'error',
          text: data?.message || 'Failed to save portfolio changes.',
        });
        return;
      }

      if (data?.data) {
        onPortfolioUpdated(data.data);
      }
      setBanner({
        type: 'success',
        text: data?.message || 'Portfolio profile & skills saved!',
      });
    } catch {
      setBanner({ type: 'error', text: 'Network error while saving portfolio.' });
    } finally {
      setIsSavingPortfolio(false);
    }
  };

  // ── Projects CRUD Handlers ───────────────────────────────────────────────────
  const handleEditProject = (project) => {
    setIsEditingProject(true);
    setPhotoPreviewError(false);
    setProjectForm({
      id: project.id,
      title: project.title || '',
      category: project.category || 'Full-Stack',
      tagline: project.tagline || '',
      description: project.description || '',
      techText: (project.tech || []).join(', '),
      highlightsText: (project.highlights || []).join('\n'),
      githubUrl: project.githubUrl ?? project.repoUrl ?? '',
      projectUrl: project.projectUrl ?? project.liveUrl ?? '',
      image: project.image ?? project.photo ?? '',
      featured: Boolean(project.featured),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetProjectForm = () => {
    setIsEditingProject(false);
    setPhotoPreviewError(false);
    setProjectForm(EMPTY_PROJECT_FORM);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleProjectPhotoFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!isValidClientImageFile(file)) {
      setBanner({
        type: 'error',
        text: 'Unsupported file selected. Please choose any valid image file (.png, .jpg, .webp, .gif, .avif, .svg, .bmp, .ico, .tiff, etc.).',
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setBanner({
        type: 'error',
        text: 'Image file exceeds the 15 MB upload limit.',
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploadingPhoto(true);
    setBanner({ type: 'idle', text: '' });

    try {
      const res = await fetch(`${API_BASE_URL}/api/projects/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': file.type || 'application/octet-stream',
          'X-File-Name': encodeURIComponent(file.name || 'project-image'),
        },
        body: file,
      });

      const data = await safeParseJson(res);
      if (!res.ok || !data?.url) {
        setBanner({
          type: 'error',
          text: data?.message || 'Failed to upload image. Ensure the Express backend is running.',
        });
        return;
      }

      setPhotoPreviewError(false);
      setProjectForm((prev) => ({ ...prev, image: data.url }));
      setBanner({
        type: 'success',
        text: `Uploaded "${file.name}". Remember to click "${isEditingProject ? 'Update Project' : 'Add Project'}" to save it.`,
      });
    } catch {
      setBanner({
        type: 'error',
        text: 'Network error while uploading project photo.',
      });
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProject = async (event) => {
    event.preventDefault();
    setIsSavingProject(true);
    setBanner({ type: 'idle', text: '' });

    const payload = {
      title: projectForm.title,
      category: projectForm.category,
      tagline: projectForm.tagline,
      description: projectForm.description,
      tech: projectForm.techText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      highlights: projectForm.highlightsText
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean),
      githubUrl: projectForm.githubUrl,
      repoUrl: projectForm.githubUrl,
      projectUrl: projectForm.projectUrl,
      liveUrl: projectForm.projectUrl,
      image: projectForm.image,
      featured: projectForm.featured,
    };

    try {
      const endpoint = isEditingProject
        ? `${API_BASE_URL}/api/projects/${encodeURIComponent(projectForm.id)}`
        : `${API_BASE_URL}/api/projects`;
      const method = isEditingProject ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await safeParseJson(res);

      if (!res.ok) {
        const firstFieldError = data?.errors ? Object.values(data.errors)[0] : '';
        setBanner({
          type: 'error',
          text: firstFieldError || data?.message || 'Unable to save project.',
        });
        return;
      }

      if (Array.isArray(data?.projects)) {
        onProjectsUpdated(data.projects);
      }
      setBanner({
        type: 'success',
        text: data?.message || (isEditingProject ? 'Project updated.' : 'Project added.'),
      });
      handleResetProjectForm();
    } catch {
      setBanner({ type: 'error', text: 'Network error while saving project.' });
    } finally {
      setIsSavingProject(false);
    }
  };

  const handleToggleFeatured = async (project) => {
    setBanner({ type: 'idle', text: '' });
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects/${encodeURIComponent(project.id)}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ featured: !project.featured }),
      });
      const data = await safeParseJson(res);
      if (res.ok && Array.isArray(data?.projects)) {
        onProjectsUpdated(data.projects);
      }
    } catch {
      setBanner({ type: 'error', text: 'Failed to update featured status.' });
    }
  };

  const handleMoveProject = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    onProjectsUpdated(reordered);

    try {
      const res = await fetch(`${API_BASE_URL}/api/projects/reorder`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ ids: reordered.map((p) => p.id) }),
      });
      const data = await safeParseJson(res);
      if (res.ok && Array.isArray(data?.data)) {
        onProjectsUpdated(data.data);
      }
    } catch {
      setBanner({ type: 'error', text: 'Failed to persist project order.' });
    }
  };

  const handleDeleteProject = async (projectId) => {
    setBanner({ type: 'idle', text: '' });
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects/${encodeURIComponent(projectId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await safeParseJson(res);
      if (!res.ok) {
        setBanner({ type: 'error', text: data?.message || 'Failed to delete project.' });
        return;
      }
      if (Array.isArray(data?.projects)) {
        onProjectsUpdated(data.projects);
      }
      if (projectForm.id === projectId) {
        handleResetProjectForm();
      }
      setBanner({ type: 'success', text: 'Project deleted.' });
    } catch {
      setBanner({ type: 'error', text: 'Network error while deleting project.' });
    }
  };

  // ── Messages Inbox Handlers ──────────────────────────────────────────────────
  const handleToggleMessageRead = async (msg) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/messages/${encodeURIComponent(msg.id)}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ read: !msg.read }),
      });
      const data = await safeParseJson(res);
      if (res.ok && data?.data) {
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? data.data : m)));
      }
    } catch {
      setBanner({ type: 'error', text: 'Failed to update message status.' });
    }
  };

  const handleDeleteMessage = async (msgId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/messages/${encodeURIComponent(msgId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== msgId));
        setBanner({ type: 'success', text: 'Message deleted.' });
      }
    } catch {
      setBanner({ type: 'error', text: 'Failed to delete message.' });
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;
  const filteredMessages = messages.filter((m) => {
    if (messageFilter === 'unread') return !m.read;
    if (messageFilter === 'read') return m.read;
    return true;
  });

  // ── Username & Password Login Screen ─────────────────────────────────────────
  if (!isUnlocked) {
    return (
      <div className="page-shell admin-shell">
        <header className="navbar">
          <div className="container navbar-inner">
            <div className="navbar-left">
              <button type="button" className="btn btn-secondary admin-back-btn" onClick={onBackToPortfolio}>
                <ArrowLeft size={16} />
                <span>Back to Portfolio</span>
              </button>
            </div>
            <div className="navbar-right">
              <button
                type="button"
                className="theme-toggle-btn"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </header>

        <main className="admin-unlock-wrap">
          <div className="container" style={{ maxWidth: '480px' }}>
            <form
              className="card admin-unlock-card"
              onSubmit={(e) => {
                e.preventDefault();
                handleLogin(usernameInput, passwordInput);
              }}
            >
              <div className="skill-icon-box" style={{ marginBottom: '0.75rem' }}>
                <Lock size={22} />
              </div>
              <h1 className="section-title" style={{ fontSize: '1.65rem', marginBottom: '0.4rem' }}>
                Admin Portal Sign In
              </h1>
              <p className="card-desc" style={{ marginBottom: '1.25rem' }}>
                Sign in with your admin username and password to manage portfolio content,
                projects, and messages.
              </p>

              {authError && (
                <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{authError}</span>
                </div>
              )}

              <div className="field" style={{ marginBottom: '1rem' }}>
                <label htmlFor="admin-username-input">Username</label>
                <input
                  id="admin-username-input"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter admin username..."
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="field" style={{ marginBottom: '1.2rem' }}>
                <label htmlFor="admin-password-input">Password</label>
                <div className="admin-token-row">
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter admin password..."
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="theme-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="admin-unlock-actions">
                <button type="submit" className="btn btn-primary" disabled={isCheckingAuth}>
                  <Lock size={16} />
                  <span>{isCheckingAuth ? 'Signing In...' : 'Sign In'}</span>
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // ── Authenticated Admin Dashboard ────────────────────────────────────────────
  return (
    <div className="page-shell admin-shell">
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="navbar-left">
            <button type="button" className="btn btn-secondary admin-back-btn" onClick={onBackToPortfolio}>
              <ArrowLeft size={16} />
              <span>Back to Portfolio</span>
            </button>
            <span className="admin-header-title">
              Admin Portal{adminUsername ? ` · ${adminUsername}` : ''}
            </span>
          </div>

          <div className="navbar-right">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => loadMessages()}
              aria-label="Refresh messages"
              title="Refresh messages"
            >
              <RefreshCw size={17} />
            </button>
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="icon-link"
              onClick={handleLock}
              aria-label="Lock admin portal"
            >
              <LogOut size={15} />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="section admin-main">
        <div className="container">
          <div className="admin-tabs" role="tablist" aria-label="Admin sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              className={`filter-btn admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={16} />
              <span>Overview</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'portfolio'}
              className={`filter-btn admin-tab-btn ${activeTab === 'portfolio' ? 'active' : ''}`}
              onClick={() => setActiveTab('portfolio')}
            >
              <Sliders size={16} />
              <span>Portfolio &amp; Skills</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'projects'}
              className={`filter-btn admin-tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
              onClick={() => setActiveTab('projects')}
            >
              <FolderGit2 size={16} />
              <span>Projects ({projects.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'messages'}
              className={`filter-btn admin-tab-btn ${activeTab === 'messages' ? 'active' : ''}`}
              onClick={() => setActiveTab('messages')}
            >
              <Inbox size={16} />
              <span>Messages</span>
              {unreadCount > 0 && <span className="admin-badge">{unreadCount}</span>}
            </button>
          </div>

          {banner.type !== 'idle' && (
            <div
              className={`alert ${banner.type === 'success' ? 'alert-success' : 'alert-error'}`}
              style={{ marginBottom: '1.5rem' }}
              role={banner.type === 'error' ? 'alert' : 'status'}
            >
              {banner.type === 'success' ? (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              ) : (
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              )}
              <span>{banner.text}</span>
            </div>
          )}

          {/* ── OVERVIEW TAB ─────────────────────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="admin-overview">
              <div className="admin-stats-grid">
                <div className="card admin-stat-card">
                  <span className="contact-meta-label">Total Messages</span>
                  <strong className="admin-stat-number">{messages.length}</strong>
                  <span className="card-desc" style={{ margin: 0 }}>
                    {unreadCount} unread in inbox
                  </span>
                </div>
                <div className="card admin-stat-card">
                  <span className="contact-meta-label">Unread Messages</span>
                  <strong className="admin-stat-number">{unreadCount}</strong>
                  <span className="card-desc" style={{ margin: 0 }}>
                    Awaiting review
                  </span>
                </div>
                <div className="card admin-stat-card">
                  <span className="contact-meta-label">Portfolio Projects</span>
                  <strong className="admin-stat-number">{projects.length}</strong>
                  <span className="card-desc" style={{ margin: 0 }}>
                    {projects.filter((p) => p.featured).length} marked featured
                  </span>
                </div>
                <div className="card admin-stat-card">
                  <span className="contact-meta-label">Skill Categories</span>
                  <strong className="admin-stat-number">{skillGroups.length}</strong>
                  <span className="card-desc" style={{ margin: 0 }}>
                    {skillGroups.reduce((sum, g) => sum + (g.items?.length || 0), 0)} total skills
                  </span>
                </div>
              </div>

              <div className="admin-overview-panels">
                <div className="card">
                  <div className="admin-panel-header">
                    <h2 className="card-title" style={{ margin: 0 }}>
                      Recent Messages
                    </h2>
                    <button
                      type="button"
                      className="icon-link"
                      onClick={() => setActiveTab('messages')}
                    >
                      Open Inbox
                    </button>
                  </div>
                  {messages.length === 0 ? (
                    <p className="card-desc" style={{ margin: 0 }}>
                      No contact messages received yet.
                    </p>
                  ) : (
                    <div className="admin-mini-list">
                      {messages.slice(0, 4).map((msg) => (
                        <div key={msg.id} className="admin-mini-item">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <strong>{msg.name}</strong>
                              {!msg.read && <span className="admin-pill-unread">Unread</span>}
                            </div>
                            <div className="card-desc" style={{ margin: '0.15rem 0 0', fontSize: '0.85rem' }}>
                              {msg.subject} — {msg.email}
                            </div>
                          </div>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {formatTimestamp(msg.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="card">
                  <div className="admin-panel-header">
                    <h2 className="card-title" style={{ margin: 0 }}>
                      Quick Actions
                    </h2>
                  </div>
                  <div className="admin-quick-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveTab('portfolio')}
                    >
                      <Sliders size={16} />
                      <span>Edit Bio, Links &amp; Skills</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setActiveTab('projects')}
                    >
                      <Plus size={16} />
                      <span>Manage Portfolio Projects</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setActiveTab('messages')}
                    >
                      <Inbox size={16} />
                      <span>Review Contact Inbox ({unreadCount} unread)</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── PORTFOLIO & SKILLS EDITOR TAB ────────────────────────────── */}
          {activeTab === 'portfolio' && (
            <form className="admin-editor-stack" onSubmit={handleSavePortfolio}>
              <div className="card">
                <h2 className="card-title">Hero &amp; Identity</h2>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="adm-name">Full Name</label>
                    <input
                      id="adm-name"
                      value={profileDraft.name || ''}
                      onChange={(e) => handleProfileField('name', e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="adm-availability">Availability Badge</label>
                    <input
                      id="adm-availability"
                      value={profileDraft.availability || ''}
                      onChange={(e) => handleProfileField('availability', e.target.value)}
                    />
                  </div>
                </div>

                <div className="field" style={{ marginTop: '1rem' }}>
                  <label htmlFor="adm-role">Headline / Role</label>
                  <input
                    id="adm-role"
                    value={profileDraft.role || ''}
                    onChange={(e) => handleProfileField('role', e.target.value)}
                    required
                  />
                </div>

                <div className="field" style={{ marginTop: '1rem' }}>
                  <label htmlFor="adm-typewriter">Typewriter Roles (one per line)</label>
                  <textarea
                    id="adm-typewriter"
                    rows={3}
                    value={profileDraft.typewriterRolesText || ''}
                    onChange={(e) => handleProfileField('typewriterRolesText', e.target.value)}
                  />
                </div>

                <div className="field" style={{ marginTop: '1rem' }}>
                  <label htmlFor="adm-summary">Hero Summary</label>
                  <textarea
                    id="adm-summary"
                    rows={3}
                    value={profileDraft.heroSummary || ''}
                    onChange={(e) => handleProfileField('heroSummary', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="card">
                <h2 className="card-title">About &amp; Highlights</h2>
                <div className="field">
                  <label htmlFor="adm-bio">About Bio</label>
                  <textarea
                    id="adm-bio"
                    rows={5}
                    value={profileDraft.bio || ''}
                    onChange={(e) => handleProfileField('bio', e.target.value)}
                    required
                  />
                </div>

                <div className="admin-highlights-grid" style={{ marginTop: '1rem' }}>
                  {(profileDraft.aboutHighlights || []).map((item, idx) => (
                    <div key={item.id || idx} className="admin-subcard">
                      <div className="field">
                        <label>Highlight Label</label>
                        <input
                          value={item.label || ''}
                          onChange={(e) => handleHighlightChange(idx, 'label', e.target.value)}
                        />
                      </div>
                      <div className="field" style={{ marginTop: '0.6rem' }}>
                        <label>Highlight Value</label>
                        <input
                          value={item.value || ''}
                          onChange={(e) => handleHighlightChange(idx, 'value', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h2 className="card-title">Contact &amp; Social Links</h2>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="adm-email">Email</label>
                    <input
                      id="adm-email"
                      type="email"
                      value={profileDraft.email || ''}
                      onChange={(e) => handleProfileField('email', e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="adm-location">Location</label>
                    <input
                      id="adm-location"
                      value={profileDraft.location || ''}
                      onChange={(e) => handleProfileField('location', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="adm-github">GitHub URL</label>
                    <input
                      id="adm-github"
                      value={profileDraft.github || ''}
                      onChange={(e) => handleProfileField('github', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="adm-linkedin">LinkedIn URL</label>
                    <input
                      id="adm-linkedin"
                      value={profileDraft.linkedin || ''}
                      onChange={(e) => handleProfileField('linkedin', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="adm-telegram">Telegram URL</label>
                    <input
                      id="adm-telegram"
                      value={profileDraft.telegram || ''}
                      onChange={(e) => handleProfileField('telegram', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="adm-threads">Threads URL</label>
                    <input
                      id="adm-threads"
                      value={profileDraft.threads || ''}
                      onChange={(e) => handleProfileField('threads', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="adm-instagram">Instagram URL</label>
                    <input
                      id="adm-instagram"
                      value={profileDraft.instagram || ''}
                      onChange={(e) => handleProfileField('instagram', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="admin-panel-header">
                  <h2 className="card-title" style={{ margin: 0 }}>
                    Skills Categories &amp; Items
                  </h2>
                  <button type="button" className="icon-link" onClick={handleAddSkillGroup}>
                    <Plus size={15} />
                    <span>Add Category</span>
                  </button>
                </div>

                <div className="admin-skills-editor">
                  {skillsDraft.map((group, groupIdx) => (
                    <div key={group.id || groupIdx} className="admin-subcard">
                      <div className="admin-panel-header">
                        <strong>Category #{groupIdx + 1}</strong>
                        <button
                          type="button"
                          className="icon-link admin-danger-btn"
                          onClick={() => handleRemoveSkillGroup(groupIdx)}
                        >
                          <Trash2 size={14} />
                          <span>Remove Group</span>
                        </button>
                      </div>

                      <div className="form-row">
                        <div className="field">
                          <label>Category Title</label>
                          <input
                            value={group.title || ''}
                            onChange={(e) =>
                              handleSkillGroupField(groupIdx, 'title', e.target.value)
                            }
                          />
                        </div>
                        <div className="field">
                          <label>Description</label>
                          <input
                            value={group.description || ''}
                            onChange={(e) =>
                              handleSkillGroupField(groupIdx, 'description', e.target.value)
                            }
                          />
                        </div>
                      </div>

                      <div className="admin-skill-items">
                        {(group.items || []).map((item, itemIdx) => {
                          const label = typeof item === 'string' ? item : item.label;
                          const icon = typeof item === 'string' ? 'code' : item.icon || 'code';
                          return (
                            <div key={itemIdx} className="admin-skill-item-row">
                              <input
                                value={label}
                                placeholder="Skill label"
                                onChange={(e) =>
                                  handleSkillItemChange(groupIdx, itemIdx, 'label', e.target.value)
                                }
                              />
                              <select
                                value={icon}
                                onChange={(e) =>
                                  handleSkillItemChange(groupIdx, itemIdx, 'icon', e.target.value)
                                }
                                aria-label="Skill icon"
                              >
                                {SKILL_ICON_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                className="icon-link admin-danger-btn"
                                onClick={() => handleRemoveSkillItem(groupIdx, itemIdx)}
                                aria-label="Remove skill"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        className="icon-link"
                        style={{ marginTop: '0.75rem' }}
                        onClick={() => handleAddSkillItem(groupIdx)}
                      >
                        <Plus size={14} />
                        <span>Add Skill</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-save-bar">
                <button type="submit" className="btn btn-primary" disabled={isSavingPortfolio}>
                  <Save size={17} />
                  <span>{isSavingPortfolio ? 'Saving...' : 'Save Portfolio & Skills'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ── PROJECTS MANAGER TAB ─────────────────────────────────────── */}
          {activeTab === 'projects' && (
            <div className="admin-projects-layout">
              <form className="card" onSubmit={handleSaveProject}>
                <div className="admin-panel-header">
                  <h2 className="card-title" style={{ margin: 0 }}>
                    {isEditingProject ? 'Edit Project' : 'Add New Project'}
                  </h2>
                  {isEditingProject && (
                    <button type="button" className="icon-link" onClick={handleResetProjectForm}>
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="form-row">
                  <div className="field">
                    <label htmlFor="proj-title">Project Title</label>
                    <input
                      id="proj-title"
                      placeholder="e.g. UniTrack Attendance"
                      value={projectForm.title}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="proj-category">Category</label>
                    <input
                      id="proj-category"
                      placeholder="Full-Stack / Frontend / Backend"
                      value={projectForm.category}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, category: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="field" style={{ marginTop: '1rem' }}>
                  <label htmlFor="proj-tagline">Tagline / Short Summary</label>
                  <input
                    id="proj-tagline"
                    placeholder="One-line value proposition"
                    value={projectForm.tagline}
                    onChange={(e) =>
                      setProjectForm((prev) => ({ ...prev, tagline: e.target.value }))
                    }
                  />
                </div>

                <div className="field" style={{ marginTop: '1rem' }}>
                  <label htmlFor="proj-desc">Description</label>
                  <textarea
                    id="proj-desc"
                    rows={3}
                    placeholder="Detailed project summary..."
                    value={projectForm.description}
                    onChange={(e) =>
                      setProjectForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="form-row" style={{ marginTop: '1rem' }}>
                  <div className="field">
                    <label htmlFor="proj-tech">Tech Stack (comma-separated)</label>
                    <input
                      id="proj-tech"
                      placeholder="React, Node.js, PostgreSQL"
                      value={projectForm.techText}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, techText: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="proj-repo">GitHub Repository URL</label>
                    <input
                      id="proj-repo"
                      placeholder="https://github.com/Brook-Comp/..."
                      value={projectForm.githubUrl}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, githubUrl: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="form-row" style={{ marginTop: '1rem' }}>
                  <div className="field">
                    <label htmlFor="proj-live">Project URL (Live Demo / App)</label>
                    <input
                      id="proj-live"
                      placeholder="https://your-live-project.com (optional)"
                      value={projectForm.projectUrl}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, projectUrl: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field" style={{ justifyContent: 'flex-end' }}>
                    <label className="admin-checkbox-label">
                      <input
                        type="checkbox"
                        checked={projectForm.featured}
                        onChange={(e) =>
                          setProjectForm((prev) => ({ ...prev, featured: e.target.checked }))
                        }
                      />
                      <span>Mark as Featured Project</span>
                    </label>
                  </div>
                </div>

                <div className="field" style={{ marginTop: '1rem' }}>
                  <label htmlFor="proj-image">Project Photo (Upload Image or Enter URL)</label>
                  <div className="admin-photo-controls">
                    <input
                      id="proj-image"
                      placeholder="https://... or /uploads/... (optional)"
                      value={projectForm.image}
                      onChange={(e) => {
                        setPhotoPreviewError(false);
                        setProjectForm((prev) => ({ ...prev, image: e.target.value }));
                      }}
                    />
                    <input
                      ref={fileInputRef}
                      id="proj-image-file"
                      type="file"
                      accept="image/*"
                      className="sr-only-input"
                      onChange={handleProjectPhotoFileChange}
                    />
                    <label
                      htmlFor="proj-image-file"
                      className={`btn btn-secondary admin-upload-btn ${isUploadingPhoto ? 'is-disabled' : ''}`}
                    >
                      <Upload size={15} />
                      <span>{isUploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                    </label>
                    {projectForm.image && (
                      <button
                        type="button"
                        className="icon-link admin-danger-btn"
                        onClick={() => {
                          setPhotoPreviewError(false);
                          setProjectForm((prev) => ({ ...prev, image: '' }));
                        }}
                      >
                        <X size={14} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <span className="admin-field-hint">
                    Supports all image formats (.png, .jpg, .jpeg, .webp, .gif, .avif, .svg, .bmp, .ico, .tiff, etc.).
                  </span>

                  <div className="admin-photo-preview-box">
                    {projectForm.image && !photoPreviewError ? (
                      <img
                        src={resolveMediaUrl(projectForm.image)}
                        alt="Selected project preview"
                        onError={() => setPhotoPreviewError(true)}
                      />
                    ) : (
                      <div className="admin-photo-placeholder">
                        <ImageIcon size={24} />
                        <span>
                          {photoPreviewError
                            ? 'Could not load image preview. Check URL or upload a file.'
                            : 'No photo selected — portfolio card will show a clean visual banner.'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="field" style={{ marginTop: '1rem' }}>
                  <label htmlFor="proj-highlights">Key Highlights (one per line)</label>
                  <textarea
                    id="proj-highlights"
                    rows={3}
                    placeholder="Key feature 1&#10;Key feature 2"
                    value={projectForm.highlightsText}
                    onChange={(e) =>
                      setProjectForm((prev) => ({ ...prev, highlightsText: e.target.value }))
                    }
                  />
                </div>

                <div style={{ marginTop: '1.25rem' }}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSavingProject || isUploadingPhoto}
                  >
                    <Save size={16} />
                    <span>
                      {isSavingProject
                        ? 'Saving...'
                        : isEditingProject
                          ? 'Update Project'
                          : 'Add Project'}
                    </span>
                  </button>
                </div>
              </form>

              <div className="admin-projects-list">
                {projects.map((project, index) => {
                  const cardProjectUrl = project.projectUrl ?? project.liveUrl ?? '';
                  const cardGithubUrl = project.githubUrl ?? project.repoUrl ?? '';
                  const cardImage = project.image ?? project.photo ?? '';

                  return (
                    <article key={project.id} className="card admin-project-item">
                      <div className="admin-project-item-row">
                        <ProjectThumb image={cardImage} title={project.title} />

                        <div className="admin-project-item-main">
                          <div className="admin-panel-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                              <Layers size={17} className="project-banner-icon" />
                              <strong style={{ fontSize: '1.05rem' }}>{project.title}</strong>
                              <span className="project-category">{project.category}</span>
                              {project.featured && (
                                <span className="project-featured-badge">
                                  <Star size={12} />
                                  <span>Featured</span>
                                </span>
                              )}
                            </div>

                            <div className="admin-item-actions">
                              <button
                                type="button"
                                className="icon-link"
                                onClick={() => handleMoveProject(index, -1)}
                                disabled={index === 0}
                                aria-label="Move project up"
                                title="Move up"
                              >
                                <ArrowUp size={14} />
                              </button>
                              <button
                                type="button"
                                className="icon-link"
                                onClick={() => handleMoveProject(index, 1)}
                                disabled={index === projects.length - 1}
                                aria-label="Move project down"
                                title="Move down"
                              >
                                <ArrowDown size={14} />
                              </button>
                              <button
                                type="button"
                                className="icon-link"
                                onClick={() => handleToggleFeatured(project)}
                                aria-label="Toggle featured"
                              >
                                <Star size={14} />
                                <span>{project.featured ? 'Unfeature' : 'Feature'}</span>
                              </button>
                              <button
                                type="button"
                                className="icon-link"
                                onClick={() => handleEditProject(project)}
                              >
                                <Edit3 size={14} />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                className="icon-link admin-danger-btn"
                                onClick={() => handleDeleteProject(project.id)}
                              >
                                <Trash2 size={14} />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>

                          <p className="project-tagline" style={{ marginBottom: '0.35rem' }}>
                            {project.tagline}
                          </p>
                          <p className="card-desc" style={{ marginBottom: '0.85rem' }}>
                            {project.description}
                          </p>

                          <div className="admin-project-meta-row">
                            <div className="chip-list">
                              {(project.tech || []).map((t) => (
                                <span key={t} className="chip">
                                  {t}
                                </span>
                              ))}
                            </div>

                            {(cardProjectUrl || cardGithubUrl) && (
                              <div className="project-links">
                                {cardGithubUrl && (
                                  <a
                                    href={cardGithubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="icon-link"
                                  >
                                    <Github size={14} />
                                    <span>GitHub</span>
                                  </a>
                                )}
                                {cardProjectUrl && (
                                  <a
                                    href={cardProjectUrl}
                                    target={cardProjectUrl.startsWith('http') ? '_blank' : undefined}
                                    rel={cardProjectUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                                    className="icon-link icon-link--primary"
                                  >
                                    <ExternalLink size={14} />
                                    <span>Project URL</span>
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── MESSAGES INBOX TAB ───────────────────────────────────────── */}
          {activeTab === 'messages' && (
            <div>
              <div className="admin-panel-header" style={{ marginBottom: '1.25rem' }}>
                <div className="filter-group">
                  <button
                    type="button"
                    className={`filter-btn ${messageFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setMessageFilter('all')}
                  >
                    All ({messages.length})
                  </button>
                  <button
                    type="button"
                    className={`filter-btn ${messageFilter === 'unread' ? 'active' : ''}`}
                    onClick={() => setMessageFilter('unread')}
                  >
                    Unread ({unreadCount})
                  </button>
                  <button
                    type="button"
                    className={`filter-btn ${messageFilter === 'read' ? 'active' : ''}`}
                    onClick={() => setMessageFilter('read')}
                  >
                    Read ({messages.length - unreadCount})
                  </button>
                </div>

                <button
                  type="button"
                  className="icon-link"
                  onClick={() => loadMessages()}
                  disabled={messagesLoading}
                >
                  <RefreshCw size={15} />
                  <span>{messagesLoading ? 'Refreshing...' : 'Refresh'}</span>
                </button>
              </div>

              {filteredMessages.length === 0 ? (
                <div className="card">
                  <p className="card-desc" style={{ margin: 0 }}>
                    No messages match the current filter.
                  </p>
                </div>
              ) : (
                <div className="admin-messages-list">
                  {filteredMessages.map((msg) => (
                    <article
                      key={msg.id}
                      className={`card admin-message-card ${!msg.read ? 'admin-message-unread' : ''}`}
                    >
                      <div className="admin-panel-header">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '1.05rem' }}>{msg.name}</strong>
                            <a href={`mailto:${msg.email}`} className="contact-meta-link" style={{ fontSize: '0.88rem', color: 'var(--cyan-300)' }}>
                              {msg.email}
                            </a>
                            {!msg.read ? (
                              <span className="admin-pill-unread">Unread</span>
                            ) : (
                              <span className="admin-pill-read">Read</span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                            {formatTimestamp(msg.createdAt)} · Subject: <strong>{msg.subject || 'Portfolio Inquiry'}</strong>
                          </div>
                        </div>

                        <div className="admin-item-actions">
                          <button
                            type="button"
                            className="icon-link"
                            onClick={() => handleToggleMessageRead(msg)}
                          >
                            {msg.read ? <Mail size={14} /> : <MailOpen size={14} />}
                            <span>{msg.read ? 'Mark Unread' : 'Mark Read'}</span>
                          </button>
                          <button
                            type="button"
                            className="icon-link admin-danger-btn"
                            onClick={() => handleDeleteMessage(msg.id)}
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>

                      <p className="admin-message-body">{msg.message}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
