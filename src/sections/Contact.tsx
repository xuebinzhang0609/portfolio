import { useState, type FormEvent } from "react";
import {
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLocationMarker,
  HiOutlineGlobeAlt,
} from "react-icons/hi";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import Reveal from "@/components/Reveal";
import { profile } from "@/data/portfolio";
import "./Contact.css";

export default function Contact() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section id="contact" className="contact section">
      <div className="contact__glow" aria-hidden />
      <div className="container contact__grid">
        <Reveal>
          <p className="section-label">Contact</p>
          <h2 className="section-title contact__title">
            Let&apos;s build something <em>great</em>
          </h2>
          <p className="contact__intro">
            Building something with computer vision, OCR, or multimodal AI? I&apos;m available
            for freelance and contract work — I typically respond within 24 hours.
          </p>

          <ul className="contact__info">
            <li>
              <HiOutlineMail />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
            <li>
              <HiOutlinePhone />
              <span>{profile.phone}</span>
            </li>
            <li>
              <HiOutlineLocationMarker />
              <span>{profile.location}</span>
            </li>
          </ul>

          <div className="contact__social">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <FaGithub />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <FaLinkedinIn />
            </a>
            <a href={profile.golance} target="_blank" rel="noopener noreferrer" aria-label="goLance">
              <HiOutlineGlobeAlt />
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <form className="contact__form" onSubmit={handleSubmit}>
            <div className="contact__row">
              <label>
                <span>Name</span>
                <input type="text" name="name" placeholder="Your name" required />
              </label>
              <label>
                <span>Email</span>
                <input type="email" name="email" placeholder="you@company.com" required />
              </label>
            </div>
            <label>
              <span>Subject</span>
              <input type="text" name="subject" placeholder="Project inquiry" required />
            </label>
            <label>
              <span>Message</span>
              <textarea name="message" rows={5} placeholder="Tell me about your project..." required />
            </label>
            <button type="submit" className="btn btn-primary contact__submit">
              {sent ? "Message sent (demo)" : "Send Message"}
            </button>
            {sent && (
              <p className="contact__success">
                Thanks! Wire this form to your email service (e.g. Formspree, EmailJS).
              </p>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
