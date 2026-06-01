import { useLenisGsap } from "@/hooks/useLenisGsap";
import Navbar from "@/components/Navbar";
import ScrollProgress from "@/components/ScrollProgress";
import Hero from "@/sections/Hero";
import About from "@/sections/About";
import Skills from "@/sections/Skills";
import ParallaxBand from "@/sections/ParallaxBand";
import Projects from "@/sections/Projects";
import Services from "@/sections/Services";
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
        <ParallaxBand />
        <Projects />
        <Services />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
