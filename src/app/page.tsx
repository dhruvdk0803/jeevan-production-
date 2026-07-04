import { Nav } from "@/components/Nav";
import { Preloader } from "@/components/motion/Preloader";
import { Grain } from "@/components/Grain";
import { Hero } from "@/components/Hero";
import { IntroLine } from "@/components/IntroLine";
import { Manifesto } from "@/components/Manifesto";
import { PillarsPan } from "@/components/PillarsPan";
import { Capabilities } from "@/components/Capabilities";
import { Stats } from "@/components/Stats";
import { WorkIndex } from "@/components/WorkIndex";
import { ParallaxEssence } from "@/components/ParallaxEssence";
import { Marquee } from "@/components/motion/Marquee";
import { EventFeature } from "@/components/EventFeature";
import { ProcessStack } from "@/components/ProcessStack";
import { Story } from "@/components/Story";
import { Partners } from "@/components/Partners";
import { CloseCTA } from "@/components/CloseCTA";
import { QuickContact } from "@/components/QuickContact";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Preloader />
      <Grain />
      <Nav />
      <main className="flex-1">
        <Hero />
        <IntroLine />
        <Manifesto />
        <PillarsPan />
        <Capabilities />
        <Stats />
        <WorkIndex />
        <ParallaxEssence />
        <Marquee />
        <EventFeature />
        <ProcessStack />
        <Story />
        <Partners />
        <CloseCTA />
      </main>
      <Footer />
      <QuickContact />
    </>
  );
}
