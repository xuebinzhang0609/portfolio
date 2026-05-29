import { profile } from "@/data/portfolio";
import "./HeroBackground.css";

export default function HeroBackground() {
  const bgImage = `url(/hero-bg.svg), url(${profile.heroBackgroundImage})`;

  return (
    <div className="hero-bg" aria-hidden>
      <div className="hero-bg__image" style={{ backgroundImage: bgImage }} />
      <div className="hero-bg__orb hero-bg__orb--1" />
      <div className="hero-bg__orb hero-bg__orb--2" />
      <div className="hero-bg__orb hero-bg__orb--3" />
      <div className="hero-bg__mesh" />
    </div>
  );
}
