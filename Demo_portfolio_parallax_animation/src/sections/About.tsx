import { useEffect, useRef } from "react";
import gsap from "gsap";
import { about, profile } from "@/data/portfolio";
import { isMobileLayout, prefersReducedMotion } from "@/hooks/useLenisGsap";
import Reveal from "@/components/Reveal";
import ScrollFillText from "@/components/ScrollFillText";
import "./About.css";

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const bg = section.querySelector(".about__bg-img");
      const photo = section.querySelector(".about__photo");
      const paragraphs = section.querySelectorAll(".about__paragraph");

      if (bg) {
        gsap.fromTo(bg, { yPercent: -12 }, {
          yPercent: 12, ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
        });
      }

      if (photo) {
        gsap.fromTo(photo, { yPercent: -12 }, {
          yPercent: 12, ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
        });
      }

      if (isMobileLayout()) {
        gsap.from(paragraphs, {
          opacity: 0, y: 36, stagger: 0.12, duration: 0.8,
          scrollTrigger: { trigger: section, start: "top 75%" },
        });
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: { trigger: section, start: "top top", end: "+=120%", pin: true, scrub: 1, anticipatePin: 1 },
      });

      paragraphs.forEach((p, i) => {
        tl.fromTo(p, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3 }, i * 0.25);
        if (i < paragraphs.length - 1) tl.to(p, { opacity: 0.35, duration: 0.15 }, (i + 1) * 0.25);
      });
      tl.to(paragraphs[paragraphs.length - 1], { opacity: 1, duration: 0.1 });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" className="about" ref={sectionRef}>
      <div className="about__bg" aria-hidden="true">
        <img src="/b_photo_1.png" alt="" className="about__bg-img" />
        <div className="about__bg-overlay" />
      </div>
      <div className="about__inner container">
        <div className="about__text">
          <Reveal><p className="section-label">About Me</p></Reveal>
          <ScrollFillText
            triggerRef={sectionRef}
            text={about.headline}
            className="about__headline"
            as="h2"
          />
          {about.paragraphs.map((p, i) => (
            <p key={i} className="about__paragraph">{p}</p>
          ))}
        </div>
        <Reveal className="about__visual" delay={0.15}>
          <div className="about__photo-wrap">
            <img src={profile.photo} alt={profile.name} className="about__photo" />
            <div className="about__photo-frame" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
