"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Props = {
  leftLabels?: string[];
  rightLabels?: string[];
  onSelect?: (label: string) => void;
  height?: CSSProperties["height"];
};

const LEFT = ["riemannHypothesis", "eulerCharacter", "thetaIntegrals", "sumOfRoots", "localGlobal", "divisorProofs"];
const RIGHT = ["outputLayer", "literatureSearch", "hypothesisCheck", "alignmentPass", "formalVerify"];

const VERT = /* glsl */ `
  attribute float aT; attribute float aId; attribute float aSeed;
  varying float vT; varying float vId; varying float vSeed; varying float vDepth;
  uniform float uTime;
  void main() {
    vT = aT; vId = aId; vSeed = aSeed;
    vec3 p = position;
    float sway = smoothstep(0.3, 1.0, aT) * 0.035;
    p.x += sin(uTime * 0.7 + p.y * 1.7 + aSeed * 6.28) * sway;
    p.z += cos(uTime * 0.6 + p.x * 1.3 + aSeed * 6.28) * sway;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform float uTime, uGrow, uFocus, uFocusMix, uAlpha, uCam;
  uniform vec3 uDeep, uRed, uHot;
  varying float vT; varying float vId; varying float vSeed; varying float vDepth;
  void main() {
    if (vT > uGrow) discard;
    float pulse = pow(fract(vT * 1.6 - uTime * 0.22 + vSeed), 14.0);
    vec3 col = mix(uRed, uDeep, smoothstep(0.35, 1.0, vT));
    col = mix(col, uHot, pulse);
    float on = 1.0 - step(0.5, abs(vId - uFocus));
    float focus = mix(1.0, mix(0.22, 2.4, on), uFocusMix);
    float fog = clamp(1.0 - (vDepth - uCam) * 0.13, 0.35, 1.25);
    gl_FragColor = vec4(col, uAlpha * (1.0 + pulse * 3.0) * focus * fog);
  }
`;

function buildTree(nLeft: number, nRight: number) {
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rr = (a: number, b: number) => a + rnd() * (b - a);
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  const spine = new THREE.CatmullRomCurve3([
    V(0, 4.9, 0), V(0.25, 3.6, 0.1), V(0.9, 2.1, -0.1), V(1.15, 0.4, 0.15),
    V(1.0, -1.4, 0), V(0.3, -3.2, -0.1), V(-0.4, -5.2, 0),
  ]);

  const line = { pos: [] as number[], t: [] as number[], id: [] as number[], seed: [] as number[] };
  const tubes: THREE.BufferGeometry[] = [];
  const anchors: THREE.Vector3[] = [];
  const best: number[] = [];

  const addLine = (c: THREE.Curve<THREE.Vector3>, n: number, t0: number, t1: number, id: number) => {
    const pts = c.getPoints(n);
    const seed = rnd();
    for (let i = 0; i < n; i++) {
      for (const j of [i, i + 1]) {
        line.pos.push(pts[j].x, pts[j].y, pts[j].z);
        line.t.push(t0 + (t1 - t0) * (j / n));
        line.id.push(id);
        line.seed.push(seed);
      }
    }
  };

  const addTube = (c: THREE.Curve<THREE.Vector3>, r: number, t0: number, t1: number, id: number) => {
    const g = new THREE.TubeGeometry(c, 28, r, 4, false);
    const uv = g.getAttribute("uv");
    const seed = rnd();
    const fill = (f: (i: number) => number) =>
      new THREE.Float32BufferAttribute(Array.from({ length: uv.count }, (_, i) => f(i)), 1);
    g.setAttribute("aT", fill((i) => t0 + (t1 - t0) * uv.getX(i)));
    g.setAttribute("aId", fill(() => id));
    g.setAttribute("aSeed", fill(() => seed));
    tubes.push(g);
  };

  // Trunk: tightly braided strands
  for (let i = 0; i < 46; i++) {
    const phase = rr(0, 6.28), amp = rr(0.02, i < 30 ? 0.12 : 0.4);
    const pts = Array.from({ length: 24 }, (_, k) => {
      const u = k / 23, a = amp * Math.sin(u * Math.PI);
      return spine.getPoint(u).add(V(Math.sin(phase + u * 17) * a, rr(-0.04, 0.04), Math.cos(phase + u * 13) * a));
    });
    addLine(new THREE.CatmullRomCurve3(pts), 110, 0, 0.62, -2);
  }

  // Limbs peel off the trunk, arc outward, then fray into twigs
  const LIMBS = 680;
  for (let i = 0; i < LIMBS; i++) {
    const side = rnd() < 0.56 ? -1 : 1;
    const u = Math.pow(rnd(), 0.9) * 0.94;
    const start = spine.getPoint(u);
    const belly = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.07));
    const reach = rr(0.9, side < 0 ? 8.5 : 5.5) * belly;
    const drop = rr(-1.5, 0.7);
    const z = rr(-1.8, 1.8) * belly;
    const end = V(start.x + side * reach, THREE.MathUtils.clamp(start.y + drop, -5.3, 4.7), z);
    const c = new THREE.CatmullRomCurve3([
      start,
      start.clone().add(V(side * reach * 0.18, -rr(0.1, 0.8), z * 0.2)),
      start.clone().lerp(end, 0.62).add(V(rr(-0.2, 0.2), -rr(0, 0.6), rr(-0.3, 0.3))),
      end,
    ]);
    const count = side < 0 ? nLeft : nRight;
    const band = Math.min(count - 1, Math.floor((u / 0.94) * count));
    const id = count ? (side < 0 ? band : nLeft + band) : -2;
    const t0 = u * 0.62;
    addLine(c, 36, t0, t0 + 0.34, id);
    if (rnd() < 0.3) addTube(c, rr(0.006, 0.022), t0, t0 + 0.34, id);
    if (id >= 0 && reach > (best[id] ?? 0)) {
      best[id] = reach;
      anchors[id] = c.getPoint(0.8);
    }

    for (let k = 0; k < 4; k++) {
      const q = rr(0.45, 1);
      const a = c.getPoint(q);
      const dir = c.getTangent(q).add(V(rr(-1, 1), rr(-1, 1), rr(-0.6, 0.6))).normalize();
      const len = rr(0.15, 0.75);
      const mid = a.clone().addScaledVector(dir, len * 0.5).add(V(rr(-0.15, 0.15), rr(-0.15, 0.15), 0));
      const twig = new THREE.QuadraticBezierCurve3(a, mid, a.clone().addScaledVector(dir, len));
      addLine(twig, 9, t0 + 0.34 * q, t0 + 0.34 * q + 0.1, id);
    }
  }

  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position", new THREE.Float32BufferAttribute(line.pos, 3));
  lines.setAttribute("aT", new THREE.Float32BufferAttribute(line.t, 1));
  lines.setAttribute("aId", new THREE.Float32BufferAttribute(line.id, 1));
  lines.setAttribute("aSeed", new THREE.Float32BufferAttribute(line.seed, 1));
  const tubeGeo = mergeGeometries(tubes);
  tubes.forEach((g) => g.dispose());
  return { lines, tubeGeo, anchors, root: spine.getPoint(0) };
}

export default function NeuralProofTree({
  leftLabels = LEFT,
  rightLabels = RIGHT,
  onSelect,
  height = "100vh",
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const tags = useRef<(HTMLButtonElement | null)[]>([]);
  const focus = useRef(-1);
  const all = [...leftLabels, ...rightLabels];
  const key = all.join("|");

  useEffect(() => {
    const el = host.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return; // no WebGL: the black panel and labels remain
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.domElement.style.cssText = "position:absolute;inset:0;touch-action:pan-y;cursor:grab";
    el.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#000000");
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const group = new THREE.Group();
    group.position.x = 1.2;
    scene.add(group);

    const { lines, tubeGeo, anchors, root } = buildTree(leftLabels.length, rightLabels.length);

    const shared = {
      uTime: { value: 0 }, uGrow: { value: reduced ? 2 : 0 }, uCam: { value: 16 },
      uFocus: { value: -1 }, uFocusMix: { value: 0 },
      uDeep: { value: new THREE.Color("#5c0008") },
      uRed: { value: new THREE.Color("#ff0f1f") },
      uHot: { value: new THREE.Color("#ff8a70") },
    };
    const material = (alpha: number) =>
      new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG,
        uniforms: { ...shared, uAlpha: { value: alpha } },
        transparent: true, depthWrite: false, depthTest: false,
        blending: THREE.AdditiveBlending,
      });
    const lineMat = material(0.2);
    const tubeMat = material(0.1);
    group.add(new THREE.LineSegments(lines, lineMat), new THREE.Mesh(tubeGeo, tubeMat));

    const nodeGeo = new THREE.SphereGeometry(0.17, 24, 24);
    const nodeMat = new THREE.MeshBasicMaterial({ color: "#ff5a4a" });
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    node.position.copy(root);
    group.add(node);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.75, 0.5, 0.12);
    composer.addPass(bloom);
    const output = new OutputPass();
    composer.addPass(output);

    let w = 1, h = 1;
    const resize = () => {
      w = el.clientWidth || 1;
      h = el.clientHeight || 1;
      renderer.setSize(w, h);
      composer.setSize(w, h);
      camera.aspect = w / h;
      const width = w < 700 ? 7.5 : 12;
      camera.position.z = Math.max(11.5 / 0.728, width / (0.728 * camera.aspect));
      shared.uCam.value = camera.position.z;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let yaw = 0, target = 0, dragging = false, lastX = 0;
    const canvas = renderer.domElement;
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      target = THREE.MathUtils.clamp(target + (e.clientX - lastX) * 0.005, -1.1, 1.1);
      lastX = e.clientX;
    };
    const up = () => (dragging = false);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    let lastTime = performance.now();
    let time = 0;

    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      time += dt;
      if (!reduced) {
        shared.uTime.value = time;
        shared.uGrow.value = Math.min(1.2, time / 2.8);
      }
      yaw += (target + (reduced ? 0 : Math.sin(time * 0.18) * 0.18) - yaw) * 0.06;
      group.rotation.y = yaw;
      const f = focus.current;
      if (f >= 0) shared.uFocus.value = f;
      shared.uFocusMix.value += ((f >= 0 ? 1 : 0) - shared.uFocusMix.value) * 0.1;
      group.updateMatrixWorld();
      composer.render();
    };

    // Render only while on screen
    const io = new IntersectionObserver(([entry]) => {
      lastTime = performance.now();
      renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
    });
    io.observe(el);

    return () => {
      renderer.setAnimationLoop(null);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      [lines, tubeGeo, nodeGeo, lineMat, tubeMat, nodeMat, bloom, output, composer].forEach((o) => o.dispose());
      renderer.dispose();
      canvas.remove();
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={host} style={{ position: "relative", width: "100%", height, background: "#000", overflow: "hidden" }} />
  );
}

export const CustomOrder3DModel = () => <NeuralProofTree height="100%" />;
