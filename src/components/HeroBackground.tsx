import "./HeroBackground.css";

export default function HeroBackground() {
  return (
    <div className="hero-bg" aria-hidden>
      <div className="hero-bg__image" style={{ backgroundImage: "url(/hero-bg.svg)" }} />
      <div className="hero-bg__orb hero-bg__orb--1" />
      <div className="hero-bg__orb hero-bg__orb--2" />
      <div className="hero-bg__orb hero-bg__orb--3" />
      <div className="hero-bg__mesh" />
    </div>
  );
}
