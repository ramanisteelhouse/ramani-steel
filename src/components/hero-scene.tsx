"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import { useMemo, useRef, useState, useEffect } from "react";
import type { Group } from "three";

/**
 * The 3D hero.
 *
 * What it shows is the actual product: round bars, plate and coil-like rings in
 * brushed metal. Abstract "tech" shapes would be decoration; this reads as stock,
 * which is what the company sells.
 *
 * Three rules keep it from costing what 3D usually costs:
 *
 * 1. It renders BEHIND server-rendered text. The <h1> and CTAs are real HTML in the
 *    parent server component, so the LCP element and everything Google indexes do
 *    not wait on WebGL, and the page is fully usable if this never loads.
 * 2. It is loaded via next/dynamic with ssr:false, so three.js is not in the
 *    initial bundle and not evaluated during SSR.
 * 3. prefers-reduced-motion stops the animation instead of just slowing it, and
 *    dpr is capped at 1.5 so high-density screens do not quietly render 4x pixels.
 */

/*
  Metallic grey, not brand teal.

  The bars are meant to read as the material itself — bar, plate and coil on a
  warehouse floor — and real stock is grey. A tinted metal reads as a rendered
  graphic, which undercuts the point of showing stock at all. The brand colour
  stays where it belongs: the wash behind the scene and the typography in front
  of it.

  Three values rather than one, so the bars separate from each other in
  silhouette instead of merging into a single grey mass.
*/
const STEEL = "#9BA3A9";
const STEEL_DARK = "#6B7379";
const STEEL_LIGHT = "#C6CCD1";

/** Kept for the lighting, which kept a faint cool cast. */
const BRAND = "#3E5C66";

type Bar = {
  position: [number, number, number];
  rotation: [number, number, number];
  length: number;
  radius: number;
  color: string;
};

function useBars(): Bar[] {
  // Deterministic layout: a seeded arrangement rather than Math.random(), so the
  // composition is art-directed and identical on every load.
  return useMemo(
    () => [
      { position: [-2.6, 0.4, -1], rotation: [0.2, 0, 0.5], length: 4.2, radius: 0.22, color: STEEL },
      { position: [-1.1, -0.9, 0.4], rotation: [-0.1, 0.3, 0.42], length: 3.6, radius: 0.16, color: STEEL_LIGHT },
      { position: [0.6, 0.9, -0.6], rotation: [0.3, -0.2, 0.55], length: 4.6, radius: 0.19, color: STEEL_DARK },
      { position: [2.2, -0.3, 0.2], rotation: [-0.2, 0.1, 0.48], length: 3.9, radius: 0.25, color: STEEL },
      { position: [1.2, -1.6, -1.4], rotation: [0.1, 0.4, 0.6], length: 3.2, radius: 0.14, color: STEEL_LIGHT },
    ],
    [],
  );
}

function MetalBars({ animate }: { animate: boolean }) {
  const group = useRef<Group>(null);
  const bars = useBars();

  useFrame((state, delta) => {
    if (!animate || !group.current) return;
    // Slow, continuous drift. Fast rotation on an industrial site reads as a
    // screensaver; this is closer to material turning under a light.
    group.current.rotation.y += delta * 0.08;
    group.current.rotation.x =
      Math.sin(state.clock.elapsedTime * 0.15) * 0.06;
  });

  return (
    // Weighted to the right: the headline occupies the left half on desktop, so
    // the composition sits where there is nothing to compete with.
    <group ref={group} position={[2.2, 0, 0]}>
      {bars.map((bar, i) => (
        <Float
          key={i}
          enabled={animate}
          speed={1.1}
          rotationIntensity={0.15}
          floatIntensity={0.5}
          floatingRange={[-0.12, 0.12]}
        >
          <mesh position={bar.position} rotation={bar.rotation} castShadow>
            <cylinderGeometry args={[bar.radius, bar.radius, bar.length, 48]} />
            <meshStandardMaterial
              color={bar.color}
              metalness={0.82}
              roughness={0.34}
            />
          </mesh>
        </Float>
      ))}

      {/* A plate, angled so its edge catches the key light */}
      <Float enabled={animate} speed={0.9} rotationIntensity={0.1} floatIntensity={0.4}>
        <mesh position={[0.1, 0.1, -2.4]} rotation={[0.35, 0.5, 0.15]}>
          <boxGeometry args={[4.4, 0.09, 2.8]} />
          <meshStandardMaterial color={STEEL_DARK} metalness={0.8} roughness={0.38} />
        </mesh>
      </Float>

      {/* Coil ring */}
      <Float enabled={animate} speed={1.3} rotationIntensity={0.2} floatIntensity={0.6}>
        <mesh position={[-3.1, -1.5, 0.8]} rotation={[1.2, 0.3, 0]}>
          <torusGeometry args={[0.85, 0.3, 32, 72]} />
          <meshStandardMaterial color={STEEL_LIGHT} metalness={0.85} roughness={0.3} />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroScene() {
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setAnimate(!query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  return (
    <Canvas
      // Decorative: the scene carries no information the text does not already
      // state, so it is hidden from assistive technology rather than described.
      aria-hidden="true"
      camera={{ position: [0, 0, 8], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 6, 4]} intensity={2.2} />
      <directionalLight position={[-6, -2, -3]} intensity={0.7} color={STEEL_LIGHT} />

      {/*
        Environment built from Lightformers rather than a preset.

        `preset="warehouse"` fetches an HDR from a third-party CDN at runtime, which
        this site's CSP blocks (correctly — it is an uncontrolled external request on
        every visit). Composing the environment in-scene needs no network at all,
        renders identically offline, and gives more control over where the
        highlights fall on the bars.
      */}
      <Environment resolution={256}>
        {/* Broad key light above, the main sweep down each bar */}
        <Lightformer
          intensity={3.2} form="rect" position={[0, 5, -6]}
          rotation={[Math.PI / 2, 0, 0]} scale={[12, 6, 1]}
        />
        {/* Cool rim from the left, picks out the silhouettes */}
        <Lightformer
          intensity={1.4} form="rect" color={STEEL_LIGHT}
          position={[-6, 1, -2]} rotation={[0, Math.PI / 2, 0]} scale={[8, 5, 1]}
        />
        {/* Narrow strip right, the specular streak that makes it read as metal */}
        <Lightformer
          intensity={3.4} form="rect" position={[5, 0, 1]}
          rotation={[0, -Math.PI / 2, 0]} scale={[1.5, 6, 1]}
        />
        {/* Soft fill below so the undersides are not dead black */}
        <Lightformer
          intensity={0.5} form="rect" color={BRAND}
          position={[0, -5, 1]} rotation={[-Math.PI / 2, 0, 0]} scale={[10, 6, 1]}
        />
      </Environment>

      <MetalBars animate={animate} />
    </Canvas>
  );
}
