import { useRef, useMemo, useEffect, useCallback, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { aiTerms, type AiTerm } from "@/data/aiTerms";
import "./AIWordField.css";

function useDocumentTheme() {
  const readDark = () => document.documentElement.getAttribute("data-theme") !== "light";

  const [isDark, setIsDark] = useState(
    typeof document !== "undefined" ? readDark() : true
  );

  useEffect(() => {
    const obs = new MutationObserver(() => setIsDark(readDark()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  return isDark;
}

const THEME_COLORS = {
  light: { gold: "#9a7b32", cyan: "#2a8f9e", line: "rgba(154, 123, 50, 0.12)" },
  dark: { gold: "#c9a962", cyan: "#5ec4d4", line: "rgba(201, 169, 98, 0.1)" },
};

function makeWordTexture(
  text: string,
  color: string,
  fontSize: number
): { texture: THREE.CanvasTexture; aspect: number } {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = `600 ${fontSize}px "JetBrains Mono", "Consolas", monospace`;
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 28;
  const h = fontSize + 20;
  canvas.width = w;
  canvas.height = h;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.45;
  ctx.fillText(text, w / 2, h / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return { texture, aspect: w / h };
}

type WordData = {
  term: AiTerm;
  base: THREE.Vector3;
  phase: number;
  speed: number;
  colorKey: "gold" | "cyan";
  scale: number;
};

function buildWords(): WordData[] {
  return aiTerms.map((term, i) => {
    const radius = 3.5 + Math.random() * 7;
    const theta = (i / aiTerms.length) * Math.PI * 2 + Math.random() * 0.5;
    const phi = Math.acos(2 * Math.random() - 1);
    const w = term.weight ?? 0.75;
    return {
      term,
      base: new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta) * 0.55,
        radius * Math.cos(phi) * 0.6
      ),
      phase: Math.random() * Math.PI * 2,
      speed: 0.15 + Math.random() * 0.2,
      colorKey: term.highlight || Math.random() > 0.55 ? "cyan" : "gold",
      scale: 0.35 + w * 0.55,
    };
  });
}

function AIWordCloud() {
  const groupRef = useRef<THREE.Group>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const positionsRef = useRef<THREE.Vector3[]>([]);
  const isDark = useDocumentTheme();

  const words = useMemo(() => buildWords(), []);

  const sprites = useMemo(() => {
    return words.map(() => ({
      sprite: new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })),
      pos: new THREE.Vector3(),
    }));
  }, [words]);

  const updateTextures = useCallback(
    (palette: (typeof THEME_COLORS)["light"]) => {
      sprites.forEach((s, i) => {
        const w = words[i];
        const color = palette[w.colorKey];
        const fontSize = Math.round(14 + (w.term.weight ?? 0.7) * 14);
        const { texture, aspect } = makeWordTexture(w.term.text, color, fontSize);
        const mat = s.sprite.material as THREE.SpriteMaterial;
        if (mat.map) mat.map.dispose();
        mat.map = texture;
        const baseOpacity = 0.1 + (w.term.weight ?? 0.7) * 0.14;
        mat.opacity = w.term.highlight
          ? Math.min(baseOpacity + 0.06, 0.28)
          : baseOpacity;
        mat.blending = THREE.NormalBlending;
        s.sprite.scale.set(w.scale * aspect * 1.1, w.scale * 1.1, 1);
      });
    },
    [sprites, words]
  );

  useEffect(() => {
    const palette = isDark ? THEME_COLORS.dark : THEME_COLORS.light;
    updateTextures(palette);
    if (linesRef.current) {
      (linesRef.current.material as THREE.LineBasicMaterial).color.set(palette.gold);
      (linesRef.current.material as THREE.LineBasicMaterial).opacity = isDark ? 0.035 : 0.055;
    }
  }, [isDark, updateTextures]);

  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;
    sprites.forEach((s) => g.add(s.sprite));
    positionsRef.current = sprites.map(() => new THREE.Vector3());
    return () => {
      sprites.forEach((s) => {
        g.remove(s.sprite);
        s.sprite.material.map?.dispose();
        s.sprite.material.dispose();
      });
    };
  }, [sprites]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const connectionPairs = useMemo(() => {
    const pairs: [number, number][] = [];
    const maxDist = 4.2;
    for (let i = 0; i < words.length; i++) {
      let links = 0;
      for (let j = i + 1; j < words.length; j++) {
        if (words[i].base.distanceTo(words[j].base) < maxDist && links < 3) {
          pairs.push([i, j]);
          links++;
        }
      }
    }
    return pairs;
  }, [words]);

  const linePositions = useMemo(
    () => new Float32Array(connectionPairs.length * 6),
    [connectionPairs.length]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const group = groupRef.current;
    if (!group) return;

    group.rotation.y = t * 0.04 + mouse.current.x * 0.1;
    group.rotation.x = mouse.current.y * 0.06;

    sprites.forEach((s, i) => {
      const w = words[i];
      const bx = w.base.x;
      const by = w.base.y + Math.sin(t * w.speed + w.phase) * 0.35;
      const bz = w.base.z + Math.cos(t * w.speed * 0.9 + w.phase) * 0.25;
      s.sprite.position.set(bx, by, bz);
      s.pos.set(bx, by, bz);
      positionsRef.current[i]?.copy(s.pos);
    });

    const lines = linesRef.current;
    if (lines && connectionPairs.length > 0) {
      const arr = lines.geometry.attributes.position.array as Float32Array;
      connectionPairs.forEach(([a, b], idx) => {
        const pa = sprites[a].pos;
        const pb = sprites[b].pos;
        const o = idx * 6;
        arr[o] = pa.x;
        arr[o + 1] = pa.y;
        arr[o + 2] = pa.z;
        arr[o + 3] = pb.x;
        arr[o + 4] = pb.y;
        arr[o + 5] = pb.z;
      });
      lines.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color={THEME_COLORS.light.gold}
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}

/** Central soft glow — “neural core” */
function NeuralCore() {
  const ref = useRef<THREE.Mesh>(null);
  const isDark = useDocumentTheme();

  useFrame((state) => {
    if (!ref.current) return;
    const s = 1 + Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
    ref.current.scale.setScalar(s);
  });

  const color = isDark ? "#5ec4d4" : "#2a8f9e";

  return (
    <mesh ref={ref} position={[0, 0, -2]}>
      <sphereGeometry args={[1.8, 32, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.02} wireframe />
    </mesh>
  );
}

export default function AIWordField() {
  return (
    <div className="particle-canvas ai-word-field" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, 14], fov: 50 }}
        dpr={[1, 1.25]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <NeuralCore />
        <AIWordCloud />
      </Canvas>
    </div>
  );
}
