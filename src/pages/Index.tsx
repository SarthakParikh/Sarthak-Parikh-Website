import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Play,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useLms } from '@/context/LmsContext';
import { LessonType } from '@/types/lms';
import { extractYouTubeId } from '@/utils/youtube';

type TypeFilter = 'all' | LessonType;

const Index = () => {
  const { catalog, completedLessonIds } = useLms();
  const location = useLocation();
  const navigate = useNavigate();

  const urlType = new URLSearchParams(location.search).get('type');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(
    urlType === 'video' || urlType === 'blog' ? urlType : 'all'
  );
  const [selectedTrackId, setSelectedTrackId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const param = new URLSearchParams(location.search).get('type');
    if (param === 'video' || param === 'blog') {
      setTypeFilter(param);
    } else if (!param) {
      setTypeFilter('all');
    }
  }, [location.search]);

  useEffect(() => {
    if (location.hash === '#curriculum') {
      const el = document.getElementById('curriculum');
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }
  }, [location.hash, location.search]);

  const publishedLessons = useMemo(
    () => catalog.lessons.filter((lesson) => lesson.status === 'published'),
    [catalog.lessons]
  );

  const videoCount = useMemo(
    () => publishedLessons.filter((l) => l.type === 'video').length,
    [publishedLessons]
  );
  const blogCount = useMemo(
    () => publishedLessons.filter((l) => l.type === 'blog').length,
    [publishedLessons]
  );
  const completedPublishedCount = useMemo(
    () => publishedLessons.filter((l) => completedLessonIds.includes(l.id)).length,
    [publishedLessons, completedLessonIds]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleTracks = useMemo(() => {
    const orderedTracks = [...catalog.tracks].sort((a, b) => a.order - b.order);
    return orderedTracks
      .filter((track) => selectedTrackId === 'all' || track.id === selectedTrackId)
      .map((track) => {
        const lessons = publishedLessons
          .filter((l) => l.trackId === track.id)
          .filter((l) => typeFilter === 'all' || l.type === typeFilter)
          .filter((l) => {
            if (!normalizedQuery) return true;
            const haystack = [
              l.title,
              l.summary,
              l.level,
              track.title,
              ...l.tags,
            ]
              .join(' ')
              .toLowerCase();
            return haystack.includes(normalizedQuery);
          })
          .sort((a, b) => a.order - b.order);
        return { track, lessons };
      })
      .filter((group) => group.lessons.length > 0);
  }, [catalog.tracks, publishedLessons, selectedTrackId, typeFilter, normalizedQuery]);

  const totalMatchingLessons = visibleTracks.reduce((acc, g) => acc + g.lessons.length, 0);

  const handleTypeSelect = (next: TypeFilter) => {
    setTypeFilter(next);
    if (next === 'all') {
      navigate('/#curriculum', { replace: true });
    } else {
      navigate(`/?type=${next}#curriculum`, { replace: true });
    }
  };

  const handleTypeTabKeyDown = (e: React.KeyboardEvent, current: TypeFilter) => {
    const options: TypeFilter[] = ['all', 'video', 'blog'];
    const idx = options.indexOf(current);
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % options.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + options.length) % options.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = options.length - 1;
    else return;

    e.preventDefault();
    const next = options[nextIdx];
    handleTypeSelect(next);
    document.getElementById(`type-tab-${next}`)?.focus();
  };

  const firstLesson = publishedLessons[0];

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />

      <main id="main-content" tabIndex={-1}>
        {/* Editorial LMS Hero */}
        <section className="hero" aria-label="LMS Overview">
          <div className="container">
            <div className="hero-grid">
              <div className="reveal">
                <p className="hero-kicker">
                  <span>LEARN.SARTHAKPARIKH.COM</span>
                  <span className="hero-kicker-sep" aria-hidden="true">/</span>
                  <span className="hero-kicker-clearance">CYBERSECURITY LMS</span>
                  <span className="hero-kicker-sep" aria-hidden="true">/</span>
                  <span>VIDEO &amp; WRITTEN LABS</span>
                </p>

                <h1 className="hero-headline">
                  Practical cybersecurity engineering, structured for builders.
                </h1>

                <p className="hero-subheadline">
                  Video walkthroughs, detection engineering playbooks, and cloud security guides by Sarthak Parikh — covering Splunk ES, Microsoft Sentinel, AWS &amp; Azure defense, Cortex XSOAR, and AI-assisted SOC workflows.
                </p>

                <div className="hero-cta-row">
                  <a
                    href="#curriculum"
                    id="hero-browse-curriculum"
                    className="btn btn-primary"
                  >
                    <span>Browse Curriculum</span>
                    <ArrowDownRight size={16} aria-hidden="true" />
                  </a>

                  {firstLesson && (
                    <Link
                      to={`/lesson/${firstLesson.id}`}
                      id="hero-start-learning"
                      className="btn btn-secondary"
                    >
                      <Play size={14} aria-hidden="true" />
                      <span>Start First Lesson</span>
                    </Link>
                  )}

                  <Link
                    to="/manage"
                    id="hero-open-manage"
                    className="btn btn-ghost"
                  >
                    <SlidersHorizontal size={15} aria-hidden="true" />
                    <span>Manage Content</span>
                  </Link>
                </div>
              </div>

              <figure className="hero-visual-frame reveal reveal-delay-1">
                <div className="hero-visual-img-wrap" style={{ aspectRatio: '16 / 10' }}>
                  <img
                    src="/images/lms-hero.jpg"
                    alt="Layered matte obsidian and brushed titanium architectural monoliths representing structured cybersecurity learning tracks"
                    className="hero-visual-img"
                  />
                  <div className="hero-visual-vignette" aria-hidden="true" />
                </div>
                <figcaption className="hero-visual-caption">
                  <span>
                    <strong>CURRICULUM STUDIO</strong> · YOUTUBE LESSONS · TECHNICAL BLOGS
                  </span>
                  <span>PHOENIX, AZ</span>
                </figcaption>
              </figure>
            </div>

            {/* Live Catalog Metrics Ledger */}
            <div className="metrics-ledger reveal reveal-delay-2" aria-label="LMS catalog statistics">
              <div className="metric-cell">
                <span className="metric-value">{String(catalog.tracks.length).padStart(2, '0')}</span>
                <span className="metric-label">Structured Tracks</span>
                <span className="metric-detail">Ordered modules from SOC fundamentals to AI triage</span>
              </div>
              <div className="metric-cell">
                <span className="metric-value metric-value--emerald">{videoCount}</span>
                <span className="metric-label">YouTube Video Lessons</span>
                <span className="metric-detail">Embedded walkthroughs paired with lab notes &amp; queries</span>
              </div>
              <div className="metric-cell">
                <span className="metric-value metric-value--emerald">{blogCount}</span>
                <span className="metric-label">Engineering Blog Guides</span>
                <span className="metric-detail">Deep-dive articles with copyable SPL, KQL &amp; Terraform</span>
              </div>
              <div className="metric-cell">
                <span className="metric-value metric-value--brass">
                  {completedPublishedCount}/{publishedLessons.length}
                </span>
                <span className="metric-label">Your Progress</span>
                <span className="metric-detail">Saved locally as you complete lessons across tracks</span>
              </div>
            </div>
          </div>
        </section>

        {/* Curriculum & Lesson Explorer */}
        <section className="section" id="curriculum" aria-labelledby="curriculum-heading">
          <div className="container">
            <div className="section-header section-header--split">
              <div>
                <p className="eyebrow">
                  <span className="eyebrow-index">01</span>
                  <span className="eyebrow-rule" aria-hidden="true" />
                  <span>Structured Curriculum</span>
                </p>
                <h2 className="section-title" id="curriculum-heading">
                  Learn by track, format, or security topic.
                </h2>
              </div>
              <p className="section-lead">
                Every track combines recorded YouTube walkthroughs and written technical breakdowns so you can watch concepts in action and copy production-grade detection rules directly into your lab.
              </p>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="lms-toolbar">
              <div className="lms-search-wrap">
                <label htmlFor="lms-search-input" className="sr-only">
                  Search lessons, tracks, or tags
                </label>
                <Search size={16} aria-hidden="true" className="lms-search-icon" />
                <input
                  id="lms-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Splunk, KQL, GuardDuty, XSOAR, MITRE..."
                  className="form-input lms-search-input"
                />
              </div>

              <div className="lms-filter-controls">
                <div className="scenario-tabs" role="tablist" aria-label="Filter by lesson format">
                  {(
                    [
                      { id: 'all', label: `All (${publishedLessons.length})` },
                      { id: 'video', label: `Videos (${videoCount})` },
                      { id: 'blog', label: `Blogs (${blogCount})` },
                    ] as { id: TypeFilter; label: string }[]
                  ).map((tab) => {
                    const isSelected = typeFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`type-tab-${tab.id}`}
                        aria-selected={isSelected}
                        aria-controls="curriculum-tracks-panel"
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => handleTypeSelect(tab.id)}
                        onKeyDown={(e) => handleTypeTabKeyDown(e, tab.id)}
                        className={`filter-tab ${isSelected ? 'filter-tab--active' : ''}`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="lms-track-select-wrap">
                  <label htmlFor="track-filter-select" className="sr-only">
                    Filter by learning track
                  </label>
                  <select
                    id="track-filter-select"
                    value={selectedTrackId}
                    onChange={(e) => setSelectedTrackId(e.target.value)}
                    className="form-input lms-select"
                  >
                    <option value="all">All Learning Tracks</option>
                    {[...catalog.tracks]
                      .sort((a, b) => a.order - b.order)
                      .map((track) => (
                        <option key={track.id} value={track.id}>
                          {track.title}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>

            <div
              id="curriculum-tracks-panel"
              role="tabpanel"
              aria-labelledby={`type-tab-${typeFilter}`}
            >
              <p className="lms-results-count" role="status" aria-live="polite">
                Showing {totalMatchingLessons} {totalMatchingLessons === 1 ? 'lesson' : 'lessons'} across{' '}
                {visibleTracks.length} {visibleTracks.length === 1 ? 'track' : 'tracks'}
              </p>

              {visibleTracks.length === 0 ? (
                <div className="lms-empty-state">
                  <h3 className="experience-role-heading">No lessons match your current filter.</h3>
                  <p className="section-lead" style={{ marginTop: '0.6rem' }}>
                    Clear your search or switch back to All Formats, or add new video and blog lessons inside the Management Portal.
                  </p>
                  <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTrackId('all');
                        handleTypeSelect('all');
                      }}
                    >
                      Reset Filters
                    </button>
                    <Link to="/manage" className="btn btn-primary">
                      Open Management Portal
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="lms-tracks-stack">
                  {visibleTracks.map(({ track, lessons }, trackIdx) => {
                    const trackCompleted = lessons.filter((l) =>
                      completedLessonIds.includes(l.id)
                    ).length;

                    return (
                      <section
                        key={track.id}
                        className="track-section"
                        id={`track-${track.slug}`}
                        aria-labelledby={`track-title-${track.id}`}
                      >
                        <div className="track-header">
                          <div>
                            <div className="track-meta-line">
                              <span className="eyebrow-index">
                                TRACK {String(trackIdx + 1).padStart(2, '0')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`experience-tag ${
                                  track.accent === 'brass' ? 'experience-tag--brass' : ''
                                }`}
                              >
                                {track.level}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span style={{ color: 'var(--ink-muted)' }}>{track.subtitle}</span>
                            </div>
                            <h3 className="track-title" id={`track-title-${track.id}`}>
                              {track.title}
                            </h3>
                            <p className="track-description">{track.description}</p>
                          </div>

                          <div className="track-progress-pill">
                            <span>
                              {trackCompleted}/{lessons.length} completed
                            </span>
                          </div>
                        </div>

                        <div className="lesson-list">
                          {lessons.map((lesson, lessonIdx) => {
                            const isCompleted = completedLessonIds.includes(lesson.id);
                            const hasVideoId = Boolean(extractYouTubeId(lesson.youtubeUrl));

                            return (
                              <Link
                                key={lesson.id}
                                to={`/lesson/${lesson.id}`}
                                id={`lesson-card-${lesson.id}`}
                                className="lesson-row"
                              >
                                <div className="lesson-row-index">
                                  {String(lessonIdx + 1).padStart(2, '0')}
                                </div>

                                <div className="lesson-row-main">
                                  <div className="lesson-row-badges">
                                    <span
                                      className={`lesson-type-badge ${
                                        lesson.type === 'video'
                                          ? 'lesson-type-badge--video'
                                          : 'lesson-type-badge--blog'
                                      }`}
                                    >
                                      {lesson.type === 'video' ? (
                                        <>
                                          <Play size={11} aria-hidden="true" />
                                          <span>Video Lesson</span>
                                        </>
                                      ) : (
                                        <>
                                          <BookOpen size={11} aria-hidden="true" />
                                          <span>Blog Guide</span>
                                        </>
                                      )}
                                    </span>
                                    <span className="lesson-meta-text">{lesson.duration}</span>
                                    {lesson.type === 'video' && !hasVideoId && (
                                      <span className="lesson-meta-note">Video link pending</span>
                                    )}
                                    {isCompleted && (
                                      <span className="lesson-complete-tag">
                                        <CheckCircle2 size={13} aria-hidden="true" />
                                        <span>Completed</span>
                                      </span>
                                    )}
                                  </div>

                                  <h4 className="lesson-row-title">{lesson.title}</h4>
                                  <p className="lesson-row-summary">{lesson.summary}</p>

                                  <div className="stack-row" style={{ marginTop: '0.85rem' }}>
                                    {lesson.tags.map((tag) => (
                                      <span key={tag} className="tech-pill">
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <div className="lesson-row-action" aria-hidden="true">
                                  <span>{lesson.type === 'video' ? 'Watch' : 'Read'}</span>
                                  <ArrowUpRight size={15} />
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
