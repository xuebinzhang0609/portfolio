import Reveal from "@/components/Reveal";
import { experience } from "@/data/portfolio";
import "./Experience.css";

export default function Experience() {
  return (
    <section id="experience" className="experience section">
      <div className="container">
        <Reveal className="experience__header">
          <p className="section-label">Career</p>
          <h2 className="section-title">
            Work <em>experience</em>
          </h2>
          <p className="experience__note">
            A track record spanning full-stack delivery and vision AI — OCR, document
            processing, and image-based workflows. Replace with your actual roles from goLance or resume.
          </p>
        </Reveal>

        <div className="timeline">
          {experience.map((job, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <article className="timeline__item">
                <div className="timeline__marker" aria-hidden />
                <div className="timeline__content">
                  <time className="timeline__period">{job.period}</time>
                  <h3 className="timeline__role">{job.role}</h3>
                  <p className="timeline__company">{job.company}</p>
                  <p className="timeline__desc">{job.description}</p>
                  <div className="timeline__tags">
                    {job.tags.map((tag) => (
                      <span key={tag} className="timeline__tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
