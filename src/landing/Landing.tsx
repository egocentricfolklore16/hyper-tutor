import { useEffect, useState } from 'react';
import { Audience, Courses, Pricing, Voices } from './sections/Catalogue';
import { Closing, Consent, CONSENT_KEY, Footer } from './sections/Closing';
import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { Learn, FreePlan } from './sections/Learn';
import { Studio } from './sections/Studio';
import { System } from './sections/System';
import { Inside, Tools } from './sections/Tools';

const structuredData = [
  { '@context': 'https://schema.org', '@type': 'Organization', name: 'Hyper Tutor', url: 'https://hypertutor.com.ng/' },
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Hyper Tutor', url: 'https://hypertutor.com.ng/' },
  { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Hyper Tutor', applicationCategory: 'EducationalApplication', offers: { '@type': 'Offer', priceCurrency: 'NGN', price: '0' } },
];

export function Landing() {
  const [consentOpen, setConsentOpen] = useState(() => {
    try { return localStorage.getItem(CONSENT_KEY) === null; } catch { return true; }
  });

  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(structuredData);
    document.head.appendChild(script);
    return () => { script.remove(); };
  }, []);

  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Learn />
        <FreePlan />
        <System />
        <Inside />
        <Tools />
        <Studio />
        <Courses />
        <Audience />
        <Pricing />
        <Voices />
        <Closing />
      </main>
      <Footer onCookieSettings={() => setConsentOpen(true)} />
      {consentOpen && <Consent onClose={() => setConsentOpen(false)} />}
    </>
  );
}
