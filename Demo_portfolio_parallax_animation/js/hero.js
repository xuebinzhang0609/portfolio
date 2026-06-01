import { isReducedMotion } from "./init.js";

/** Hero: 5-layer parallax, char-split entrance, mouse tilt, scroll-out */
export function initHero() {
  if (isReducedMotion()) {
    revealHeroStatic();
    return;
  }

  splitTitleChars();
  loadEntrance();
  heroLayerParallax();
  heroScrollOut();
  mouseTilt();
}

function splitTitleChars() {
  const title = document.getElementById("heroTitle");
  if (!title) return;

  const html = title.innerHTML;
  // Preserve <em> tags while splitting
  const parts = html.split(/(<em>.*?<\/em>)/g);
  title.innerHTML = "";

  parts.forEach((part) => {
    if (part.startsWith("<em>")) {
      const em = document.createElement("em");
      em.innerHTML = part.replace(/<\/?em>/g, "");
      const chars = em.textContent.split("");
      em.textContent = "";
      chars.forEach((ch) => {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = ch;
        em.appendChild(span);
      });
      title.appendChild(em);
    } else {
      part.split("").forEach((ch) => {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = ch === " " ? "\u00A0" : ch;
        title.appendChild(span);
      });
    }
  });
}

function loadEntrance() {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  tl.from(".hero__availability", { opacity: 0, y: 24, duration: 0.8, delay: 0.3 })
    .from(".hero__badge", { opacity: 0, y: 20, stagger: 0.12, duration: 0.7 }, "-=0.4")
    .from("#heroTitle .char", { opacity: 0, y: 50, rotateX: -40, stagger: 0.025, duration: 0.9 }, "-=0.3")
    .from(".hero__subtitle", { opacity: 0, y: 20, duration: 0.7 }, "-=0.5")
    .from("#heroTagline", { opacity: 0, y: 24, duration: 0.8 }, "-=0.5")
    .from(".hero__cta .btn", { opacity: 0, y: 20, stagger: 0.1, duration: 0.7 }, "-=0.4")
    .from(".hero__stat", { opacity: 0, y: 20, stagger: 0.08, duration: 0.6 }, "-=0.3")
    .from(".hero__scroll-hint", { opacity: 0, duration: 0.8 }, "-=0.2");
}

function heroLayerParallax() {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const layers = hero.querySelectorAll("[data-parallax-speed]");
  layers.forEach((layer) => {
    const speed = parseFloat(layer.dataset.parallaxSpeed) || 0.2;
    const range = speed * 100;

    gsap.fromTo(
      layer,
      { yPercent: -range * 0.5 },
      {
        yPercent: range * 0.5,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });

  // Content layer — slower
  const content = document.getElementById("heroContent");
  if (content) {
    gsap.fromTo(
      content,
      { yPercent: 0, opacity: 1 },
      {
        yPercent: 15,
        opacity: 0.3,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  }
}

function heroScrollOut() {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  gsap.to(".hero__scroll-hint", {
    opacity: 0,
    y: 20,
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "20% top",
      scrub: true,
    },
  });
}

function mouseTilt() {
  const content = document.getElementById("heroContent");
  const hero = document.querySelector(".hero");
  if (!content || !hero) return;

  hero.addEventListener("mousemove", (e) => {
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(content, {
      rotateY: x * 4,
      rotateX: -y * 4,
      transformPerspective: 800,
      duration: 0.6,
      ease: "power2.out",
    });
  });

  hero.addEventListener("mouseleave", () => {
    gsap.to(content, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.8,
      ease: "power2.out",
    });
  });
}

function revealHeroStatic() {
  gsap.set(
    ".hero__availability, .hero__badge, .hero__subtitle, #heroTagline, .hero__cta .btn, .hero__stat, .hero__scroll-hint",
    { opacity: 1, y: 0 }
  );
}
