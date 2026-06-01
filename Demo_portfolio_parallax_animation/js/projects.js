import { projects } from "./data.js";
import { isReducedMotion, isMobile } from "./init.js";

/** Horizontal scroll project gallery */
export function initProjects() {
  populateProjects();

  if (isReducedMotion() || isMobile()) {
    initProjectsMobile();
    return;
  }

  initProjectsHorizontal();
}

function populateProjects() {
  const track = document.getElementById("projectsTrack");
  if (!track) return;

  track.innerHTML = projects.map((p) => `
    <article class="project-card">
      <div class="project-card__img-wrap">
        <img src="${p.image}" alt="${p.title}" class="project-card__img" loading="lazy" />
      </div>
      <div class="project-card__body">
        <p class="project-card__category">${p.category}</p>
        <h3 class="project-card__title">${p.title}</h3>
        <p class="project-card__desc">${p.description}</p>
        <div class="project-card__tags">
          ${p.tech.map((t) => `<span class="project-card__tag">${t}</span>`).join("")}
        </div>
        ${p.link ? `<a href="${p.link}" target="_blank" rel="noopener" class="btn btn-outline" style="margin-top:1rem;font-size:0.78rem;padding:0.5rem 1rem">View on GitHub →</a>` : ""}
      </div>
    </article>
  `).join("");
}

function initProjectsHorizontal() {
  const pin = document.getElementById("projectsPin");
  const track = document.getElementById("projectsTrack");
  if (!pin || !track) return;

  const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 80);

  const scrollTween = gsap.to(track, {
    x: getScrollAmount,
    ease: "none",
    scrollTrigger: {
      trigger: pin,
      pin: true,
      scrub: 1,
      end: () => "+=" + (track.scrollWidth - window.innerWidth + 160),
      invalidateOnRefresh: true,
      anticipatePin: 1,
    },
  });

  // Inner image parallax per card
  track.querySelectorAll(".project-card__img").forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -15 },
      {
        yPercent: 15,
        ease: "none",
        scrollTrigger: {
          trigger: img.closest(".project-card"),
          containerAnimation: scrollTween,
          start: "left right",
          end: "right left",
          scrub: true,
        },
      }
    );
  });

  // Header fade
  gsap.from(".projects__header", {
    opacity: 0,
    y: 40,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".projects__header",
      start: "top 85%",
    },
  });

  // Cards initial reveal
  gsap.from(".project-card", {
    opacity: 0,
    scale: 0.95,
    stagger: 0.1,
    duration: 0.6,
    ease: "power3.out",
    scrollTrigger: {
      trigger: pin,
      start: "top 80%",
    },
  });
}

function initProjectsMobile() {
  gsap.from(".project-card", {
    opacity: 0,
    y: 40,
    stagger: 0.12,
    duration: 0.7,
    ease: "power3.out",
    scrollTrigger: {
      trigger: "#projectsTrack",
      start: "top 85%",
    },
  });

  document.querySelectorAll(".project-card__img").forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -10 },
      {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: img.closest(".project-card"),
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });
}
