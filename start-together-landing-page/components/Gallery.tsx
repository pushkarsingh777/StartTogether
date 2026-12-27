"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { makePosters } from "./posters";
import { reducedMotion, useVisible } from "./useVisible";

const COUNT = 34;
const RADIUS = 4.5;
const PITCH = 0.4;
const TWIST = 0.68;

/** A poster bent to follow the spiral. */
function bentCard(width: number, height: number) {
  const geometry = new THREE.PlaneGeometry(width, height, 16, 1);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) / RADIUS;
    p.setX(i, Math.sin(a) * RADIUS);
    p.setZ(i, Math.cos(a) * RADIUS - RADIUS);
  }
  return geometry;
}

type Motion = { offset: number; speed: number; still: boolean };

function Spiral({ textures, motion }: { textures: THREE.Texture[]; motion: Motion }) {
  const tilt = useRef<THREE.Group>(null);
  const cards = useRef<(THREE.Group | null)[]>([]);
  const born = useRef(0);
  const { camera, size } = useThree();
  const geometry = useMemo(() => bentCard(1.72, 2.15), []);
  const materials = useMemo(
    () => Array.from({ length: COUNT }, (_, i) => {
      const map = textures[i % textures.length];
      // Flip the back so its lettering isn't mirrored.
      const flipped = map.clone();
      flipped.wrapS = THREE.RepeatWrapping;
      flipped.repeat.x = -1;
      return [new THREE.MeshBasicMaterial({ map }), new THREE.MeshBasicMaterial({ map: flipped, side: THREE.BackSide })];
    }),
    [textures],
  );
  const world = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(0, 0, size.width < 700 ? 13.5 : 10.4);
    cam.updateProjectionMatrix();
  }, [camera, size]);
  useEffect(() => () => { geometry.dispose(); materials.forEach(([front, back]) => { front.dispose(); back.map?.dispose(); back.dispose(); }); }, [geometry, materials]);

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    born.current = motion.still ? 1 : Math.min(1, born.current + dt / 1.6);
    const open = 1 - (1 - born.current) ** 4;
    if (!motion.still) motion.offset += (0.42 + motion.speed) * dt;
    motion.speed *= Math.exp(-2.4 * dt);
    if (tilt.current) {
      tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, 0.14 - pointer.y * 0.1, 3, dt);
      tilt.current.rotation.z = THREE.MathUtils.damp(tilt.current.rotation.z, -0.3 + pointer.x * 0.05, 3, dt);
    }
    cards.current.forEach((card, i) => {
      if (!card) return;
      const t = (((i + motion.offset) % COUNT) + COUNT) % COUNT;
      const angle = t * TWIST;
      const r = RADIUS * open;
      card.position.set(Math.sin(angle) * r, (t - COUNT / 2) * PITCH * open, Math.cos(angle) * r);
      card.rotation.y = angle;
      // Posters dim as they pass behind the headline, so the text stays readable.
      card.getWorldPosition(world).project(camera);
      const away = Math.hypot(world.x * (size.width < 700 ? 0.3 : 1), (world.y - 0.02) * 1.1);
      const light = THREE.MathUtils.smoothstep(away, 0.56, 0.9) * 0.9 + 0.1;
      materials[i][0].color.setScalar(light);
      materials[i][1].color.setScalar(light * 0.55);
    });
  });

  return (
    <group ref={tilt} rotation={[0.14, 0, -0.3]}>
      {materials.map(([front, back], i) => (
        <group key={i} ref={(node) => { cards.current[i] = node; }}>
          <mesh geometry={geometry} material={front} />
          <mesh geometry={geometry} material={back} />
        </group>
      ))}
    </group>
  );
}

export default function Gallery() {
  const box = useRef<HTMLDivElement>(null);
  const visible = useVisible(box);
  const [textures, setTextures] = useState<THREE.Texture[]>();
  const [motion] = useState<Motion>(() => ({ offset: 0, speed: 0, still: reducedMotion() }));

  useEffect(() => {
    let live = true;
    let made: THREE.Texture[] = [];
    makePosters().then((t) => { made = t; if (live) setTextures(t); else t.forEach((x) => x.dispose()); });
    return () => { live = false; made.forEach((x) => x.dispose()); };
  }, []);

  useEffect(() => {
    // The surrounding hero handles input, so dragging also works over the headline.
    const hero = box.current?.parentElement;
    if (!hero) return;
    const abort = new AbortController();
    const on = { signal: abort.signal, passive: true };
    let lastX: number | null = null;
    let lastScroll = scrollY;
    hero.addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest("a,button")) lastX = e.clientX; }, on);
    addEventListener("pointermove", (e) => {
      if (lastX === null) return;
      const move = (e.clientX - lastX) * 0.007;
      lastX = e.clientX;
      motion.offset += move;
      motion.speed = THREE.MathUtils.clamp(move * 45, -9, 9);
    }, on);
    const stop = () => { lastX = null; };
    addEventListener("pointerup", stop, on);
    addEventListener("pointercancel", stop, on);
    addEventListener("scroll", () => {
      if (!motion.still) motion.speed = THREE.MathUtils.clamp(motion.speed + (scrollY - lastScroll) * 0.012, -9, 9);
      lastScroll = scrollY;
    }, on);
    return () => abort.abort();
  }, [motion]);

  return (
    <div ref={box} className="gallery" aria-hidden="true">
      <Canvas flat dpr={[1, 1.75]} camera={{ fov: 46, near: 0.1, far: 40 }} frameloop={visible ? "always" : "never"} eventSource={document.body} eventPrefix="client">
        <fog attach="fog" args={["#000000", 8, 21]} />
        {textures && <Spiral textures={textures} motion={motion} />}
      </Canvas>
    </div>
  );
}
