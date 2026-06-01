import "./SectionBackdrop.css";

export type SectionBackdropVariant =
  | "grid-orbs"
  | "grid"
  | "orbs"
  | "glow-top"
  | "glow-bottom";

type SectionBackdropProps = {
  variant?: SectionBackdropVariant;
  className?: string;
};

export default function SectionBackdrop({
  variant = "grid-orbs",
  className = "",
}: SectionBackdropProps) {
  const showGrid =
    variant === "grid" || variant === "grid-orbs" || variant === "glow-top" || variant === "glow-bottom";
  const showOrbs = variant === "orbs" || variant === "grid-orbs";
  const showGlow = variant === "glow-top" || variant === "glow-bottom";

  return (
    <div
      className={`section-backdrop section-backdrop--${variant} ${className}`.trim()}
      aria-hidden
    >
      {showGrid && <div className="section-backdrop__grid" />}
      {showOrbs && (
        <>
          <div className="section-backdrop__orb section-backdrop__orb--1" />
          <div className="section-backdrop__orb section-backdrop__orb--2" />
          <div className="section-backdrop__orb section-backdrop__orb--3" />
        </>
      )}
      {showGlow && <div className="section-backdrop__glow" />}
    </div>
  );
}
