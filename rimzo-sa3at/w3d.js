/* w3d v3 — كرونوغراف بكيس وسادة: ٣ عدادات فرعية، زرارين، سوار جلد مخيط.
   كل اتجاه ثابت متحطوط على الـgeometry نفسها لأن حلقة الأنيميشن بتكتب mesh.rotation كل فريم. */
import * as THREE from './three.min.js';

const canvas = document.getElementById('w3d');
if (canvas) boot();

function boot() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { document.body.classList.add('no-3d'); return; }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 120);
  camera.position.set(0, 0.1, 7.8);

  /* استوديو: بيئة + ٣ مصادر */
  const env = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    const lg = g.createLinearGradient(0, 0, 0, 512);
    lg.addColorStop(0, '#fffaf0'); lg.addColorStop(.28, '#d8cfbe');
    lg.addColorStop(.46, '#8f8779'); lg.addColorStop(.505, '#fffdf7');
    lg.addColorStop(.53, '#2b2823'); lg.addColorStop(.78, '#12100e'); lg.addColorStop(1, '#070605');
    g.fillStyle = lg; g.fillRect(0, 0, 1024, 512);
    const soft = (x, y, r, a) => {
      const rg = g.createRadialGradient(x, y, 1, x, y, r);
      rg.addColorStop(0, 'rgba(255,250,240,' + a + ')'); rg.addColorStop(1, 'rgba(255,250,240,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    };
    soft(230, 70, 200, 1); soft(720, 100, 150, .9); soft(500, 250, 300, .3); soft(880, 150, 120, .5);
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  scene.environment = env;

  const key = new THREE.DirectionalLight(0xfff4e6, 3.2); key.position.set(5, 6.5, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0xd9e2ff, 1.15); fill.position.set(-6, 1.2, 4); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffd2a0, 2.4); rim.position.set(-2.5, -3.5, -5); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x181410, .38));

  /* خامات */
  const steel = new THREE.MeshStandardMaterial({ color: 0xc4c9ce, metalness: 1, roughness: .1, envMapIntensity: 1.75 });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x8e939a, metalness: 1, roughness: .34, envMapIntensity: 1 });
  const copper = new THREE.MeshStandardMaterial({ color: 0xc98a4e, metalness: 1, roughness: .2, envMapIntensity: 1.15 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: .015, transparent: true, opacity: .08,
    clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.1, side: THREE.DoubleSide, depthWrite: false
  });

  /* أشكال مساعدة */
  function rrShape(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function rrPath(w, h, r) {
    const p = new THREE.Path(), x = -w / 2, y = -h / 2;
    p.moveTo(x + r, y);
    p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
    p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
    p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y);
    return p;
  }
  const EX = (d, b) => ({ depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: mobile ? 8 : 22 });
  const SUB = [[-.44, .05], [.44, .05], [0, -.46]];
  const SUBR = .265;

  /* تكستشر المينا */
  function dialTex() {
    const S = 1024, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d'), P = S / 2, K = S / 1.66;
    const base = g.createRadialGradient(S * .36, S * .28, S * .04, P, P, S * .64);
    base.addColorStop(0, '#f2e9d6'); base.addColorStop(.5, '#e4d8c0'); base.addColorStop(1, '#cabca0');
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(120,96,62,.075)'; g.lineWidth = 1.3;
    for (let r = 26; r < S * .52; r += 7) { g.beginPath(); g.arc(P, P, r, 0, 7); g.stroke(); }
    g.save(); g.translate(P, P); g.rotate(-.5);
    const sh = g.createLinearGradient(-S, 0, S, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.16)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sh; g.fillRect(-S, -S, S * 2, S * 2); g.restore();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2 - Math.PI / 2, five = i % 5 === 0;
      const r1 = S * .44, r2 = r1 - (five ? 28 : 14);
      g.strokeStyle = five ? 'rgba(74,48,22,.95)' : 'rgba(92,70,44,.7)';
      g.lineWidth = five ? 5 : 2.2;
      g.beginPath();
      g.moveTo(P + Math.cos(a) * r1, P + Math.sin(a) * r1);
      g.lineTo(P + Math.cos(a) * r2, P + Math.sin(a) * r2);
      g.stroke();
    }
    for (const s of SUB) {
      const x = P + s[0] * K, y = P - s[1] * K, r = SUBR * K;
      const grd = g.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r);
      grd.addColorStop(0, '#e4d9c2'); grd.addColorStop(.72, '#d6cab1'); grd.addColorStop(1, '#c2b494');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.strokeStyle = 'rgba(120,92,56,.55)'; g.lineWidth = 2.2;
      g.beginPath(); g.arc(x, y, r * .99, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(120,92,56,.26)'; g.lineWidth = 1;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, y, r * (.78 - k * .16), 0, 7); g.stroke(); }
      for (let k = 0; k < 60; k++) {
        const a = k / 60 * Math.PI * 2 - Math.PI / 2, f = k % 5 === 0;
        g.strokeStyle = f ? 'rgba(88,60,30,.85)' : 'rgba(110,88,60,.4)';
        g.lineWidth = f ? 2.4 : 1.1;
        const a1 = r * .93, a2 = a1 - (f ? 10 : 5);
        g.beginPath();
        g.moveTo(x + Math.cos(a) * a1, y + Math.sin(a) * a1);
        g.lineTo(x + Math.cos(a) * a2, y + Math.sin(a) * a2);
        g.stroke();
      }
      g.fillStyle = 'rgba(70,50,28,.72)'; g.textAlign = 'center'; g.font = '500 18px Georgia, serif';
      for (let k = 0; k < 4; k++) {
        const a = k / 4 * Math.PI * 2 - Math.PI / 2;
        g.fillText(String(k === 0 ? 60 : k * 15), x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62 + 6);
      }
    }
    g.textAlign = 'center';
    g.fillStyle = 'rgba(58,44,28,.95)';
    g.font = '600 50px Georgia, "Times New Roman", serif';
    g.fillText('S A 3 A', P, P - 168);
    g.font = '400 16px Georgia, serif'; g.fillStyle = 'rgba(72,56,36,.68)';
    g.fillText('C H R O N O G R A P H E', P, P - 134);
    g.fillText('A U T O M A T I Q U E', P, P + 176);
    g.font = '400 14px Georgia, serif'; g.fillStyle = 'rgba(72,56,36,.52)';
    g.fillText('C A I R E', P, P + 200);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }

  /* تكستشر الجلد */
  function leatherTex() {
    const W = 256, H = 512, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#5c3c26'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5200; i++) {
      const x = Math.random() * W, y = Math.random() * H, r = Math.random() * 2.4 + .4;
      g.fillStyle = 'rgba(' + (Math.random() > .5 ? '30,18,10' : '122,86,56') + ',' + (Math.random() * .12).toFixed(3) + ')';
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    const lg = g.createLinearGradient(0, 0, W, 0);
    lg.addColorStop(0, 'rgba(20,12,6,.5)'); lg.addColorStop(.1, 'rgba(20,12,6,0)');
    lg.addColorStop(.9, 'rgba(20,12,6,0)'); lg.addColorStop(1, 'rgba(20,12,6,.5)');
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(234,216,182,.85)'; g.lineWidth = 3; g.setLineDash([11, 9]);
    for (const u of [.085, .915]) { g.beginPath(); g.moveTo(u * W, 0); g.lineTo(u * W, H); g.stroke(); }
    g.setLineDash([]);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  /* بناء */
  /* خلفية استوديو + ظل */
  function softTex(rgb, inner) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(128, 128, 4, 128, 128, 128);
    rg.addColorStop(0, 'rgba(' + rgb + ',' + inner + ')');
    rg.addColorStop(.55, 'rgba(' + rgb + ',' + (inner * .45).toFixed(2) + ')');
    rg.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({
    map: softTex('120,112,98', .5), transparent: true, opacity: .55, depthWrite: false
  }));
  glow.position.set(0, .2, -2.6); scene.add(glow);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.5), new THREE.MeshBasicMaterial({
    map: softTex('0,0,0', .85), transparent: true, opacity: .6, depthWrite: false
  }));
  shadow.position.set(.25, -1.5, -1.9); shadow.rotation.z = -.05; scene.add(shadow);

  const watch = new THREE.Group();
  scene.add(watch);
  const parts = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ZERO = new THREE.Vector3(0, 0, 0);
  function add(geo, mat, from) {
    const m = new THREE.Mesh(geo, mat.clone());
    /* التكوين: كل قطعة بتبدأ شوية فوق مكانها، صغيرة وشفافة، وبتنزل وتستقر واحدة ورا التانية */
    const big = Math.abs(from.y) > 3.2;
    const j = (parts.length % 2 ? .1 : -.1);
    const ex = V(
      from.x * .05 + (big ? 0 : j),
      from.y * .05 + (big ? Math.sign(from.y) * .55 : .6),
      from.z * .06 + (from.z >= 0 ? .26 : -.26)
    );
    m.position.copy(ex);
    watch.add(m);
    parts.push({ m, from: ex.clone(), i: parts.length, op: mat.opacity === undefined ? 1 : mat.opacity });
    return m;
  }

  const W2 = 2.06, CR = .46, TH = .44;

  /* معدن مصقول (brushed) */
  function brushTex() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#c6cbd1'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1500; i++) {
      const y = Math.random() * 512, a = (Math.random() * .24).toFixed(3);
      g.strokeStyle = (Math.random() > .5 ? 'rgba(255,255,255,' : 'rgba(32,38,46,') + a + ')';
      g.lineWidth = Math.random() * 1.7 + .3;
      g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 2.2); t.anisotropy = 4;
    return t;
  }
  const brush = brushTex();
  const steelBrush = new THREE.MeshStandardMaterial({ map: brush, roughnessMap: brush, color: 0xb6bbc2, metalness: 1, roughness: .5, envMapIntensity: 1.15 });
  const steelPol = new THREE.MeshStandardMaterial({ color: 0xdadee2, metalness: 1, roughness: .06, envMapIntensity: 2.2 });
  const darkSeam = new THREE.MeshStandardMaterial({ color: 0x26241f, metalness: .55, roughness: .55 });

  /* جسم الكيس: باند مصقول بسماكة واضحة */
  const caseS = rrShape(W2, W2, CR);
  caseS.holes.push(rrPath(1.72, 1.72, .34));
  const caseGeo = new THREE.ExtrudeGeometry(caseS, EX(TH, .045));
  caseGeo.translate(0, 0, -TH / 2);
  add(caseGeo, steelBrush, V(0, -3.6, -1.8));

  const backGeo = new THREE.ExtrudeGeometry(rrShape(1.74, 1.74, .34), EX(.05, .015));
  backGeo.translate(0, 0, -.22);
  add(backGeo, steelDark, V(0, -3.6, -2.6));

  /* شطف (chamfer) لامع على حرف الكيس */
  const chS = rrShape(W2 + .015, W2 + .015, CR + .01);
  chS.holes.push(rrPath(1.9, 1.9, .4));
  const chGeo = new THREE.ExtrudeGeometry(chS, EX(.07, .022));
  chGeo.translate(0, 0, .19);
  add(chGeo, steelPol, V(2.6, 3.2, 1.1));

  /* خط فاصل غامق بين الكيس والبيزل */
  const seamS = rrShape(1.95, 1.95, .4);
  seamS.holes.push(rrPath(1.88, 1.88, .37));
  const seamGeo = new THREE.ExtrudeGeometry(seamS, EX(.014, .004));
  seamGeo.translate(0, 0, .185);
  add(seamGeo, darkSeam, V(-2.6, -3.0, 1.4));

  /* البيزل */
  const bezS = rrShape(1.92, 1.92, .39);
  bezS.holes.push(rrPath(1.7, 1.7, .34));
  const bezGeo = new THREE.ExtrudeGeometry(bezS, EX(.085, .03));
  bezGeo.translate(0, 0, .21);
  add(bezGeo, steelPol, V(3.8, 2.6, .8));

  const inS = rrShape(1.755, 1.755, .345);
  inS.holes.push(rrPath(1.705, 1.705, .34));
  const inGeo = new THREE.ExtrudeGeometry(inS, EX(.02, .008));
  inGeo.translate(0, 0, .2);
  add(inGeo, copper, V(-3.4, 2.9, -.6));

  const aoS = rrShape(2.03, 2.03, .46);
  aoS.holes.push(rrPath(1.88, 1.88, .38));
  const aoGeo = new THREE.ExtrudeGeometry(aoS, EX(.006, .002));
  aoGeo.translate(0, 0, .187);
  add(aoGeo, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .34, depthWrite: false }), V(-2.0, 3.4, 1.0));

  const dial = add(new THREE.PlaneGeometry(1.66, 1.66), new THREE.MeshStandardMaterial({
    map: dialTex(), color: 0xffffff, metalness: .08, roughness: .74, envMapIntensity: .32
  }), V(-3.8, 1.5, 1.6));
  dial.position.z = .14;

  /* مؤشرات بارزة */
  for (let i = 0; i < 12; i++) {
    if (i === 3 || i === 6 || i === 9) continue;
    const a = i / 12 * Math.PI * 2;
    const len = i === 0 ? .2 : .16;
    const offs = i === 0 ? [-.042, .042] : [0];
    for (const o of offs) {
      const g = new THREE.BoxGeometry(.06, len, .045);
      g.rotateZ(-a);
      const rr = .715;
      g.translate(Math.sin(a) * rr + Math.cos(a) * o, Math.cos(a) * rr - Math.sin(a) * o, .155);
      add(g, copper, V(Math.sin(a) * 2.2, Math.cos(a) * 2.2 + 1.4, 1.8));
    }
  }

  /* عقارب */
  function handGeo(len, halfW, tail) {
    const s = new THREE.Shape();
    s.moveTo(0, len); s.lineTo(halfW, len * .78);
    s.lineTo(halfW * .42, -tail); s.lineTo(-halfW * .42, -tail);
    s.lineTo(-halfW, len * .78); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: .014, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -.007);
    return g;
  }
  const hourHand = add(handGeo(.46, .05, .06), copper, V(0, 2.8, 2.4));
  hourHand.position.set(0, 0, .168); hourHand.rotation.z = -1.05;
  const minHand = add(handGeo(.66, .038, .07), copper, V(2.8, 2.2, 2.6));
  minHand.position.set(0, 0, .174); minHand.rotation.z = .62;
  const secMat = new THREE.MeshStandardMaterial({ color: 0xd8a86e, metalness: 1, roughness: .2 });
  const secHand = add(handGeo(.76, .011, .13), secMat, V(-2.9, 2.9, 2.2));
  secHand.position.set(0, 0, .18); secHand.rotation.z = 2.3;

  const subHands = [];
  const subMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2c, metalness: .7, roughness: .4 });
  for (const s of SUB) {
    const m = new THREE.Mesh(handGeo(.2, .013, .03), subMat);
    m.position.set(s[0], s[1], .152);
    m.rotation.z = Math.random() * 6;
    watch.add(m);
    subHands.push(m);
  }
  const capG = new THREE.CylinderGeometry(.048, .048, .04, 22);
  capG.rotateX(Math.PI / 2); capG.translate(0, 0, .194);
  add(capG, copper, V(.4, 3.6, 1.4));

  /* كريستال محدّب */
  const cryG = new THREE.PlaneGeometry(1.66, 1.66, 16, 16);
  {
    const p = cryG.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / .83, y = p.getY(i) / .83;
      p.setZ(i, .034 * (1 - Math.min(1, x * x)) * (1 - Math.min(1, y * y)));
    }
    cryG.computeVertexNormals(); cryG.translate(0, 0, .205);
  }
  add(cryG, glassMat, V(0, -3.9, 2.2));

  /* لمعة الزجاج */
  const glareTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);
    g.save(); g.translate(128, 128); g.rotate(-.62);
    const bands = [[-96, 26, .9], [-58, 9, .45], [58, 6, .22]];
    for (const b of bands) {
      const lg = g.createLinearGradient(b[0], 0, b[0] + b[1], 0);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(.5, 'rgba(255,255,255,' + b[2] + ')');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg; g.fillRect(b[0], -190, b[1], 380);
    }
    g.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const glare = add(new THREE.PlaneGeometry(1.54, 1.54), new THREE.MeshBasicMaterial({
    map: glareTex, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false
  }), V(-2.2, 3.2, 2.4));
  glare.position.z = .225;

  /* التاج + الزرارين */
  const crownG = new THREE.CylinderGeometry(.145, .145, .2, 14);
  crownG.rotateZ(Math.PI / 2); crownG.translate(W2 / 2 + .07, 0, 0);
  add(crownG, steel, V(W2 / 2 + 2.9, .4, .6));
  for (const sy of [-1, 1]) {
    const g = new THREE.CylinderGeometry(.08, .08, .17, 16);
    g.rotateZ(Math.PI / 2); g.translate(W2 / 2 + .05, sy * .44, 0);
    add(g, steel, V(W2 / 2 + 2.5, sy * 2.6, -1));
  }

  /* الأذنين */
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const sh = new THREE.Shape();
      sh.moveTo(-.15, -.26); sh.lineTo(.15, -.26); sh.lineTo(.1, .32); sh.lineTo(-.1, .32); sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: .42, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 6 });
      g.translate(0, 0, -.21);
      g.rotateZ(-sx * .03);
      g.translate(sx * .4, sy * 1.1, 0);
      add(g, steelPol, V(sx * 2.8, sy * 3.4, .9));
    }
  }

  /* السوار الجلدي: شريط بيتولد على منحنى، بعرض وسمك وحواف، والخياطة جوه التكستشر */
  function strapGeo(pts, w0, w1, th, seg, rep) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2])));
    const pos = [], uv = [], idx = [];
    const nx = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, p = curve.getPointAt(t), tg = curve.getTangentAt(t).normalize();
      const up = new THREE.Vector3().crossVectors(tg, nx).normalize();
      const w = w0 + (w1 - w0) * t, h = th / 2;
      const cs = [[-w / 2, h], [w / 2, h], [w / 2, -h], [-w / 2, -h]];
      for (const c of cs) {
        pos.push(p.x + nx.x * c[0] + up.x * c[1], p.y + nx.y * c[0] + up.y * c[1], p.z + nx.z * c[0] + up.z * c[1]);
      }
      const v = t * rep;
      uv.push(0, v, 1, v, 1, v, 0, v);
    }
    for (let i = 0; i < seg; i++) {
      for (let k = 0; k < 4; k++) {
        const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = (i + 1) * 4 + (k + 1) % 4, d = (i + 1) * 4 + k;
        idx.push(a, b, c, a, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  const leatherMat = new THREE.MeshStandardMaterial({ map: leatherTex(), color: 0xffffff, metalness: .02, roughness: .82, envMapIntensity: .35 });
  const upPts = [[0, 1.24, -.02], [0, 1.86, -.2], [0, 2.22, -.72], [0, 2.14, -1.42], [0, 1.62, -1.92], [0, .95, -2.12]];
  const dnPts = upPts.map(p => [p[0], -p[1], p[2]]);
  const segN = mobile ? 34 : 58;
  add(strapGeo(upPts, .62, .52, .085, segN, 3.4), leatherMat, V(0, 4.4, 2.6));
  add(strapGeo(dnPts, .62, .52, .085, segN, 3.4), leatherMat, V(0, -4.4, 2.6));

  /* حركة */
  const still = /[?&]still/.test(location.search);
  let p = (still || reduce) ? 1 : 0, mx = 0, my = 0, tmx = 0, tmy = 0, spin = 0, visible = true, fit = 9, zoomOut = 6.5, spread = .6;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  addEventListener('pointermove', e => {
    tmx = (e.clientX / innerWidth - .5) * 2;
    tmy = (e.clientY / innerHeight - .5) * 2;
  }, { passive: true });

  function resize() {
    const r = canvas.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.7 : 2));
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / Math.max(1, r.height);
    const fov = camera.fov * Math.PI / 180;
    const dH = 2.75 / Math.tan(fov / 2);
    const dW = 1.5 / (Math.tan(fov / 2) * camera.aspect);
    fit = Math.max(dH, dW) * .96;
    zoomOut = Math.min(fit * .14, 1.4);
    /* بعّد القطع المفكوكة للدرجة اللي تخليها جوه الكادر على أي نسبة عرض */
    const halfW0 = (fit + zoomOut) * Math.tan(fov / 2) * camera.aspect;
    spread = Math.min(1, halfW0 * .82 / 3.1);
    camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
  }, { threshold: .02 }).observe(canvas);

  const clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, clock.getDelta());
    if (!visible) return;
    mx += (tmx - mx) * Math.min(1, dt * 3.4);
    my += (tmy - my) * Math.min(1, dt * 3.4);
    /* التكوين مربوط بتقدّم القسم: ٠ مفكوك → ١ مجمّع */
    const tgt = (typeof window.sa3aProgress === 'function') ? window.sa3aProgress() : 1;
    if (still || reduce) p = tgt;
    else p += (tgt - p) * Math.min(1, dt * 7);
    const e = ease(p);
    const WIN = .34, n = parts.length;
    for (const it of parts) {
      const d0 = (it.i / n) * (.96 - WIN);
      const q = p <= d0 ? 0 : (p >= d0 + WIN ? 1 : (p - d0) / WIN);
      const ee = ease(q);
      it.m.position.copy(it.from).multiplyScalar(1 - ee);
      it.m.scale.setScalar(.82 + .18 * ee);
      const op = it.op * Math.min(1, q * 3.2);
      it.m.material.opacity = op;
      it.m.material.transparent = op < .999;
    }
    if (!reduce) spin += dt * .2;
    watch.rotation.y = -.74 + e * .16 + mx * .22 + Math.sin(spin) * .04;
    watch.rotation.x = -.13 + my * .12;
    watch.position.y = Math.sin(spin * .9) * .025;
    camera.position.z = fit + (1 - e) * zoomOut;
    camera.lookAt(0, 0, 0);
    hourHand.rotation.z = -1.05 + spin * .02;
    minHand.rotation.z = .62 + spin * .1;
    secHand.rotation.z = 2.3 + spin * .9;
    for (let i = 0; i < subHands.length; i++) subHands[i].rotation.z += dt * (.25 + i * .12);
    renderer.render(scene, camera);
  })();

  document.body.classList.add('has-3d');
}
