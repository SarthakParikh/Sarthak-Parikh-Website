import React from 'react';
import { Link } from 'react-router-dom';
import { useLms } from '@/context/LmsContext';

export function Footer() {
  const year = new Date().getFullYear();
  const { catalog } = useLms();

  return (
    <footer className="site-footer" id="site-footer">
      <div className="container footer-inner">
        <p className="footer-copy">
          © {year} Sarthak Parikh · learn.sarthakparikh.com · Cybersecurity LMS
        </p>

        <nav className="footer-links" aria-label="Footer links">
          <Link to="/">Curriculum</Link>
          <Link to="/manage">Management Portal</Link>
          <a
            href={catalog.portfolioUrl || 'https://sarthakparikh.com'}
            target="_blank"
            rel="noopener noreferrer"
          >
            sarthakparikh.com
          </a>
          <a href="https://www.linkedin.com/in/sarthakparikh/" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href="https://github.com/SarthakParikh" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
