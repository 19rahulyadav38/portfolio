"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { ContributionDay, ContributionYear } from "@/lib/github";
import { formatDay, levelColors } from "@/components/github/levels";

const GAP = 1.15;
const MAX_HEIGHT = 7;
const GROW_SECONDS = 1.1;

type Bar = { day: ContributionDay; x: number; z: number; height: number };

function useBars(year: ContributionYear) {
  return useMemo(() => {
    const max = Math.max(1, ...year.weeks.flat().map((day) => day?.count ?? 0));
    const offsetX = ((year.weeks.length - 1) * GAP) / 2;
    const offsetZ = (6 * GAP) / 2;
    const bars: Bar[] = [];
    year.weeks.forEach((week, w) =>
      week.forEach((day, d) => {
        if (!day) return;
        // Square root keeps one huge day from flattening everything else
        const height = day.count === 0 ? 0.12 : 0.4 + Math.sqrt(day.count / max) * MAX_HEIGHT;
        bars.push({ day, x: w * GAP - offsetX, z: d * GAP - offsetZ, height });
      })
    );
    return { bars, width: year.weeks.length * GAP };
  }, [year]);
}

function Bars({ bars, onHover }: { bars: Bar[]; onHover: (bar: Bar | null) => void }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const progress = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => new THREE.BoxGeometry(0.9, 1, 0.9).translate(0, 0.5, 0), []);

  // Restart the grow-in animation and repaint colours whenever the year changes
  useLayoutEffect(() => {
    progress.current = 0;
    const color = new THREE.Color();
    bars.forEach((bar, i) => mesh.current?.setColorAt(i, color.set(levelColors[bar.day.level])));
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [bars]);

  useFrame((_, delta) => {
    if (!mesh.current || progress.current >= 1) return;
    progress.current = Math.min(1, progress.current + delta / GROW_SECONDS);
    bars.forEach((bar, i) => {
      // Sweep from the oldest week to the newest, easing out
      const local = THREE.MathUtils.clamp(progress.current * 1.6 - (i / bars.length) * 0.6, 0, 1);
      const eased = 1 - Math.pow(1 - local, 3);
      dummy.position.set(bar.x, 0, bar.z);
      dummy.scale.set(1, Math.max(0.001, bar.height * eased), 1);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  });

  const handleMove = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    onHover(event.instanceId === undefined ? null : bars[event.instanceId]);
  };

  return (
    <instancedMesh
      key={bars.length}
      ref={mesh}
      args={[geometry, undefined, bars.length]}
      onPointerMove={handleMove}
      onPointerOut={() => onHover(null)}
    >
      <meshStandardMaterial roughness={0.35} metalness={0.15} />
    </instancedMesh>
  );
}

// Gentle side-to-side sway that pauses while a day is hovered
function Sway({ paused, children }: { paused: boolean; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const time = useRef(0);
  useFrame((_, delta) => {
    if (!group.current || paused) return;
    time.current += delta;
    group.current.rotation.y = Math.sin(time.current * 0.35) * 0.15;
  });
  return <group ref={group}>{children}</group>;
}

// Pull the camera back far enough for the whole year to fit the canvas
function FitCamera({ width }: { width: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    const halfFov = THREE.MathUtils.degToRad(perspective.fov / 2);
    const horizontal = Math.atan(Math.tan(halfFov) * (size.width / size.height));
    const distance = (width * 0.74) / Math.tan(horizontal);
    perspective.position.setLength(Math.max(distance, 30));
    perspective.updateProjectionMatrix();
  }, [camera, size, width]);
  return null;
}

export default function ContributionCity({ year, active }: { year: ContributionYear; active: boolean }) {
  const { bars, width } = useBars(year);
  const [hovered, setHovered] = useState<Bar | null>(null);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [-5, 22, 34], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => setHovered(null)}
      className="touch-pan-y"
    >
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#c4b5fd", "#0a0a0a", 0.6]} />
      <directionalLight position={[12, 24, 10]} intensity={1.6} />
      <pointLight position={[0, 6, 0]} intensity={30} distance={40} color="#7c3aed" />

      <Sway paused={!!hovered}>
        {/* Base plate */}
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[width + 1.4, 0.5, 7 * GAP + 1.4]} />
          <meshStandardMaterial color="#16161f" roughness={0.8} />
        </mesh>

        <Bars bars={bars} onHover={setHovered} />

        {hovered && (
          <Html position={[hovered.x, hovered.height + 0.6, hovered.z]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
            <div className="whitespace-nowrap rounded-md border border-white/15 bg-background/90 px-2.5 py-1 font-mono text-[11px] text-white shadow-xl backdrop-blur">
              {formatDay(hovered.day)}
            </div>
          </Html>
        )}
      </Sway>

      <FitCamera width={width} />
      <OrbitControls
        target={[0, 1.5, 0]}
        enablePan={false}
        enableZoom={false}
        // Narrow limits so the year's long axis never swings out of frame
        minAzimuthAngle={-0.4}
        maxAzimuthAngle={0.4}
        minPolarAngle={0.8}
        maxPolarAngle={1.25}
        enableDamping
      />
    </Canvas>
  );
}
