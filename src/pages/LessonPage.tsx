import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  ExternalLink,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { useLms } from '@/context/LmsContext';
import { isPortalAuthenticated } from '@/utils/portalAuth';
import { getYouTubeEmbedUrl, getYouTubeWatchUrl } from '@/utils/youtube';

const LessonPage = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { catalog, completedLessonIds, toggleLessonCompleted } = useLms();
  const isCreatorSignedIn = isPortalAuthenticated();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, [lessonId]);

  const lesson = catalog.lessons.find(
    (item) => item.id === lessonId || item.slug === lessonId
  );

  if (!lesson) {
    return (
      <div className="page-shell">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" tabIndex={-1} className="lesson-page">
          <div className="container" style={{ maxWidth: '640px', paddingBlock: '5rem' }}>
            <p className="eyebrow">
              <span className="eyebrow-index">404</span>
              <span className="eyebrow-rule" aria-hidden="true" />
              <span>Lesson Not Found</span>
            </p>
            <h1 className="section-title">This lesson could not be found.</h1>
            <p className="section-lead" style={{ marginTop: '1rem' }}>
              It may have been removed or moved inside the Management Portal.
            </p>
            <div style={{ marginTop: '2rem' }}>
              <Link to="/" className="btn btn-primary">
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back to Curriculum</span>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const track = catalog.tracks.find((t) => t.id === lesson.trackId);
  const trackLessons = catalog.lessons
    .filter((l) => l.trackId === lesson.trackId && l.status === 'published')
    .sort((a, b) => a.order - b.order);

  const currentIdx = trackLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? trackLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < trackLessons.length - 1
      ? trackLessons[currentIdx + 1]
      : null;

  const isCompleted = completedLessonIds.includes(lesson.id);
  const embedUrl = lesson.type === 'video' ? getYouTubeEmbedUrl(lesson.youtubeUrl) : null;
  const watchUrl = lesson.type === 'video' ? getYouTubeWatchUrl(lesson.youtubeUrl) : null;

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />

      <main id="main-content" tabIndex={-1} className="lesson-page">
        <div className="container">
          {/* Breadcrumb & Quick Actions */}
          <div className="lesson-topbar">
            <Link to="/#curriculum" id="lesson-back-link" className="btn btn-ghost">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Curriculum</span>
            </Link>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button
                type="button"
                id="lesson-complete-toggle"
                onClick={() => toggleLessonCompleted(lesson.id)}
                className={`btn ${isCompleted ? 'btn-primary' : 'btn-secondary'}`}
                aria-pressed={isCompleted}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Circle size={15} aria-hidden="true" />
                    <span>Mark as Complete</span>
                  </>
                )}
              </button>

              {isCreatorSignedIn && (
                <Link
                  to={`/manage?edit=${lesson.id}`}
                  id="lesson-edit-in-portal"
                  className="btn btn-ghost"
                >
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  <span>Edit Lesson</span>
                </Link>
              )}
            </div>
          </div>

          <div className="lesson-studio-grid">
            {/* Main Lesson Column */}
            <article className="lesson-article" aria-labelledby="lesson-title">
              <header className="lesson-header">
                <div className="lesson-row-badges" style={{ marginBottom: '1rem' }}>
                  {track && (
                    <span className="eyebrow-index" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                      {track.title}
                    </span>
                  )}
                  <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>·</span>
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
                  <span className="lesson-meta-text">{lesson.level}</span>
                </div>

                <h1 className="lesson-title" id="lesson-title">
                  {lesson.title}
                </h1>
                <p className="lesson-summary-lead">{lesson.summary}</p>

                <div className="stack-row" style={{ marginTop: '1.25rem' }}>
                  {lesson.tags.map((tag) => (
                    <span key={tag} className="tech-pill">
                      {tag}
                    </span>
                  ))}
                </div>
              </header>

              {/* YouTube Video Embed (for Video Lessons) */}
              {lesson.type === 'video' && (
                <section className="video-stage" aria-label="Video lesson player">
                  {embedUrl ? (
                    <>
                      <div className="video-frame">
                        <iframe
                          src={embedUrl}
                          title={lesson.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      </div>
                      {watchUrl && (
                        <div className="video-caption-bar">
                          <span>Privacy-enhanced YouTube player</span>
                          <a
                            href={watchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hero-meta-link"
                          >
                            <span>Open on YouTube</span>
                            <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="video-placeholder-stage">
                      <p className="clearance-label" style={{ color: 'var(--accent-emerald-text)' }}>
                        YouTube Video Slot Ready
                      </p>
                      <h2 className="experience-role-heading" style={{ fontSize: '1.35rem' }}>
                        Attach your YouTube URL in the Management Portal
                      </h2>
                      <p className="section-lead" style={{ marginTop: '0.6rem', fontSize: '0.94rem' }}>
                        Upload your walkthrough to YouTube, then paste the watch or share link into this lesson inside the Management Portal to automatically activate the 16:9 embedded player.
                      </p>
                      <div style={{ marginTop: '1.25rem' }}>
                        <Link to={`/manage?edit=${lesson.id}`} className="btn btn-primary">
                          <SlidersHorizontal size={15} aria-hidden="true" />
                          <span>Add YouTube Link Now</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Lesson Markdown Content (Blog Article or Companion Video Notes) */}
              <section className="lesson-body-section" aria-label="Lesson content">
                {lesson.type === 'video' && (
                  <p className="credential-eyebrow" style={{ marginBottom: '1.25rem' }}>
                    Companion Engineering Notes &amp; Queries
                  </p>
                )}
                <MarkdownRenderer content={lesson.content} />
              </section>

              {/* Key Takeaways */}
              {lesson.takeaways.length > 0 && (
                <section className="takeaways-box" aria-labelledby="takeaways-heading">
                  <h2 className="credential-eyebrow" id="takeaways-heading">
                    Key Takeaways
                  </h2>
                  <ul className="case-study-points" style={{ marginTop: '0.75rem' }}>
                    {lesson.takeaways.map((point) => (
                      <li key={point}>
                        <Check size={15} aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Previous / Next Navigation */}
              <nav className="lesson-pagination" aria-label="Lesson navigation">
                {prevLesson ? (
                  <Link to={`/lesson/${prevLesson.id}`} className="pagination-card">
                    <span className="pagination-label">
                      <ArrowLeft size={13} aria-hidden="true" />
                      <span>Previous Lesson</span>
                    </span>
                    <span className="pagination-title">{prevLesson.title}</span>
                  </Link>
                ) : (
                  <div />
                )}

                {nextLesson && (
                  <Link
                    to={`/lesson/${nextLesson.id}`}
                    className="pagination-card pagination-card--next"
                  >
                    <span className="pagination-label">
                      <span>Next Lesson</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </span>
                    <span className="pagination-title">{nextLesson.title}</span>
                  </Link>
                )}
              </nav>
            </article>

            {/* Track Syllabus & Resources Sidebar */}
            <aside className="lesson-sidebar" aria-label="Track syllabus and resources">
              {track && (
                <div className="credential-panel">
                  <p className="credential-eyebrow">Track Syllabus</p>
                  <h2 className="education-degree" style={{ fontSize: '1.15rem' }}>
                    {track.title}
                  </h2>
                  <p className="education-meta" style={{ marginTop: '0.35rem' }}>
                    {trackLessons.filter((l) => completedLessonIds.includes(l.id)).length} of{' '}
                    {trackLessons.length} completed
                  </p>

                  <ol className="syllabus-list">
                    {trackLessons.map((item, idx) => {
                      const isCurrent = item.id === lesson.id;
                      const done = completedLessonIds.includes(item.id);
                      return (
                        <li key={item.id}>
                          <Link
                            to={`/lesson/${item.id}`}
                            aria-current={isCurrent ? 'page' : undefined}
                            className={`syllabus-item ${isCurrent ? 'syllabus-item--active' : ''}`}
                          >
                            <span className="syllabus-index">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="syllabus-text">
                              <span className="syllabus-title">{item.title}</span>
                              <span className="syllabus-meta">
                                {item.type === 'video' ? 'Video' : 'Blog'} · {item.duration}
                              </span>
                            </span>
                            {done && (
                              <CheckCircle2
                                size={15}
                                aria-label="Completed"
                                style={{ color: 'var(--accent-emerald-text)', flexShrink: 0 }}
                              />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

              {lesson.resources.length > 0 && (
                <div className="credential-panel">
                  <p className="credential-eyebrow">Reference Resources</p>
                  <ul className="resource-list">
                    {lesson.resources.map((res) => (
                      <li key={res.url}>
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="resource-link"
                        >
                          <span>{res.label}</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LessonPage;
