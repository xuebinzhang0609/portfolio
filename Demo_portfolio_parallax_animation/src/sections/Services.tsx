import { motion } from "framer-motion";
import { services } from "@/data/portfolio";
import Reveal from "@/components/Reveal";
import SectionBackdrop from "@/components/SectionBackdrop";
import "./Services.css";

const cardVariants = {
  hidden: { opacity: 0, y: 48, scale: 0.96 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.75, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function Services() {
  return (
    <section id="services" className="services">
      <SectionBackdrop variant="glow-top" />
      <div className="container">
        <div className="services__header">
          <Reveal><p className="section-label">What I Offer</p></Reveal>
          <Reveal delay={0.1}>
            <h2 className="section-title">Services &amp; <em>Solutions</em></h2>
          </Reveal>
        </div>

        <div className="services__grid">
          {services.map((s, i) => (
            <motion.article
              key={s.title}
              className={`service-card${s.featured ? " service-card--featured" : ""}`}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              custom={i}
              variants={cardVariants}
              whileHover={{ y: -5, transition: { duration: 0.35 } }}
            >
              <span className="service-card__shine service-card__shine--bloom" aria-hidden />
              <span className="service-card__shine service-card__shine--core" aria-hidden />
              <div className="service-card__content">
                <div className="service-card__icon">{s.icon}</div>
                <h3 className="service-card__title">{s.title}</h3>
                <p className="service-card__desc">{s.description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
