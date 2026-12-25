import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  CloudUpload,
  Copy,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  FolderPlus,
  Lock,
  LogOut,
  Play,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { useLms } from '@/context/LmsContext';
import {
  clearPortalSession,
  isPortalAuthenticated,
  setPortalAuthenticated,
  verifyPortalCredentials,
} from '@/utils/portalAuth';
import {
  DifficultyLevel,
  Lesson,
  LessonResource,
  LessonType,
  PublishStatus,
  Track,
} from '@/types/lms';
import { extractYouTubeId, getYouTubeEmbedUrl } from '@/utils/youtube';

type PortalTab = 'lessons' | 'tracks' | 'publish';

interface LessonDraft {
  id: string | null;
  trackId: string;
  type: LessonType;
  title: string;
  summary: string;
  youtubeUrl: string;
  content: string;
  duration: string;
  level: DifficultyLevel;
  tagsText: string;
  takeawaysText: string;
  resourcesText: string;
  status: PublishStatus;
}

interface TrackDraft {
  id: string | null;
  title: string;
  subtitle: string;
  description: string;
  level: DifficultyLevel;
  accent: 'emerald' | 'brass';
}

function lessonToDraft(lesson: Lesson): LessonDraft {
  return {
    id: lesson.id,
    trackId: lesson.trackId,
    type: lesson.type,
    title: lesson.title,
    summary: lesson.summary,
    youtubeUrl: lesson.youtubeUrl ?? '',
    content: lesson.content,
    duration: lesson.duration,
    level: lesson.level,
    tagsText: lesson.tags.join(', '),
    takeawaysText: lesson.takeaways.join('\n'),
    resourcesText: lesson.resources.map((r) => `${r.label} | ${r.url}`).join('\n'),
    status: lesson.status,
  };
}

function emptyLessonDraft(defaultTrackId: string, type: LessonType): LessonDraft {
  return {
    id: null,
    trackId: defaultTrackId,
    type,
    title: '',
    summary: '',
    youtubeUrl: '',
    content:
      type === 'video'
        ? '## Lesson Overview\n\nSummarize the key concepts covered in this YouTube walkthrough.\n\n### Lab Commands / Queries\n\n```kql\n// Paste your SPL, KQL, or Terraform snippet here\n```'
        : '## Introduction\n\nWrite your technical cybersecurity guide here using Markdown.\n\n### Detection Logic\n\n```spl\nindex=security | stats count by sourcetype\n```',
    duration: type === 'video' ? '15 min video' : '6 min read',
    level: 'Practitioner',
    tagsText: type === 'video' ? 'SIEM, Detection Engineering' : 'SOC, Cloud Security',
    takeawaysText: '',
    resourcesText: '',
    status: 'published',
  };
}

function parseResources(text: string): LessonResource[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, url] = line.split('|').map((s) => s.trim());
      if (label && url) return { label, url };
      if (label && /^https?:\/\//i.test(label)) return { label, url: label };
      return null;
    })
    .filter((item): item is LessonResource => item !== null);
}

const ManagePage = () => {
  const {
    catalog,
    hasUnsavedRepoChanges,
    addTrack,
    updateTrack,
    deleteTrack,
    moveTrack,
    addLesson,
    updateLesson,
    deleteLesson,
    duplicateLesson,
    moveLesson,
    toggleLessonStatus,
    importCatalog,
    resetCatalogToRepo,
    exportCatalogJson,
  } = useLms();

  const [searchParams, setSearchParams] = useSearchParams();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => isPortalAuthenticated());
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [activeTab, setActiveTab] = useState<PortalTab>('lessons');
  const [filterTrackId, setFilterTrackId] = useState<string>('all');
  const [filterType, setFilterType] = useState<'all' | LessonType>('all');
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmDeleteLessonId, setConfirmDeleteLessonId] = useState<string | null>(null);
  const [confirmDeleteTrackId, setConfirmDeleteTrackId] = useState<string | null>(null);

  const orderedTracks = useMemo(
    () => [...catalog.tracks].sort((a, b) => a.order - b.order),
    [catalog.tracks]
  );

  const defaultTrackId = orderedTracks[0]?.id ?? '';

  const [lessonDraft, setLessonDraft] = useState<LessonDraft>(() => {
    const editId = searchParams.get('edit');
    if (editId) {
      const found = catalog.lessons.find((l) => l.id === editId);
      if (found) return lessonToDraft(found);
    }
    return emptyLessonDraft(defaultTrackId, 'video');
  });

  const [trackDraft, setTrackDraft] = useState<TrackDraft>({
    id: null,
    title: '',
    subtitle: '',
    description: '',
    level: 'Practitioner',
    accent: 'emerald',
  });

  // GitHub direct publish state (token kept strictly in component memory)
  const [ghToken, setGhToken] = useState('');
  const [ghCommitMsg, setGhCommitMsg] = useState('Update LMS curriculum catalog on learn.sarthakparikh.com');
  const [ghPublishState, setGhPublishState] = useState<{
    busy: boolean;
    tone: 'idle' | 'success' | 'error';
    message: string;
  }>({ busy: false, tone: 'idle', message: '' });

  const [copiedJson, setCopiedJson] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, []);

  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId) {
      const found = catalog.lessons.find((l) => l.id === editId);
      if (found) {
        setActiveTab('lessons');
        setLessonDraft(lessonToDraft(found));
      }
    }
  }, [searchParams, catalog.lessons]);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const filteredTrackGroups = useMemo(() => {
    return orderedTracks
      .filter((t) => filterTrackId === 'all' || t.id === filterTrackId)
      .map((track) => ({
        track,
        lessons: catalog.lessons
          .filter((l) => l.trackId === track.id)
          .filter((l) => filterType === 'all' || l.type === filterType)
          .sort((a, b) => a.order - b.order),
      }));
  }, [orderedTracks, catalog.lessons, filterTrackId, filterType]);

  const parsedYouTubeId = extractYouTubeId(lessonDraft.youtubeUrl);
  const previewEmbedUrl = getYouTubeEmbedUrl(lessonDraft.youtubeUrl);

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonDraft.title.trim() || !lessonDraft.trackId) return;

    const payload = {
      trackId: lessonDraft.trackId,
      type: lessonDraft.type,
      title: lessonDraft.title.trim(),
      summary: lessonDraft.summary.trim(),
      youtubeUrl: lessonDraft.type === 'video' ? lessonDraft.youtubeUrl.trim() : undefined,
      content: lessonDraft.content.trim(),
      duration:
        lessonDraft.duration.trim() ||
        (lessonDraft.type === 'video' ? '15 min video' : '6 min read'),
      level: lessonDraft.level,
      tags: lessonDraft.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      takeaways: lessonDraft.takeawaysText
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
      resources: parseResources(lessonDraft.resourcesText),
      status: lessonDraft.status,
    };

    if (lessonDraft.id) {
      updateLesson(lessonDraft.id, payload);
      notify(`Saved changes to "${payload.title}".`);
    } else {
      const created = addLesson(payload);
      setLessonDraft(lessonToDraft(created));
      setSearchParams({ edit: created.id }, { replace: true });
      notify(`Created new ${payload.type} lesson "${payload.title}".`);
    }
  };

  const startNewLesson = (type: LessonType) => {
    setSearchParams({}, { replace: true });
    setEditorMode('write');
    setLessonDraft(
      emptyLessonDraft(filterTrackId !== 'all' ? filterTrackId : defaultTrackId, type)
    );
    document.getElementById('lesson-composer-panel')?.scrollIntoView({ behavior: 'smooth' });
  };

  const insertMarkdownSnippet = (snippet: string) => {
    const textarea = contentTextareaRef.current;
    if (!textarea) {
      setLessonDraft((prev) => ({ ...prev, content: `${prev.content}\n${snippet}` }));
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const nextContent =
      lessonDraft.content.slice(0, start) + snippet + lessonDraft.content.slice(end);
    setLessonDraft((prev) => ({ ...prev, content: nextContent }));
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const handleSaveTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackDraft.title.trim()) return;

    if (trackDraft.id) {
      updateTrack(trackDraft.id, {
        title: trackDraft.title.trim(),
        subtitle: trackDraft.subtitle.trim(),
        description: trackDraft.description.trim(),
        level: trackDraft.level,
        accent: trackDraft.accent,
      });
      notify(`Updated track "${trackDraft.title.trim()}".`);
    } else {
      addTrack({
        title: trackDraft.title.trim(),
        subtitle: trackDraft.subtitle.trim(),
        description: trackDraft.description.trim(),
        level: trackDraft.level,
        accent: trackDraft.accent,
      });
      notify(`Created new track "${trackDraft.title.trim()}".`);
    }

    setTrackDraft({
      id: null,
      title: '',
      subtitle: '',
      description: '',
      level: 'Practitioner',
      accent: 'emerald',
    });
  };

  const handleDownloadJson = () => {
    const json = exportCatalogJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lmsCatalog.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded lmsCatalog.json — replace src/data/lmsCatalog.json and push to deploy.');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportCatalogJson());
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2200);
      notify('Copied catalog JSON to clipboard.');
    } catch {
      notify('Could not copy automatically — use Download JSON instead.');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const res = importCatalog(parsed);
        if (res.ok) {
          notify(`Imported catalog from ${file.name}.`);
        } else {
          notify(res.error ?? 'Import failed.');
        }
      } catch {
        notify('Invalid JSON file. Please upload a valid lmsCatalog.json export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDirectGitHubPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ghToken.trim()) {
      setGhPublishState({
        busy: false,
        tone: 'error',
        message: 'Enter a GitHub Fine-Grained Personal Access Token with Contents: Read & Write permission.',
      });
      return;
    }

    setGhPublishState({ busy: true, tone: 'idle', message: 'Publishing to GitHub learn-sarthakparikh...' });

    try {
      const apiBase =
        'https://api.github.com/repos/SarthakParikh/Sarthak-Parikh-Website/contents/src/data/lmsCatalog.json';
      const headers = {
        Authorization: `Bearer ${ghToken.trim()}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      };

      const getRes = await fetch(`${apiBase}?ref=learn-sarthakparikh`, { headers });
      let currentSha: string | undefined;
      if (getRes.ok) {
        const meta = await getRes.json();
        currentSha = meta.sha;
      } else if (getRes.status !== 404) {
        const errBody = await getRes.json().catch(() => ({}));
        throw new Error(errBody.message || `GitHub lookup failed (${getRes.status})`);
      }

      const jsonContent = exportCatalogJson() + '\n';
      const base64Content = btoa(unescape(encodeURIComponent(jsonContent)));

      const putRes = await fetch(apiBase, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: ghCommitMsg.trim() || 'Update LMS catalog',
          content: base64Content,
          branch: 'learn-sarthakparikh',
          ...(currentSha ? { sha: currentSha } : {}),
        }),
      });

      if (!putRes.ok) {
        const errBody = await putRes.json().catch(() => ({}));
        throw new Error(errBody.message || `GitHub publish failed (${putRes.status})`);
      }

      const result = await putRes.json();
      setGhPublishState({
        busy: false,
        tone: 'success',
        message: `Published commit ${String(result.commit?.sha ?? '').slice(0, 7)} to learn-sarthakparikh. AWS Amplify will rebuild learn.sarthakparikh.com automatically.`,
      });
    } catch (err) {
      setGhPublishState({
        busy: false,
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unexpected GitHub API error.',
      });
    }
  };

  const handlePortalTabKeyDown = (e: React.KeyboardEvent, current: PortalTab) => {
    const tabs: PortalTab[] = ['lessons', 'tracks', 'publish'];
    const idx = tabs.indexOf(current);
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    else return;

    e.preventDefault();
    const nextTab = tabs[nextIdx];
    setActiveTab(nextTab);
    document.getElementById(`portal-tab-${nextTab}`)?.focus();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (lockoutUntil > now) {
      const remainingSec = Math.ceil((lockoutUntil - now) / 1000);
      setAuthError(`Too many failed sign-in attempts. Try again in ${remainingSec}s.`);
      return;
    }

    setIsVerifying(true);
    setAuthError(null);

    try {
      const valid = await verifyPortalCredentials(loginId, loginPassword);
      if (valid) {
        setPortalAuthenticated();
        setIsAuthenticated(true);
        setLoginPassword('');
        setFailedAttempts(0);
        setLockoutUntil(0);
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setLockoutUntil(Date.now() + 30_000);
          setAuthError('Invalid credentials. Portal sign-in paused for 30 seconds.');
        } else {
          setAuthError('Invalid Portal ID or password. Please check your credentials and try again.');
        }
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSignOut = () => {
    clearPortalSession();
    setIsAuthenticated(false);
    setLoginPassword('');
    setGhToken('');
  };

  if (!isAuthenticated) {
    return (
      <div className="page-shell">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />

        <main id="main-content" tabIndex={-1} className="auth-gate-shell">
          <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
            <section className="auth-gate-card" aria-labelledby="portal-auth-heading">
              <div className="auth-gate-badge">
                <Lock size={13} aria-hidden="true" />
                <span>Creator Access Required</span>
              </div>

              <h1
                id="portal-auth-heading"
                className="section-title"
                style={{ fontSize: '1.75rem', marginTop: 0 }}
              >
                Management Portal Sign In
              </h1>
              <p className="section-lead" style={{ marginTop: '0.6rem', fontSize: '0.94rem' }}>
                Sign in with your administrator ID and password to arrange learning tracks, upload YouTube lessons, and publish blog articles on <strong>learn.sarthakparikh.com</strong>.
              </p>

              <form
                onSubmit={handleLoginSubmit}
                className="form-grid"
                id="portal-login-form"
                style={{ marginTop: '1.65rem' }}
              >
                <div className="form-field">
                  <label htmlFor="portal-user-id" className="form-label">
                    Portal ID
                  </label>
                  <input
                    id="portal-user-id"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="Enter your ID"
                    className="form-input"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="portal-password" className="form-label">
                    Password
                  </label>
                  <div className="password-input-wrap">
                    <input
                      id="portal-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="form-input"
                    />
                    <button
                      type="button"
                      id="toggle-password-visibility"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? (
                        <EyeOff size={16} aria-hidden="true" />
                      ) : (
                        <Eye size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {authError && (
                  <div id="portal-auth-error" className="auth-error-alert" role="alert">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  id="portal-signin-btn"
                  disabled={isVerifying}
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '0.35rem' }}
                >
                  <Lock size={15} aria-hidden="true" />
                  <span>{isVerifying ? 'Verifying...' : 'Sign In to Portal'}</span>
                </button>
              </form>

              <div
                style={{
                  marginTop: '1.5rem',
                  paddingTop: '1.15rem',
                  borderTop: '1px solid var(--hairline)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <span className="form-note">Looking to watch or read lessons?</span>
                <Link
                  to="/"
                  className="hero-meta-link"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
                >
                  Back to Curriculum →
                </Link>
              </div>
            </section>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />

      <main id="main-content" tabIndex={-1} className="manage-page">
        <div className="container">
          {/* Portal Header */}
          <div className="manage-header">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-index">STUDIO</span>
                <span className="eyebrow-rule" aria-hidden="true" />
                <span>LMS Management Portal · learn.sarthakparikh.com</span>
              </p>
              <h1 className="section-title" style={{ marginTop: '0.7rem' }}>
                Arrange tracks, publish YouTube videos &amp; write blog lessons.
              </h1>
            </div>

            <div className="manage-header-actions">
              <Link to="/" id="manage-preview-site" className="btn btn-secondary">
                <span>Preview Learner Site</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <button
                type="button"
                id="manage-quick-download"
                onClick={handleDownloadJson}
                className="btn btn-primary"
              >
                <Download size={15} aria-hidden="true" />
                <span>Export Catalog JSON</span>
              </button>
              <button
                type="button"
                id="manage-signout-btn"
                onClick={handleSignOut}
                className="btn btn-ghost"
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Live Toast / Status Banner */}
          <div
            className={`manage-status-bar ${hasUnsavedRepoChanges ? 'manage-status-bar--modified' : ''}`}
            role="status"
            aria-live="polite"
          >
            <span>
              {statusMessage ??
                (hasUnsavedRepoChanges
                  ? 'You have local catalog changes active in preview. Export lmsCatalog.json or use Publish to AWS Amplify to make them live for all visitors.'
                  : 'Workspace is in sync with src/data/lmsCatalog.json. Edits preview immediately in your browser.')}
            </span>
            {hasUnsavedRepoChanges && (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}
                onClick={() => setActiveTab('publish')}
              >
                Publish Changes →
              </button>
            )}
          </div>

          {/* Portal Workspace Tabs */}
          <div className="filter-bar" role="tablist" aria-label="Management portal sections">
            {(
              [
                {
                  id: 'lessons',
                  label: `Lessons & Composer (${catalog.lessons.length})`,
                },
                {
                  id: 'tracks',
                  label: `Learning Tracks (${catalog.tracks.length})`,
                },
                {
                  id: 'publish',
                  label: 'Publish to AWS Amplify',
                },
              ] as { id: PortalTab; label: string }[]
            ).map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`portal-tab-${tab.id}`}
                  aria-selected={isSelected}
                  aria-controls={`portal-panel-${tab.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handlePortalTabKeyDown(e, tab.id)}
                  className={`filter-tab ${isSelected ? 'filter-tab--active' : ''}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* =================================================================
              TAB 1: LESSONS MANAGER & COMPOSER
             ================================================================= */}
          {activeTab === 'lessons' && (
            <div
              id="portal-panel-lessons"
              role="tabpanel"
              aria-labelledby="portal-tab-lessons"
              className="manage-lessons-grid"
            >
              {/* Left: Ordered Curriculum Organizer */}
              <section className="manage-panel" aria-label="Curriculum organizer">
                <div className="manage-panel-top">
                  <h2 className="education-degree" style={{ fontSize: '1.15rem' }}>
                    Lesson Order &amp; Status
                  </h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <button
                      type="button"
                      id="btn-new-video-lesson"
                      onClick={() => startNewLesson('video')}
                      className="btn btn-primary"
                      style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                    >
                      <Video size={14} aria-hidden="true" />
                      <span>New Video</span>
                    </button>
                    <button
                      type="button"
                      id="btn-new-blog-lesson"
                      onClick={() => startNewLesson('blog')}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                    >
                      <FilePlus2 size={14} aria-hidden="true" />
                      <span>New Blog</span>
                    </button>
                  </div>
                </div>

                {/* Organizer Filters */}
                <div className="manage-filter-row">
                  <label htmlFor="manage-filter-track" className="sr-only">
                    Filter organizer by track
                  </label>
                  <select
                    id="manage-filter-track"
                    value={filterTrackId}
                    onChange={(e) => setFilterTrackId(e.target.value)}
                    className="form-input lms-select"
                  >
                    <option value="all">All Tracks</option>
                    {orderedTracks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="manage-filter-type" className="sr-only">
                    Filter organizer by lesson type
                  </label>
                  <select
                    id="manage-filter-type"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as 'all' | LessonType)}
                    className="form-input lms-select"
                  >
                    <option value="all">All Formats</option>
                    <option value="video">Video Lessons</option>
                    <option value="blog">Blog Articles</option>
                  </select>
                </div>

                {/* Grouped Ordered Lessons */}
                <div className="manage-track-groups">
                  {filteredTrackGroups.map(({ track, lessons }) => (
                    <div key={track.id} className="manage-track-block">
                      <div className="manage-track-block-head">
                        <span>{track.title}</span>
                        <span className="skill-cell-count">
                          {lessons.length} {lessons.length === 1 ? 'item' : 'items'}
                        </span>
                      </div>

                      {lessons.length === 0 ? (
                        <p className="manage-empty-note">No lessons in this track match the current filter.</p>
                      ) : (
                        <ul className="manage-lesson-list">
                          {lessons.map((lesson, idx) => {
                            const isSelected = lessonDraft.id === lesson.id;
                            const isDraft = lesson.status === 'draft';
                            const isConfirming = confirmDeleteLessonId === lesson.id;

                            return (
                              <li
                                key={lesson.id}
                                className={`manage-lesson-item ${
                                  isSelected ? 'manage-lesson-item--selected' : ''
                                }`}
                              >
                                <div className="manage-lesson-top">
                                  <button
                                    type="button"
                                    className="manage-lesson-select"
                                    onClick={() => {
                                      setLessonDraft(lessonToDraft(lesson));
                                      setEditorMode('write');
                                      setSearchParams({ edit: lesson.id }, { replace: true });
                                    }}
                                  >
                                    <span className="manage-lesson-badges">
                                      <span
                                        className={`lesson-type-badge ${
                                          lesson.type === 'video'
                                            ? 'lesson-type-badge--video'
                                            : 'lesson-type-badge--blog'
                                        }`}
                                      >
                                        {lesson.type === 'video' ? (
                                          <Play size={10} aria-hidden="true" />
                                        ) : (
                                          <BookOpen size={10} aria-hidden="true" />
                                        )}
                                        <span>{lesson.type}</span>
                                      </span>
                                      <span
                                        className={`status-pill ${
                                          isDraft ? 'status-pill--draft' : 'status-pill--published'
                                        }`}
                                      >
                                        {lesson.status}
                                      </span>
                                    </span>
                                    <span className="manage-lesson-title">{lesson.title}</span>
                                  </button>
                                </div>

                                <div className="manage-lesson-controls">
                                  <button
                                    type="button"
                                    className="icon-ctrl-btn"
                                    disabled={idx === 0}
                                    onClick={() => moveLesson(lesson.id, 'up')}
                                    aria-label={`Move ${lesson.title} up`}
                                    title="Move up"
                                  >
                                    <ArrowUp size={14} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-ctrl-btn"
                                    disabled={idx === lessons.length - 1}
                                    onClick={() => moveLesson(lesson.id, 'down')}
                                    aria-label={`Move ${lesson.title} down`}
                                    title="Move down"
                                  >
                                    <ArrowDown size={14} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-ctrl-btn"
                                    onClick={() => {
                                      toggleLessonStatus(lesson.id);
                                      notify(
                                        `"${lesson.title}" set to ${
                                          isDraft ? 'published' : 'draft'
                                        }.`
                                      );
                                    }}
                                    aria-label={
                                      isDraft
                                        ? `Publish ${lesson.title}`
                                        : `Move ${lesson.title} to draft`
                                    }
                                    title={isDraft ? 'Publish' : 'Set as draft'}
                                  >
                                    {isDraft ? (
                                      <Eye size={14} aria-hidden="true" />
                                    ) : (
                                      <EyeOff size={14} aria-hidden="true" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-ctrl-btn"
                                    onClick={() => {
                                      const dup = duplicateLesson(lesson.id);
                                      if (dup) {
                                        setLessonDraft(lessonToDraft(dup));
                                        notify(`Duplicated "${lesson.title}" as a draft.`);
                                      }
                                    }}
                                    aria-label={`Duplicate ${lesson.title}`}
                                    title="Duplicate"
                                  >
                                    <Copy size={14} aria-hidden="true" />
                                  </button>
                                  <Link
                                    to={`/lesson/${lesson.id}`}
                                    className="icon-ctrl-btn"
                                    aria-label={`Preview ${lesson.title}`}
                                    title="Open lesson page"
                                  >
                                    <ArrowUpRight size={14} aria-hidden="true" />
                                  </Link>

                                  {isConfirming ? (
                                    <button
                                      type="button"
                                      className="icon-ctrl-btn icon-ctrl-btn--danger"
                                      onClick={() => {
                                        deleteLesson(lesson.id);
                                        if (lessonDraft.id === lesson.id) {
                                          setLessonDraft(emptyLessonDraft(defaultTrackId, 'video'));
                                        }
                                        setConfirmDeleteLessonId(null);
                                        notify(`Deleted "${lesson.title}".`);
                                      }}
                                    >
                                      Confirm
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className="icon-ctrl-btn"
                                      onClick={() => setConfirmDeleteLessonId(lesson.id)}
                                      aria-label={`Delete ${lesson.title}`}
                                      title="Delete lesson"
                                    >
                                      <Trash2 size={14} aria-hidden="true" />
                                    </button>
                                  )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Right: Lesson Composer (Video + Blog Editor) */}
              <section
                className="manage-panel"
                id="lesson-composer-panel"
                aria-label="Lesson editor"
              >
                <div className="manage-panel-top">
                  <div>
                    <p className="credential-eyebrow" style={{ marginBottom: '0.25rem' }}>
                      {lessonDraft.id ? 'Editing Existing Lesson' : 'Creating New Lesson'}
                    </p>
                    <h2 className="education-degree" style={{ fontSize: '1.25rem' }}>
                      {lessonDraft.title.trim() || 'Untitled Lesson'}
                    </h2>
                  </div>

                  <div className="scenario-tabs" role="tablist" aria-label="Editor view mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={editorMode === 'write'}
                      onClick={() => setEditorMode('write')}
                      className={`scenario-tab ${
                        editorMode === 'write' ? 'scenario-tab--active' : ''
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={editorMode === 'preview'}
                      onClick={() => setEditorMode('preview')}
                      className={`scenario-tab ${
                        editorMode === 'preview' ? 'scenario-tab--active' : ''
                      }`}
                    >
                      Live Preview
                    </button>
                  </div>
                </div>

                {editorMode === 'preview' ? (
                  <div className="composer-preview-wrap">
                    <div className="lesson-row-badges" style={{ marginBottom: '1rem' }}>
                      <span
                        className={`lesson-type-badge ${
                          lessonDraft.type === 'video'
                            ? 'lesson-type-badge--video'
                            : 'lesson-type-badge--blog'
                        }`}
                      >
                        {lessonDraft.type === 'video' ? 'Video Lesson' : 'Blog Guide'}
                      </span>
                      <span className="lesson-meta-text">{lessonDraft.duration}</span>
                      <span className="lesson-meta-text">{lessonDraft.level}</span>
                    </div>

                    <h3 className="section-title" style={{ fontSize: '1.7rem', marginTop: 0 }}>
                      {lessonDraft.title || 'Untitled Lesson'}
                    </h3>
                    <p className="section-lead" style={{ marginTop: '0.7rem' }}>
                      {lessonDraft.summary}
                    </p>

                    {lessonDraft.type === 'video' && previewEmbedUrl && (
                      <div className="video-frame" style={{ marginTop: '1.5rem' }}>
                        <iframe
                          src={previewEmbedUrl}
                          title={lessonDraft.title || 'YouTube preview'}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}

                    <div style={{ marginTop: '1.75rem' }}>
                      <MarkdownRenderer content={lessonDraft.content} />
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveLesson} className="form-grid" id="lesson-editor-form">
                    {/* Format & Status Row */}
                    <div className="form-grid form-grid--two">
                      <div className="form-field">
                        <label htmlFor="editor-type" className="form-label">
                          Lesson Format
                        </label>
                        <select
                          id="editor-type"
                          value={lessonDraft.type}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({
                              ...prev,
                              type: e.target.value as LessonType,
                            }))
                          }
                          className="form-input lms-select"
                        >
                          <option value="video">YouTube Video Lesson (+ Notes)</option>
                          <option value="blog">Written Blog Article</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label htmlFor="editor-track" className="form-label">
                          Learning Track
                        </label>
                        <select
                          id="editor-track"
                          value={lessonDraft.trackId}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({ ...prev, trackId: e.target.value }))
                          }
                          className="form-input lms-select"
                          required
                        >
                          {orderedTracks.map((track) => (
                            <option key={track.id} value={track.id}>
                              {track.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="editor-title" className="form-label">
                        Lesson Title
                      </label>
                      <input
                        id="editor-title"
                        type="text"
                        required
                        value={lessonDraft.title}
                        onChange={(e) =>
                          setLessonDraft((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="e.g., Detecting Lateral Movement with CrowdStrike Falcon"
                        className="form-input"
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="editor-summary" className="form-label">
                        Short Summary (shown on Curriculum cards)
                      </label>
                      <textarea
                        id="editor-summary"
                        required
                        value={lessonDraft.summary}
                        onChange={(e) =>
                          setLessonDraft((prev) => ({ ...prev, summary: e.target.value }))
                        }
                        placeholder="One or two sentences explaining what learners will master..."
                        className="form-textarea"
                        style={{ minHeight: '78px' }}
                      />
                    </div>

                    {/* YouTube URL Field + Live Validation */}
                    {lessonDraft.type === 'video' && (
                      <div className="youtube-input-card">
                        <div className="form-field">
                          <label htmlFor="editor-youtube-url" className="form-label">
                            YouTube Video URL or Video ID
                          </label>
                          <input
                            id="editor-youtube-url"
                            type="text"
                            value={lessonDraft.youtubeUrl}
                            onChange={(e) =>
                              setLessonDraft((prev) => ({ ...prev, youtubeUrl: e.target.value }))
                            }
                            placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                            className="form-input"
                          />
                        </div>

                        <p
                          className="form-note"
                          style={{
                            marginTop: '0.55rem',
                            fontFamily: 'var(--font-mono)',
                            color: parsedYouTubeId
                              ? 'var(--accent-emerald-text)'
                              : 'var(--ink-muted)',
                          }}
                        >
                          {parsedYouTubeId
                            ? `Valid YouTube ID detected: ${parsedYouTubeId} (privacy-enhanced embed ready)`
                            : 'Paste any YouTube watch, youtu.be, shorts, or embed link once uploaded.'}
                        </p>

                        {previewEmbedUrl && (
                          <div className="video-frame" style={{ marginTop: '1rem' }}>
                            <iframe
                              src={previewEmbedUrl}
                              title="Embedded YouTube preview"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Metadata Row */}
                    <div className="form-grid form-grid--three">
                      <div className="form-field">
                        <label htmlFor="editor-duration" className="form-label">
                          Duration / Read Time
                        </label>
                        <input
                          id="editor-duration"
                          type="text"
                          value={lessonDraft.duration}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({ ...prev, duration: e.target.value }))
                          }
                          placeholder="18 min video"
                          className="form-input"
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="editor-level" className="form-label">
                          Difficulty
                        </label>
                        <select
                          id="editor-level"
                          value={lessonDraft.level}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({
                              ...prev,
                              level: e.target.value as DifficultyLevel,
                            }))
                          }
                          className="form-input lms-select"
                        >
                          <option value="Foundation">Foundation</option>
                          <option value="Practitioner">Practitioner</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label htmlFor="editor-status" className="form-label">
                          Visibility
                        </label>
                        <select
                          id="editor-status"
                          value={lessonDraft.status}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({
                              ...prev,
                              status: e.target.value as PublishStatus,
                            }))
                          }
                          className="form-input lms-select"
                        >
                          <option value="published">Published (Visible)</option>
                          <option value="draft">Draft (Hidden)</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="editor-tags" className="form-label">
                        Topic Tags (comma-separated)
                      </label>
                      <input
                        id="editor-tags"
                        type="text"
                        value={lessonDraft.tagsText}
                        onChange={(e) =>
                          setLessonDraft((prev) => ({ ...prev, tagsText: e.target.value }))
                        }
                        placeholder="Splunk ES, KQL, MITRE ATT&CK, AWS GuardDuty"
                        className="form-input"
                      />
                    </div>

                    {/* Markdown Content Editor with Formatting Bar */}
                    <div className="form-field">
                      <div className="md-editor-header">
                        <label htmlFor="editor-content" className="form-label">
                          {lessonDraft.type === 'video'
                            ? 'Companion Show Notes & Queries (Markdown)'
                            : 'Blog Article Content (Markdown)'}
                        </label>
                        <div className="md-toolbar" aria-label="Markdown formatting shortcuts">
                          <button
                            type="button"
                            className="md-tool-btn"
                            onClick={() => insertMarkdownSnippet('\n## Section Heading\n')}
                          >
                            H2
                          </button>
                          <button
                            type="button"
                            className="md-tool-btn"
                            onClick={() => insertMarkdownSnippet('\n### Subheading\n')}
                          >
                            H3
                          </button>
                          <button
                            type="button"
                            className="md-tool-btn"
                            onClick={() => insertMarkdownSnippet('**bold text**')}
                          >
                            Bold
                          </button>
                          <button
                            type="button"
                            className="md-tool-btn"
                            onClick={() => insertMarkdownSnippet('\n- Bullet point\n')}
                          >
                            List
                          </button>
                          <button
                            type="button"
                            className="md-tool-btn"
                            onClick={() =>
                              insertMarkdownSnippet('\n```kql\nSecurityEvent\n| take 10\n```\n')
                            }
                          >
                            Code
                          </button>
                          <button
                            type="button"
                            className="md-tool-btn"
                            onClick={() => insertMarkdownSnippet('\n> Key security callout.\n')}
                          >
                            Quote
                          </button>
                        </div>
                      </div>
                      <textarea
                        ref={contentTextareaRef}
                        id="editor-content"
                        required
                        value={lessonDraft.content}
                        onChange={(e) =>
                          setLessonDraft((prev) => ({ ...prev, content: e.target.value }))
                        }
                        className="form-textarea md-textarea"
                      />
                    </div>

                    <div className="form-grid form-grid--two">
                      <div className="form-field">
                        <label htmlFor="editor-takeaways" className="form-label">
                          Key Takeaways (one per line)
                        </label>
                        <textarea
                          id="editor-takeaways"
                          value={lessonDraft.takeawaysText}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({ ...prev, takeawaysText: e.target.value }))
                          }
                          placeholder="Normalize telemetry before correlation..."
                          className="form-textarea"
                          style={{ minHeight: '96px' }}
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="editor-resources" className="form-label">
                          Resources (Label | https://url per line)
                        </label>
                        <textarea
                          id="editor-resources"
                          value={lessonDraft.resourcesText}
                          onChange={(e) =>
                            setLessonDraft((prev) => ({ ...prev, resourcesText: e.target.value }))
                          }
                          placeholder="MITRE ATT&CK | https://attack.mitre.org/"
                          className="form-textarea"
                          style={{ minHeight: '96px' }}
                        />
                      </div>
                    </div>

                    <div className="form-actions">
                      <span className="form-note">
                        Saves immediately to your live preview catalog.
                      </span>
                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                        {lessonDraft.id && (
                          <Link
                            to={`/lesson/${lessonDraft.id}`}
                            className="btn btn-secondary"
                          >
                            <span>Open Lesson</span>
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </Link>
                        )}
                        <button type="submit" id="editor-save-lesson" className="btn btn-primary">
                          <Save size={15} aria-hidden="true" />
                          <span>{lessonDraft.id ? 'Save Lesson' : 'Create Lesson'}</span>
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </section>
            </div>
          )}

          {/* =================================================================
              TAB 2: LEARNING TRACKS MANAGER
             ================================================================= */}
          {activeTab === 'tracks' && (
            <div
              id="portal-panel-tracks"
              role="tabpanel"
              aria-labelledby="portal-tab-tracks"
              className="manage-lessons-grid"
            >
              <section className="manage-panel" aria-label="Track order and list">
                <div className="manage-panel-top">
                  <h2 className="education-degree" style={{ fontSize: '1.15rem' }}>
                    Track Sequence ({orderedTracks.length})
                  </h2>
                  <button
                    type="button"
                    id="btn-new-track"
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                    onClick={() =>
                      setTrackDraft({
                        id: null,
                        title: '',
                        subtitle: '',
                        description: '',
                        level: 'Practitioner',
                        accent: 'emerald',
                      })
                    }
                  >
                    <FolderPlus size={14} aria-hidden="true" />
                    <span>New Track</span>
                  </button>
                </div>

                <ul className="manage-lesson-list" style={{ marginTop: '1rem' }}>
                  {orderedTracks.map((track, idx) => {
                    const count = catalog.lessons.filter((l) => l.trackId === track.id).length;
                    const isConfirming = confirmDeleteTrackId === track.id;

                    return (
                      <li
                        key={track.id}
                        className={`manage-lesson-item ${
                          trackDraft.id === track.id ? 'manage-lesson-item--selected' : ''
                        }`}
                      >
                        <div className="manage-lesson-top">
                          <button
                            type="button"
                            className="manage-lesson-select"
                            onClick={() =>
                              setTrackDraft({
                                id: track.id,
                                title: track.title,
                                subtitle: track.subtitle,
                                description: track.description,
                                level: track.level,
                                accent: track.accent,
                              })
                            }
                          >
                            <span className="manage-lesson-badges">
                              <span className="eyebrow-index" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                                0{idx + 1}
                              </span>
                              <span className="lesson-meta-text">{track.level}</span>
                              <span className="lesson-meta-text">
                                {count} {count === 1 ? 'lesson' : 'lessons'}
                              </span>
                            </span>
                            <span className="manage-lesson-title">{track.title}</span>
                          </button>
                        </div>

                        <div className="manage-lesson-controls">
                          <button
                            type="button"
                            className="icon-ctrl-btn"
                            disabled={idx === 0}
                            onClick={() => moveTrack(track.id, 'up')}
                            aria-label={`Move ${track.title} up`}
                          >
                            <ArrowUp size={14} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-ctrl-btn"
                            disabled={idx === orderedTracks.length - 1}
                            onClick={() => moveTrack(track.id, 'down')}
                            aria-label={`Move ${track.title} down`}
                          >
                            <ArrowDown size={14} aria-hidden="true" />
                          </button>
                          {orderedTracks.length > 1 &&
                            (isConfirming ? (
                              <button
                                type="button"
                                className="icon-ctrl-btn icon-ctrl-btn--danger"
                                onClick={() => {
                                  deleteTrack(track.id);
                                  setConfirmDeleteTrackId(null);
                                  notify(`Deleted track "${track.title}".`);
                                }}
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="icon-ctrl-btn"
                                onClick={() => setConfirmDeleteTrackId(track.id)}
                                aria-label={`Delete ${track.title}`}
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </button>
                            ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className="manage-panel" aria-label="Track editor">
                <p className="credential-eyebrow" style={{ marginBottom: '0.3rem' }}>
                  {trackDraft.id ? 'Edit Learning Track' : 'Create Learning Track'}
                </p>
                <h2 className="education-degree" style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>
                  {trackDraft.title.trim() || 'New Curriculum Track'}
                </h2>

                <form onSubmit={handleSaveTrack} className="form-grid" id="track-editor-form">
                  <div className="form-field">
                    <label htmlFor="track-title-input" className="form-label">
                      Track Title
                    </label>
                    <input
                      id="track-title-input"
                      type="text"
                      required
                      value={trackDraft.title}
                      onChange={(e) =>
                        setTrackDraft((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="e.g., DevSecOps & Terraform Security"
                      className="form-input"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="track-subtitle-input" className="form-label">
                      Subtitle / Key Tools
                    </label>
                    <input
                      id="track-subtitle-input"
                      type="text"
                      required
                      value={trackDraft.subtitle}
                      onChange={(e) =>
                        setTrackDraft((prev) => ({ ...prev, subtitle: e.target.value }))
                      }
                      placeholder="Terraform · GitHub Actions · Kubernetes Security"
                      className="form-input"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="track-desc-input" className="form-label">
                      Track Description
                    </label>
                    <textarea
                      id="track-desc-input"
                      required
                      value={trackDraft.description}
                      onChange={(e) =>
                        setTrackDraft((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Explain the core skills learners gain across this module..."
                      className="form-textarea"
                      style={{ minHeight: '96px' }}
                    />
                  </div>

                  <div className="form-grid form-grid--two">
                    <div className="form-field">
                      <label htmlFor="track-level-input" className="form-label">
                        Level
                      </label>
                      <select
                        id="track-level-input"
                        value={trackDraft.level}
                        onChange={(e) =>
                          setTrackDraft((prev) => ({
                            ...prev,
                            level: e.target.value as DifficultyLevel,
                          }))
                        }
                        className="form-input lms-select"
                      >
                        <option value="Foundation">Foundation</option>
                        <option value="Practitioner">Practitioner</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label htmlFor="track-accent-input" className="form-label">
                        Accent Style
                      </label>
                      <select
                        id="track-accent-input"
                        value={trackDraft.accent}
                        onChange={(e) =>
                          setTrackDraft((prev) => ({
                            ...prev,
                            accent: e.target.value as 'emerald' | 'brass',
                          }))
                        }
                        className="form-input lms-select"
                      >
                        <option value="emerald">Tactical Emerald</option>
                        <option value="brass">DoD Brass</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-actions">
                    <span className="form-note">Tracks appear in this order on learn.sarthakparikh.com.</span>
                    <button type="submit" id="save-track-btn" className="btn btn-primary">
                      <Save size={15} aria-hidden="true" />
                      <span>{trackDraft.id ? 'Save Track' : 'Create Track'}</span>
                    </button>
                  </div>
                </form>
              </section>
            </div>
          )}

          {/* =================================================================
              TAB 3: PUBLISH TO AWS AMPLIFY
             ================================================================= */}
          {activeTab === 'publish' && (
            <div
              id="portal-panel-publish"
              role="tabpanel"
              aria-labelledby="portal-tab-publish"
              className="credentials-grid"
            >
              {/* Direct GitHub Publish -> AWS Amplify Auto-Deploy */}
              <section className="manage-panel" aria-label="Direct GitHub publish to AWS Amplify">
                <p className="credential-eyebrow">Option 01 · One-Click Browser Publish</p>
                <h2 className="education-degree" style={{ fontSize: '1.25rem' }}>
                  Publish directly to GitHub &amp; AWS Amplify
                </h2>
                <p className="section-lead" style={{ marginTop: '0.6rem', fontSize: '0.92rem' }}>
                  Commits your arranged catalog straight to <code>src/data/lmsCatalog.json</code> on branch <code>learn-sarthakparikh</code>. AWS Amplify automatically rebuilds <strong>learn.sarthakparikh.com</strong> within ~60 seconds.
                </p>

                <form
                  onSubmit={handleDirectGitHubPublish}
                  className="form-grid"
                  style={{ marginTop: '1.35rem' }}
                >
                  <div className="form-field">
                    <label htmlFor="gh-token-input" className="form-label">
                      GitHub Fine-Grained Token (Session Memory Only)
                    </label>
                    <input
                      id="gh-token-input"
                      type="password"
                      autoComplete="off"
                      value={ghToken}
                      onChange={(e) => setGhToken(e.target.value)}
                      placeholder="github_pat_..."
                      className="form-input"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="gh-commit-input" className="form-label">
                      Commit Message
                    </label>
                    <input
                      id="gh-commit-input"
                      type="text"
                      value={ghCommitMsg}
                      onChange={(e) => setGhCommitMsg(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  {ghPublishState.message && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="form-note"
                      style={{
                        color:
                          ghPublishState.tone === 'success'
                            ? 'var(--accent-emerald-text)'
                            : ghPublishState.tone === 'error'
                            ? 'var(--accent-alert)'
                            : 'var(--ink-secondary)',
                      }}
                    >
                      {ghPublishState.message}
                    </p>
                  )}

                  <div className="form-actions">
                    <span className="form-note">Token is never stored in localStorage.</span>
                    <button
                      type="submit"
                      id="publish-github-btn"
                      disabled={ghPublishState.busy}
                      className="btn btn-primary"
                    >
                      <CloudUpload size={15} aria-hidden="true" />
                      <span>
                        {ghPublishState.busy ? 'Publishing...' : 'Publish to learn-sarthakparikh'}
                      </span>
                    </button>
                  </div>
                </form>
              </section>

              {/* Export / Import / AWS Amplify Checklist */}
              <section className="manage-panel" aria-label="JSON export, import, and AWS Amplify setup">
                <p className="credential-eyebrow">Option 02 · Export / Import JSON</p>
                <h2 className="education-degree" style={{ fontSize: '1.25rem' }}>
                  Manual Git Workflow &amp; Backups
                </h2>
                <p className="section-lead" style={{ marginTop: '0.6rem', fontSize: '0.92rem' }}>
                  Prefer pushing from your local IDE? Export <code>lmsCatalog.json</code>, overwrite <code>src/data/lmsCatalog.json</code>, and push to <code>learn-sarthakparikh</code>.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '1.25rem' }}>
                  <button type="button" onClick={handleDownloadJson} className="btn btn-primary">
                    <Download size={15} aria-hidden="true" />
                    <span>Download lmsCatalog.json</span>
                  </button>
                  <button type="button" onClick={handleCopyJson} className="btn btn-secondary">
                    {copiedJson ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                    <span>{copiedJson ? 'Copied JSON' : 'Copy JSON'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-secondary"
                  >
                    <Upload size={15} aria-hidden="true" />
                    <span>Import JSON</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportFile}
                    className="sr-only"
                    aria-label="Import LMS catalog JSON file"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      resetCatalogToRepo();
                      notify('Reset local preview workspace back to src/data/lmsCatalog.json.');
                    }}
                    className="btn btn-ghost"
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Reset to Repo</span>
                  </button>
                </div>

                <div className="clearance-block" style={{ marginTop: '1.75rem', paddingTop: '1.5rem' }}>
                  <p className="credential-eyebrow" style={{ color: 'var(--accent-brass-text)' }}>
                    AWS Amplify Hosting Configuration
                  </p>
                  <ul className="experience-bullets" style={{ marginTop: '0.65rem' }}>
                    <li>
                      Connect branch <code>learn-sarthakparikh</code> in AWS Amplify Hosting (build spec is pre-configured in <code>amplify.yml</code>).
                    </li>
                    <li>
                      Map custom subdomain <code>learn.sarthakparikh.com</code> to the <code>learn-sarthakparikh</code> branch.
                    </li>
                    <li>
                      Add Amplify SPA rewrite rule: Source <code>&lt;/^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|docx)$)([^.]+$)/&gt;</code> → Target <code>/index.html</code> (Type <code>200 Rewrite</code>).
                    </li>
                  </ul>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ManagePage;
