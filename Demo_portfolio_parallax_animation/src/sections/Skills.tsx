import { useEffect, useRef } from "react";
import gsap from "gsap";
import { marqueeSkills, skills } from "@/data/portfolio";
import { prefersReducedMotion } from "@/hooks/useLenisGsap";
import Reveal from "@/components/Reveal";
import SectionBackdrop from "@/components/SectionBackdrop";
import "./Skills.css";

export default function Skills() {
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const row1 = row1Ref.current;
    const row2 = row2Ref.current;
    if (!row1 || !row2) return;

    const t1 = gsap.to(row1, { x: () => -(row1.scrollWidth / 2), duration: 28, ease: "none", repeat: -1 });
    const t2 = gsap.to(row2, { x: () => row2.scrollWidth / 2, duration: 32, ease: "none", repeat: -1 });
    return () => { t1.kill(); t2.kill(); };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>(".skills__card-fill").forEach((fill) => {
      const card = fill.closest(".skills__card");
      const level = card?.getAttribute("data-level") || "0";
      gsap.fromTo(fill, { width: "0%" }, {
        width: `${level}%`, duration: 1.2, ease: "power2.out",
        scrollTrigger: { trigger: card, start: "top 90%", once: true },
      });
    });
  }, []);

  const doubled = [...marqueeSkills, ...marqueeSkills];

  return (
    <section id="skills" className="skills">
      <SectionBackdrop variant="grid-orbs" className="section-backdrop--skills" />
      <div className="container skills__header">
        <Reveal><p className="section-label">Expertise</p></Reveal>
        <Reveal delay={0.1}><h2 className="section-title">Skills &amp; <em>Technologies</em></h2></Reveal>
      </div>

      <div className="skills__marquee-wrap">
        <div className="skills__marquee" ref={row1Ref}>
          {doubled.map((s, i) => <span key={`r1-${i}`} className="skills__pill">{s}</span>)}
        </div>
        <div className="skills__marquee skills__marquee--reverse" ref={row2Ref}>
          {[...marqueeSkills].reverse().concat([...marqueeSkills].reverse()).map((s, i) => (
            <span key={`r2-${i}`} className="skills__pill">{s}</span>
          ))}
        </div>
      </div>

      <div className="container skills__grid">
        {skills.map((sk, i) => (
          <Reveal key={sk.name} delay={i * 0.04}>
            <div className="skills__card" data-level={sk.level}>
              <div className="skills__card-name">{sk.name}</div>
              <div className="skills__card-bar"><div className="skills__card-fill" /></div>
              <div className="skills__card-meta"><span>{sk.category}</span><span>{sk.level}%</span></div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
