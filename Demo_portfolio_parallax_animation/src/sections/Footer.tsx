import { motion } from "framer-motion";
import { profile } from "@/data/portfolio";

export default function Footer() {
  return (
    <motion.footer
      className="footer"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <div className="container footer__inner">
        <div className="footer__socials">
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={profile.golance} target="_blank" rel="noopener noreferrer">goLance</a>
        </div>
        <p className="footer__copy">© 2026 {profile.name} · GSAP · Framer Motion · Three.js · Lenis</p>
      </div>
    </motion.footer>
  );
}
