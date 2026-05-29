import { useState, type FormEvent } from "react";
import {
  HiOutlineMail,
  HiOutlineLocationMarker,
  HiOutlineGlobeAlt,
} from "react-icons/hi";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import Reveal from "@/components/Reveal";
import { submitContactForm } from "@/lib/submitContactForm";
import { profile } from "@/data/portfolio";
import "./Contact.css";

type FormStatus = "idle" | "sending" | "success" | "error";

export default function Contact() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    if (data.get("_honey")) return;

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    setStatus("sending");
    setErrorMessage("");

    try {
      await submitContactForm({ name, email, subject, message });
      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again or email me directly."
      );
    }
  };

  const submitLabel = status === "sending" ? "Sending…" : "Send Message";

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
            <input
              type="text"
              name="_honey"
              className="contact__honeypot"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div className="contact__row">
              <label>
                <span>Name</span>
                <input type="text" name="name" placeholder="Your name" required disabled={status === "sending"} />
              </label>
              <label>
                <span>Email</span>
                <input type="email" name="email" placeholder="you@company.com" required disabled={status === "sending"} />
              </label>
            </div>
            <label>
              <span>Subject</span>
              <input type="text" name="subject" placeholder="Project inquiry" required disabled={status === "sending"} />
            </label>
            <label>
              <span>Message</span>
              <textarea
                name="message"
                rows={5}
                placeholder="Tell me about your project..."
                required
                disabled={status === "sending"}
              />
            </label>
            <button
              type="submit"
              className="btn btn-primary contact__submit"
              disabled={status === "sending"}
            >
              {submitLabel}
            </button>
            {status === "success" && (
              <p className="contact__success" role="status">
                Thanks for reaching out — I&apos;ll get back to you within 24 hours.
              </p>
            )}
            {status === "error" && (
              <p className="contact__error" role="alert">
                {errorMessage}{" "}
                <a href={`mailto:${profile.email}`}>Email me directly</a>
              </p>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
