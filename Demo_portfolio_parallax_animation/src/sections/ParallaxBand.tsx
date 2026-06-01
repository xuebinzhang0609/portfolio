import { useEffect, useRef } from "react";
import gsap from "gsap";
import { stats } from "@/data/portfolio";
import { prefersReducedMotion } from "@/hooks/useLenisGsap";
import Reveal from "@/components/Reveal";
import "./ParallaxBand.css";

export default function ParallaxBand() {
  const bandRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const band = bandRef.current;
    if (!band || prefersReducedMotion()) return;

    const scaler = band.querySelector(".parallax-band__img-scaler");
    if (!scaler) return;

    const tween = gsap.fromTo(
      scaler,
      { y: "-8%", scale: 1.06 },
      {
        y: "8%",
        scale: 1.06,
        ease: "none",
        scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true },
      }
    );

    return () => tween.scrollTrigger?.kill();
  }, []);

  return (
    <section className="parallax-band" ref={bandRef} aria-label="Quote">
      <div className="parallax-band__img-wrap">
        <div className="parallax-band__img-scaler">
          <img src="/b_photo_2.png" alt="" className="parallax-band__img" />
        </div>
      </div>
      <div className="parallax-band__overlay" />
      <Reveal className="parallax-band__content">
        <blockquote className="parallax-band__quote">
          "Building intelligent software that sees, understands, and delivers — one scroll at a time."
        </blockquote>
        <div className="parallax-band__stats">
          {stats.slice(0, 3).map((s) => (
            <div key={s.label}>
              <div className="parallax-band__stat-value">{s.value}</div>
              <div className="parallax-band__stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
