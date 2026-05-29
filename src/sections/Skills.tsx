import { motion } from "framer-motion";
import Reveal from "@/components/Reveal";
import { skills } from "@/data/portfolio";
import "./Skills.css";

const CATEGORY_ORDER = ["AI", "Backend", "Frontend", "Mobile", "Data", "Cloud", "DevOps", "Process"];

export default function Skills() {
  const categories = [...new Set(skills.map((s) => s.category))].sort(
    (a, b) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b)
  );

  return (
    <section id="skills" className="skills section">
      <div className="container">
        <Reveal className="skills__header">
          <p className="section-label">Expertise</p>
          <h2 className="section-title">
            Skills & <em>technologies</em>
          </h2>
          <p className="skills__intro">
            Computer vision and multimodal AI — OCR, image recognition, and LLM integration —
            plus full-stack and mobile with React Native, Expo, Ionic, and Xamarin.
          </p>
        </Reveal>

        <div className="skills__marquee" aria-hidden>
          <div className="skills__marquee-track">
            {[...skills, ...skills].map((s, i) => (
              <span key={i} className="skills__marquee-item">
                {s.name}
              </span>
            ))}
          </div>
        </div>

        <div className="skills__grid">
          {categories.map((cat, ci) => (
            <Reveal
              key={cat}
              delay={ci * 0.1}
              className={`skills__category ${cat === "AI" ? "skills__category--ai" : ""}`}
            >
              <h3 className="skills__cat-title">{cat}</h3>
              <ul className="skills__list">
                {skills
                  .filter((s) => s.category === cat)
                  .map((skill) => (
                    <li key={skill.name} className="skills__item">
                      <div className="skills__item-head">
                        <span>{skill.name}</span>
                        <span className="skills__level">{skill.level}%</span>
                      </div>
                      <div className="skills__bar">
                        <motion.div
                          className="skills__bar-fill"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.level}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                    </li>
                  ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
