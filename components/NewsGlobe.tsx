"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, QuadraticBezierLine } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "@/app/(site)/providers";

// A dotted globe turned toward Pakistan, with gold lines out to the cities
// our stories most often come from. Shown in the newsletter band only.

const R = 1.6;
const HOME: [number, number] = [33.7, 73.0]; // Islamabad
const CITIES: [number, number][] = [
  [51.5, -0.1], // London
  [25.2, 55.3], // Dubai
  [40.7, -74.0], // New York
  [39.9, 116.4], // Beijing
  [24.7, 46.7], // Riyadh
  [41.0, 28.9], // Istanbul
];

function toVec([lat, lon]: [number, number], r = R) {
  const la = THREE.MathUtils.degToRad(lat);
  const lo = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
}

function Dots() {
  const positions = useMemo(() => {
    const n = 1400;
    const arr = new Float32Array(n * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      arr[i * 3] = Math.cos(t) * r * R;
      arr[i * 3 + 1] = y * R;
      arr[i * 3 + 2] = Math.sin(t) * r * R;
    }
    return arr;
  }, []);
  return (
    <Points positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial transparent color="#F2B53A" size={0.028} sizeAttenuation depthWrite={false} opacity={0.75} />
    </Points>
  );
}

function Arc({ to, i }: { to: [number, number]; i: number }) {
  const ref = useRef<{ material: { dashOffset: number } } | null>(null);
  const start = useMemo(() => toVec(HOME), []);
  const end = useMemo(() => toVec(to), [to]);
  const mid = useMemo(() => start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.32), [start, end]);
  useFrame((_, d) => {
    if (ref.current) ref.current.material.dashOffset -= d * (0.35 + i * 0.04);
  });
  return (
    <QuadraticBezierLine
      ref={ref as never}
      start={start}
      end={end}
      mid={mid}
      color="#F2B53A"
      lineWidth={1.4}
      dashed
      dashSize={0.18}
      gapSize={0.1}
      transparent
      opacity={0.85}
    />
  );
}

function Home() {
  const ring = useRef<THREE.Mesh>(null);
  const pos = useMemo(() => toVec(HOME, R * 1.002), []);
  const normal = useMemo(() => pos.clone().normalize(), [pos]);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const t = (clock.getElapsedTime() % 2) / 2;
    ring.current.scale.setScalar(1 + t * 2.2);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - t);
  });
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal), [normal]);
  return (
    <group position={pos} quaternion={quat}>
      <mesh>
        <circleGeometry args={[0.045, 24]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.06, 0.075, 32]} />
        <meshBasicMaterial color="#F2B53A" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Globe({ core }: { core: string }) {
  const group = useRef<THREE.Group>(null);
  const face = THREE.MathUtils.degToRad(-HOME[1]);
  useFrame(({ clock }) => {
    if (!group.current) return;
    // Sway around Pakistan rather than spinning it out of view.
    group.current.rotation.y = face + Math.sin(clock.getElapsedTime() * 0.18) * 0.7;
  });
  return (
    <group rotation={[0.42, 0, 0]}>
      <group ref={group} rotation={[0, face, 0]}>
        <mesh>
          <sphereGeometry args={[R * 0.985, 48, 48]} />
          <meshBasicMaterial color={core} transparent opacity={0.85} />
        </mesh>
        <Dots />
        {CITIES.map((c, i) => (
          <Arc key={i} to={c} i={i} />
        ))}
        <Home />
      </group>
    </group>
  );
}

export default function NewsGlobe() {
  const { theme } = useTheme();
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 4.6], fov: 45 }} gl={{ antialias: true, alpha: true }}>
      <Globe core={theme === "dark" ? "#101011" : "#0A1A38"} />
    </Canvas>
  );
}
