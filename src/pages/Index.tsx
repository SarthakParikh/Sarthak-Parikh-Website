import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { ExperienceSection } from '@/components/ExperienceSection';
import { ProjectsSection } from '@/components/ProjectsSection';
import { CapabilitiesSection } from '@/components/CapabilitiesSection';
import { CredentialsSection } from '@/components/CredentialsSection';
import { ContactSection } from '@/components/ContactSection';
import { Footer } from '@/components/Footer';

interface IndexProps {
  initialSection?: string;
}

const Index = ({ initialSection }: IndexProps) => {
  const location = useLocation();

  useEffect(() => {
    const hashTarget = location.hash ? location.hash.replace('#', '') : initialSection;
    if (hashTarget) {
      const el = document.getElementById(hashTarget);
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [location.hash, initialSection]);

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <ExperienceSection />
        <ProjectsSection />
        <CapabilitiesSection />
        <CredentialsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
