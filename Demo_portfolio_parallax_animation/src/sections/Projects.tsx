import { useEffect, useRef } from "react";
import gsap from "gsap";
import { projects } from "@/data/portfolio";
import { isMobileLayout, prefersReducedMotion } from "@/hooks/useLenisGsap";
import Reveal from "@/components/Reveal";
import SectionBackdrop from "@/components/SectionBackdrop";
import "./Projects.css";

export default function Projects() {
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track || prefersReducedMotion() || isMobileLayout()) return;

    const ctx = gsap.context(() => {
      const scrollTween = gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth + 120),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          pin: true,
          scrub: 1,
          end: () => "+=" + (track.scrollWidth - window.innerWidth + 200),
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      track.querySelectorAll(".project-card__img").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: img.closest(".project-card"),
              containerAnimation: scrollTween,
              start: "left 90%",
              end: "right 10%",
              scrub: true,
            },
          }
        );
      });
    }, pin);

    return () => ctx.revert();
  }, []);

  return (
    <section id="projects" className="projects">
      <SectionBackdrop variant="grid-orbs" className="section-backdrop--projects" />
      <div className="projects__header">
        <div className="container">
          <Reveal><p className="section-label">Portfolio</p></Reveal>
          <Reveal delay={0.1}>
            <h2 className="section-title">Selected <em>Projects</em></h2>
          </Reveal>
        </div>
      </div>

      <div className="projects__pin" ref={pinRef}>
        <div className="projects__track-wrap">
          <div className="projects__track" ref={trackRef}>
            {projects.map((p) => (
              <article key={p.title} className="project-card">
                <div className="project-card__img-wrap">
                  <img src={p.image} alt={p.title} className="project-card__img" loading="lazy" />
                </div>
                <div className="project-card__body">
                  <p className="project-card__category">{p.category}</p>
                  <h3 className="project-card__title">{p.title}</h3>
                  <p className="project-card__desc">{p.description}</p>
                  <div className="project-card__tags">
                    {p.tech.map((t) => (
                      <span key={t} className="project-card__tag">{t}</span>
                    ))}
                  </div>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="project-card__link">
                      View on GitHub →
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
