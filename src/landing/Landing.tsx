import { useState } from 'react';
import { useBrowserValue } from './hooks/useBrowserValue';
import { Audience, Courses, Pricing, Voices } from './sections/Catalogue';
import { Closing, Consent, CONSENT_KEY, Footer } from './sections/Closing';
import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { Learn, FreePlan } from './sections/Learn';
import { Studio } from './sections/Studio';
import { System } from './sections/System';
import { Inside, Tools } from './sections/Tools';

export function Landing() {
  const undecided = useBrowserValue(() => {
    try { return localStorage.getItem(CONSENT_KEY) === null; } catch { return true; }
  }, false);
  const [consentChoice, setConsentOpen] = useState<boolean | null>(null);
  const consentOpen = consentChoice ?? undecided;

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
