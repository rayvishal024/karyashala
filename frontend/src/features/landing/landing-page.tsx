import { Navbar } from "./components/navbar";
import { Hero } from "./components/hero";
import { Statement } from "./components/statement";
import { FeatureStories } from "./components/feature-stories";
import { HowItWorks } from "./components/how-it-works";
import { Roles } from "./components/roles";
import { UnderTheHood } from "./components/under-the-hood";
import { Faq } from "./components/faq";
import { FinalCta } from "./components/final-cta";
import { Footer } from "./components/footer";

export function LandingPage() {
  return (
    <div className="landing-page min-h-screen bg-canvas text-ink">
      <Navbar />
      <main id="main">
        <Hero />
        <Statement />
        <FeatureStories />
        <HowItWorks />
        <Roles />
        <UnderTheHood />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}