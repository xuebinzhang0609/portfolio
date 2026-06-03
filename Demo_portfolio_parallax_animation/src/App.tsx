import { useLenisGsap } from "@/hooks/useLenisGsap";
import Navbar from "@/components/Navbar";
import ScrollProgress from "@/components/ScrollProgress";
import Hero from "@/sections/Hero";
import About from "@/sections/About";
import Skills from "@/sections/Skills";
import ExperienceSection from "@/sections/Experience";
import ParallaxBand from "@/sections/ParallaxBand";
import Projects from "@/sections/Projects";
import Services from "@/sections/Services";
import PipelinePath from "@/sections/PipelinePath";
import Contact from "@/sections/Contact";
import Footer from "@/sections/Footer";

export default function App() {
  useLenisGsap();

  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <ExperienceSection />
        <ParallaxBand />
        <Projects />
        <Services />
        <PipelinePath />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
