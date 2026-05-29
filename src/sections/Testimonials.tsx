import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi";
import Reveal from "@/components/Reveal";
import { testimonials } from "@/data/portfolio";
import "./Testimonials.css";

const AUTO_PLAY_MS = 6000;

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -80 : 80,
    opacity: 0,
  }),
};

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;

  const goTo = useCallback(
    (target: number, dir?: number) => {
      const nextIndex = ((target % count) + count) % count;
      if (nextIndex === index) return;
      setDirection(dir ?? (target > index ? 1 : -1));
      setIndex(nextIndex);
    },
    [index, count]
  );

  const next = useCallback(() => {
    setDirection(1);
    setIndex((i) => (i + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    setDirection(-1);
    setIndex((i) => (i - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const id = window.setInterval(next, AUTO_PLAY_MS);
    return () => clearInterval(id);
  }, [paused, next, count]);

  const current = testimonials[index];

  return (
    <section id="testimonials" className="testimonials section">
      <div className="container">
        <Reveal className="testimonials__header">
          <p className="section-label">Testimonials</p>
          <h2 className="section-title">
            What clients <em>say</em>
          </h2>
          <p className="testimonials__note">
            Placeholder reviews — add real client feedback on vision AI and full-stack work from goLance.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div
            className="testimonials__slider"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <button
              type="button"
              className="testimonials__nav testimonials__nav--prev"
              onClick={prev}
              aria-label="Previous testimonial"
            >
              <HiOutlineChevronLeft size={24} />
            </button>

            <div className="testimonials__viewport">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.blockquote
                  key={index}
                  className="testimonial-card"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="testimonial-card__quote">&ldquo;{current.quote}&rdquo;</p>
                  <footer className="testimonial-card__author">
                    <div className="testimonial-card__avatar">
                      {current.author
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <cite>{current.author}</cite>
                      <span>{current.role}</span>
                    </div>
                  </footer>
                </motion.blockquote>
              </AnimatePresence>
            </div>

            <button
              type="button"
              className="testimonials__nav testimonials__nav--next"
              onClick={next}
              aria-label="Next testimonial"
            >
              <HiOutlineChevronRight size={24} />
            </button>

            <div className="testimonials__dots" role="tablist" aria-label="Testimonial slides">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Go to testimonial ${i + 1}`}
                  className={`testimonials__dot ${i === index ? "testimonials__dot--active" : ""}`}
                  onClick={() => goTo(i, i > index ? 1 : -1)}
                />
              ))}
            </div>

            <div className="testimonials__counter" aria-live="polite">
              <span className="testimonials__counter-current">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="testimonials__counter-sep">/</span>
              <span>{String(count).padStart(2, "0")}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
