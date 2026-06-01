import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { navLinks as links } from "@/data/portfolio";
import { scrollToSection } from "@/hooks/useLenisGsap";
import "./Navbar.css";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    scrollToSection(id);
    setActive(id);
    setOpen(false);
  };

  return (
    <motion.nav
      className={`navbar ${scrolled ? "is-scrolled" : ""}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
    >
      <div className="navbar__inner">
        <button type="button" className="navbar__logo" onClick={() => go("home")}>
          Xue<span>Bin</span>
        </button>
        <ul className={`navbar__links ${open ? "is-open" : ""}`}>
          {links.map((l) => (
            <li key={l.id}>
              <button
                type="button"
                className={active === l.id ? "is-active" : ""}
                onClick={() => go(l.id)}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={`navbar__toggle ${open ? "is-active" : ""}`}
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span /><span /><span />
        </button>
      </div>
    </motion.nav>
  );
}
