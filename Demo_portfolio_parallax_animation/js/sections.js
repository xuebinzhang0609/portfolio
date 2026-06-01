import { skills, marqueeSkills, services } from "./data.js";
import { isReducedMotion, isMobile } from "./init.js";

/** About pin, stats, skills marquee, parallax band, services, contact, footer */
export function initSections() {
  populateSkills();
  populateServices();
  initAbout();
  initStats();
  initSkillsAnimations();
  initParallaxBand();
  initServicesReveal();
  initContactFields();
  initFooterReveal();
}

function initAbout() {
  const section = document.querySelector(".about");
  if (!section || isReducedMotion()) {
    gsap.set(".about__paragraph", { opacity: 1, y: 0 });
    return;
  }

  const paragraphs = section.querySelectorAll(".about__paragraph");
  const photo = document.getElementById("aboutPhoto");
  const photoWrap = document.getElementById("aboutPhotoWrap");
  const bgImg = document.getElementById("aboutBgImg");

  // Background slowest parallax
  if (bgImg) {
    gsap.fromTo(
      bgImg,
      { yPercent: -15 },
      {
        yPercent: 15,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  }

  if (isMobile()) {
    // Mobile: fade-up reveals without pin
    gsap.from(paragraphs, {
      opacity: 0,
      y: 40,
      stagger: 0.15,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 75%",
      },
    });
    if (photo) {
      gsap.from(photoWrap, {
        opacity: 0,
        scale: 0.95,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: photoWrap, start: "top 80%" },
      });
    }
    return;
  }

  // Desktop: pinned storytelling
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=120%",
      pin: true,
      scrub: 1,
      anticipatePin: 1,
    },
  });

  paragraphs.forEach((p, i) => {
    tl.fromTo(
      p,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
      i * 0.25
    );
    if (i < paragraphs.length - 1) {
      tl.to(p, { opacity: 0.35, y: -8, duration: 0.15 }, (i + 1) * 0.25);
    }
  });

  tl.to(paragraphs[paragraphs.length - 1], { opacity: 1, duration: 0.1 }, "+=0.1");

  // Photo parallax inside pin
  if (photo) {
    gsap.fromTo(
      photo,
      { yPercent: -20 },
      {
        yPercent: 20,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  }

  gsap.fromTo(
    photoWrap,
    { scale: 0.92, opacity: 0.6 },
    {
      scale: 1,
      opacity: 1,
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top bottom",
        end: "center center",
        scrub: true,
      },
    }
  );
}

function initStats() {
  const line = document.getElementById("statsLine");
  const values = document.querySelectorAll(".stats-strip__value[data-count]");

  if (line && !isReducedMotion()) {
    gsap.to(line, {
      scaleX: 1,
      duration: 1,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: ".stats-strip",
        start: "top 80%",
        end: "top 50%",
        scrub: 1,
      },
    });
  } else if (line) {
    gsap.set(line, { scaleX: 1 });
  }

  values.forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    if (isReducedMotion()) {
      el.textContent = target + "+";
      return;
    }

    ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: () => {
        gsap.to(el, {
          innerText: target,
          duration: 1.8,
          ease: "power2.out",
          snap: { innerText: 1 },
          onUpdate: function () {
            el.textContent = Math.round(this.targets()[0].innerText) + "+";
          },
        });
      },
    });
  });
}

function populateSkills() {
  const row1 = document.getElementById("marqueeRow1");
  const row2 = document.getElementById("marqueeRow2");
  const grid = document.getElementById("skillsGrid");
  if (!row1 || !row2 || !grid) return;

  const doubled = [...marqueeSkills, ...marqueeSkills];
  row1.innerHTML = doubled.map((s) => `<span class="skills__pill">${s}</span>`).join("");
  row2.innerHTML = [...marqueeSkills].reverse().concat([...marqueeSkills].reverse())
    .map((s) => `<span class="skills__pill">${s}</span>`).join("");

  grid.innerHTML = skills.map((sk) => `
    <div class="skills__card" data-level="${sk.level}">
      <div class="skills__card-name">${sk.name}</div>
      <div class="skills__card-bar"><div class="skills__card-fill"></div></div>
      <div class="skills__card-meta"><span>${sk.category}</span><span>${sk.level}%</span></div>
    </div>
  `).join("");
}

function initSkillsAnimations() {
  // Marquee CSS animation via GSAP
  const row1 = document.getElementById("marqueeRow1");
  const row2 = document.getElementById("marqueeRow2");

  if (row1 && !isReducedMotion()) {
    gsap.to(row1, {
      x: () => -(row1.scrollWidth / 2),
      duration: 30,
      ease: "none",
      repeat: -1,
    });
    gsap.to(row2, {
      x: () => row2.scrollWidth / 2,
      duration: 35,
      ease: "none",
      repeat: -1,
    });
  }

  const cards = document.querySelectorAll(".skills__card");
  if (isReducedMotion()) {
    cards.forEach((card) => {
      gsap.set(card, { opacity: 1, y: 0, rotate: 0 });
      const fill = card.querySelector(".skills__card-fill");
      if (fill) fill.style.width = card.dataset.level + "%";
    });
    return;
  }

  gsap.from(cards, {
    opacity: 0,
    y: 30,
    rotate: -2,
    stagger: 0.08,
    duration: 0.7,
    ease: "power3.out",
    scrollTrigger: {
      trigger: "#skillsGrid",
      start: "top 80%",
    },
  });

  cards.forEach((card) => {
    const fill = card.querySelector(".skills__card-fill");
    const level = card.dataset.level;
    ScrollTrigger.create({
      trigger: card,
      start: "top 90%",
      once: true,
      onEnter: () => {
        if (fill) gsap.to(fill, { width: level + "%", duration: 1.2, ease: "power2.out" });
      },
    });
  });
}

function initParallaxBand() {
  const img = document.getElementById("parallaxBandImg");
  const band = document.querySelector(".parallax-band");
  if (!img || !band || isReducedMotion()) return;

  gsap.fromTo(
    img,
    { yPercent: -30, scale: 1.15 },
    {
      yPercent: 30,
      scale: 1.15,
      ease: "none",
      scrollTrigger: {
        trigger: band,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    }
  );

  gsap.from(".parallax-band__quote", {
    opacity: 0,
    y: 40,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: band,
      start: "top 70%",
    },
  });

  gsap.from(".parallax-band__stats > div", {
    opacity: 0,
    y: 24,
    stagger: 0.12,
    duration: 0.7,
    ease: "power3.out",
    scrollTrigger: {
      trigger: band,
      start: "top 60%",
    },
  });
}

function populateServices() {
  const grid = document.getElementById("servicesGrid");
  if (!grid) return;

  grid.innerHTML = services.map((s) => `
    <article class="service-card${s.featured ? " service-card--featured" : ""}">
      <div class="service-card__icon">${s.icon}</div>
      <h3 class="service-card__title">${s.title}</h3>
      <p class="service-card__desc">${s.description}</p>
    </article>
  `).join("");
}

function initServicesReveal() {
  const section = document.querySelector(".services");
  if (!section) return;

  if (isReducedMotion()) {
    gsap.set(section, { clipPath: "inset(0% 0 0 0)" });
    gsap.set(".service-card", { opacity: 1, y: 0 });
    return;
  }

  gsap.to(section, {
    clipPath: "inset(0% 0 0 0)",
    ease: "power2.inOut",
    scrollTrigger: {
      trigger: section,
      start: "top 85%",
      end: "top 40%",
      scrub: 1,
    },
  });

  gsap.from(".service-card", {
    opacity: 0,
    y: 50,
    stagger: 0.1,
    duration: 0.8,
    ease: "power3.out",
    scrollTrigger: {
      trigger: "#servicesGrid",
      start: "top 80%",
    },
  });
}

function initContactFields() {
  const fields = document.querySelectorAll(".contact__field, .contact__submit");
  if (isReducedMotion()) {
    gsap.set(fields, { opacity: 1, x: 0, y: 0 });
    return;
  }

  gsap.from(".contact__field", {
    opacity: 0,
    x: 40,
    stagger: 0.12,
    duration: 0.7,
    ease: "power3.out",
    scrollTrigger: {
      trigger: "#contactForm",
      start: "top 80%",
    },
  });

  gsap.from(".contact__submit", {
    opacity: 0,
    y: 20,
    duration: 0.6,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".contact__submit",
      start: "top 90%",
    },
  });
}

function initFooterReveal() {
  const footer = document.getElementById("footer");
  if (!footer || isReducedMotion()) {
    if (footer) gsap.set(footer, { clipPath: "inset(0% 0 0 0)" });
    return;
  }

  gsap.to(footer, {
    clipPath: "inset(0% 0 0 0)",
    ease: "power2.inOut",
    scrollTrigger: {
      trigger: footer,
      start: "top 95%",
      end: "top 60%",
      scrub: 1,
    },
  });
}
