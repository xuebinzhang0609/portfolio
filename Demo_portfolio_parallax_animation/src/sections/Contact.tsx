import { motion } from "framer-motion";
import { profile } from "@/data/portfolio";
import Reveal from "@/components/Reveal";
import SectionBackdrop from "@/components/SectionBackdrop";
import "./Contact.css";

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <SectionBackdrop variant="grid-orbs" className="section-backdrop--contact" />
      <div className="container contact__inner">
        <div className="contact__info">
          <Reveal><p className="section-label">Contact</p></Reveal>
          <Reveal delay={0.1}>
            <h2 className="section-title">Let's build <em>something great</em></h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p>Available for freelance, contract, and remote projects worldwide.</p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="contact__links">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href={profile.golance} target="_blank" rel="noopener noreferrer">goLance</a>
            </div>
          </Reveal>
        </div>

        <motion.form
          className="contact__form"
          action={`mailto:${profile.email}`}
          method="post"
          encType="text/plain"
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="contact__field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" required placeholder="Your name" />
          </div>
          <div className="contact__field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required placeholder="you@company.com" />
          </div>
          <div className="contact__field">
            <label htmlFor="message">Message</label>
            <textarea id="message" name="message" required placeholder="Tell me about your project…" />
          </div>
          <button type="submit" className="btn btn-primary">Send Message</button>
        </motion.form>
      </div>
    </section>
  );
}
