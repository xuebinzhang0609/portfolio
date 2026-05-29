import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

let lenisInstance: Lenis | null = null;

export function scrollToTop() {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { duration: 1.15 });
    return;
  }
  document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
}

export function useSmoothScroll() {
  useEffect(() => {
    let lenis: Lenis | null = null;
    let rafId = 0;

    try {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisInstance = lenis;

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    } catch (e) {
      console.warn("Smooth scroll unavailable:", e);
    }

    return () => {
      cancelAnimationFrame(rafId);
      lenisInstance = null;
      lenis?.destroy();
    };
  }, []);
}
