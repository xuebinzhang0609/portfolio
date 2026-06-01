import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "@/data/portfolio";
import { isMobileLayout, prefersReducedMotion } from "@/hooks/useLenisGsap";
import Reveal from "@/components/Reveal";
import SectionBackdrop from "@/components/SectionBackdrop";
import "./Experience.css";

gsap.registerPlugin(ScrollTrigger);

const STEP_COUNT = experience.length;

export default function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stepsTrackRef = useRef<HTMLDivElement>(null);
  const stepsViewportRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const track = stepsTrackRef.current;
    const viewport = stepsViewportRef.current;
    if (!section || !pin || !track || !viewport || prefersReducedMotion()) return;

    const panels = gsap.utils.toArray<HTMLElement>(
      ".experience__pin .exp-panel:not(.exp-panel--mobile)"
    );
    const fills = gsap.utils.toArray<HTMLElement>(
      ".experience__pin .exp-step__connector-fill"
    );
    const steps = gsap.utils.toArray<HTMLElement>(".experience__pin .exp-step");

    if (isMobileLayout()) {
      gsap.from(".exp-panel", {
        opacity: 0,
        y: 40,
        stagger: 0.15,
        duration: 0.8,
        scrollTrigger: { trigger: section, start: "top 80%" },
      });
      return;
    }

    const getScrollDistance = () =>
      Math.max(0, track.scrollHeight - viewport.clientHeight);

    const ctx = gsap.context(() => {
      gsap.set(panels, { autoAlpha: 0 });
      gsap.set(panels[0], { autoAlpha: 1 });
      gsap.set(fills, { scaleY: 0, transformOrigin: "top center" });
      gsap.set(steps, { autoAlpha: 0.35 });
      gsap.set(steps[0], { autoAlpha: 1 });

      const updateFromProgress = (progress: number) => {
        const maxY = getScrollDistance();
        gsap.set(track, { y: -progress * maxY });

        const idx = Math.min(
          STEP_COUNT - 1,
          Math.floor(progress * STEP_COUNT * 0.999)
        );
        setActiveIndex(idx);

        steps.forEach((step, i) => {
          gsap.set(step, {
            autoAlpha: i === idx ? 1 : i < idx ? 0.65 : 0.35,
          });
        });

        const segmentCount = fills.length;
        fills.forEach((fill, i) => {
          const segStart = i / segmentCount;
          const segEnd = (i + 1) / segmentCount;
          const segLen = segEnd - segStart;
          const fillPct = Math.min(
            1,
            Math.max(0, (progress - segStart) / segLen)
          );
          gsap.set(fill, { scaleY: fillPct });
        });

        panels.forEach((panel, i) => {
          const panelStart = i / STEP_COUNT;
          const panelEnd = (i + 1) / STEP_COUNT;
          const inPanel =
            progress >= panelStart && progress < panelEnd - 0.0001;
          const isLast = i === STEP_COUNT - 1 && progress >= panelStart;
          const visible = inPanel || isLast;
          gsap.set(panel, { autoAlpha: visible ? 1 : 0 });
        });
      };

      ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: () => `+=${Math.max(getScrollDistance() * 1.2, window.innerHeight * 1.5)}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => updateFromProgress(self.progress),
        onRefresh: (self) => updateFromProgress(self.progress),
      });

      updateFromProgress(0);
    }, section);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, []);

  return (
    <section id="experience" className="experience" ref={sectionRef}>
      <SectionBackdrop variant="grid-orbs" className="section-backdrop--experience" />
      <div className="container experience__intro">
        <Reveal>
          <p className="section-label">Career Journey</p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="section-title experience__title">
            How I&apos;ve grown as a <em>developer</em> — step by step
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="experience__subtitle">
            Scroll — the detail card stays on the left while timeline labels move on the right.
          </p>
        </Reveal>
      </div>

      <div className="experience__pin" ref={pinRef}>
        <div className="experience__layout container">
          {/* Left: card; center: timeline; right: step labels */}
          <div className="experience__panels-col">
            <div className="experience__panels">
              {experience.map((exp) => (
                <article key={exp.step} className="exp-panel">
                  <div className="exp-panel__glow" aria-hidden="true" />
                  <div className="exp-panel__header">
                    <span className="exp-panel__period">{exp.period}</span>
                    <span className="exp-panel__company">{exp.company}</span>
                  </div>
                  <h3 className="exp-panel__role">{exp.role}</h3>
                  <div className="exp-panel__body">
                    <p className="exp-panel__desc">{exp.description}</p>
                    <p className="exp-panel__highlight">{exp.highlight}</p>
                    <div className="exp-panel__tags">
                      {exp.tags.map((tag) => (
                        <span key={tag} className="exp-panel__tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="experience__steps-col">
            <div className="experience__steps-viewport" ref={stepsViewportRef}>
              <div className="experience__steps-track" ref={stepsTrackRef}>
                <ul className="experience__steps-list">
                  {experience.map((exp, i) => (
                    <li
                      key={exp.step}
                      className={`exp-step${activeIndex === i ? " is-active" : ""}${activeIndex > i ? " is-complete" : ""}`}
                    >
                      {i === 0 && (
                        <span
                          className="exp-step__connector exp-step__connector--half exp-step__connector--before"
                          aria-hidden="true"
                        >
                          <span className="exp-step__connector-track" />
                          <span className="exp-step__connector-fill" />
                        </span>
                      )}
                      <div className="exp-step__text">
                        <span className="exp-step__title">{exp.title}</span>
                        <span className="exp-step__period">{exp.period}</span>
                      </div>
                      <span className="exp-step__num">{exp.step}</span>
                      {i < experience.length - 1 ? (
                        <span className="exp-step__connector" aria-hidden="true">
                          <span className="exp-step__connector-track" />
                          <span className="exp-step__connector-fill" />
                        </span>
                      ) : (
                        <span
                          className="exp-step__connector exp-step__connector--half exp-step__connector--after"
                          aria-hidden="true"
                        >
                          <span className="exp-step__connector-track" />
                          <span className="exp-step__connector-fill" />
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="experience__mobile container">
        {experience.map((exp) => (
          <article key={`m-${exp.step}`} className="exp-panel exp-panel--mobile">
            <span className="exp-panel__period">{exp.period}</span>
            <h3 className="exp-panel__role">{exp.role}</h3>
            <p className="exp-panel__company">{exp.company}</p>
            <p className="exp-panel__desc">{exp.description}</p>
            <div className="exp-panel__tags">
              {exp.tags.map((tag) => (
                <span key={tag} className="exp-panel__tag">
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
