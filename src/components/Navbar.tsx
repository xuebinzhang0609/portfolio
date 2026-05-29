import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { navLinks, profile } from "@/data/portfolio";
import "./Navbar.css";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");
  const isMobileNav = useMediaQuery("(max-width: 900px)");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!isMobileNav) setMenuOpen(false);
  }, [isMobileNav]);

  useEffect(() => {
    const sections = navLinks.map((l) => document.getElementById(l.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s!));
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <motion.header
      className={`navbar ${scrolled ? "navbar--scrolled" : ""} ${menuOpen ? "navbar--open" : ""}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="navbar__bar">
        <div className="navbar__inner container">
          <button type="button" className="navbar__logo" onClick={() => scrollTo("home")}>
            <span className="navbar__logo-mark">XZ</span>
            <span className="navbar__logo-text">{profile.name.split(" ")[0]}</span>
          </button>

          {!isMobileNav && (
            <nav className="navbar__links">
              {navLinks.map((link) => (
                <button
                  type="button"
                  key={link.id}
                  className={`navbar__link ${active === link.id ? "navbar__link--active" : ""}`}
                  onClick={() => scrollTo(link.id)}
                >
                  {link.label}
                </button>
              ))}
            </nav>
          )}

          <div className="navbar__actions">
            {!isMobileNav && (
              <a
                href={profile.golance}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary navbar__cta"
              >
                Hire Me
              </a>
            )}

            {isMobileNav && (
              <button
                type="button"
                className={`navbar__burger ${menuOpen ? "navbar__burger--open" : ""}`}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
              >
                <span />
                <span />
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileNav && menuOpen && (
          <motion.div
            className="navbar__drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="navbar__drawer-inner container">
              {navLinks.map((link) => (
                <button type="button" key={link.id} onClick={() => scrollTo(link.id)}>
                  {link.label}
                </button>
              ))}
              <a
                href={profile.golance}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary navbar__mobile-cta"
                onClick={() => setMenuOpen(false)}
              >
                Hire Me
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
