import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const AMBER = 0xf59e0b;
const LAND = 0xf2efe8;
const N_SECTIONS = 6;

// Map data (world units; x right, z down)
const V = [-24, -16, -8, 0, 8, 16, 24];
const HZ = [-24, -16, -8, 8, 16, 24];
const BRIDGES = [-8, 0, 8];
const MAJOR = { x: [0], z: [-8] };
const PARKS = [[-24, -16, -24, -16], [16, 24, 8, 16], [-8, 0, -16, -8]];
const riverZ = (x) => 1.8 * Math.sin(x * 0.16);
const RIVER_HALF = 2.2;
const HOME = new THREE.Vector3(-18.4, 0, 17.8);
const CLINIC = new THREE.Vector3(11.9, 0, -14);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const lerp = THREE.MathUtils.lerp;

function drawMapTexture(renderer) {
  const SC = 32;
  const CS = 2048;
  const tx = (x) => (x + 32) * SC;
  const tz = (z) => (z + 32) * SC;
  const cv = document.createElement('canvas');
  cv.width = CS;
  cv.height = CS;
  const g = cv.getContext('2d');
  g.fillStyle = '#f2efe8';
  g.fillRect(0, 0, CS, CS);
  g.fillStyle = '#ebe7dc';
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 7; j++) {
      const x0 = i === 0 ? -32 : V[i - 1];
      const x1 = i === 7 ? 32 : V[i];
      const z0 = j === 0 ? -32 : HZ[j - 1];
      const z1 = j === 6 ? 32 : HZ[j];
      g.fillRect(tx(x0 + 0.8), tz(z0 + 0.8), (x1 - x0 - 1.6) * SC, (z1 - z0 - 1.6) * SC);
    }
  }
  g.fillStyle = '#d6e0cf';
  for (const [x0, x1, z0, z1] of PARKS) g.fillRect(tx(x0 + 0.8), tz(z0 + 0.8), (x1 - x0 - 1.6) * SC, (z1 - z0 - 1.6) * SC);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const river = (w, col) => {
    g.strokeStyle = col;
    g.lineWidth = w * SC;
    g.beginPath();
    for (let x = -33; x <= 33; x += 0.5) g[x === -33 ? 'moveTo' : 'lineTo'](tx(x), tz(riverZ(x)));
    g.stroke();
  };
  river(RIVER_HALF * 2 + 0.5, '#a9c8e6');
  river(RIVER_HALF * 2, '#c4daf0');
  g.lineCap = 'butt';
  const road = (x1, z1, x2, z2, w, fill, casing) => {
    for (const [lw, col] of [[w + 0.22, casing], [w, fill]]) {
      g.strokeStyle = col;
      g.lineWidth = lw * SC;
      g.beginPath();
      g.moveTo(tx(x1), tz(z1));
      g.lineTo(tx(x2), tz(z2));
      g.stroke();
    }
  };
  for (const z of HZ) {
    const mj = MAJOR.z.includes(z);
    road(-32, z, 32, z, mj ? 1.5 : 1, mj ? '#fdeab9' : '#ffffff', mj ? '#e2c47a' : '#cfcbc0');
  }
  for (const x of V) {
    const mj = MAJOR.x.includes(x);
    const w = mj ? 1.5 : 1;
    const f = mj ? '#fdeab9' : '#ffffff';
    const c = mj ? '#e2c47a' : '#cfcbc0';
    if (BRIDGES.includes(x)) road(x, -32, x, 32, w, f, c);
    else {
      road(x, -32, x, -4.6, w, f, c);
      road(x, 4.6, x, 32, w, f, c);
    }
  }
  for (const x of BRIDGES) {
    g.strokeStyle = '#8f9ab0';
    g.lineWidth = 1.5 * SC;
    g.beginPath();
    g.moveTo(tx(x), tz(riverZ(x) - 3.2));
    g.lineTo(tx(x), tz(riverZ(x) + 3.2));
    g.stroke();
    g.strokeStyle = '#fff';
    g.lineWidth = 1.05 * SC;
    g.stroke();
  }
  g.textAlign = 'center';
  const txt = (s, x, z, rot = 0, col = '#8b93a7', f = 'bold 19px system-ui') => {
    g.save();
    g.translate(tx(x), tz(z));
    g.rotate(rot);
    g.fillStyle = col;
    g.font = f;
    g.fillText(s, 0, 6);
    g.restore();
  };
  txt('MARKET STREET', 12, -8);
  txt('STATION ROAD', -12, 8);
  txt('MILL LANE', 4, 16);
  txt('CENTRAL AVENUE', 0, -20, -Math.PI / 2);
  txt('CLINIC ROAD', 8, 20, -Math.PI / 2);
  txt('BRIDGE STREET', -8, 20, -Math.PI / 2);
  txt('HOME LANE', -16, -4, -Math.PI / 2);
  txt('Blue River', -20, riverZ(-20) + 0.2, Math.atan(1.8 * 0.16 * Math.cos(-20 * 0.16)), '#6f97c4', 'italic 22px system-ui');
  txt('Riverside Park', -20, -20, 0, '#7f9a80', 'italic 20px system-ui');
  txt('Old Park', 20, 12, 0, '#7f9a80', 'italic 20px system-ui');
  g.globalCompositeOperation = 'destination-in';
  const rg = g.createRadialGradient(CS / 2, CS / 2, CS * 0.33, CS / 2, CS / 2, CS * 0.5);
  rg.addColorStop(0, 'rgba(0,0,0,1)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, CS, CS);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export default function CityScene() {
  const wrapRef = useRef(null);
  const hudRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const hud = hudRef.current;
    const journey = document.getElementById('journey');
    if (!wrap || !journey) return undefined;

    const disposables = [];
    const track = (o) => { disposables.push(o); return o; };
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(LAND);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    wrap.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(LAND, 85, 190);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 400);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcfd6e6, 1.9));
    const sun = new THREE.DirectionalLight(0xfff4e0, 2.3);
    sun.position.set(-20, 32, 22);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 100 });
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    const M = (c, r = 0.8) => track(new THREE.MeshStandardMaterial({ color: c, roughness: r }));

    // Ground, map, shadows
    const mapTex = track(drawMapTexture(renderer));
    const base = new THREE.Mesh(track(new THREE.PlaneGeometry(500, 500)), track(new THREE.MeshBasicMaterial({ color: LAND })));
    base.rotation.x = -Math.PI / 2;
    base.position.y = -0.04;
    scene.add(base);
    const map = new THREE.Mesh(track(new THREE.PlaneGeometry(64, 64)), track(new THREE.MeshBasicMaterial({ map: mapTex, transparent: true, toneMapped: false })));
    map.rotation.x = -Math.PI / 2;
    map.position.y = -0.01;
    scene.add(map);
    const shade = new THREE.Mesh(track(new THREE.PlaneGeometry(64, 64)), track(new THREE.ShadowMaterial({ opacity: 0.2 })));
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.01;
    shade.receiveShadow = true;
    scene.add(shade);

    // Buildings (instanced), placed away from roads, river, parks and the two landmarks
    const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const segs = [];
    for (const z of HZ) segs.push(['h', z, MAJOR.z.includes(z) ? 0.75 : 0.5]);
    for (const x of V) segs.push(['v', x, MAJOR.x.includes(x) ? 0.75 : 0.5]);
    const placed = [];
    const list = [];
    const hit = (x, z, hx, hz) => {
      for (const [t, c, hw] of segs) {
        if (t === 'v' && Math.abs(x - c) < hx + hw + 0.3) return true;
        if (t === 'h' && Math.abs(z - c) < hz + hw + 0.3) return true;
      }
      if (Math.abs(z - riverZ(x)) < RIVER_HALF + hz + 1.4) return true;
      for (const [x0, x1, z0, z1] of PARKS) if (x > x0 - hx && x < x1 + hx && z > z0 - hz && z < z1 + hz) return true;
      for (const p of [HOME, CLINIC]) if (Math.abs(x - p.x) < hx + 3.6 && Math.abs(z - p.z) < hz + 3.6) return true;
      for (const q of placed) if (Math.abs(x - q[0]) < hx + q[2] + 0.15 && Math.abs(z - q[1]) < hz + q[3] + 0.15) return true;
      return false;
    };
    for (let n = 0; n < 2600 && list.length < 330; n++) {
      const x = (rnd() - 0.5) * 58;
      const z = (rnd() - 0.5) * 58;
      const hx = 0.45 + rnd() * 0.9;
      const hz = 0.45 + rnd() * 0.9;
      if (hit(x, z, hx, hz)) continue;
      let h = 0.5 + rnd() * 1.2;
      if (Math.hypot(x, z) < 16 && rnd() < 0.35) h += 1 + rnd() * 2.6;
      placed.push([x, z, hx, hz]);
      list.push([x, z, hx, hz, h]);
    }
    const tints = [0xffffff, 0xf4f6fb, 0xe6ebf5, 0xdbe3f1, 0xf1e9dc, 0xe9e2d6].map((c) => new THREE.Color(c));
    const bm = new THREE.InstancedMesh(track(new THREE.BoxGeometry(1, 1, 1)), M(0xffffff, 0.9), list.length);
    const mt = new THREE.Matrix4();
    list.forEach(([x, z, hx, hz, h], i) => {
      mt.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(hx * 2, h, hz * 2));
      bm.setMatrixAt(i, mt);
      bm.setColorAt(i, tints[Math.floor(rnd() * tints.length)]);
    });
    bm.castShadow = true;
    bm.receiveShadow = true;
    scene.add(bm);
    const trees = [];
    for (const [x0, x1, z0, z1] of PARKS) {
      for (let i = 0; i < 26; i++) trees.push([x0 + 1.2 + rnd() * (x1 - x0 - 2.4), z0 + 1.2 + rnd() * (z1 - z0 - 2.4), 0.35 + rnd() * 0.3]);
    }
    const tm = new THREE.InstancedMesh(track(new THREE.SphereGeometry(1, 12, 10)), M(0xa9bfa6, 0.9), trees.length);
    trees.forEach(([x, z, r], i) => {
      mt.compose(new THREE.Vector3(x, r + 0.25, z), new THREE.Quaternion(), new THREE.Vector3(r, r, r));
      tm.setMatrixAt(i, mt);
    });
    tm.castShadow = true;
    scene.add(tm);

    // Labels
    const labels = [];
    const lp = new THREE.Vector3();
    const label = (text, bg) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 128;
      const k = c.getContext('2d');
      k.fillStyle = bg;
      k.beginPath();
      k.roundRect(8, 16, 496, 84, 42);
      k.fill();
      k.fillStyle = '#fff';
      k.font = '800 52px system-ui';
      k.textAlign = 'center';
      k.fillText(text, 256, 74);
      const t = track(new THREE.CanvasTexture(c));
      t.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })));
      s.scale.set(4.4, 1.1, 1);
      s.renderOrder = 10;
      labels.push(s);
      return s;
    };

    // Home
    const home = new THREE.Group();
    home.position.copy(HOME);
    scene.add(home);
    const hb = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 1.3, 2.2)), M(0xffffff));
    hb.position.y = 0.65;
    hb.castShadow = true;
    home.add(hb);
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(1.9, 1.1, 4)), M(AMBER));
    roof.position.y = 1.85;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    home.add(roof);
    const hl = label('Home', '#2b2b33');
    hl.position.y = 3.6;
    home.add(hl);

    // Clinic
    const clinic = new THREE.Group();
    clinic.position.copy(CLINIC);
    scene.add(clinic);
    const cb = new THREE.Mesh(track(new THREE.BoxGeometry(4, 3, 4)), M(AMBER, 0.6));
    cb.position.y = 1.5;
    cb.castShadow = true;
    clinic.add(cb);
    const wm = M(0xffffff, 0.5);
    [[0.1, 1.1, 0.32], [0.1, 0.32, 1.1]].forEach(([w, h, d]) => {
      const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), wm);
      m.position.set(-2.03, 2.1, 0);
      clinic.add(m);
    });
    const door = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 1.2, 0.9)), M(0xfff3d1));
    door.position.set(-2.03, 0.6, 0);
    clinic.add(door);
    const cl = label('ABC Clinic', '#f59e0b');
    cl.position.y = 4.8;
    clinic.add(cl);
    const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 24, 24)), M(0x18181b, 0.3));
    beacon.position.set(0, 3.5, 0);
    clinic.add(beacon);

    // Route from home, across the river, to the clinic
    const pts = [[-16, 16], [-8, 16], [-8, 8], [8, 8], [8, -14]].map(([x, z]) => new THREE.Vector3(x, 0.14, z));
    const path = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    const SEG = 400;
    const tube = track(new THREE.TubeGeometry(path, SEG, 0.13, 6, false));
    scene.add(new THREE.Mesh(tube, M(AMBER, 0.4)));
    tube.setDrawRange(0, 0);
    const idxPer = tube.index.count / SEG;

    // Riya and the queue
    const riya = new THREE.Group();
    const meMat = M(0x1f2937, 0.4);
    const bd = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.24, 0.5, 8, 20)), meMat);
    bd.position.y = 0.5;
    bd.castShadow = true;
    const hd = new THREE.Mesh(track(new THREE.SphereGeometry(0.23, 24, 24)), meMat);
    hd.position.y = 1.15;
    hd.castShadow = true;
    const ringMat = track(new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, side: THREE.DoubleSide }));
    const ring = new THREE.Mesh(track(new THREE.RingGeometry(0.45, 0.58, 40)), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    riya.add(bd, hd, ring);
    scene.add(riya);

    const people = [];
    const pMat = M(0x7f93c4);
    const pBody = track(new THREE.CapsuleGeometry(0.2, 0.4, 8, 16));
    const pHead = track(new THREE.SphereGeometry(0.19, 20, 20));
    for (let i = 0; i < 7; i++) {
      const p = new THREE.Group();
      const b = new THREE.Mesh(pBody, pMat);
      b.position.y = 0.42;
      b.castShadow = true;
      const h = new THREE.Mesh(pHead, pMat);
      h.position.y = 0.98;
      h.castShadow = true;
      p.add(b, h);
      p.userData.base = new THREE.Vector3(9.15, 0.03, -13.6 + i * 0.62);
      scene.add(p);
      people.push(p);
    }

    // Camera keyframes: focus, distance, azimuth, elevation
    const kf = [
      { f: new THREE.Vector3(0, 0, 0), d: 66, az: 32, el: 44 },
      { f: new THREE.Vector3(-16, 0.5, 15), d: 17, az: 22, el: 48 },
      { f: new THREE.Vector3(9.5, 0.3, -11.5), d: 17, az: -38, el: 48 },
      { f: null, d: 15, az: 28, el: 50 },
      { f: new THREE.Vector3(9.5, 0.4, -13.5), d: 11.5, az: -38, el: 54 },
      { f: new THREE.Vector3(0, 0, 0), d: 70, az: 58, el: 46 }
    ];
    const xo = [-0.22, 0.22, -0.22, 0.22, -0.22, 0];

    const progress = () => clamp(window.scrollY / Math.max(1, journey.offsetHeight - window.innerHeight), 0, 1);
    let cur = progress() * (N_SECTIONS - 1);
    let W = 1;
    let H = 1;
    let narrow = false;
    const size = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setSize(W, H);
      camera.aspect = W / H;
      narrow = W <= 800;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', size);
    size();

    const P = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    renderer.setAnimationLoop((ms) => {
      const t = ms / 1000;
      cur = lerp(cur, progress() * (N_SECTIONS - 1), 0.08);

      const walk = ease(clamp((cur - 2.2) / 1.5, 0, 1));
      path.getPointAt(walk, P);
      riya.position.copy(P);
      riya.position.y = 0.03 + (walk <= 0 || walk >= 1 ? 0 : Math.abs(Math.sin(t * 9)) * 0.07);
      const pulse = (t % 1.4) / 1.4;
      ring.scale.setScalar(1 + pulse * 0.6);
      ringMat.opacity = 0.9 - pulse * 0.9;
      tube.setDrawRange(0, Math.floor(walk * SEG) * idxPer);

      const served = clamp((cur - 1.2) / 2.1, 0, 1) * 7;
      people.forEach((p, i) => {
        const k = clamp(served - i, 0, 1);
        p.visible = k < 1;
        p.position.copy(p.userData.base);
        p.position.x += k * 1.4;
        p.scale.setScalar(1 - k * 0.6);
        p.position.y += Math.abs(Math.sin(t * 2 + i)) * 0.03;
      });
      beacon.position.y = 3.5 + Math.sin(t * 2) * 0.14;

      const ahead = Math.max(0, 7 - Math.floor(served + 0.0001));
      let text;
      if (cur < 1.05) text = 'QueLess · live queue';
      else if (cur > 4.6) text = 'Served · <b>no time wasted</b>';
      else if (ahead > 0) text = `Token <b>#47</b> · ${ahead} ahead · ~${ahead * 5 + 5} min`;
      else text = 'Token <b>#47</b> · <b>your turn</b>';
      if (hud.innerHTML !== text) hud.innerHTML = text;
      hud.classList.toggle('top', cur > 4.6);
      hud.style.opacity = window.scrollY > journey.offsetHeight - window.innerHeight * 0.4 ? 0 : 1;

      const i = Math.min(Math.floor(cur), N_SECTIONS - 2);
      const f = ease(clamp(cur - i, 0, 1));
      const a = kf[i];
      const b = kf[i + 1];
      tmp.lerpVectors(a.f || P, b.f || P, f);
      const dist = lerp(a.d, b.d, f) * (narrow ? 1.3 : 1);
      const az = THREE.MathUtils.degToRad(lerp(a.az, b.az, f) + Math.sin(t * 0.3) * 3);
      const el = THREE.MathUtils.degToRad(lerp(a.el, b.el, f));
      camera.position.set(tmp.x + dist * Math.cos(el) * Math.sin(az), tmp.y + dist * Math.sin(el), tmp.z + dist * Math.cos(el) * Math.cos(az));
      camera.lookAt(tmp);
      if (narrow) camera.setViewOffset(W, H, 0, H * (cur > 4.6 ? 0.14 : 0.22), W, H);
      else camera.setViewOffset(W, H, W * lerp(xo[i], xo[i + 1], f), H * (cur > 4 ? lerp(0, 0.2, clamp(cur - 4, 0, 1)) : 0), W, H);

      for (const l of labels) {
        l.getWorldPosition(lp);
        const k = clamp(camera.position.distanceTo(lp) * 0.028, 0.8, 2.1);
        l.scale.set(4 * k, k, 1);
      }
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', size);
      disposables.forEach((d) => d.dispose && d.dispose());
      bm.dispose();
      tm.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="city-layer" ref={wrapRef} aria-hidden="true">
      <div className="city-hud" ref={hudRef} />
    </div>
  );
}
