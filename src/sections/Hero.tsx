import { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { HiArrowDown, HiOutlineMail, HiOutlineSparkles } from "react-icons/hi";
import ErrorBoundary from "@/components/ErrorBoundary";
import HeroBackground from "@/components/HeroBackground";
import { profile, stats, aiFocus } from "@/data/portfolio";
import "./Hero.css";

const AIWordField = lazy(() => import("@/components/AIWordField"));

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 36 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] as const },
});

export default function Hero() {
  const [showWebgl, setShowWebgl] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setShowWebgl(!!(c.getContext("webgl") || c.getContext("webgl2")));
    } catch {
      setShowWebgl(false);
    }
  }, []);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="home" className="hero">
      <HeroBackground />
      {showWebgl && (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <AIWordField />
          </Suspense>
        </ErrorBoundary>
      )}
      <div className="hero__gradient" aria-hidden />
      <div className="hero__grid" aria-hidden />

      <div className="hero__content container">
        <motion.div className="hero__availability" {...fadeUp(0.2)}>
          <span className="hero__availability-pulse" aria-hidden />
          <span className="hero__availability-text">{profile.availability}</span>
          <span className="hero__availability-divider" aria-hidden />
          <span className="hero__availability-sub">{profile.availabilityDetail}</span>
        </motion.div>

        <motion.div className="hero__ai-badges" {...fadeUp(0.35)}>
          <span className="hero__ai-badge">
            <HiOutlineSparkles aria-hidden />
            {aiFocus.badge}
          </span>
          <span className="hero__ai-badge hero__ai-badge--alt">{aiFocus.badgeAlt}</span>
        </motion.div>

        <motion.h1 className="hero__title" {...fadeUp(0.45)}>
          <span className="hero__title-line">I craft</span>
          <span className="hero__title-line hero__title-line--accent">
            <em>vision AI</em> software
          </span>
          <span className="hero__title-line">that delivers.</span>
        </motion.h1>

        <motion.p className="hero__ai-line" {...fadeUp(0.55)}>
          {aiFocus.heroLine}
        </motion.p>

        <motion.p className="hero__subtitle" {...fadeUp(0.65)}>
          <strong>{profile.name}</strong> — {profile.title}
          <br />
          <span className="hero__tagline">{profile.subtitle}</span>
          <br />
          <span className="hero__tagline hero__tagline--stack">{profile.tagline}</span>
        </motion.p>

        <motion.div className="hero__actions" {...fadeUp(0.75)}>
          <button type="button" className="btn btn-primary" onClick={() => scrollTo("contact")}>
            {profile.availability}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => scrollTo("projects")}>
            View Work
          </button>
          <button type="button" className="btn btn-outline" onClick={() => scrollTo("contact")}>
            <HiOutlineMail size={18} />
            Get in Touch
          </button>
        </motion.div>

        <motion.div
          className="hero__stats"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              className="hero__stat"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 + i * 0.08 }}
            >
              <span className="hero__stat-value">{s.value}</span>
              <span className="hero__stat-label">{s.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <motion.button
        type="button"
        className="hero__scroll"
        onClick={() => scrollTo("about")}
        aria-label="Scroll to about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
      >
        <span>Scroll</span>
        <HiArrowDown className="hero__scroll-icon" />
      </motion.button>
    </section>
  );
}
