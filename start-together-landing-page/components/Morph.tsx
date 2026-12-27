"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { reducedMotion, useVisible } from "./useVisible";
import { ACCENT, GREY, MID, PALE, WHITE } from "./palette";

const COUNT = 26000;

type Part = { geometry: THREE.BufferGeometry; color: string; at?: [number, number, number]; turn?: [number, number, number]; share: number };

/** Spread the particles over the surfaces of a few simple solids. */
function sample(parts: Part[], tilt: [number, number, number] = [0, 0, 0]) {
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const total = parts.reduce((sum, p) => sum + p.share, 0);
  const point = new THREE.Vector3();
  const tilted = new THREE.Euler(...tilt);
  let i = 0;
  parts.forEach((part, n) => {
    const { geometry, at = [0, 0, 0], turn = [0, 0, 0] } = part;
    geometry.rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]).translate(...at);
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(geometry)).build();
    const end = n === parts.length - 1 ? COUNT : i + Math.floor((COUNT * part.share) / total);
    const color = new THREE.Color(part.color);
    for (; i < end; i++) {
      sampler.sample(point);
      point.applyEuler(tilted).toArray(positions, i * 3);
      color.toArray(colors, i * 3);
    }
    geometry.dispose();
  });
  return { positions, colors };
}

function roughIdea() {
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const p = new THREE.Vector3();
  const palette = [WHITE, WHITE, GREY, ACCENT].map((c) => new THREE.Color(c));
  for (let i = 0; i < COUNT; i++) {
    p.randomDirection();
    const lumps = Math.sin(p.x * 4.2 + 1) * Math.cos(p.y * 3.7) * 0.42 + Math.sin(p.z * 6.1 + p.x * 3) * 0.2;
    p.multiplyScalar((1.55 + lumps) * (Math.random() < 0.2 ? 0.7 + Math.random() * 0.9 : 1)).toArray(positions, i * 3);
    palette[i % 4].toArray(colors, i * 3);
  }
  return { positions, colors };
}

const lens = () => sample([
  { geometry: new THREE.TorusGeometry(1.25, 0.2, 24, 120), color: ACCENT, at: [-0.35, 0.45, 0], share: 9 },
  { geometry: new THREE.CapsuleGeometry(0.21, 1.25, 8, 24), color: PALE, at: [1.12, -1.16, 0], turn: [0, 0, 0.74], share: 4 },
  { geometry: new THREE.TorusGeometry(0.34, 0.09, 12, 60), color: WHITE, at: [-0.35, 0.72, 0], share: 1.6 },
  { geometry: new THREE.SphereGeometry(0.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), color: WHITE, at: [-0.35, -0.2, 0], share: 1.8 },
], [0, -0.25, 0]);

const app = () => sample([
  { geometry: new THREE.BoxGeometry(3.7, 2.6, 0.12), color: "#6a6a7c", share: 5 },
  { geometry: new THREE.BoxGeometry(3.7, 0.36, 0.3), color: "#5a68ff", at: [0, 1.3, 0.05], share: 3 },
  { geometry: new THREE.BoxGeometry(0.85, 1.85, 0.16), color: GREY, at: [-1.28, -0.08, 0.32], share: 3 },
  { geometry: new THREE.BoxGeometry(2.25, 0.85, 0.16), color: MID, at: [0.5, 0.42, 0.5], share: 4 },
  { geometry: new THREE.BoxGeometry(1.03, 0.78, 0.16), color: PALE, at: [-0.11, -0.62, 0.4], share: 2.2 },
  { geometry: new THREE.BoxGeometry(1.03, 0.78, 0.16), color: ACCENT, at: [1.11, -0.62, 0.62], share: 2.2 },
], [0.12, -0.35, 0]);

const megaphone = () => sample(([
  { geometry: new THREE.CylinderGeometry(1.15, 0.3, 1.9, 60, 1, true), color: PALE, at: [0, 0, 0], turn: [0, 0, -Math.PI / 2], share: 7 },
  { geometry: new THREE.TorusGeometry(1.15, 0.1, 16, 90), color: WHITE, at: [0.95, 0, 0], turn: [0, Math.PI / 2, 0], share: 2.4 },
  { geometry: new THREE.CylinderGeometry(0.36, 0.36, 0.65, 40), color: MID, at: [-1.2, 0, 0], turn: [0, 0, Math.PI / 2], share: 1.8 },
  { geometry: new THREE.CapsuleGeometry(0.13, 0.7, 6, 20), color: MID, at: [-0.75, -0.75, 0], turn: [0, 0, -0.2], share: 1 },
  ...[0.75, 1.1, 1.45].map((r, i): Part => ({ geometry: new THREE.TorusGeometry(r, 0.035, 8, 90, 1.5), color: ACCENT, at: [1.15, 0, 0], turn: [0, 0, -0.75], share: 0.5 + i * 0.25 })),
] as Part[]).map((part) => ({ ...part, at: [part.at![0] - 0.5, part.at![1], part.at![2]] as [number, number, number] })), [0.1, -0.5, 0.28]);

const vertex = /* glsl */ `
  attribute vec3 p1; attribute vec3 p2; attribute vec3 p3;
  attribute vec3 c0; attribute vec3 c1; attribute vec3 c2; attribute vec3 c3;
  attribute float seed;
  uniform float stage; uniform float time; uniform float size; uniform float reach; uniform vec2 mouse;
  varying vec3 tint;
  float leg(float n) { return smoothstep(0.0, 1.0, clamp((stage - n) * 1.7 - seed * 0.7, 0.0, 1.0)); }
  void main() {
    float a = leg(0.0), b = leg(1.0), c = leg(2.0);
    vec3 p = mix(mix(mix(position, p1, a), p2, b), p3, c);
    tint = mix(mix(mix(c0, c1, a), c2, b), c3, c);
    // In between shapes the particles swirl loose.
    float loose = 4.0 * (a * (1.0 - a) + b * (1.0 - b) + c * (1.0 - c));
    float w = seed * 40.0;
    p += loose * 0.75 * vec3(sin(w + p.y * 2.0), cos(w * 1.3 + p.x * 2.0), sin(w * 1.7 + p.x));
    p += 0.018 * vec3(sin(time * 1.3 + w), cos(time * 1.1 + w * 2.0), sin(time + w * 3.0));
    p += (1.0 - a) * normalize(p + 0.0001) * 0.13 * sin(time * 1.5 + p.x * 3.0 + p.y * 2.0);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vec2 away = view.xy - mouse;
    float near = exp(-dot(away, away) * 2.6);
    view.xy += normalize(away + 0.0001) * near * 0.42;
    view.z += near * 0.5;
    gl_Position = projectionMatrix * view;
    gl_PointSize = size * (0.65 + 0.7 * fract(seed * 91.7)) / -view.z;
    tint *= (smoothstep(-reach - 2.0, -reach + 0.8, view.z) * 0.85 + 0.35) * (0.62 + 0.6 * fract(seed * 47.3));
  }
`;
const fragment = /* glsl */ `
  varying vec3 tint;
  void main() {
    if (length(gl_PointCoord - 0.5) > 0.5) discard;
    gl_FragColor = vec4(tint, 1.0);
    #include <colorspace_fragment>
  }
`;

function Particles({ stage }: { stage: RefObject<number> }) {
  const spin = useRef<THREE.Group>(null);
  const still = useMemo(reducedMotion, []);
  const { size, viewport, camera } = useThree();

  const { geometry, material } = useMemo(() => {
    const shapes = [roughIdea(), lens(), app(), megaphone()];
    const geometry = new THREE.BufferGeometry();
    shapes.forEach(({ positions, colors }, i) => {
      geometry.setAttribute(i ? `p${i}` : "position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute(`c${i}`, new THREE.BufferAttribute(colors, 3));
    });
    geometry.setAttribute("seed", new THREE.BufferAttribute(Float32Array.from({ length: COUNT }, Math.random), 1));
    const material = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment,
      uniforms: { stage: { value: 0 }, time: { value: 0 }, size: { value: 1 }, reach: { value: 7.4 }, mouse: { value: new THREE.Vector2(99, 99) } },
    });
    return { geometry, material };
  }, []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.z = Math.max(7.4, 7.8 / Math.min(1.1, size.width / size.height));
    material.uniforms.reach.value = cam.position.z;
    cam.updateProjectionMatrix();
    material.uniforms.size.value = 0.034 * (size.height * viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  }, [camera, size, viewport.dpr, material]);

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const u = material.uniforms;
    u.stage.value = still ? Math.round(stage.current) : THREE.MathUtils.damp(u.stage.value, stage.current, 5, dt);
    if (still) return;
    u.time.value += dt;
    if (pointer.x || pointer.y) u.mouse.value.set((pointer.x * viewport.width) / 2, (pointer.y * viewport.height) / 2);
    if (spin.current) spin.current.rotation.y = Math.sin(u.time.value * 0.45) * 0.42;
  });

  return <group ref={spin}><points geometry={geometry} material={material} frustumCulled={false} /></group>;
}

export default function Morph({ stage }: { stage: RefObject<number> }) {
  const box = useRef<HTMLDivElement>(null);
  const visible = useVisible(box);
  return (
    <div ref={box} className="morph" aria-hidden="true">
      <Canvas flat dpr={[1, 1.75]} camera={{ fov: 40, position: [0, 0, 7.4] }} frameloop={visible ? "always" : "never"}>
        <Particles stage={stage} />
      </Canvas>
    </div>
  );
}
