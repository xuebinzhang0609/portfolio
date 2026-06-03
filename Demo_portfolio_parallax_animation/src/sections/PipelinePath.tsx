import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Camera, Object3D } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  INFINITY_PATH_D,
  pipelineHeadline,
  pipelineSteps,
  PIPELINE_VIEWBOX,
} from "@/data/pipeline";
import { isMobileLayout, prefersReducedMotion } from "@/hooks/useLenisGsap";
import Reveal from "@/components/Reveal";
import SectionBackdrop from "@/components/SectionBackdrop";
import {
  findClosestT,
  getConnectorToAnchor,
  getPointAtPathT,
  refineDotOnTube,
  type PipelineProjection,
} from "@/utils/infinityCurve";
import {
  buildPipelineDebugReport,
  installPipelineDebugConsole,
  isPipelineDebugEnabled,
  logPipelineDebug,
} from "@/utils/pipelineDebug";
import "./PipelinePath.css";

const PipelineInfinityCanvas = lazy(
  () => import("@/components/PipelineInfinityCanvas")
);


gsap.registerPlugin(ScrollTrigger);

export default function PipelinePath() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const progressRef = useRef<SVGPathElement>(null);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const linkRefs = useRef<(SVGPathElement | null)[]>([]);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const centerlineLenRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [centerlineD, setCenterlineD] = useState("");
  const [useWebGL, setUseWebGL] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [stageVisible, setStageVisible] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const showWebGL = useWebGL && !webglFailed && stageVisible;
  const markerRefsForDebug = useRef<(Object3D | null)[]>([]);

  const stepT = useMemo(
    () =>
      pipelineSteps.map((s) =>
        findClosestT(s.onPath.x, s.onPath.y, s.atHint)
      ),
    []
  );

  useEffect(() => {
    installPipelineDebugConsole();
  }, []);

  const layoutFlatPath = useCallback(() => {
    const path = pathRef.current;
    pipelineSteps.forEach((step, i) => {
      const t = stepT[i];
      const raw = getPointAtPathT(t, path);
      const dot = refineDotOnTube(raw);
      const { d, ex, ey } = getConnectorToAnchor(dot, step.anchor, step.side);

      dotRefs.current[i]?.setAttribute("cx", String(dot.x));
      dotRefs.current[i]?.setAttribute("cy", String(dot.y));
      linkRefs.current[i]?.setAttribute("d", d);

      const label = labelRefs.current[i];
      if (label) {
        label.style.setProperty(
          "--lx",
          `${(ex / PIPELINE_VIEWBOX.w) * 100}%`
        );
        label.style.setProperty(
          "--ly",
          `${(ey / PIPELINE_VIEWBOX.h) * 100}%`
        );
      }
    });
    const len = path?.getTotalLength() ?? 0;

    if (isPipelineDebugEnabled()) {
      const report = buildPipelineDebugReport({
        mode: "svg",
        stepT,
        scrollProgress: scrollProgressRef.current,
        activeIndex,
        centerlinePathLength: len,
        flags: {
          showWebGL,
          webglFailed,
          stageVisible,
          prefersReducedMotion: prefersReducedMotion(),
          isMobile: isMobileLayout(),
        },
      });
      pipelineSteps.forEach((_, i) => {
        const label = labelRefs.current[i];
        if (label && report.steps[i]) {
          report.steps[i].labelPct = {
            lx: label.style.getPropertyValue("--lx") || "",
            ly: label.style.getPropertyValue("--ly") || "",
          };
        }
      });
      logPipelineDebug(report, { force: true });
    }

    return len;
  }, [activeIndex, showWebGL, webglFailed, stageVisible, stepT]);

  const handleWebGLFailure = useCallback(() => {
    setWebglFailed(true);
    if (isPipelineDebugEnabled()) {
      console.warn("[pipeline debug] WebGL context lost — falling back to SVG");
    }
    requestAnimationFrame(() => layoutFlatPath());
  }, [layoutFlatPath]);

  const applyOverlay = useCallback(
    (
      dots: { x: number; y: number }[],
      pathD?: string,
    ) => {
      pipelineSteps.forEach((step, i) => {
        const dot = dots[i];
        if (!dot) return;
        const { d, ex, ey } = getConnectorToAnchor(dot, step.anchor, step.side);

        dotRefs.current[i]?.setAttribute("cx", String(dot.x));
        dotRefs.current[i]?.setAttribute("cy", String(dot.y));
        linkRefs.current[i]?.setAttribute("d", d);

        const label = labelRefs.current[i];
        if (label) {
          label.style.setProperty(
            "--lx",
            `${(ex / PIPELINE_VIEWBOX.w) * 100}%`
          );
          label.style.setProperty(
            "--ly",
            `${(ey / PIPELINE_VIEWBOX.h) * 100}%`
          );
        }
      });

      const progress = progressRef.current;
      if (progress && pathD) {
        progress.setAttribute("d", pathD);
        const len = progress.getTotalLength();
        centerlineLenRef.current = len;
        progress.style.strokeDasharray = `${len}`;
        progress.style.strokeDashoffset = `${len * (1 - scrollProgressRef.current)}`;
      }
    },
    []
  );

  const onProject = useCallback(
    (projection: PipelineProjection, camera?: Camera) => {
      setCenterlineD(projection.centerlineD);
      applyOverlay(projection.dots, projection.centerlineD);

      if (isPipelineDebugEnabled()) {
        const report = buildPipelineDebugReport({
          mode: "webgl",
          stepT,
          projection,
          markers: markerRefsForDebug.current,
          camera,
          scrollProgress: scrollProgressRef.current,
          activeIndex,
          centerlinePathLength: centerlineLenRef.current,
          flags: {
            showWebGL,
            webglFailed,
            stageVisible,
            prefersReducedMotion: prefersReducedMotion(),
            isMobile: isMobileLayout(),
          },
        });
        pipelineSteps.forEach((_, i) => {
          const label = labelRefs.current[i];
          if (label && report.steps[i]) {
            report.steps[i].labelPct = {
              lx: label.style.getPropertyValue("--lx") || "",
              ly: label.style.getPropertyValue("--ly") || "",
            };
          }
        });
        logPipelineDebug(report);
      }
    },
    [activeIndex, applyOverlay, showWebGL, stageVisible, webglFailed, stepT]
  );

  useEffect(() => {
    setUseWebGL(!prefersReducedMotion() && !isMobileLayout());
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const obs = new IntersectionObserver(
      ([entry]) => setStageVisible(entry.isIntersecting),
      { rootMargin: "120px", threshold: 0.05 }
    );
    obs.observe(stage);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
    const len = centerlineLenRef.current;
    const progress = progressRef.current;
    if (progress && len > 0 && showWebGL) {
      progress.style.strokeDashoffset = `${len * (1 - scrollProgress)}`;
    }
  }, [scrollProgress, showWebGL]);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const progress = progressRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      const len = showWebGL ? 0 : layoutFlatPath();
      if (progress && len && !showWebGL) {
        progress.setAttribute("d", INFINITY_PATH_D);
        progress.style.strokeDasharray = `${len}`;
        progress.style.strokeDashoffset = "0";
      }
      setScrollProgress(1);
      setActiveIndex(pipelineSteps.length - 1);
      return;
    }

    if (!showWebGL) {
      const len = layoutFlatPath();
      if (progress) {
        progress.setAttribute("d", INFINITY_PATH_D);
        progress.style.strokeDasharray = `${len}`;
      }
      const ctxMobile = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 75%",
          end: "bottom 25%",
          scrub: 0.5,
          onUpdate: (self) => {
            const p = self.progress;
            scrollProgressRef.current = p;
            setScrollProgress(p);
            if (progress && len) {
              progress.style.strokeDashoffset = `${len * (1 - p)}`;
            }
            let idx = 0;
            stepT.forEach((t, i) => {
              if (p >= t - 0.03) idx = i;
            });
            setActiveIndex(idx);
          },
        });
      }, section);
      return () => ctxMobile.revert();
    }

    if (!path || !progress) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * 3}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          scrollProgressRef.current = p;
          setScrollProgress(p);
          const len = centerlineLenRef.current;
          if (len > 0) {
            progress.style.strokeDashoffset = `${len * (1 - p)}`;
          }

          let idx = 0;
          stepT.forEach((t, i) => {
            if (p >= t - 0.02) idx = i;
          });
          setActiveIndex(idx);
        },
      });
    }, section);

    const onResize = () => {
      setUseWebGL(!prefersReducedMotion() && !isMobileLayout());
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, [showWebGL, layoutFlatPath, stepT]);

  useEffect(() => {
    if (!showWebGL && pathRef.current) {
      layoutFlatPath();
    }
  }, [showWebGL, layoutFlatPath]);

  const showSvgTube = !showWebGL;
  const progressPathD = showWebGL && centerlineD ? centerlineD : INFINITY_PATH_D;

  return (
    <section
      id="pipeline"
      className="pipeline-path"
      ref={sectionRef}
      aria-label="Delivery pipeline"
    >
      <SectionBackdrop variant="grid-orbs" className="section-backdrop--pipeline" />

      <div className="container pipeline-path__intro">
        <Reveal>
          <p className="section-label">{pipelineHeadline.label}</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="section-title pipeline-path__title">
            {pipelineHeadline.title}
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="pipeline-path__subtitle">{pipelineHeadline.subtitle}</p>
        </Reveal>
      </div>

      <div
        ref={stageRef}
        className={`pipeline-path__stage${showWebGL ? " pipeline-path__stage--webgl" : ""}`}
      >
        <div className="pipeline-path__glow" aria-hidden />
        <div className="pipeline-path__glow pipeline-path__glow--core" aria-hidden />

        {showWebGL && (
          <Suspense fallback={null}>
            <PipelineInfinityCanvas
              progress={scrollProgress}
              stepT={stepT}
              onProject={onProject}
              onContextLost={handleWebGLFailure}
              markerRefs={markerRefsForDebug}
            />
          </Suspense>
        )}

        <svg
          className="pipeline-path__svg"
          viewBox={`0 0 ${PIPELINE_VIEWBOX.w} ${PIPELINE_VIEWBOX.h}`}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <defs>
            <linearGradient
              id="pipeline-progress-grad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#fff5e6" />
              <stop offset="40%" stopColor="#e8c4ff" />
              <stop offset="70%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#f0abfc" />
            </linearGradient>
            <filter id="pipeline-progress-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            ref={pathRef}
            className="pipeline-path__path-ref"
            d={INFINITY_PATH_D}
            fill="none"
            opacity={0}
          />

          {showSvgTube && (
            <>
              <path className="pipeline-path__track-outer" d={INFINITY_PATH_D} fill="none" />
              <path className="pipeline-path__track" d={INFINITY_PATH_D} fill="none" />
              <path className="pipeline-path__tube" d={INFINITY_PATH_D} fill="none" />
              <path
                className="pipeline-path__progress-glow"
                d={INFINITY_PATH_D}
                fill="none"
              />
            </>
          )}

          <path
            ref={progressRef}
            className={`pipeline-path__progress${
              showWebGL ? " pipeline-path__progress--centerline" : ""
            }`}
            d={progressPathD}
            fill="none"
          />

          {pipelineSteps.map((step, i) => (
            <path
              key={`link-${step.title}`}
              ref={(el) => {
                linkRefs.current[i] = el;
              }}
              className={`pipeline-path__link${
                i <= activeIndex ? " is-active" : ""
              }`}
              fill="none"
            />
          ))}

          {pipelineSteps.map((step, i) => (
            <circle
              key={`dot-${step.title}`}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              r={6}
              className={`pipeline-path__dot${i <= activeIndex ? " is-lit" : ""}`}
            />
          ))}
        </svg>

        <div className="pipeline-path__labels">
          {pipelineSteps.map((step, i) => (
            <div
              key={step.title}
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              className={`pipeline-path__label pipeline-path__label--${step.side}${
                i <= activeIndex ? " is-active" : ""
              }${i === activeIndex ? " is-current" : ""}`}
            >
              {step.title}
            </div>
          ))}
        </div>
      </div>

      <ol className="pipeline-path__mobile container">
        {pipelineSteps.map((step, i) => (
          <li
            key={`m-${step.title}`}
            className={i <= activeIndex ? "is-active" : ""}
          >
            <span className="pipeline-path__mobile-dot" />
            {step.title}
          </li>
        ))}
      </ol>
    </section>
  );
}
