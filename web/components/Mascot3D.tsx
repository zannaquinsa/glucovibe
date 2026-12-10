"use client";

/**
 * Maskot tetes darah 3D (Three.js), dibangun dari geometri prosedural.
 * - Bisa diputar dengan geser mouse/jari (OrbitControls, tanpa zoom/pan).
 * - Saat diam: berputar pelan, melayang, berkedip, melambai, layar glukometer berdenyut.
 * - Render HD: pixel ratio hingga 2x, antialias, material clearcoat, bayangan lembut.
 * - prefers-reduced-motion: semua gerak otomatis dimatikan (tetap bisa diputar manual).
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Mascot } from "./Mascot";

const C = {
  body: 0xf16d7a,
  bodyDeep: 0xd14e5b,
  pink: 0xf7a1b3,
  olive: 0x6f8f2e,
  oliveDark: 0x45601a,
  lime: 0xc6d97a,
  peach: 0xf9e3c7,
  ink: 0x2a1512,
  white: 0xffffff,
};

export type OrbitKind = "heart" | "kidney" | "eye" | "nerve" | "foot" | "brain";
export interface OrbitItem {
  kind: OrbitKind;
  label: string;
}

const HEX = {
  coral: "#f16d7a", deep: "#d14e5b", pink: "#f7a1b3", olive: "#6f8f2e",
  oliveDark: "#45601a", lime: "#c6d97a", peach: "#f9e3c7", ink: "#3a2a22",
};
const TINT: Record<OrbitKind, number> = {
  heart: 0xf7a1b3, kidney: 0xf9e3c7, eye: 0xc6d97a, nerve: 0xc6d97a, foot: 0xf9e3c7, brain: 0xf7a1b3,
};

/** Gambar ikon organ (orisinal, sederhana) pada kanvas 256×256. */
function drawOrgan(kind: OrbitKind, g: CanvasRenderingContext2D) {
  g.clearRect(0, 0, 256, 256);
  g.lineCap = "round";
  g.lineJoin = "round";
  const shine = (x: number, y: number, r: number) => {
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.beginPath(); g.ellipse(x, y, r, r * 0.6, -0.6, 0, Math.PI * 2); g.fill();
  };
  if (kind === "heart") {
    g.strokeStyle = HEX.deep; g.lineWidth = 16;
    g.beginPath(); g.moveTo(112, 82); g.bezierCurveTo(108, 50, 130, 34, 160, 40); g.stroke();
    g.beginPath(); g.moveTo(142, 84); g.lineTo(146, 52); g.stroke();
    const grd = g.createLinearGradient(60, 70, 200, 210);
    grd.addColorStop(0, HEX.coral); grd.addColorStop(1, HEX.deep);
    g.fillStyle = grd;
    g.beginPath(); g.moveTo(128, 214);
    g.bezierCurveTo(46, 160, 44, 78, 98, 74); g.bezierCurveTo(116, 72, 126, 84, 128, 98);
    g.bezierCurveTo(132, 84, 142, 72, 160, 74); g.bezierCurveTo(214, 78, 210, 160, 128, 214); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(132, 110); g.bezierCurveTo(150, 130, 140, 160, 152, 180); g.stroke();
    shine(96, 104, 16);
  } else if (kind === "kidney") {
    g.strokeStyle = HEX.deep; g.lineWidth = 10;
    g.beginPath(); g.moveTo(150, 132); g.bezierCurveTo(176, 150, 170, 190, 190, 222); g.stroke();
    const grd = g.createLinearGradient(60, 50, 180, 210);
    grd.addColorStop(0, HEX.coral); grd.addColorStop(1, HEX.deep);
    g.fillStyle = grd;
    g.beginPath(); g.moveTo(150, 52);
    g.bezierCurveTo(78, 34, 52, 112, 74, 172); g.bezierCurveTo(90, 220, 162, 220, 166, 178);
    g.bezierCurveTo(168, 152, 140, 146, 144, 124); g.bezierCurveTo(148, 102, 178, 96, 172, 72);
    g.bezierCurveTo(168, 60, 160, 54, 150, 52); g.fill();
    shine(100, 92, 18);
  } else if (kind === "eye") {
    g.fillStyle = "#ffffff"; g.strokeStyle = HEX.ink; g.lineWidth = 8;
    g.beginPath(); g.moveTo(34, 128); g.quadraticCurveTo(128, 40, 222, 128); g.quadraticCurveTo(128, 216, 34, 128);
    g.fill(); g.stroke();
    const iris = g.createRadialGradient(128, 128, 6, 128, 128, 44);
    iris.addColorStop(0, HEX.lime); iris.addColorStop(1, HEX.olive);
    g.fillStyle = iris; g.beginPath(); g.arc(128, 128, 42, 0, Math.PI * 2); g.fill();
    g.fillStyle = HEX.ink; g.beginPath(); g.arc(128, 128, 18, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(116, 116, 8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = HEX.deep; g.lineWidth = 4;
    for (const [x1, y1, x2, y2] of [[52, 120, 76, 112], [204, 136, 182, 146], [60, 140, 80, 146]]) {
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
  } else if (kind === "nerve") {
    g.strokeStyle = HEX.olive; g.lineWidth = 9;
    const branch = (x: number, y: number, a: number, len: number, depth: number) => {
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
      if (depth > 0) { branch(x2, y2, a - 0.5, len * 0.6, depth - 1); branch(x2, y2, a + 0.5, len * 0.6, depth - 1); }
    };
    for (const a of [-2.6, -1.7, -0.9, 2.4, 3.1]) branch(104, 112, a, 40, 1);
    g.lineWidth = 10;
    g.beginPath(); g.moveTo(112, 124); g.bezierCurveTo(150, 150, 170, 170, 204, 204); g.stroke();
    g.lineWidth = 6;
    for (const a of [0.2, 0.8, 1.4]) { g.beginPath(); g.moveTo(204, 204); g.lineTo(204 + Math.cos(a) * 26, 204 + Math.sin(a) * 26); g.stroke(); }
    const soma = g.createRadialGradient(98, 104, 4, 104, 112, 30);
    soma.addColorStop(0, HEX.lime); soma.addColorStop(1, HEX.olive);
    g.fillStyle = soma; g.beginPath(); g.arc(104, 112, 28, 0, Math.PI * 2); g.fill();
    g.fillStyle = HEX.coral; g.beginPath(); g.arc(104, 112, 10, 0, Math.PI * 2); g.fill();
  } else if (kind === "foot") {
    g.fillStyle = HEX.peach; g.strokeStyle = HEX.coral; g.lineWidth = 7;
    g.save(); g.translate(124, 160); g.rotate(-0.12);
    g.beginPath(); g.ellipse(0, 0, 44, 66, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
    g.fillStyle = "#fbd5c0";
    g.beginPath(); g.ellipse(132, 178, 20, 30, -0.1, 0, Math.PI * 2); g.fill();
    for (const [x, y, r] of [[96, 72, 16], [122, 60, 13], [145, 60, 12], [164, 68, 11], [180, 82, 10]]) {
      g.fillStyle = HEX.peach; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.fillStyle = HEX.deep; g.beginPath(); g.arc(112, 196, 9, 0, Math.PI * 2); g.fill();
  } else {
    const grd = g.createLinearGradient(50, 60, 210, 200);
    grd.addColorStop(0, HEX.pink); grd.addColorStop(1, HEX.coral);
    g.fillStyle = grd;
    g.beginPath(); g.moveTo(128, 64);
    g.bezierCurveTo(96, 40, 46, 60, 50, 108); g.bezierCurveTo(28, 140, 56, 186, 96, 180);
    g.bezierCurveTo(112, 200, 128, 192, 128, 180); g.bezierCurveTo(128, 192, 144, 200, 160, 180);
    g.bezierCurveTo(200, 186, 228, 140, 206, 108); g.bezierCurveTo(210, 60, 160, 40, 128, 64); g.fill();
    g.strokeStyle = HEX.deep; g.lineWidth = 6;
    g.beginPath(); g.moveTo(128, 68); g.lineTo(128, 176); g.stroke();
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(128 + s * 18, 90); g.bezierCurveTo(128 + s * 50, 84, 128 + s * 40, 116, 128 + s * 66, 116); g.stroke();
      g.beginPath(); g.moveTo(128 + s * 14, 134); g.bezierCurveTo(128 + s * 44, 126, 128 + s * 36, 160, 128 + s * 62, 154); g.stroke();
    }
    g.strokeStyle = HEX.deep; g.lineWidth = 12;
    g.beginPath(); g.moveTo(140, 186); g.lineTo(150, 222); g.stroke();
    shine(92, 84, 14);
  }
}

/** Profil tetes: lancip di atas, bulat di bawah. */
function dropRadius(t: number) {
  return Math.sin(t) * Math.pow(Math.sin(t / 2), 1.15);
}
const SY = 1.32; // skala tinggi badan

export function Mascot3D({ height = 420, orbit = [] }: { height?: number | string; orbit?: OrbitItem[] }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const orbitKey = orbit.map((o) => o.kind + o.label).join("|");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFallback(true);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // performa: HP / layar sentuh memakai resolusi & detail geometri lebih rendah
    const lowPower = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);
    renderer.setPixelRatio(pixelRatio);
    const SEG = lowPower ? 64 : 128;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.35, 6.9);

    // ---------- cahaya ----------
    scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc6d97a, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 5, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -3;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xf7a1b3, 1.2);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    // ---------- material ----------
    const glossy = (color: number, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.18, ...extra });
    const matte = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.55 });

    const mascot = new THREE.Group();
    scene.add(mascot);
    const bob = new THREE.Group(); // bagian yang melayang
    mascot.add(bob);

    // ---------- badan tetes ----------
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = (i / 80) * Math.PI;
      pts.push(new THREE.Vector2(dropRadius(t), Math.cos(t) * SY));
    }
    const bodyGeo = new THREE.LatheGeometry(pts, SEG);
    const body = new THREE.Mesh(bodyGeo, glossy(C.body, { sheen: 0.4, sheenColor: new THREE.Color(C.pink) }));
    body.castShadow = true;
    bob.add(body);

    // radius badan pada ketinggian y (untuk menempelkan wajah di permukaan)
    const radiusAt = (y: number) => {
      const t = Math.acos(THREE.MathUtils.clamp(y / SY, -1, 1));
      return dropRadius(t);
    };
    const onSurface = (y: number, angle: number, inset = 0) => {
      const r = radiusAt(y) - inset;
      return new THREE.Vector3(Math.sin(angle) * r, y, Math.cos(angle) * r);
    };

    // kilau
    const shine = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 32, 32),
      new THREE.MeshBasicMaterial({ color: C.white, transparent: true, opacity: 0.55 })
    );
    shine.scale.set(0.6, 1.5, 0.3);
    shine.position.copy(onSurface(0.25, -0.55, -0.01));
    shine.lookAt(shine.position.clone().multiplyScalar(2));
    shine.rotateZ(0.5);
    bob.add(shine);

    // ---------- wajah ----------
    const eyes = new THREE.Group();
    bob.add(eyes);
    const eyeY = -0.42;
    for (const side of [-1, 1]) {
      const a = side * 0.36;
      const p = onSurface(eyeY, a, 0.06);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 48), glossy(C.white, { roughness: 0.15 }));
      white.scale.set(1, 1.18, 0.55);
      white.position.copy(p);
      white.lookAt(p.clone().setY(eyeY).multiplyScalar(2).setY(eyeY));
      eyes.add(white);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 32), glossy(C.ink, { roughness: 0.1 }));
      pupil.position.copy(onSurface(eyeY - 0.03, a + side * -0.02, -0.05));
      pupil.scale.set(1, 1.1, 0.5);
      pupil.lookAt(pupil.position.clone().multiplyScalar(2));
      eyes.add(pupil);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), new THREE.MeshBasicMaterial({ color: C.white }));
      glint.position.copy(onSurface(eyeY + 0.04, a + 0.05, -0.1));
      eyes.add(glint);
      const cheek = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 32, 32),
        new THREE.MeshStandardMaterial({ color: C.pink, roughness: 0.6, transparent: true, opacity: 0.9 })
      );
      cheek.scale.set(1.1, 0.6, 0.25);
      cheek.position.copy(onSurface(-0.7, side * 0.62, -0.005));
      cheek.lookAt(cheek.position.clone().multiplyScalar(2));
      bob.add(cheek);
    }
    // pivot berkedip di tengah mata
    eyes.position.y = 0;

    // senyum
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 16, 48, Math.PI), matte(C.ink));
    smile.rotation.z = Math.PI;
    smile.position.copy(onSurface(-0.74, 0, -0.035));
    bob.add(smile);

    // ---------- lengan ----------
    const armMat = glossy(C.bodyDeep);
    const tube = (points: THREE.Vector3[]) =>
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, 0.07, 16, false), armMat);

    // lengan kiri (melambai), pivot di bahu
    const leftShoulder = onSurface(-0.75, -Math.PI / 2, 0.05);
    const leftArm = new THREE.Group();
    leftArm.position.copy(leftShoulder);
    bob.add(leftArm);
    leftArm.add(tube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.35, 0.2, 0.1), new THREE.Vector3(-0.5, 0.65, 0.12)]));
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 32), glossy(C.body));
    lHand.position.set(-0.52, 0.75, 0.12);
    lHand.castShadow = true;
    leftArm.add(lHand);

    // lengan kanan memegang glukometer
    const rightShoulder = onSurface(-0.8, Math.PI / 2, 0.05);
    const rightArm = new THREE.Group();
    rightArm.position.copy(rightShoulder);
    bob.add(rightArm);
    rightArm.add(tube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 0.05, 0.2), new THREE.Vector3(0.45, 0.2, 0.35)]));
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 32), glossy(C.body));
    rHand.position.set(0.48, 0.22, 0.38);
    rightArm.add(rHand);

    // glukometer
    const device = new THREE.Group();
    device.position.set(0.52, 0.55, 0.38);
    device.rotation.set(-0.15, -0.35, -0.12);
    rightArm.add(device);
    const caseMesh = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.72, 0.14, 6, 0.07), glossy(C.olive, { roughness: 0.35 }));
    caseMesh.castShadow = true;
    device.add(caseMesh);
    const strip = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.22, 0.03, 3, 0.012), matte(C.peach));
    strip.position.set(0, 0.44, 0);
    device.add(strip);

    // layar dengan garis denyut (canvas texture, digambar ulang tiap frame)
    const scr = document.createElement("canvas");
    scr.width = 256;
    scr.height = 200;
    const sctx = scr.getContext("2d")!;
    const screenTex = new THREE.CanvasTexture(scr);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.27), new THREE.MeshBasicMaterial({ map: screenTex }));
    screen.position.set(0, 0.12, 0.072);
    device.add(screen);
    for (const dx of [-0.11, 0, 0.11]) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 24), glossy(C.lime));
      btn.rotation.x = Math.PI / 2;
      btn.position.set(dx, -0.2, 0.075);
      device.add(btn);
    }
    const drawScreen = (phase: number) => {
      sctx.fillStyle = "#eff6dd";
      sctx.fillRect(0, 0, 256, 200);
      sctx.strokeStyle = "#d14e5b";
      sctx.lineWidth = 9;
      sctx.lineCap = "round";
      sctx.lineJoin = "round";
      const wave = [0, 0, 0, -0.5, 0.9, -1, 0.3, 0, 0];
      const len = 1 + 0.999 * phase;
      sctx.beginPath();
      wave.forEach((v, i) => {
        const x = 20 + (i / (wave.length - 1)) * 216;
        if (i / (wave.length - 1) > len) return;
        const y = 100 - v * 55;
        i === 0 ? sctx.moveTo(x, y) : sctx.lineTo(x, y);
      });
      sctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(phase * Math.PI));
      sctx.stroke();
      sctx.globalAlpha = 1;
      screenTex.needsUpdate = true;
    };
    drawScreen(1);

    // ---------- kaki & sepatu ----------
    const legMat = glossy(C.bodyDeep);
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 8, 16), legMat);
      leg.position.set(side * 0.3, -SY - 0.12, 0);
      leg.castShadow = true;
      bob.add(leg);
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 32), glossy(C.olive));
      shoe.scale.set(1.15, 0.6, 1.5);
      shoe.position.set(side * 0.32, -SY - 0.38, 0.1);
      shoe.castShadow = true;
      bob.add(shoe);
      const sole = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 12, 40), matte(C.lime));
      sole.scale.set(1.15, 1.5, 1);
      sole.rotation.x = Math.PI / 2;
      sole.position.set(side * 0.32, -SY - 0.44, 0.1);
      bob.add(sole);
    }

    // ---------- bayangan lembut di bawah kaki (tekstur radial, tidak miring) ----------
    const floorY = -SY - 0.5;
    const sh = document.createElement("canvas");
    sh.width = sh.height = 128;
    const shctx = sh.getContext("2d")!;
    const grad = shctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(32,38,26,0.7)");
    grad.addColorStop(0.55, "rgba(32,38,26,0.18)");
    grad.addColorStop(1, "rgba(32,38,26,0)");
    shctx.fillStyle = grad;
    shctx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(sh);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.1),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = floorY + 0.01;
    mascot.add(floor);

    mascot.position.y = 0.35;
    bob.rotation.y = -0.25;

    // ---------- orbit komplikasi: gelembung kaca berisi ikon organ ----------
    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = 0.2;
    orbitGroup.rotation.x = 0.16;
    scene.add(orbitGroup);
    const R = 1.95;
    const bubbleGeo = new THREE.SphereGeometry(0.34, lowPower ? 28 : 48, lowPower ? 28 : 48);
    const iconTextures: THREE.Texture[] = [];
    const bubbles: { mesh: THREE.Mesh; holder: THREE.Group; icon: THREE.Sprite; label: string; baseY: number; phase: number; fade: number }[] = [];
    orbit.forEach((item, i) => {
      const a = (i / orbit.length) * Math.PI * 2;
      const holder = new THREE.Group();
      const baseY = i % 2 === 0 ? 0.5 : -0.4;
      holder.position.set(Math.sin(a) * R, baseY, Math.cos(a) * R);
      orbitGroup.add(holder);
      const cv = document.createElement("canvas");
      cv.width = cv.height = 256;
      drawOrgan(item.kind, cv.getContext("2d")!);
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      iconTextures.push(tex);
      const icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      icon.scale.set(0.56, 0.56, 1);
      icon.renderOrder = 4;
      holder.add(icon);
      const glass = new THREE.Mesh(
        bubbleGeo,
        new THREE.MeshPhysicalMaterial({
          color: TINT[item.kind], transparent: true, opacity: 0.3, roughness: 0.06,
          clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false,
        })
      );
      glass.renderOrder = 2;
      holder.add(glass);
      const glint = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })
      );
      glint.position.set(-0.13, 0.17, 0.27);
      glint.scale.set(1, 0.6, 0.4);
      glint.renderOrder = 3;
      holder.add(glint);
      bubbles.push({ mesh: glass, holder, icon, label: item.label, baseY, phase: i * 1.1, fade: 1 });
    });

    // label melayang (HTML) untuk gelembung yang disorot/disentuh
    const tip = document.createElement("div");
    tip.className = "orbit-tip";
    tip.setAttribute("role", "status");
    host.appendChild(tip);
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let active = -1;
    const pick = (ev: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(bubbles.map((b) => b.mesh), false)[0];
      return hit ? bubbles.findIndex((b) => b.mesh === hit.object) : -1;
    };
    let interacted = false;
    let near = -1;
    let reactAt = -10;
    const setActive = (i: number) => {
      active = i;
      if (i >= 0) { interacted = true; reactAt = clock.elapsedTime; }
      tip.textContent = i >= 0 ? bubbles[i].label : "";
      tip.classList.toggle("show", i >= 0);
      host.classList.toggle("over-bubble", i >= 0);
    };
    let downAt: { x: number; y: number } | null = null;
    const sp = new THREE.Vector3();
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse" || downAt) return;
      setActive(pick(ev));
      // gelembung terdekat dari kursor (±110 px) ikut berdenyut sebagai isyarat bisa diklik
      const r = renderer.domElement.getBoundingClientRect();
      let best = -1, bestD = 110;
      bubbles.forEach((b, i) => {
        b.holder.getWorldPosition(sp).project(camera);
        const d = Math.hypot(r.left + ((sp.x + 1) / 2) * r.width - ev.clientX, r.top + ((1 - sp.y) / 2) * r.height - ev.clientY);
        if (d < bestD && b.fade > 0.5) { best = i; bestD = d; }
      });
      near = best;
    };
    const onDown = (ev: PointerEvent) => { downAt = { x: ev.clientX, y: ev.clientY }; };
    const onUp = (ev: PointerEvent) => {
      if (downAt && Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) < 6) {
        const i = pick(ev);
        setActive(i === active && ev.pointerType !== "mouse" ? -1 : i);
      }
      downAt = null;
    };
    const onLeave = () => { near = -1; if (!downAt) setActive(-1); };
    const cvs = renderer.domElement;
    cvs.addEventListener("pointermove", onMove);
    cvs.addEventListener("pointerdown", onDown);
    cvs.addEventListener("pointerup", onUp);
    cvs.addEventListener("pointerleave", onLeave);
    const tmp = new THREE.Vector3();
    const wp = new THREE.Vector3();
    const mascotCenter = new THREE.Vector3(0, 0.1, 0);

    // ---------- kontrol putar ----------
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.15, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.9;
    controls.minPolarAngle = Math.PI * 0.3;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 1.6;
    let resumeTimer: number | undefined;
    controls.addEventListener("start", () => {
      controls.autoRotate = false;
      host.classList.add("dragging");
      window.clearTimeout(resumeTimer);
    });
    controls.addEventListener("end", () => {
      host.classList.remove("dragging");
      if (!reduce) resumeTimer = window.setTimeout(() => (controls.autoRotate = true), 2500);
    });

    // ---------- ukuran ----------
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // jarak kamera menyesuaikan lebar agar orbit tidak terpotong di layar sempit
      const need = orbit.length ? 2.45 : 1.6;
      const dist = Math.max(orbit.length ? 8.4 : 6.9, need / (Math.tan(THREE.MathUtils.degToRad(16)) * camera.aspect));
      camera.position.sub(controls.target).setLength(dist).add(controls.target);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // ---------- animasi ----------
    const clock = new THREE.Clock();
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);

    let frames = 0, slow = 0, lastT = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = clock.getElapsedTime();
      // jaga kelancaran di HP menengah: bila rata-rata < ~35 fps, turunkan pixel ratio ke 1
      const dt = t - lastT; lastT = t;
      if (frames < 240 && pixelRatio > 1) {
        frames++; if (dt > 0.028) slow++;
        if (frames === 120 && slow > 60) { pixelRatio = 1; renderer.setPixelRatio(1); resize(); }
      }
      if (!reduce) {
        bob.position.y = Math.sin(t * 2) * 0.09;
        const k = 1 - (bob.position.y + 0.09) * 1.6;
        floor.scale.set(0.85 + 0.15 * k, 1, 0.85 + 0.15 * k);
        floor.material.opacity = 0.55 + 0.25 * k;
        // lambaian: 3 kali, lalu jeda
        const w = t % 3.2;
        leftArm.rotation.z = w < 1.4 ? Math.sin(w * Math.PI * 2.2) * 0.45 : 0;
        // bernapas ringan
        const br = Math.sin(t * 1.7);
        bob.scale.set(1 + br * 0.012, 1 + br * 0.02, 1 + br * 0.012);
        // kedip berkala (kadang dua kali)
        const b = t % 4.2;
        const blink = b > 4.05 || (Math.floor(t / 4.2) % 3 === 1 && b > 3.75 && b < 3.88);
        device.rotation.z = -0.12 + Math.sin(t * 1.6) * 0.08;
        // reaksi saat gelembung diklik/disorot: menoleh ke gelembung + mata membesar (terkejut)
        const reacting = active >= 0 || t - reactAt < 1.2;
        let face = -0.25 + Math.sin(t * 0.6) * 0.12;
        if (active >= 0) {
          bubbles[active].holder.getWorldPosition(wp);
          face = THREE.MathUtils.clamp(Math.atan2(wp.x, wp.z), -1.1, 1.1);
        }
        bob.rotation.y = THREE.MathUtils.lerp(bob.rotation.y, face, 0.08);
        const eyeS = reacting ? 1.14 : 1;
        eyes.scale.set(1, blink ? 0.12 : eyeS, 1);
        eyes.position.y = blink ? eyeY * (1 - 0.12) : eyeY * (1 - eyeS);
        smile.scale.setScalar(THREE.MathUtils.lerp(smile.scale.x, reacting ? 1.25 : 1, 0.1));
        drawScreen((t * 0.6) % 1);
        orbitGroup.rotation.y = t * 0.22;
        bubbles.forEach((b) => (b.holder.position.y = b.baseY + Math.sin(t * 1.4 + b.phase) * 0.07));
      }
      const dm = mascotCenter.distanceTo(camera.position);
      bubbles.forEach((b, i) => {
        // denyut halus: semua gelembung "bernapas", dan satu per satu berdenyut lebih kuat
        // sebagai petunjuk bahwa gelembung bisa disentuh (berhenti setelah pengguna berinteraksi)
        let target = i === active ? 1.22 : 1;
        if (i === near && i !== active && !reduce) target += 0.07 + Math.sin(clock.elapsedTime * 7) * 0.04;
        if (!reduce && i !== active) {
          const t2 = clock.elapsedTime;
          target += Math.sin(t2 * 2 + b.phase) * 0.025;
          if (!interacted) {
            const slot = (t2 % (2.2 * bubbles.length)) / 2.2;
            if (Math.floor(slot) === i) target += Math.sin((slot % 1) * Math.PI) * 0.14;
          }
        }
        const s = THREE.MathUtils.lerp(b.holder.scale.x, target, 0.18);
        b.holder.scale.setScalar(s);
        // memudar saat melintas tepat di depan maskot agar wajahnya tidak tertutup
        b.holder.getWorldPosition(wp);
        const inFront = wp.distanceTo(camera.position) < dm && Math.abs(wp.clone().project(camera).x) < 0.3;
        b.fade = THREE.MathUtils.lerp(b.fade, inFront && i !== active ? 0.15 : 1, 0.12);
        (b.mesh.material as THREE.MeshPhysicalMaterial).opacity = 0.3 * b.fade;
        (b.icon.material as THREE.SpriteMaterial).opacity = b.fade;
      });
      if (active >= 0) {
        bubbles[active].holder.getWorldPosition(tmp).project(camera);
        tip.style.left = `${((tmp.x + 1) / 2) * host.clientWidth}px`;
        tip.style.top = `${((1 - tmp.y) / 2) * host.clientHeight - 46}px`;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resumeTimer);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      screenTex.dispose();
      shadowTex.dispose();
      iconTextures.forEach((tx) => tx.dispose());
      cvs.removeEventListener("pointermove", onMove);
      cvs.removeEventListener("pointerdown", onDown);
      cvs.removeEventListener("pointerup", onUp);
      cvs.removeEventListener("pointerleave", onLeave);
      tip.remove();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orbitKey]);

  if (fallback) return <Mascot size={300} />;

  return (
    <div
      ref={hostRef}
      className="mascot3d"
      style={{ height }}
      role="img"
      aria-label={
        "Maskot tetes darah 3D yang bisa diputar, melambai sambil memegang alat cek gula darah" +
        (orbit.length ? ", dikelilingi organ yang dapat terdampak diabetes: " + orbit.map((o) => o.label).join("; ") : "")
      }
    />
  );
}
