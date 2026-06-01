import { initScroll } from "./init.js";
import { initHero } from "./hero.js";
import { initSections } from "./sections.js";
import { initProjects } from "./projects.js";
import { initUI, refreshScroll } from "./ui.js";

document.addEventListener("DOMContentLoaded", () => {
  initScroll();
  initHero();
  initSections();
  initProjects();
  initUI();

  // Refresh after images load
  window.addEventListener("load", () => {
    refreshScroll();
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refreshScroll, 250);
  });
});
