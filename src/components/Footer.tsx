import React from 'react';
import { Link } from 'react-router-dom';
import { PROFILE } from '@/data/profile';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" id="site-footer">
      <div className="container footer-inner">
        <p className="footer-copy">
          © {year} {PROFILE.name} · {PROFILE.title}
        </p>

        <nav className="footer-links" aria-label="Footer links">
          <Link to="/resume" id="footer-resume-link">
            Resume
          </Link>
          <a href={PROFILE.resumeDocxUrl} download id="footer-docx-link">
            Download .DOCX
          </a>
          <a href="https://learn.sarthakparikh.com" target="_blank" rel="noopener noreferrer">
            Learn LMS
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={`mailto:${PROFILE.email}`}>Email</a>
        </nav>
      </div>
    </footer>
  );
}
