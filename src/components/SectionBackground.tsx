import "./SectionBackground.css";

type Props = {
  image: string;
  /** 0–1; defaults to a subtle wash */
  opacity?: number;
  position?: string;
  className?: string;
};

/** Low-opacity photo layer behind a section — keeps text readable via gradient overlay */
export default function SectionBackground({
  image,
  opacity = 0.12,
  position = "center",
  className = "",
}: Props) {
  return (
    <div className={`section-bg ${className}`.trim()} aria-hidden>
      <div
        className="section-bg__image"
        style={{
          backgroundImage: `url(${image})`,
          backgroundPosition: position,
          opacity,
        }}
      />
      <div className="section-bg__overlay" />
    </div>
  );
}
