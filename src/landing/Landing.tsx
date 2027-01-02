import { Audience, Courses, Film, Pricing } from './sections/Catalogue';
import { Closing, Footer } from './sections/Closing';
import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { Learn, FreePlan } from './sections/Learn';
import { Studio } from './sections/Studio';
import { System } from './sections/System';
import { Inside, Tools } from './sections/Tools';

export function Landing() {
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
        <Film />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
