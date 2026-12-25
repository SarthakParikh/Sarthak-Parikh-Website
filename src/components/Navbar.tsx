import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, FileText, Menu, X } from 'lucide-react';
import { PROFILE } from '@/data/profile';

const NAV_ITEMS = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'services', label: 'Services' },
  { id: 'credentials', label: 'Credentials' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 18);

      if (location.pathname !== '/') {
        setActiveSection('');
        return;
      }

      const scrollOffset = window.scrollY + 140;
      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollOffset) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname, location.hash]);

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

  const handleSectionNav = (e: React.MouseEvent, sectionId: string) => {
    e.preventDefault();
    setIsMobileOpen(false);

    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `/#${sectionId}`);
    }
  };

  return (
    <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`} id="site-header">
      <div className="container navbar-inner">
        <Link
          to="/"
          id="nav-brand"
          className="brand-mark"
          aria-label={`${PROFILE.name} — Home`}
          onClick={() => {
            if (location.pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        >
          <span className="brand-monogram" aria-hidden="true">
            SP
          </span>
          <span>{PROFILE.name}</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              id={`nav-link-${item.id}`}
              href={`/#${item.id}`}
              aria-current={activeSection === item.id ? 'location' : undefined}
              onClick={(e) => handleSectionNav(e, item.id)}
              className={`nav-link ${activeSection === item.id ? 'nav-link--active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <Link
            to="/resume"
            id="nav-resume-link"
            aria-current={location.pathname === '/resume' ? 'page' : undefined}
            className="btn btn-secondary nav-resume-btn"
          >
            <FileText size={15} aria-hidden="true" />
            <span>Resume</span>
          </Link>
          <a
            href="/#contact"
            id="nav-contact-cta"
            onClick={(e) => handleSectionNav(e, 'contact')}
            className="btn btn-primary nav-resume-btn"
          >
            <span>Get in Touch</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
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
          {NAV_ITEMS.map((item, idx) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              onClick={(e) => handleSectionNav(e, item.id)}
              className="mobile-drawer-link"
            >
              <span>{item.label}</span>
              <span
                className="eyebrow-index"
                aria-hidden="true"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}
              >
                0{idx + 1}
              </span>
            </a>
          ))}
          <Link to="/resume" className="mobile-drawer-link" onClick={() => setIsMobileOpen(false)}>
            <span>Interactive Resume</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <a href={PROFILE.resumeDocxUrl} download className="btn btn-secondary">
              <FileText size={16} aria-hidden="true" />
              <span>Download Resume (.DOCX)</span>
            </a>
            <a href={`mailto:${PROFILE.email}`} className="btn btn-primary">
              <span>Email {PROFILE.email}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
