import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  HiOutlineViewGrid,
  HiOutlineRefresh,
  HiOutlineDeviceMobile,
  HiOutlineCode,
  HiOutlineUserGroup,
  HiOutlineSparkles,
} from "react-icons/hi";
import ParallaxBand from "@/components/ParallaxBand";
import Reveal from "@/components/Reveal";
import SectionBackground from "@/components/SectionBackground";
import { profile, services } from "@/data/portfolio";
import "./Services.css";

const iconMap: Record<string, ReactNode> = {
  ai: <HiOutlineSparkles />,
  layers: <HiOutlineViewGrid />,
  refresh: <HiOutlineRefresh />,
  mobile: <HiOutlineDeviceMobile />,
  api: <HiOutlineCode />,
  users: <HiOutlineUserGroup />,
};

export default function Services() {
  return (
    <section id="services" className="services section">
      <SectionBackground image={profile.backgroundImages.services} opacity={0.28} />
      <ParallaxBand speed={0.15} className="services__bg-wrap">
        <div className="services__bg" />
      </ParallaxBand>
      <div className="container">
        <Reveal className="services__header">
          <p className="section-label">What I Do</p>
          <h2 className="section-title">
            Services I <em>offer</em>
          </h2>
          <p className="services__intro">
            Vision AI, computer vision, and full-stack engineering — from OCR and image
            workflows to React Native, Expo, Ionic, and Xamarin mobile apps.
          </p>
        </Reveal>

        <div className="services__grid">
          {services.map((service, i) => (
            <Reveal key={service.title} delay={i * 0.08}>
              <motion.article
                className={`service-card ${service.featured ? "service-card--featured" : ""}`}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {service.featured && (
                  <span className="service-card__featured-label">Featured</span>
                )}
                <div className="service-card__icon">{iconMap[service.icon]}</div>
                <h3 className="service-card__title">{service.title}</h3>
                <p className="service-card__desc">{service.description}</p>
                <span className="service-card__num">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
