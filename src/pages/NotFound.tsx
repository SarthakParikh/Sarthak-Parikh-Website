import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const NotFound = () => {
  return (
    <div className="page-shell" style={{ display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: '6rem',
          paddingBottom: '4rem',
        }}
      >
        <div className="container" style={{ maxWidth: '580px', textAlign: 'left' }}>
          <p className="eyebrow">
            <span className="eyebrow-index">404</span>
            <span className="eyebrow-rule" aria-hidden="true" />
            <span>Route Not Found</span>
          </p>
          <h1 className="section-title" style={{ marginTop: '1rem' }}>
            This lesson or page does not exist.
          </h1>
          <p className="section-lead" style={{ marginTop: '1rem' }}>
            Head back to the learn.sarthakparikh.com curriculum or open the Management Portal to create a new lesson.
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Curriculum</span>
            </Link>
            <Link to="/manage" className="btn btn-secondary">
              <span>Management Portal</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
