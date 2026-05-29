import { useState } from "react";
import type { Project } from "@/data/portfolio";

type Props = {
  project: Project;
  index: number;
};

export default function ProjectCardVisual({ project, index }: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <>
      {!imageFailed && (
        <img
          src={project.image}
          alt=""
          className="project-card__image"
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      )}
      <div
        className="project-card__placeholder"
        style={{
          display: imageFailed ? "grid" : "none",
          background: `linear-gradient(135deg, 
            hsl(${220 + index * 30}, 30%, 12%), 
            hsl(${40 + index * 20}, 40%, 18%))`,
        }}
        aria-hidden={!imageFailed}
      >
        <span>{project.category}</span>
      </div>
    </>
  );
}
