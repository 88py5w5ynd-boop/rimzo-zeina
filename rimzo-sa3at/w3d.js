/* w3d — مجسّم ساعة حقيقي بالـ WebGL: يتفكك ويركب مع السكرول، ويلف مع الماوس.
   ثلاثي الأبعاد للساعة نفسها فقط (كيس، بيزل، مينا، عقارب، تاج، سوار) — مش أشكال مجردة. */
import * as THREE from './three.min.js';

const canvas = document.getElementById('w3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 900px)').matches;

function envTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#ffffff');
  grd.addColorStop(0.42, '#9c9c9c');
  grd.addColorStop(0.56, '#3a3a3e');
  grd.addColorStop(1, '#08080a');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 256);
  // بقعة ضوء علوية عشان الانعكاس على المعدن
  const r = g.createRadialGradient(170, 60, 4, 170, 60, 120);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 512, 200);
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function dialTexture() {
  const s = 512, c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  g.fillStyle = '#101116'; g.beginPath(); g.arc(s/2, s/2, s/2, 0, Math.PI*2); g.fill();
  // خطوط دقيقة (مشغولة بالمعدن)
  g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1;
  for (let i = 0; i < 240; i++) {
    const a = i / 240 * Math.PI * 2;
    g.beginPath();
    g.moveTo(s/2 + Math.cos(a)*40, s/2 + Math.sin(a)*40);
    g.lineTo(s/2 + Math.cos(a)*(s/2 - 6), s/2 + Math.sin(a)*(s/2 - 6));
    g.stroke();
  }
  g.strokeStyle = 'rgba(192,138,78,.85)';
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2 - Math.PI/2;
    const len = i % 5 === 0 ? 26 : 12;
    g.lineWidth = i % 5 === 0 ? 4 : 1.6;
    g.beginPath();
    g.moveTo(s/2 + Math.cos(a)*(s/2 - 16), s/2 + Math.sin(a)*(s/2 - 16));
    g.lineTo(s/2 + Math.cos(a)*(s/2 - 16 - len), s/2 + Math.sin(a)*(s/2 - 16 - len));
    g.stroke();
  }
  g.fillStyle = 'rgba(232,228,220,.9)';
  g.font = '600 22px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('S A 3 A', s/2, s/2 - 92);
  g.font = '400 13px Georgia, serif';
  g.fillStyle = 'rgba(232,228,220,.45)';
  g.fillText('AUTOMATIC', s/2, s/2 + 118);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.center.set(0.5, 0.5);
  t.rotation = Math.PI / 2;
  return t;
}

export function boot() {
  if (!canvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { document.body.classList.add('no-3d'); return; }
  if (!renderer.getContext()) { document.body.classList.add('no-3d'); return; }

  const scene = new THREE.Scene();
  scene.environment = envTexture();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0.35, 6.4);
  camera.lookAt(0, 0, 0);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x14141a, 0.7);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff4e2, 4.6); key.position.set(4.5, 6, 5); scene.add(key);
  const spec = new THREE.PointLight(0xffffff, 14, 14, 2); spec.position.set(-1.6, 2.2, 4.6); scene.add(spec);
  const rim = new THREE.DirectionalLight(0x9fb6ff, 1.2); rim.position.set(-5, 1.5, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.7); fill.position.set(-2, -3, 3); scene.add(fill);

  const steel = new THREE.MeshStandardMaterial({ color: 0xb9bfc6, metalness: 1, roughness: 0.24 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b2d31, metalness: 0.9, roughness: 0.42 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc08a4e, metalness: 1, roughness: 0.28 });
  const dialMat = new THREE.MeshStandardMaterial({ map: dialTexture(), color: 0x777777, metalness: 0.08, roughness: 0.86, envMapIntensity: 0.18 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.06,
    transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide });
  const back = new THREE.MeshStandardMaterial({ color: 0x8f959c, metalness: 1, roughness: 0.4 });

  const watch = new THREE.Group();
  scene.add(watch);
  const parts = [];
  const add = (mesh, to, from, rotTo, rotFrom) => {
    mesh.position.copy(from); mesh.rotation.set(rotFrom[0], rotFrom[1], rotFrom[2]);
    watch.add(mesh);
    parts.push({ mesh, to, from, rotTo, rotFrom });
    return mesh;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // الكيس
  const caseG = new THREE.CylinderGeometry(1.34, 1.3, 0.34, 64, 1, true);
  caseG.rotateX(Math.PI / 2);
  const caseMesh = new THREE.Mesh(caseG, steel);
  add(caseMesh, V(0,0,0), V(0, -2.6, -1.6), [0,0,0], [-0.9, 0.5, 0.4]);

  // البيزل
  const bezelG = new THREE.TorusGeometry(1.31, 0.115, 20, 72);
  const bezel = new THREE.Mesh(bezelG, steel);
  add(bezel, V(0,0,0.22), V(0, 2.9, 0.4), [0,0,0], [1.1, -0.6, 0]);

  // المينا
  const dialG = new THREE.CylinderGeometry(1.16, 1.16, 0.04, 64);
  dialG.rotateX(Math.PI / 2);
  const dial = new THREE.Mesh(dialG, dialMat);
  add(dial, V(0,0,0.11), V(-3.1, 0.9, 1.4), [0,0,0], [0.2, 1.4, 0.8]);

  // ظهر الساعة
  const backG = new THREE.CylinderGeometry(1.2, 1.2, 0.06, 64);
  backG.rotateX(Math.PI / 2);
  const backMesh = new THREE.Mesh(backG, back);
  add(backMesh, V(0,0,-0.16), V(3.0, -1.2, -1.2), [0,0,0], [-0.6, -1.2, 0.3]);

  // العقارب
  const hourG = new THREE.BoxGeometry(0.1, 0.64, 0.035);
  hourG.translate(0, 0.31, 0);
  const hourHand = new THREE.Mesh(hourG, gold);
  hourHand.rotation.z = -1.05;
  add(hourHand, V(0,0,0.2), V(0, 2.1, 2.2), [-1.05,0,0], [-1.4, 0.6, 0]);

  const minG = new THREE.BoxGeometry(0.055, 0.92, 0.03);
  minG.translate(0, 0.46, 0);
  const minHand = new THREE.Mesh(minG, gold);
  minHand.rotation.z = 0.6;
  add(minHand, V(0,0,0.235), V(2.2, 1.6, 2.4), [0.6,0,0], [0.9, -0.5, 0]);

  const secG = new THREE.BoxGeometry(0.02, 1.0, 0.02);
  secG.translate(0, 0.5, 0);
  const secHand = new THREE.Mesh(secG, new THREE.MeshStandardMaterial({ color: 0xd9b382, metalness: 1, roughness: 0.2 }));
  secHand.rotation.z = 2.1;
  add(secHand, V(0,0,0.27), V(-2.4, 2.4, 1.8), [2.1,0,0], [1.6, 0.9, 0]);

  const capG = new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20);
  capG.rotateX(Math.PI / 2);
  add(new THREE.Mesh(capG, gold), V(0,0,0.3), V(0.4, 3.1, 1.2), [0,0,0], [0.8,0,0]);

  // الزجاج
  const glassG = new THREE.CylinderGeometry(1.18, 1.18, 0.02, 64);
  glassG.rotateX(Math.PI / 2);
  add(new THREE.Mesh(glassG, glass), V(0,0,0.34), V(0, -3.2, 1.9), [0,0,0], [0.7, -0.4, 0]);

  // التاج
  const crownG = new THREE.CylinderGeometry(0.14, 0.14, 0.2, 24);
  crownG.rotateZ(Math.PI / 2);
  add(new THREE.Mesh(crownG, steel), V(1.4, 0, 0), V(3.4, 0.2, 0), [0,0,0], [0, 1.2, 0]);

  // أذني السوار — ملتصقة بالكيس من غير فراغ
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const lugG = new THREE.BoxGeometry(0.2, 0.46, 0.3);
      const lug = new THREE.Mesh(lugG, steel);
      add(lug, V(sx * 0.58, sy * 1.24, 0), V(sx * 2.6, sy * 3.0, 0.8), [0, 0, sx * sy * 0.14], [0.5*sy, 0.6*sx, 0]);
    }
  }

  // السوار: حلقات على محورين
  const links = mobile ? 9 : 15;
  for (const dir of [-1, 1]) {
    const arm = new THREE.Group();
    watch.add(arm);
    // وصلة البداية: بتلزق في الأذنين والكيس
    const endG = new THREE.BoxGeometry(0.92, 0.2, 0.3);
    const endL = new THREE.Mesh(endG, steel);
    endL.position.set(0, dir * 1.3, -0.01);
    arm.add(endL);
    for (let i = 0; i < links; i++) {
      const w = 0.9 - i * 0.022;
      const g = new THREE.BoxGeometry(w, 0.092, 0.27 - i * 0.003);
      const m = new THREE.Mesh(g, i % 2 ? dark : steel);
      m.position.set(0, dir * (1.45 + i * 0.096), Math.sin(i * 0.16) * 0.1 - 0.02);
      m.rotation.x = Math.sin(i * 0.16) * 0.16;
      arm.add(m);
    }
    arm.position.set(0, 0, 0);
    parts.push({ mesh: arm, to: V(0,0,0), from: V(0, dir * 2.4, dir * 1.4), rotTo: [0,0,0], rotFrom: [dir*0.5, 0, 0] });
  }

  // حالة السكرول
  let p = 0, mx = 0, my = 0, tmx = 0, tmy = 0, spin = 0, running = true, sep = 0, sepT = 0;
  const ease = t => t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2;

  function separation() {
    const h = window.innerHeight, y = window.scrollY;
    return Math.min(1, Math.max(0, (y - h * 0.12) / (h * 1.05)));
  }

  addEventListener('scroll', () => { sepT = separation(); }, { passive: true });
  addEventListener('pointermove', e => {
    tmx = (e.clientX / innerWidth - 0.5) * 2;
    tmy = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.6 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / Math.max(1, r.height);
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  // توقف الرندر لو الكانفس مش ظاهر
  new IntersectionObserver(es => { running = es[0].isIntersecting; }, { threshold: 0.01 }).observe(canvas);

  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, clock.getDelta());
    if (!running) return;
    sep += (sepT - sep) * Math.min(1, dt * 4.2);
    mx += (tmx - mx) * Math.min(1, dt * 3.4);
    my += (tmy - my) * Math.min(1, dt * 3.4);
    const e = ease(p);
    for (const it of parts) {
      it.mesh.position.lerpVectors(it.from, it.to, e);
      if (sep > 0.001) {
        it.mesh.position.x += (it.from.x - it.to.x) * sep * 0.42;
        it.mesh.position.y += (it.from.y - it.to.y) * sep * 0.42;
        it.mesh.position.z += (it.from.z - it.to.z) * sep * 0.42;
      }
      it.mesh.rotation.x = it.rotFrom[0] + (it.rotTo[0] - it.rotFrom[0]) * e;
      it.mesh.rotation.y = it.rotFrom[1] + (it.rotTo[1] - it.rotFrom[1]) * e;
      it.mesh.rotation.z = it.rotFrom[2] + (it.rotTo[2] - it.rotFrom[2]) * e;
    }
    if (!reduce) spin += dt * 0.16;
    watch.rotation.y = -0.42 + e * 0.55 + sep * 1.15 + mx * 0.3 + Math.sin(spin) * 0.06;
    camera.position.z = 6.4 + (1 - e) * 3.4 + sep * 1.5;
    camera.lookAt(0, 0, 0);
    watch.rotation.x = -0.06 + my * 0.18;
    watch.position.y = Math.sin(spin * 0.8) * 0.035;
    // العقارب بتتحرك ببطء
    hourHand.rotation.z = -1.05 + spin * 0.02;
    minHand.rotation.z = 0.6 + spin * 0.12;
    secHand.rotation.z = 2.1 + spin * 0.9;
    renderer.render(scene, camera);
  }
  // الهيرو: الساعة بتتركّب لوحدها من أجزاء متناثرة أول ما الصفحة تفتح
  sepT = separation();
  const t0 = performance.now();
  (function assemble(t) {
    const k = Math.min(1, (t - t0) / 2400);
    p = 1 - Math.pow(1 - k, 3);
    if (k < 1) requestAnimationFrame(assemble);
  })(t0);
  frame();
  document.body.classList.add('has-3d');
}

boot();
