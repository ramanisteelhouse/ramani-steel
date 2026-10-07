"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import { useMemo, useRef, useState, useEffect } from "react";
import { BackSide, type Group } from "three";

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
  Metallic grey, sampled from the company's own bar photographs.

  Averaging the titanium, Inconel and Hastelloy bar photos in public/images/products
  gives mid-tones of #6e685b to #8f9195, light tones of #a4ae9c to #bfc6c4 and
  highlight bands of #e4e6e4 — a mid grey with near-white streaks, not a dark metal.
  An earlier version used darker values plus near-mirror metalness, which rendered
  almost black: a mirror shows what it reflects, and a dark environment reflects
  black. These are the photographed values, kept partly metallic so the base colour
  still shows.

  Three values rather than one, so the bars separate from each other in
  silhouette instead of merging into a single grey mass.
*/
const STEEL = "#8F9195";
const STEEL_DARK = "#74777B";
const STEEL_LIGHT = "#BFC6C4";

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
    <group ref={group} position={[2.9, 0, 0]}>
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
              metalness={0.6}
              roughness={0.3}
              envMapIntensity={1.5}
            />
          </mesh>
        </Float>
      ))}

      {/* A plate, angled so its edge catches the key light */}
      <Float enabled={animate} speed={0.9} rotationIntensity={0.1} floatIntensity={0.4}>
        <mesh position={[0.1, 0.1, -2.4]} rotation={[0.35, 0.5, 0.15]}>
          <boxGeometry args={[4.4, 0.09, 2.8]} />
          <meshStandardMaterial color={STEEL_DARK} metalness={0.6} roughness={0.34} envMapIntensity={1.4} />
        </mesh>
      </Float>

      {/* Coil ring */}
      <Float enabled={animate} speed={1.3} rotationIntensity={0.2} floatIntensity={0.6}>
        <mesh position={[-2.5, -1.5, 0.8]} rotation={[1.2, 0.3, 0]}>
          <torusGeometry args={[0.85, 0.3, 32, 72]} />
          <meshStandardMaterial color={STEEL_LIGHT} metalness={0.62} roughness={0.28} envMapIntensity={1.5} />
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
      onCreated={({ gl }) => {
        // three.js checks every shader after compiling it, which makes the browser
        // wait for the GPU to finish and, on Windows, prints the Direct3D shader
        // compiler's own remarks about three's built-in reflection shader
        // ("X4122: sum of 1 and -1.49e-017 cannot be represented accurately in
        // double precision", "X4008: floating point division by zero"). They are
        // not errors and not from this site's code.
        //
        // three.js's own guidance is to turn the check off in production for the
        // speed. It is off here in development too, deliberately: this scene uses
        // only stock three.js materials, so there is no custom shader whose
        // compile errors would need reading, and a console full of warnings that
        // can't be acted on teaches people to ignore the console.
        gl.debug.checkShaderErrors = false;
      }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 6, 4]} intensity={2.4} />
      <directionalLight position={[-6, -2, -3]} intensity={0.8} color={STEEL_LIGHT} />

      {/*
        Environment built from Lightformers rather than a preset.

        `preset="warehouse"` fetches an HDR from a third-party CDN at runtime, which
        this site's CSP blocks (correctly — it is an uncontrolled external request on
        every visit). Composing the environment in-scene needs no network at all,
        renders identically offline, and gives control over where the highlights
        fall on the bars.

        It is a studio, not a void. A metal only shows what it reflects, so the
        environment needs a mid-grey dome (the floor of every reflection — this is
        what stops a bar from ever reading black) plus bright softboxes, which are
        the white highlight bands visible down the bars in the product photographs.
      */}
      <Environment resolution={256}>
        {/* Mid-grey dome: the baseline every surface reflects. */}
        <mesh scale={60}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#5d6368" side={BackSide} />
        </mesh>
        {/* Large overhead softbox: the main sweep down each bar. */}
        <Lightformer
          intensity={4} form="rect" position={[0, 6, -2]}
          rotation={[Math.PI / 2, 0, 0]} scale={[14, 8, 1]}
        />
        {/* Front fill, behind the camera: surfaces facing the viewer stay bright. */}
        <Lightformer
          intensity={2.2} form="rect" position={[0, 0.5, 9]}
          rotation={[0, Math.PI, 0]} scale={[14, 7, 1]}
        />
        {/* Side strips: the specular streaks that make the bars read as metal. */}
        <Lightformer
          intensity={4} form="rect" position={[6, 1, 1]}
          rotation={[0, -Math.PI / 2, 0]} scale={[2, 8, 1]}
        />
        <Lightformer
          intensity={2.6} form="rect" color={STEEL_LIGHT} position={[-6, 1, 1]}
          rotation={[0, Math.PI / 2, 0]} scale={[2, 8, 1]}
        />
        {/* Soft fill below so the undersides are not dead black. */}
        <Lightformer
          intensity={1.2} form="rect" color={BRAND}
          position={[0, -5, 1]} rotation={[-Math.PI / 2, 0, 0]} scale={[12, 6, 1]}
        />
      </Environment>

      <MetalBars animate={animate} />
    </Canvas>
  );
}
