import { useState } from "react";
import { HiOutlineSparkles } from "react-icons/hi";
import Reveal from "@/components/Reveal";
import SectionBackground from "@/components/SectionBackground";
import { useParallax } from "@/hooks/useParallax";
import { about, profile } from "@/data/portfolio";
import "./About.css";

export default function About() {
  const parallaxRef = useParallax(0.15);
  const [photoError, setPhotoError] = useState(false);

  return (
    <section id="about" className="about section">
      <SectionBackground image={profile.backgroundImages.about} opacity={0.32} />
      <div className="container about__grid">
        <Reveal className="about__visual">
          <div className="about__image-wrap" ref={parallaxRef}>
            {!photoError ? (
              <img
                src={profile.photo}
                alt={profile.name}
                className="about__photo"
                onError={() => setPhotoError(true)}
              />
            ) : (
              <div className="about__image-placeholder">
                <span className="about__initials">
                  {profile.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
                <p className="about__image-hint">Add user_photo.png to /public</p>
              </div>
            )}
            <div className="about__frame" aria-hidden />
          </div>
          <div className="about__card about__card--ai">
            <span className="about__card-label">Focus</span>
            <span className="about__card-value">Vision & AI Developer</span>
          </div>
          <div className="about__card">
            <span className="about__card-label">Based in</span>
            <span className="about__card-value">{profile.location}</span>
          </div>
        </Reveal>

        <div className="about__text">
          <Reveal>
            <p className="section-label">About Me</p>
            <h2 className="section-title">
              Turning ideas into <em>vision-ready</em> software
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="about__headline">{about.headline}</p>
          </Reveal>
          {about.paragraphs.map((p, i) => (
            <Reveal key={i} delay={0.15 + i * 0.08}>
              <p className="about__para">{p}</p>
            </Reveal>
          ))}

          <Reveal delay={0.35}>
            <div className="about__ai">
              <div className="about__ai-header">
                <HiOutlineSparkles className="about__ai-icon" aria-hidden />
                <h3 className="about__ai-title">{about.aiSection.title}</h3>
              </div>
              <p className="about__ai-intro">{about.aiSection.intro}</p>
              <ul className="about__ai-list">
                {about.aiSection.points.map((point) => (
                  <li key={point.title} className="about__ai-item">
                    <strong>{point.title}</strong>
                    <span>{point.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.45}>
            <a
              href={profile.golance}
              target="_blank"
              rel="noopener noreferrer"
              className="about__link"
            >
              View goLance profile →
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
