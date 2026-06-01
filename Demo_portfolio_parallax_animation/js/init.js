/** Lenis + GSAP ScrollTrigger initialization */
let lenis = null;

export function getLenis() {
  return lenis;
}

export function initScroll() {
  gsap.registerPlugin(ScrollTrigger);

  lenis = new Lenis({
    lerp: 0.08,
    smoothWheel: true,
    wheelMultiplier: 0.9,
  });

  document.documentElement.classList.add("lenis", "lenis-smooth");

  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Smooth anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70, duration: 1.4 });
      document.getElementById("navLinks")?.classList.remove("is-open");
      document.getElementById("navToggle")?.classList.remove("is-active");
    });
  });

  return lenis;
}

export function isReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isMobile() {
  return window.matchMedia("(max-width: 1024px)").matches;
}
