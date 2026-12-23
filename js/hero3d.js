/* تفصيلة · hero in 3D
   A real wedding card: two doors of white laser-cut lace, closed with a ring of pearls,
   floating on blush paper among a few loose pearls. It arrives, settles, the doors part a little.
   Tap it to open it all the way; drag it to turn it (never far enough to show the plain back);
   scroll and it opens and comes to you. */
import * as THREE from './vendor/three.module.min.js';

const canvas = document.getElementById('hero-gl');
const hero = document.getElementById('hero');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (canvas && webglOK()) start().catch(e => console.warn(e));

async function start() {
  try { await Promise.all([document.fonts.load('700 80px Amiri'), document.fonts.load('400 30px Amiri')]); } catch (e) {}
  const couple = await loadImg('img/couple.svg');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 60);
  camera.position.set(0, 0, 7.2);

  /* a bright, blush room for pearls and gold to reflect */
  {
    const env = new THREE.Scene(); env.background = new THREE.Color(0xf3e4e2);
    const lamp = (c, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    lamp(0xffffff, -4, 5, 5, 7, 4); lamp(0xffffff, 5, 2, 4, 3, 6); lamp(0xf6c6cf, -6, -2, -2, 5, 5); lamp(0xfff1e0, 0, -6, 4, 9, 2); lamp(0xd9b26a, 4, -3, -4, 3, 3);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
  }
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8c9cd, .9));
  const key = new THREE.DirectionalLight(0xfff6ee, 2.0); key.position.set(-3, 4, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffd9de, .5); fill.position.set(4, -1, 3); scene.add(fill);
  const inner = new THREE.PointLight(0xffe2b8, 0, 3, 1.6); inner.position.set(0, .9, .25);

  /* ---------- the card ---------- */
  const W = 1.5, H = 2.25, R = W / 2, S = H - R, T = .016;
  const CW = 1024, CH = 1536, TOP = CH * R / H; /* canvas: the arch's circle centre sits TOP px from the top */
  const WY = TOP + 70, WR = 290, MX = 512, MY = CH / 2 + 30; /* the couple's window; the lace medallion */
  function arch(x0, x1) {
    const s = new THREE.Shape(), n = 48, pts = [];
    s.moveTo(x0, 0); s.lineTo(x1, 0);
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI, x = Math.cos(a) * R, y = S + Math.sin(a) * R; if (x <= x1 + 1e-6 && x >= x0 - 1e-6) pts.push([x, y]); }
    s.lineTo(x1, x1 >= R - 1e-6 ? S : S + Math.sqrt(Math.max(0, R * R - x1 * x1)));
    pts.forEach(p => s.lineTo(p[0], p[1]));
    s.lineTo(x0, x0 <= -R + 1e-6 ? S : S + Math.sqrt(Math.max(0, R * R - x0 * x0)));
    s.lineTo(x0, 0); return s;
  }
  /* faces are plain rectangles; the outline and the lace are cut by an alpha map painted on canvas */
  function faceGeo(x0, x1, dx) {
    const g = new THREE.PlaneGeometry(x1 - x0, H, 1, 1), p = g.attributes.position, uv = g.attributes.uv;
    g.translate((x0 + x1) / 2 + dx, 0, 0);
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - dx + R) / W, (p.getY(i) + H / 2) / H);
    return g;
  }
  const tex = (c, data) => { const t = new THREE.CanvasTexture(c); if (!data) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  const card = new THREE.Group(); scene.add(card);
  const inside = new THREE.Group(); card.add(inside);
  const eg = new THREE.ExtrudeGeometry(arch(-R, R), { depth: T, bevelEnabled: false, curveSegments: 48 }); eg.translate(0, -H / 2, -T / 2);
  inside.add(new THREE.Mesh(eg, new THREE.MeshStandardMaterial({ color: 0xf3d2d7, roughness: .9 })));
  const inFace = new THREE.Mesh(faceGeo(-R, R, 0), new THREE.MeshStandardMaterial({ map: tex(drawInside(couple)), alphaMap: tex(drawOutline(), true), alphaTest: .5, roughness: .85 }));
  inFace.position.z = T / 2 + .0006; inside.add(inFace);
  const inFoil = new THREE.Mesh(faceGeo(-R, R, 0), foilMat(tex(drawInsideFoil(), true))); inFoil.position.z = T / 2 + .0014; inside.add(inFoil);
  inside.add(inner);

  /* the two lace doors */
  const laceFront = new THREE.MeshStandardMaterial({ map: tex(drawLacePaper()), alphaMap: tex(drawLace(), true), alphaTest: .5, roughness: .55, envMapIntensity: .6 });
  const laceBack = laceFront.clone(); laceBack.side = THREE.BackSide;
  const doorFoil = foilMat(tex(drawDoorFoil(), true));
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xf7efe8, roughness: .15, clearcoat: 1, clearcoatRoughness: .08, iridescence: .7, iridescenceIOR: 1.4, sheen: .4, sheenColor: new THREE.Color(0xffe6ee), envMapIntensity: 1.3 });
  const pearlGeo = new THREE.SphereGeometry(1, 22, 16);
  function pearls(list, parent) {
    const m = new THREE.InstancedMesh(pearlGeo, pearlMat, list.length), o = new THREE.Object3D();
    list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.scale.setScalar(p[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    parent.add(m); return m;
  }
  const MED = { y: -30 / CH * H, r: 184 / CH * H }; /* the solid medallion where the pearl ring sits */
  function doorPearls(side) {
    const out = [], dir = side < 0 ? 1 : -1;
    for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 + dir * (i / 24) * Math.PI; out.push([Math.cos(a) * MED.r, MED.y + Math.sin(a) * MED.r, .026, .034]); }
    for (let y = -H / 2 + .12; y < MED.y - MED.r - .06; y += .066) { if (y > -H / 2 + .2 && y < -H / 2 + .72) continue; out.push([side * .03, y, .02, .026]); }
    for (let y = MED.y + MED.r + .07; y < H / 2 - .1; y += .066) out.push([side * .03, y, .02, .026]);
    out.push([side * .062, MED.y, .03, .052]); /* the clasp: one large pearl each side of the seam */
    return out;
  }
  function door(side) {
    const pivot = new THREE.Group(); pivot.position.set(side * R, 0, T + .008);
    const x0 = side < 0 ? -R : 0, x1 = side < 0 ? 0 : R, dx = -side * R;
    pivot.add(new THREE.Mesh(faceGeo(x0, x1, dx), laceFront));
    const lin = new THREE.Mesh(faceGeo(x0, x1, dx), laceBack); lin.position.z = -.002; pivot.add(lin);
    const fl = new THREE.Mesh(faceGeo(x0, x1, dx), doorFoil); fl.position.z = .0015; pivot.add(fl);
    const g = new THREE.Group(); g.position.x = dx; pivot.add(g); pearls(doorPearls(side), g);
    card.add(pivot); return pivot;
  }
  const doorL = door(-1), doorR = door(1);
  /* a soft drop shadow behind the card, so white lace stands off the blush paper */
  const drop = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.5, H * 1.35), new THREE.MeshBasicMaterial({ map: tex(drawDrop()), transparent: true, depthWrite: false, opacity: .5 }));
  drop.position.set(.06, -.08, -.12); card.add(drop);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({ map: tex(drawShadow()), transparent: true, depthWrite: false, opacity: .3 }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  /* a few loose pearls drifting slowly, and soft blush light far behind */
  const loose = [];
  for (let i = 0; i < 16; i++) loose.push({ x: (Math.random() - .5) * 10, y: (Math.random() - .5) * 5, z: -1.5 - Math.random() * 4, r: .035 + Math.random() * .06, ph: Math.random() * 6.28, sp: .3 + Math.random() * .5 });
  const looseMesh = new THREE.InstancedMesh(pearlGeo, pearlMat, loose.length); scene.add(looseMesh);
  const glowT = tex(drawGlow()), blobs = new THREE.Group(); scene.add(blobs);
  [[-3.5, 1.6, -6, 6, 0xf6c4cd, .5], [3.8, -1.4, -7, 7, 0xf9d7c6, .45], [1.5, 2.4, -8, 5, 0xe9c98f, .22], [-2.5, -2.2, -6, 5, 0xf3b5c1, .32]].forEach(([x, y, z, s, c, o]) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: c, transparent: true, opacity: o, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(s); blobs.add(m);
  });

  /* ---------- layout ---------- */
  let base = { x: 0, y: 0, s: 1 }, mobile = false;
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    mobile = w < 860;
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z, vw = vh * camera.aspect;
    base = mobile ? { x: 0, y: vh * .2, s: Math.min(.9, vh * .3 / H) } : { x: -vw * .25, y: -.05, s: Math.min(1.05, vh * .56 / H) };
  }
  resize(); addEventListener('resize', resize);

  /* ---------- interaction ---------- */
  let open = 0, userOpen = false, spinV = 0, spin = 0, drag = null, moved = 0, mx = 0, my = 0;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function hitCard(e) { const r = canvas.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); ray.setFromCamera(v2, camera); return ray.intersectObject(card, true).length > 0; }
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1;
    if (!drag) { canvas.style.cursor = hitCard(e) ? 'pointer' : 'default'; return; }
    const dx = e.clientX - drag.x; moved += Math.abs(dx) + Math.abs(e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY;
    spinV = dx * .008; spin = Math.max(-.8, Math.min(.8, spin + spinV));
  });
  canvas.addEventListener('pointerup', e => { if (drag && moved < 6 && hitCard(e)) userOpen = !userOpen; drag = null; });

  /* ---------- time ---------- */
  let t0 = performance.now(), last = t0, visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hero);
  const ease = t => 1 - Math.pow(1 - t, 4), o3 = new THREE.Object3D();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const time = (now - t0) / 1000, it = reduce ? 1 : ease(Math.min(1, time / 2.4));
    const scrollP = (window.__heroScroll && window.__heroScroll.p) || 0;

    const peek = it >= .999 ? .2 + Math.sin(time * .9) * .03 : 0;
    const target = Math.max(userOpen ? 1 : peek, Math.min(1, scrollP * 1.8));
    open += (target - open) * Math.min(1, dt * 3);
    const ang = open * Math.PI * .84;
    doorL.rotation.y = -ang; doorR.rotation.y = ang;
    inner.intensity = .4 + open * 3;

    if (!drag) { spinV *= .9; spin = Math.max(-.8, Math.min(.8, spin + spinV)); spin += (0 - spin) * dt * 1.6; }
    const idle = reduce ? 0 : Math.sin(time * .6) * .14, sp = ease(Math.min(1, scrollP * 1.3));
    card.rotation.y = spin + idle * (1 - open * .7) + (1 - it) * .8 + (mobile ? 0 : .26 * (1 - sp));
    card.rotation.x = (1 - it) * -.45 + Math.sin(time * .5) * .04 - my * .05;
    card.rotation.z = (1 - it) * .16 + Math.sin(time * .45) * .02;
    const s = base.s * (1 + sp * (mobile ? .25 : .35));
    card.scale.setScalar(s);
    card.position.set(base.x * (1 - sp), base.y + (1 - it) * 3.6 + Math.sin(time * .8) * .06, sp * 1.2);
    shadow.position.set(card.position.x, card.position.y - H / 2 * s - .35, .3);
    shadow.material.opacity = .3 * it;

    camera.position.x += ((mx * .22) - camera.position.x) * dt * 2;
    camera.position.y += ((-my * .14) - camera.position.y) * dt * 2;
    camera.lookAt(0, 0, 0);

    loose.forEach((p, i) => { o3.position.set(p.x + Math.sin(time * p.sp * .4 + p.ph) * .25, p.y + Math.sin(time * p.sp + p.ph) * .18, p.z); o3.scale.setScalar(p.r); o3.updateMatrix(); looseMesh.setMatrixAt(i, o3.matrix); });
    looseMesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  function foilMat(mask) { return new THREE.MeshStandardMaterial({ color: 0xe8c47e, emissive: 0x6a4a18, emissiveIntensity: .45, metalness: 1, roughness: .25, envMapIntensity: 1.6, alphaMap: mask, transparent: true, alphaTest: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }

  /* ---------- painted paper ---------- */
  function sheet(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function archPath(ctx, i) { ctx.beginPath(); ctx.moveTo(i, CH - i); ctx.lineTo(i, TOP); ctx.arc(CW / 2, TOP, CW / 2 - i, Math.PI, 0); ctx.lineTo(CW - i, CH - i); ctx.closePath(); }
  function dot(ctx, x, y, s) { ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
  function along(i, gap, fn) { /* walk the arch outline inset by i */
    const r = CW / 2 - i;
    for (let y = CH - i; y > TOP; y -= gap) { fn(i, y); fn(CW - i, y); }
    for (let a = Math.PI; a <= 2 * Math.PI + .001; a += gap / r) fn(CW / 2 + Math.cos(a) * r, TOP + Math.sin(a) * r);
    for (let x = i + gap; x < CW - i; x += gap) fn(x, CH - i);
  }
  function paperFill(ctx, w, h, a, b, n) {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h), d = img.data; for (let i = 0; i < d.length; i += 4) { const k = (Math.random() - .5) * (n || 6); d[i] += k; d[i + 1] += k; d[i + 2] += k; } ctx.putImageData(img, 0, 0);
  }
  function drawOutline() { const c = sheet(CW, CH), ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CW, CH); ctx.fillStyle = '#fff'; archPath(ctx, 2); ctx.fill(); return c; }
  function drawInside(img) {
    const c = sheet(CW, CH), ctx = c.getContext('2d');
    paperFill(ctx, CW, CH, '#f9e1e4', '#f3d2d7');
    ctx.save(); ctx.beginPath(); ctx.moveTo(512 - WR, WY + 320); ctx.lineTo(512 - WR, WY); ctx.arc(512, WY, WR, Math.PI, 0); ctx.lineTo(512 + WR, WY + 320); ctx.closePath(); ctx.clip();
    const g = ctx.createRadialGradient(512, WY, 40, 512, WY + 80, 420); g.addColorStop(0, '#fffafa'); g.addColorStop(1, '#fbe9eb'); ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    if (img) { const iw = 480, ih = iw * 1.25; ctx.drawImage(img, 512 - iw / 2, WY + 320 - ih + 16, iw, ih); }
    ctx.restore();
    ctx.direction = 'rtl'; ctx.textAlign = 'center';
    const y0 = WY + 400;
    ctx.fillStyle = '#8a7a80'; ctx.font = '400 40px Amiri'; ctx.fillText('بكل الحب، ومع عائلتيهما', 512, y0);
    ctx.fillStyle = '#b3202f'; ctx.font = '700 120px Amiri'; ctx.fillText('أحمد  ♥  منال', 512, y0 + 140);
    ctx.fillStyle = '#2c1b21'; ctx.font = '400 42px Amiri'; ctx.fillText('يتشرّفان بدعوتكم لمشاركتهما فرحة العمر', 512, y0 + 222);
    ctx.font = '700 48px Amiri'; ctx.fillText('الأحد  ١٤ · ٠٢ · ٢٠٢٧', 512, y0 + 352);
    ctx.fillStyle = '#8a7a80'; ctx.font = '400 38px Amiri'; ctx.fillText('قاعة الفرح · السابعة مساءً', 512, y0 + 410);
    return c;
  }
  function drawInsideFoil() {
    const c = sheet(CW, CH), ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CW, CH); ctx.strokeStyle = ctx.fillStyle = '#fff';
    ctx.lineWidth = 6; archPath(ctx, 30); ctx.stroke(); ctx.lineWidth = 2.5; archPath(ctx, 48); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(512 - WR, WY + 320); ctx.lineTo(512 - WR, WY); ctx.arc(512, WY, WR, Math.PI, 0); ctx.lineTo(512 + WR, WY + 320); ctx.stroke();
    const y = WY + 400 + 285; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(332, y); ctx.lineTo(482, y); ctx.moveTo(542, y); ctx.lineTo(692, y); ctx.stroke();
    ctx.save(); ctx.translate(512, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore();
    return c;
  }
  /* white lace, laser-cut: white = paper, black = cut away */
  function drawLace() {
    const c = sheet(CW, CH), ctx = c.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CW, CH);
    ctx.fillStyle = '#fff'; archPath(ctx, 16); ctx.fill();
    along(16, 30, (x, y) => dot(ctx, x, y, 15)); /* scalloped edge */
    ctx.fillStyle = '#000';
    along(46, 32, (x, y) => dot(ctx, x, y, 8)); /* eyelets */
    ctx.save(); archPath(ctx, 66); ctx.clip();
    const sx = 124, sy = 108;
    for (let j = 0, y = 40; y < CH; y += sy, j++) for (let x = (j % 2 ? sx / 2 : 0) + 20; x < CW; x += sx) {
      if (Math.hypot(x - MX, y - MY) < 262 || Math.abs(x - 512) < 50 || (y > 1040 && y < 1420)) continue;
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 25, y + Math.sin(a) * 25, 9, 19, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
      dot(ctx, x, y, 6);
      for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; dot(ctx, x + Math.cos(a) * 58, y + Math.sin(a) * 52, 5); }
    }
    ctx.restore();
    for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(MX + Math.cos(a) * 228, MY + Math.sin(a) * 228, 12, 24, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
    return c;
  }
  function drawDoorFoil() {
    const c = sheet(CW, CH), ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CW, CH); ctx.strokeStyle = ctx.fillStyle = '#fff';
    ctx.direction = 'rtl'; ctx.textAlign = 'center';
    ctx.font = '700 64px Amiri'; ctx.fillText('إلى أحبّتنا الكرام', 512, 1170);
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(300, 1222); ctx.lineTo(470, 1222); ctx.moveTo(554, 1222); ctx.lineTo(724, 1222); ctx.stroke();
    ctx.save(); ctx.translate(512, 1222); ctx.rotate(Math.PI / 4); ctx.fillRect(-8, -8, 16, 16); ctx.restore();
    ctx.font = '400 46px Amiri'; ctx.fillText('أحمد و منال · ١٤ · ٠٢ · ٢٠٢٧', 512, 1300);
    ctx.lineWidth = 3; archPath(ctx, 74); ctx.stroke();
    return c;
  }
  function drawLacePaper() { const c = sheet(512, 768), ctx = c.getContext('2d'); paperFill(ctx, 512, 768, '#ffffff', '#fbf4f1', 5); return c; }
  function drawShadow() { const c = sheet(256, 128), ctx = c.getContext('2d'), g = ctx.createRadialGradient(128, 64, 4, 128, 64, 120); g.addColorStop(0, 'rgba(110,40,50,.7)'); g.addColorStop(1, 'rgba(110,40,50,0)'); ctx.setTransform(1, 0, 0, .5, 0, 32); ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256); return c; }
  function drawDrop() { const c = sheet(384, 512), ctx = c.getContext('2d'); ctx.filter = 'blur(26px)'; ctx.fillStyle = 'rgba(120,40,55,.9)'; const i = 64, r = (384 - i * 2) / 2; ctx.beginPath(); ctx.moveTo(i, 512 - i); ctx.lineTo(i, i + r); ctx.arc(192, i + r, r, Math.PI, 0); ctx.lineTo(384 - i, 512 - i); ctx.closePath(); ctx.fill(); return c; }
  function drawGlow() { const c = sheet(128, 128), ctx = c.getContext('2d'), g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); return c; }
}

function loadImg(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
