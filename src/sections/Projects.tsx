import { useState, useCallback, type KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineExternalLink, HiOutlineArrowRight } from "react-icons/hi";
import { FaGithub } from "react-icons/fa";
import Reveal from "@/components/Reveal";
import ProjectModal from "@/components/ProjectModal";
import { projects, hasExternalProjectLink, profile, type Project } from "@/data/portfolio";
import "./Projects.css";

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null);

  const scrollToContact = useCallback(() => {
    setSelected(null);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const openProject = useCallback((project: Project) => {
    if (hasExternalProjectLink(project.link)) {
      window.open(project.link, "_blank", "noopener,noreferrer");
      return;
    }
    setSelected(project);
  }, []);

  const onCardKeyDown = (e: KeyboardEvent, project: Project) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openProject(project);
    }
  };

  return (
    <section id="projects" className="projects section">
      <div className="container">
        <Reveal className="projects__header">
          <p className="section-label">Portfolio</p>
          <h2 className="section-title">
            Selected <em>projects</em>
          </h2>
          <p className="projects__intro">
            Work spanning vision AI, enterprise web, and mobile — including OCR, document
            vision, and camera-driven field apps. Click a card for details.
          </p>
        </Reveal>

        <div className="projects__grid">
          {projects.map((project, i) => {
            const external = hasExternalProjectLink(project.link);
            return (
              <Reveal key={project.title} delay={i * 0.1}>
                <motion.article
                  className="project-card project-card--interactive"
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${project.title}`}
                  onClick={() => openProject(project)}
                  onKeyDown={(e) => onCardKeyDown(e, project)}
                  whileHover={{ y: -6, scale: 1.01 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="project-card__visual">
                    <div
                      className="project-card__placeholder"
                      style={{
                        background: `linear-gradient(135deg, 
                        hsl(${220 + i * 30}, 30%, 12%), 
                        hsl(${40 + i * 20}, 40%, 18%))`,
                      }}
                    >
                      <span>{project.category}</span>
                    </div>
                    <div className="project-card__overlay" aria-hidden>
                      <span className="project-card__link">
                        {external ? (
                          <HiOutlineExternalLink size={22} />
                        ) : (
                          <HiOutlineArrowRight size={22} />
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="project-card__body">
                    <span className="project-card__category">{project.category}</span>
                    <h3 className="project-card__title">{project.title}</h3>
                    <p className="project-card__desc">{project.description}</p>
                    <div className="project-card__tech">
                      {project.tech.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <span className="project-card__cta">
                      {external ? "Open project" : "View details"}
                      <HiOutlineArrowRight />
                    </span>
                  </div>
                </motion.article>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="projects__github">
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            <FaGithub size={20} />
            More on GitHub
          </a>
        </Reveal>
      </div>

      <AnimatePresence>
        {selected && (
          <ProjectModal
            project={selected}
            onClose={() => setSelected(null)}
            onContact={scrollToContact}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
