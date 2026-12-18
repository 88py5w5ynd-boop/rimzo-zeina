/* زينة — مشهد علبة الهدية ثلاثي الأبعاد (three.js) */
import * as THREE from '../vendor/three.module.min.js';

const card = document.getElementById('sceneCard');
const canvas = document.getElementById('giftScene');

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}
function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

if (card && canvas) {
  if (!hasWebGL()) {
    card.classList.add('no-webgl');
  } else {
    boot();
  }
}

function boot() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = window.matchMedia('(max-width: 700px)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isSmall, alpha: true, powerPreference: 'low-power' });
  } catch (e) {
    card.classList.add('no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.35 : 1.75));
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 1.55, 6.3);

  scene.add(new THREE.HemisphereLight(0xfff2d8, 0x2a1226, 1.05));
  const key = new THREE.DirectionalLight(0xffe6bd, 1.55);
  key.position.set(3.2, 5.4, 3.6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9a6ff, 0.55);
  rim.position.set(-4, 2.2, -2.5);
  scene.add(rim);
  const inner = new THREE.PointLight(0xffc98a, 0, 6, 2);
  inner.position.set(0, 0.4, 0);
  scene.add(inner);

  const gift = new THREE.Group();
  gift.position.y = -0.35;
  scene.add(gift);

  const matBox = new THREE.MeshStandardMaterial({ color: 0x4b2142, roughness: 0.52, metalness: 0.14 });
  const matLid = new THREE.MeshStandardMaterial({ color: 0x5a2750, roughness: 0.48, metalness: 0.16 });
  const matRibbon = new THREE.MeshStandardMaterial({ color: 0xb98a2e, roughness: 0.3, metalness: 0.72 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 2.2), matBox);
  body.position.y = 0;
  gift.add(body);

  const innerBox = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 1.9), new THREE.MeshStandardMaterial({ color: 0x2a1226, roughness: 0.9 }));
  innerBox.position.y = 0.2;
  gift.add(innerBox);

  // شرايط الجسم
  const bodyRibbons = new THREE.Group();
  const rMatA = matRibbon.clone(); rMatA.transparent = true;
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.54, 2.24), rMatA);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.54, 0.3), rMatA);
  bodyRibbons.add(r1, r2);
  gift.add(bodyRibbons);

  // الغطا
  const lidGroup = new THREE.Group();
  lidGroup.position.y = 0.95;
  gift.add(lidGroup);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.38, 2.38), matLid);
  lidGroup.add(lid);
  const lMatA = matRibbon.clone(); lMatA.transparent = true;
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 2.42), lMatA);
  const l2 = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.42, 0.3), lMatA);
  lidGroup.add(l1, l2);

  // الفيونكة
  const bow = new THREE.Group();
  bow.position.y = 0.26;
  const loopGeo = new THREE.TorusGeometry(0.27, 0.075, isSmall ? 6 : 8, isSmall ? 14 : 20, Math.PI * 1.35);
  const loopA = new THREE.Mesh(loopGeo, matRibbon);
  loopA.position.x = -0.24;
  loopA.rotation.z = -0.35;
  const loopB = new THREE.Mesh(loopGeo, matRibbon);
  loopB.position.x = 0.24;
  loopB.rotation.z = Math.PI + 0.35;
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.115, isSmall ? 10 : 14, isSmall ? 8 : 12), matRibbon);
  const tailA = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.5, 0.03), matRibbon);
  tailA.position.set(-0.12, -0.32, 0.02); tailA.rotation.z = 0.4;
  const tailB = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.5, 0.03), matRibbon);
  tailB.position.set(0.12, -0.32, 0.02); tailB.rotation.z = -0.4;
  bow.add(loopA, loopB, knot, tailA, tailB);
  lidGroup.add(bow);

  // الحاجات اللي جوه العلبة
  const contents = new THREE.Group();
  gift.add(contents);
  const palette = [0xe3c77e, 0xfaf5ec, 0xc2543a, 0x0f6b5f, 0xb98a2e];
  const items = [];
  let idx = 0;
  for (let x = -1; x <= 1; x++) {
    for (let z = -1; z <= 1; z++) {
      const isBall = idx % 2 === 0;
      const geo = isBall ? new THREE.SphereGeometry(0.17, isSmall ? 9 : 12, isSmall ? 7 : 10) : new THREE.BoxGeometry(0.28, 0.28, 0.28);
      const mat = new THREE.MeshStandardMaterial({ color: palette[idx % palette.length], roughness: 0.45, metalness: 0.18 });
      const m = new THREE.Mesh(geo, mat);
      m.userData.base = new THREE.Vector3(x * 0.55, -0.5, z * 0.55);
      m.position.copy(m.userData.base);
      m.userData.phase = idx * 0.6;
      contents.add(m);
      items.push(m);
      idx++;
    }
  }

  // بريق
  const sparkGeo = new THREE.BufferGeometry();
  const N = isSmall ? 40 : 110;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 1.6 + Math.random() * 1.9;
    const a = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.3) * 2.6;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = Math.sin(a) * r;
  }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sparkMat = new THREE.PointsMaterial({ color: 0xf3e3b8, size: 0.055, transparent: true, opacity: 0.5, depthWrite: false });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  scene.add(sparks);

  // ظل وهمي
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, isSmall ? 20 : 32),
    new THREE.MeshBasicMaterial({ color: 0x1a0a18, transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.95;
  shadow.scale.set(1, 0.62, 1);
  scene.add(shadow);

  const bar = document.getElementById('sceneBar');
  const pointer = { x: 0, y: 0 };
  let target = 0, p = 0, visible = true, raf = null, last = performance.now();

  function resize() {
    const w = card.clientWidth || 320;
    const h = card.clientHeight || 380;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(card);
  else window.addEventListener('resize', resize);

  function progressTarget() {
    const vh = window.innerHeight || 800;
    return clamp01(window.scrollY / (vh * 0.62));
  }

  function apply(t) {
    lidGroup.position.y = 0.95 + p * 1.0;
    lidGroup.position.x = p * 0.2;
    lidGroup.rotation.z = p * 0.13;
    lidGroup.rotation.x = -p * 0.1;
    rMatA.opacity = clamp01(1 - p * 1.5);
    lMatA.opacity = clamp01(1 - p * 1.5);
    bodyRibbons.position.x = -p * 1.7;
    bodyRibbons.rotation.z = p * 0.9;
    inner.intensity = p * 2.1;
    items.forEach(function (m, i) {
      m.position.y = m.userData.base.y + p * (1.55 + i * 0.045) + Math.sin(t * 1.1 + m.userData.phase) * 0.05 * p;
      m.position.x = m.userData.base.x * (1 + p * 0.95);
      m.position.z = m.userData.base.z * (1 + p * 0.95);
      m.rotation.y = t * (0.35 + i * 0.02);
      m.rotation.x = Math.sin(t * 0.5 + i) * 0.4 * p;
    });
    gift.rotation.y = Math.sin(t * 0.32) * 0.1 + pointer.x * 0.3;
    gift.rotation.x = pointer.y * 0.08;
    gift.position.y = -0.35 + Math.sin(t * 0.8) * 0.035;
    sparks.rotation.y = t * 0.06;
    sparkMat.opacity = 0.16 + p * 0.5;
    camera.position.z = 7.0 - p * 0.12;
    camera.position.y = 1.55 + p * 0.6;
    camera.lookAt(0, 0.35 + p * 0.35, 0);
    if (bar) bar.style.width = Math.round(p * 100) + '%';
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    target = progressTarget();
    p += (target - p) * Math.min(1, dt * 7);
    apply(now / 1000);
    renderer.render(scene, camera);
    if (!card.dataset.ready) { card.dataset.ready = '1'; card.classList.remove('no-webgl'); }
  }

  card.addEventListener('pointermove', function (e) {
    const r = card.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });
  card.addEventListener('pointerleave', function () { pointer.x = 0; pointer.y = 0; });

  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !raf && !reduce && !renderer.getContext().isContextLost()) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!visible && raf) { cancelAnimationFrame(raf); raf = null; }
    }, { threshold: 0.05 }).observe(card);
  }

  if (reduce) {
    p = 0.55;
    apply(0);
    renderer.render(scene, camera);
    card.dataset.ready = '1';
    if (bar) bar.style.width = '55%';
  } else {
    raf = requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    else if (visible && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    card.classList.add('no-webgl');
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  });
}
