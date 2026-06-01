import { useEffect, useMemo, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isMobileLayout, prefersReducedMotion } from "@/hooks/useLenisGsap";
import "./ScrollFillText.css";

gsap.registerPlugin(ScrollTrigger);

const DIM = "rgba(255, 255, 255, 0.16)";
const LIT = "rgba(255, 255, 255, 0.96)";

type ScrollFillTextProps = {
  text: string;
  className?: string;
  as?: "h2" | "p" | "span";
  /** Section (or element) that drives scroll progress */
  triggerRef?: RefObject<HTMLElement | null>;
};

export default function ScrollFillText({
  text,
  className = "",
  as: Tag = "p",
  triggerRef,
}: ScrollFillTextProps) {
  const rootRef = useRef<HTMLHeadingElement | HTMLParagraphElement>(null);

  const tokens = useMemo(
    () => text.split(/(\s+)/).filter((t) => t.length > 0),
    [text]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const words = gsap.utils.toArray<HTMLElement>(".scroll-fill__word", root);
    if (!words.length) return;

    const trigger = triggerRef?.current ?? root.closest("section") ?? root;
    const mobile = isMobileLayout();

    const ctx = gsap.context(() => {
      gsap.set(words, { color: DIM });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger,
          start: mobile ? "top 88%" : "top top",
          end: mobile ? "top 42%" : "+=55%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      const step = 1 / words.length;
      words.forEach((word, i) => {
        tl.to(word, { color: LIT, ease: "none", duration: step }, i * step);
      });
    }, root);

    return () => ctx.revert();
  }, [text, triggerRef]);

  const reduced = prefersReducedMotion();

  return (
    <Tag
      ref={rootRef}
      className={`scroll-fill${reduced ? " scroll-fill--static" : ""} ${className}`.trim()}
    >
      {tokens.map((part, i) =>
        /^\s+$/.test(part) ? (
          <span key={i} className="scroll-fill__space" aria-hidden="true">
            {part}
          </span>
        ) : (
          <span key={i} className="scroll-fill__word">
            {part}
          </span>
        )
      )}
    </Tag>
  );
}
