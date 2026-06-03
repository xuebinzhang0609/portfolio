import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  getCenterlinePoint3D,
  getInfinityCurve3D,
  projectCenterlineToViewBox,
  type PipelineProjection,
} from "@/utils/infinityCurve";
import "./PipelineInfinityCanvas.css";

const ENABLE_PIPELINE_GLB = false;
const GLB_URL = "/Meshy_AI_Neon_Infinity_0601133315_texture.glb";
/** Slight forward tilt — gives visual depth while orthographic projection keeps overlay exact */
const GROUP_ROTATION: [number, number, number] = [0.18, 0, 0];
/**
 * Orthographic frustum matched to the SVG viewBox (800×440 × scale 0.0105).
 * With this frustum, a 3D world point (x,y) projects to the same SVG coordinate
 * as the flat SVG path — eliminating perspective-induced connector misalignment.
 */
const ORTHO_HALF_W = 4.2;  // (800/2) * 0.0105
const ORTHO_HALF_H = 2.31; // (440/2) * 0.0105

/** Locks the orthographic frustum every frame so R3F's resize handler can't override it. */
function FixedOrthoCam() {
  const { camera } = useThree();
  useFrame(() => {
    const oc = camera as THREE.OrthographicCamera;
    if (!oc.isOrthographicCamera) return;
    if (oc.right !== ORTHO_HALF_W) {
      oc.left = -ORTHO_HALF_W;
      oc.right = ORTHO_HALF_W;
      oc.top = ORTHO_HALF_H;
      oc.bottom = -ORTHO_HALF_H;
      oc.updateProjectionMatrix();
    }
  });
  return null;
}
const TUBE_SEGMENTS = 128;

type InfinitySceneProps = {
  progress: number;
  stepT: number[];
  groupRef: RefObject<THREE.Group | null>;
  markerRefs: RefObject<(THREE.Object3D | null)[]>;
};

function InfinityScene({ progress, stepT, groupRef, markerRefs }: InfinitySceneProps) {
  const progressGeomRef = useRef<THREE.TubeGeometry | null>(null);
  const curve = useMemo(() => getInfinityCurve3D(), []);

  const { glassGeom, progressGeom, markerGeom } = useMemo(() => {
    const glassGeom = new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.2, 20, true);
    const progressGeom = new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.05, 10, true);
    const markerGeom = new THREE.SphereGeometry(0.052, 12, 12);
    return { glassGeom, progressGeom, markerGeom };
  }, [curve]);

  const markerPositions = useMemo(
    () => stepT.map((t) => getCenterlinePoint3D(t)),
    [stepT]
  );

  useEffect(() => {
    markerRefs.current = markerRefs.current.slice(0, stepT.length);
  }, [stepT.length, markerRefs]);

  useEffect(() => {
    progressGeomRef.current = progressGeom;
    return () => {
      glassGeom.dispose();
      progressGeom.dispose();
      markerGeom.dispose();
    };
  }, [glassGeom, progressGeom, markerGeom]);

  useFrame(() => {
    const geom = progressGeomRef.current;
    if (geom?.index) {
      const max = geom.index.count;
      geom.setDrawRange(0, Math.max(6, Math.floor(max * progress)));
    }
  });

  return (
    <group ref={groupRef} rotation={GROUP_ROTATION}>
      <mesh geometry={glassGeom}>
        <meshPhysicalMaterial
          color="#c4a0ff"
          emissive="#6b2d9e"
          emissiveIntensity={0.35}
          metalness={0.05}
          roughness={0.12}
          transmission={0.55}
          thickness={0.8}
          ior={1.45}
          transparent
          opacity={0.92}
        />
      </mesh>
      <mesh geometry={progressGeom}>
        <meshStandardMaterial
          color="#ffffff"
          emissive="#f0a8ff"
          emissiveIntensity={2.4}
          toneMapped={false}
          transparent
          opacity={0.98}
        />
      </mesh>
      {markerPositions.map((pos, i) => (
        <mesh
          key={stepT[i]}
          ref={(el) => {
            markerRefs.current[i] = el;
          }}
          geometry={markerGeom}
          position={pos}
        >
          <meshStandardMaterial
            color="#f5d76e"
            emissive="#fff0c0"
            emissiveIntensity={2.5}
            toneMapped={false}
          />
        </mesh>
      ))}
      <pointLight position={[4, 3, 5]} intensity={22} color="#e8b4ff" />
      <pointLight position={[-4, -2, 4]} intensity={14} color="#5ec4d4" />
    </group>
  );
}

type CurveProjectorProps = {
  groupRef: RefObject<THREE.Group | null>;
  markerRefs: RefObject<(THREE.Object3D | null)[]>;
  stepT: number[];
  onProject: (projection: PipelineProjection, camera: THREE.Camera) => void;
};

/** Sync SVG connectors to the same screen position as the 3D gold markers */
function CurveProjector({
  groupRef,
  markerRefs,
  stepT,
  onProject,
}: CurveProjectorProps) {
  const { camera, size } = useThree();
  const tickRef = useRef(0);

  const emit = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    const projection = projectCenterlineToViewBox(
      camera,
      group,
      stepT,
      markerRefs.current
    );
    onProject(projection, camera);
  }, [camera, groupRef, markerRefs, onProject, stepT]);

  useFrame(() => {
    tickRef.current += 1;
    if (tickRef.current % 2 !== 0) return;
    emit();
  });

  useEffect(() => {
    const id = requestAnimationFrame(emit);
    return () => cancelAnimationFrame(id);
  }, [emit, size.width, size.height]);

  return null;
}

type PipelineInfinityCanvasProps = {
  progress: number;
  stepT: number[];
  onProject: (projection: PipelineProjection, camera: THREE.Camera) => void;
  onContextLost: () => void;
  markerRefs?: RefObject<(THREE.Object3D | null)[]>;
};

function WebGLCanvas({
  progress,
  stepT,
  onProject,
  onContextLost,
  markerRefs: markerRefsProp,
}: PipelineInfinityCanvasProps) {
  const groupRef = useRef<THREE.Group>(null);
  const markerRefsLocal = useRef<(THREE.Object3D | null)[]>([]);
  const markerRefs = markerRefsProp ?? markerRefsLocal;

  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 10], near: 0.1, far: 100 }}
      dpr={[1, 1]}
      frameloop="always"
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "default",
        failIfMajorPerformanceCaveat: false,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        const canvas = gl.domElement;
        const onLost = (e: Event) => {
          e.preventDefault();
          onContextLost();
        };
        canvas.addEventListener("webglcontextlost", onLost, false);
      }}
    >
      <FixedOrthoCam />
      <ambientLight intensity={0.4} />
      <directionalLight position={[2, 4, 6]} intensity={1.2} color="#f5e6ff" />
      <InfinityScene
        progress={progress}
        stepT={stepT}
        groupRef={groupRef}
        markerRefs={markerRefs}
      />
      <CurveProjector
        groupRef={groupRef}
        markerRefs={markerRefs}
        stepT={stepT}
        onProject={onProject}
      />
    </Canvas>
  );
}

class PipelineWebGLErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function PipelineInfinityCanvas(props: PipelineInfinityCanvasProps) {
  return (
    <PipelineWebGLErrorBoundary onError={props.onContextLost}>
      <div className="pipeline-infinity-canvas" aria-hidden>
        <WebGLCanvas {...props} />
      </div>
    </PipelineWebGLErrorBoundary>
  );
}

export { GLB_URL, ENABLE_PIPELINE_GLB };
