import type { ReactNode } from "react";
import { useParallax } from "@/hooks/useParallax";
import "./ParallaxBand.css";

type Props = {
  children: ReactNode;
  speed?: number;
  className?: string;
};

/** Subtle scroll parallax wrapper for section backgrounds or visuals */
export default function ParallaxBand({ children, speed = 0.2, className = "" }: Props) {
  const ref = useParallax(speed);
  return (
    <div ref={ref} className={`parallax-band ${className}`.trim()}>
      {children}
    </div>
  );
}
