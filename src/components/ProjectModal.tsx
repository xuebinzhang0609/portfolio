import { useEffect } from "react";
import { motion } from "framer-motion";
import { HiOutlineX, HiOutlineExternalLink } from "react-icons/hi";
import { hasExternalProjectLink, type Project } from "@/data/portfolio";
import "./ProjectModal.css";

type Props = {
  project: Project;
  onClose: () => void;
  onContact: () => void;
};

export default function ProjectModal({ project, onClose, onContact }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const external = hasExternalProjectLink(project.link);

  return (
    <motion.div
      className="project-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <button
        type="button"
        className="project-modal__backdrop"
        aria-label="Close project details"
        onClick={onClose}
      />
      <motion.div
        className="project-modal__panel"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <button type="button" className="project-modal__close" onClick={onClose} aria-label="Close">
          <HiOutlineX size={22} />
        </button>

        <p className="project-modal__category">{project.category}</p>
        <h2 id="project-modal-title" className="project-modal__title">
          {project.title}
        </h2>
        <p className="project-modal__desc">{project.description}</p>

        {project.highlights.length > 0 && (
          <ul className="project-modal__highlights">
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        <div className="project-modal__tech">
          {project.tech.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>

        <div className="project-modal__actions">
          {external && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <HiOutlineExternalLink size={18} />
              View project
            </a>
          )}
          <button type="button" className="btn btn-outline" onClick={onContact}>
            Discuss similar work
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
