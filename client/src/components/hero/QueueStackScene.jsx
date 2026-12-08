import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const W = 3.2;
const H = 1.9;

function readColors() {
  const css = getComputedStyle(document.documentElement);
  const get = (name) => css.getPropertyValue(name).trim();
  return { brand: get('--brand'), soft: get('--brand-soft'), surface: get('--surface'), text: get('--text'), onBrand: get('--on-brand') };
}

function roundedShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function labelTexture(title, big, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color;
  ctx.font = '600 42px Inter, system-ui, sans-serif';
  ctx.fillText(title, 44, 78);
  if (big) {
    ctx.font = '800 170px Inter, system-ui, sans-serif';
    ctx.fillText(big, 40, 300);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Card({ position, tilt, color, ink, title, big }) {
  const geometry = useMemo(() => new THREE.ExtrudeGeometry(roundedShape(W, H, 0.22), { depth: 0.1, bevelEnabled: false }), []);
  const texture = useMemo(() => labelTexture(title, big, ink), [title, big, ink]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={position} rotation={[0, 0, tilt]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.11]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

function Stack({ colors, pointer }) {
  const group = useRef();
  const width = useThree((state) => state.viewport.width);
  const scale = Math.min(1, width / 4.8);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const g = group.current;
    g.position.y = Math.sin(t * 1.1) * 0.08;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, -0.3 + Math.sin(t * 0.5) * 0.12 + pointer.current.x * 0.3, 0.05);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.05 - pointer.current.y * 0.18, 0.05);
  });
  return (
    <group ref={group} scale={scale}>
      <Card position={[0.45, 0.85, -0.9]} tilt={-0.12} color={colors.soft} ink={colors.text} title="About 35 min" />
      <Card position={[0.05, 0.2, 0]} tilt={-0.03} color={colors.surface} ink={colors.text} title="Now serving #39" />
      <Card position={[-0.4, -0.65, 0.9]} tilt={0.09} color={colors.brand} ink={colors.onBrand} title="Your token" big="#47" />
    </group>
  );
}

export default function QueueStackScene() {
  const [colors, setColors] = useState(readColors);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const observer = new MutationObserver(() => setColors(readColors()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const move = (e) => {
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -((e.clientY / window.innerHeight) * 2 - 1) };
    };
    window.addEventListener('pointermove', move);
    return () => {
      observer.disconnect();
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <Canvas flat camera={{ position: [0, 0, 7], fov: 40 }} dpr={[1, 2]} aria-label="Floating queue token cards" role="img">
      <ambientLight intensity={2.2} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
      <Stack colors={colors} pointer={pointer} />
    </Canvas>
  );
}
