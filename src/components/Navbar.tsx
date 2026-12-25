import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, SlidersHorizontal, X } from 'lucide-react';
import { useLms } from '@/context/LmsContext';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const { catalog, hasUnsavedRepoChanges } = useLms();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileOpen]);

  const isHome = location.pathname === '/';
  const isManage = location.pathname.startsWith('/manage');
  const queryType = new URLSearchParams(location.search).get('type');

  return (
    <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`} id="site-header">
      <div className="container navbar-inner">
        <Link
          to="/"
          id="nav-brand"
          className="brand-mark"
          aria-label="Sarthak Parikh Learn — Home"
        >
          <span className="brand-monogram" aria-hidden="true">
            SP
          </span>
          <span>Sarthak Parikh</span>
          <span className="brand-subtag">LEARN</span>
        </Link>

        <nav className="nav-links" aria-label="Primary LMS navigation">
          <Link
            to="/"
            id="nav-curriculum"
            aria-current={isHome && !queryType ? 'page' : undefined}
            className={`nav-link ${isHome && !queryType ? 'nav-link--active' : ''}`}
          >
            Curriculum
          </Link>
          <Link
            to="/?type=video#curriculum"
            id="nav-videos"
            aria-current={isHome && queryType === 'video' ? 'page' : undefined}
            className={`nav-link ${isHome && queryType === 'video' ? 'nav-link--active' : ''}`}
          >
            Video Lessons
          </Link>
          <Link
            to="/?type=blog#curriculum"
            id="nav-blogs"
            aria-current={isHome && queryType === 'blog' ? 'page' : undefined}
            className={`nav-link ${isHome && queryType === 'blog' ? 'nav-link--active' : ''}`}
          >
            Blog Articles
          </Link>
          <a
            href={catalog.portfolioUrl || 'https://sarthakparikh.com'}
            target="_blank"
            rel="noopener noreferrer"
            id="nav-portfolio-link"
            className="nav-link"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
          >
            <span>Portfolio</span>
            <ArrowUpRight size={13} aria-hidden="true" />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </nav>

        <div className="nav-actions">
          <Link
            to="/manage"
            id="nav-manage-link"
            aria-current={isManage ? 'page' : undefined}
            className={`btn nav-resume-btn ${isManage ? 'btn-primary' : 'btn-secondary'}`}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span>Management Portal</span>
            {hasUnsavedRepoChanges && (
              <span className="unsaved-dot" title="Local edits ready to export or publish" aria-label="Unsaved local changes" />
            )}
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          id="mobile-menu-button"
          className="mobile-menu-toggle"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          aria-expanded={isMobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {isMobileOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
        </button>
      </div>

      {isMobileOpen && (
        <nav className="mobile-drawer" id="mobile-nav-drawer" aria-label="Mobile navigation">
          <Link to="/" className="mobile-drawer-link" onClick={() => setIsMobileOpen(false)}>
            <span>Curriculum</span>
            <span className="eyebrow-index" aria-hidden="true" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
              01
            </span>
          </Link>
          <Link
            to="/?type=video#curriculum"
            className="mobile-drawer-link"
            onClick={() => setIsMobileOpen(false)}
          >
            <span>Video Lessons</span>
            <span className="eyebrow-index" aria-hidden="true" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
              02
            </span>
          </Link>
          <Link
            to="/?type=blog#curriculum"
            className="mobile-drawer-link"
            onClick={() => setIsMobileOpen(false)}
          >
            <span>Blog Articles</span>
            <span className="eyebrow-index" aria-hidden="true" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
              03
            </span>
          </Link>
          <Link to="/manage" className="mobile-drawer-link" onClick={() => setIsMobileOpen(false)}>
            <span>Management Portal</span>
            <SlidersHorizontal size={18} aria-hidden="true" />
          </Link>
          <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <a
              href={catalog.portfolioUrl || 'https://sarthakparikh.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <span>Visit Main Portfolio</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
