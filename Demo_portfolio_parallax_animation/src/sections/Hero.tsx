import { lazy, Suspense, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import gsap from "gsap";
import { profile, stats } from "@/data/portfolio";
import { scrollToSection } from "@/hooks/useLenisGsap";
import "./Hero.css";

const AIWordField = lazy(() => import("@/components/AIWordField"));

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), { stiffness: 120, damping: 20 });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      section.querySelectorAll("[data-parallax]").forEach((layer) => {
        const speed = parseFloat((layer as HTMLElement).dataset.parallax || "0.2");
        const range = speed * 100;
        gsap.fromTo(
          layer,
          { yPercent: -range * 0.5 },
          {
            yPercent: range * 0.5,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
          }
        );
      });

      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { yPercent: 0, opacity: 1 },
          {
            yPercent: 12,
            opacity: 0.25,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  const onMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section id="home" className="hero" ref={sectionRef} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
      <div className="hero__layers" aria-hidden="true">
        <div className="hero__layer hero__layer--mesh" data-parallax="0.2">
          <img src="/hero-bg.svg" alt="" className="hero__mesh-img" />
        </div>
        <div className="hero__layer hero__layer--orbs" data-parallax="0.35">
          <div className="hero__orb hero__orb--1" />
          <div className="hero__orb hero__orb--2" />
          <div className="hero__orb hero__orb--3" />
        </div>
        <div className="hero__layer hero__layer--grid" data-parallax="0.15" />
        <div className="hero__layer hero__layer--veil" />
      </div>

      <Suspense fallback={null}>
        <AIWordField />
      </Suspense>

      <motion.div
        ref={contentRef}
        className="hero__content"
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div className="hero__availability" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
          <span className="hero__availability-pulse" />
          <span>Open to new projects · Freelance · Remote</span>
        </motion.div>

        <motion.div className="hero__badges" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <span className="hero__badge">Vision &amp; AI Developer</span>
          <span className="hero__badge">Computer Vision · LLM</span>
        </motion.div>

        <motion.h1
          className="hero__title"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          Xue<em>Bin</em> Zhang
        </motion.h1>

        <motion.p className="hero__subtitle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          {profile.subtitle}
        </motion.p>

        <motion.p className="hero__tagline" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          {profile.tagline}
        </motion.p>

        <motion.div className="hero__cta" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95 }}>
          <button type="button" className="btn btn-primary" onClick={() => scrollToSection("projects")}>View Projects</button>
          <button type="button" className="btn btn-outline" onClick={() => scrollToSection("contact")}>Get in Touch</button>
        </motion.div>

        <motion.div className="hero__stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
          {stats.map((s) => (
            <div key={s.label} className="hero__stat">
              <span className="hero__stat-value">{s.value}</span>
              <span className="hero__stat-label">{s.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <motion.div className="hero__scroll-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
        <span>Scroll</span>
        <div className="hero__scroll-line" />
      </motion.div>
    </section>
  );
}
