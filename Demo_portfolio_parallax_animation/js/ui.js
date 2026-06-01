import { getLenis } from "./init.js";

/** Navbar, scroll progress, mobile menu, active section */
export function initUI() {
  initProgressBar();
  initNavbar();
  initNavToggle();
  initActiveSection();
}

function initProgressBar() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;

  gsap.to(bar, {
    width: "100%",
    ease: "none",
    scrollTrigger: {
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.3,
    },
  });
}

function initNavbar() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  ScrollTrigger.create({
    start: "top -80",
    onUpdate: (self) => {
      navbar.classList.toggle("is-scrolled", self.scroll() > 80);
    },
  });
}

function initNavToggle() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.classList.toggle("is-active", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
}

function initActiveSection() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".navbar__links a");

  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: "top center",
      end: "bottom center",
      onEnter: () => setActive(section.id),
      onEnterBack: () => setActive(section.id),
    });
  });

  function setActive(id) {
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("is-active", href === `#${id}`);
    });
  }
}

export function refreshScroll() {
  ScrollTrigger.refresh();
  getLenis()?.resize();
}
