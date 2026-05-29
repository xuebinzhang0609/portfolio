import { profile } from "@/data/portfolio";
import "./Footer.css";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__copy">
          © {year} {profile.name}. Crafted with precision.
        </p>
        <p className="footer__tag">{profile.tagline}</p>
      </div>
    </footer>
  );
}
