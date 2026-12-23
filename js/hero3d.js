/* تفصيلة · hero in 3D
   The night of the party: strings of warm lights, and one real invitation floating in the dark.
   It arrives, settles, and its two doors part a little, with light coming from inside.
   Tap it to open it all the way; drag it to turn it; scroll and it opens and comes to you. */
import * as THREE from './vendor/three.module.min.js';

const canvas = document.getElementById('hero-gl');
const hero = document.getElementById('hero');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (canvas && webglOK()) start().catch(() => {});

async function start() {
  /* fonts must be ready before we paint them onto paper */
  try { await Promise.all([document.fonts.load('700 80px Amiri'), document.fonts.load('400 30px Amiri'), document.fonts.load('800 40px Alx')]); } catch (e) {}
  const couple = await loadImg('img/couple.svg');
  

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1a0e13, 9, 22);
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 60);
  /* a warm room for the gold to reflect: a few soft lamps in the dark */
  {
    const env = new THREE.Scene(); env.background = new THREE.Color(0x140a0d);
    const lamp = (c, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    lamp(0xfff0d8, -4, 5, 5, 6, 3); lamp(0xffc890, 6, 1, 3, 3, 6); lamp(0xff8a70, -6, -2, -2, 4, 4); lamp(0xffe2b8, 0, -6, 4, 8, 2); lamp(0xffffff, 3, 6, -4, 3, 3);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; pm.dispose();
  }
  camera.position.set(0, 0, 7.2);

  /* light: a warm room, a soft key from above, and a lamp hidden inside the invitation */
  scene.add(new THREE.HemisphereLight(0xffe9dc, 0x2a1018, 1.15));
  const key = new THREE.DirectionalLight(0xfff2e6, 1.6); key.position.set(-3, 4, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a9a, .7); rim.position.set(4, -1, -3); scene.add(rim);
  const inner = new THREE.PointLight(0xffc98a, 0, 3.2, 1.6); inner.position.set(0, .9, .25);

  /* ---------- the invitation ---------- */
  const W = 1.5, H = 2.25, R = W / 2, S = H - R, T = .018; /* arch: width, height, radius, straight part, thickness */
  function arch(x0, x1) { /* the arch outline clipped to [x0, x1] */
    const s = new THREE.Shape(), n = 48;
    s.moveTo(x0, 0); s.lineTo(x1, 0);
    const pts = [];
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; const x = Math.cos(a) * R, y = S + Math.sin(a) * R; if (x <= x1 + 1e-6 && x >= x0 - 1e-6) pts.push([x, y]); }
    s.lineTo(x1, x1 >= R - 1e-6 ? S : S + Math.sqrt(Math.max(0, R * R - x1 * x1)));
    pts.forEach(p => s.lineTo(p[0], p[1]));
    s.lineTo(x0, x0 <= -R + 1e-6 ? S : S + Math.sqrt(Math.max(0, R * R - x0 * x0)));
    s.lineTo(x0, 0);
    return s;
  }
  function faceGeo(shape, dx) { /* flat face with uvs over the whole arch, so halves line up */
    const g = new THREE.ShapeGeometry(shape, 48), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + R) / W, p.getY(i) / H);
    g.translate(dx, -H / 2, 0); return g;
  }
  function edgeGeo(shape, dx) { const g = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false, curveSegments: 48 }); g.translate(dx, -H / 2, -T / 2); return g; }

  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const paperMat = (map, side) => new THREE.MeshStandardMaterial({ map, roughness: .82, metalness: 0, side: side || THREE.FrontSide });
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xf3e6dc, roughness: .9 });
  const gildMat = new THREE.MeshStandardMaterial({ color: 0xd9b26a, metalness: 1, roughness: .28, envMapIntensity: 1.2 });
  const foil = (mask, side) => new THREE.MeshStandardMaterial({ color: 0xf0cc80, emissive: 0x8a6020, emissiveIntensity: .75, metalness: 1, roughness: .22, envMapIntensity: 2.2, alphaMap: mask, transparent: true, alphaTest: .35, depthWrite: false, side: side || THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2 });

  const card = new THREE.Group(); scene.add(card);
  /* inside: the invitation itself */
  const inside = new THREE.Group(); card.add(inside);
  const full = arch(-R, R);
  inside.add(new THREE.Mesh(edgeGeo(full, 0), edgeMat));
  const inFace = new THREE.Mesh(faceGeo(full, 0), paperMat(tex(drawInside(couple)))); inFace.position.z = T / 2 + .0005; inside.add(inFace);
  const inFoil = new THREE.Mesh(faceGeo(full, 0), foil(tex(drawInsideFoil()))); inFoil.position.z = T / 2 + .0012; inside.add(inFoil);
  const inBack = new THREE.Mesh(faceGeo(full, 0), paperMat(tex(drawPlain()), THREE.BackSide)); inBack.position.z = -T / 2 - .0005; inside.add(inBack);
  inside.add(inner);
  /* the two doors that close over it */
  const coverTex = tex(drawCover()), coverFoil = tex(drawCoverFoil()), liningTex = tex(drawLining()), liningFoil = tex(drawLiningFoil());
  function door(side) {
    const pivot = new THREE.Group(); pivot.position.set(side * R, 0, T + .006);
    const sh = side < 0 ? arch(-R, 0) : arch(0, R), dx = side < 0 ? R : -R;
    pivot.add(new THREE.Mesh(edgeGeo(sh, dx), gildMat));
    const out = new THREE.Mesh(faceGeo(sh, dx), new THREE.MeshPhysicalMaterial({ map: coverTex, roughness: .7, sheen: .35, sheenColor: new THREE.Color(0xff9aa8), sheenRoughness: .7 })); out.position.z = T / 2 + .0005; pivot.add(out);
    const of = new THREE.Mesh(faceGeo(sh, dx), foil(coverFoil)); of.position.z = T / 2 + .0012; pivot.add(of);
    const lin = new THREE.Mesh(faceGeo(sh, dx), paperMat(liningTex, THREE.BackSide)); lin.position.z = -T / 2 - .0005; pivot.add(lin);
    const lf = new THREE.Mesh(faceGeo(sh, dx), foil(liningFoil, THREE.BackSide)); lf.position.z = -T / 2 - .0012; pivot.add(lf);
    card.add(pivot); return pivot;
  }
  const doorL = door(-1), doorR = door(1);

  /* a soft shadow on the floor of light below it */
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({ map: tex(drawShadow()), transparent: true, depthWrite: false, opacity: .55 }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  /* ---------- strings of lights across the dark ---------- */
  const glow = tex(drawGlow());
  const bulbs = [], strings = new THREE.Group(); scene.add(strings);
  const STR = [[-9, 3.6, 9, 3.0, -6, 1.3], [-8, 2.4, 7, 2.9, -8.5, 1.6], [-10, 1.2, 8, -0.2, -11, 2.2], [-6, -2.6, 10, -1.6, -9, 1.4]];
  const lineMat = new THREE.LineBasicMaterial({ color: 0x4a2a33, transparent: true, opacity: .55 });
  STR.forEach(([x0, y0, x1, y1, z, sag], si) => {
    const pts = [], N = 60;
    for (let i = 0; i <= N; i++) { const t = i / N; pts.push(new THREE.Vector3(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z)); }
    strings.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    for (let i = 1; i < N; i += 2) bulbs.push({ p: pts[i], ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.4, warm: (i + si) % 7 === 0 ? 1 : 0 });
  });
  const bg = new THREE.BufferGeometry(), bp = new Float32Array(bulbs.length * 3), bc = new Float32Array(bulbs.length * 3);
  bulbs.forEach((b, i) => bp.set([b.p.x, b.p.y, b.p.z], i * 3));
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('color', new THREE.BufferAttribute(bc, 3));
  const bulbPts = new THREE.Points(bg, new THREE.PointsMaterial({ size: 1.05, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  strings.add(bulbPts);
  /* far bokeh: out-of-focus party lights */
  const bk = [], bkG = new THREE.BufferGeometry(), BK = 70, bkp = new Float32Array(BK * 3), bkc = new Float32Array(BK * 3);
  for (let i = 0; i < BK; i++) { bk.push({ ph: Math.random() * 6.28, sp: .2 + Math.random() * .5 }); bkp.set([(Math.random() - .5) * 26, (Math.random() - .5) * 12, -12 - Math.random() * 6], i * 3); }
  bkG.setAttribute('position', new THREE.BufferAttribute(bkp, 3)); bkG.setAttribute('color', new THREE.BufferAttribute(bkc, 3));
  scene.add(new THREE.Points(bkG, new THREE.PointsMaterial({ size: 2.2, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  /* gold dust that rises from the invitation when it opens */
  const DUST = 90, dG = new THREE.BufferGeometry(), dp = new Float32Array(DUST * 3), dust = [];
  for (let i = 0; i < DUST; i++) dust.push({ x: (Math.random() - .5) * 1.2, y: (Math.random() - .5) * 1.6, z: .2 + Math.random() * .4, v: .15 + Math.random() * .35, life: Math.random() });
  dG.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dustMat = new THREE.PointsMaterial({ size: .07, map: glow, color: 0xffd58a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const dustPts = new THREE.Points(dG, dustMat); card.add(dustPts);

  /* ---------- layout: the invitation sits opposite the words ---------- */
  let base = { x: 0, y: 0, s: 1 }, mobile = false;
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    mobile = w < 860;
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z, vw = vh * camera.aspect;
    if (mobile) { base = { x: 0, y: vh * .2, s: Math.min(.9, vh * .3 / H) }; }
    else { base = { x: -vw * .25, y: -.05, s: Math.min(1.05, vh * .56 / H) }; }
  }
  resize(); addEventListener('resize', resize);

  /* ---------- interaction ---------- */
  let open = .0, openTarget = .0, userOpen = false;
  let spinV = 0, spin = 0, drag = null, moved = 0;
  let mx = 0, my = 0;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1;
    if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; moved += Math.abs(dx) + Math.abs(e.clientY - drag.y); drag.y = e.clientY;
    spinV = dx * .008; spin = Math.max(-.85, Math.min(.85, spin + spinV));
  });
  canvas.addEventListener('pointerup', e => {
    if (drag && moved < 6 && hitCard(e)) { userOpen = !userOpen; burst = 1; }
    drag = null;
  });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function hitCard(e) { const r = canvas.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); ray.setFromCamera(v2, camera); return ray.intersectObject(card, true).length > 0; }
  canvas.addEventListener('pointermove', e => { if (!drag) canvas.style.cursor = hitCard(e) ? 'pointer' : 'grab'; });

  /* ---------- time ---------- */
  let t0 = performance.now(), last = t0, visible = true, burst = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hero);
  const intro = { t: 0 };
  const ease = t => 1 - Math.pow(1 - t, 4);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const time = (now - t0) / 1000;
    intro.t = reduce ? 1 : Math.min(1, time / 2.6);
    const it = ease(intro.t);
    const scrollP = (window.__heroScroll && window.__heroScroll.p) || 0;

    /* doors: a peek after it lands, all the way when tapped or scrolled */
    const peek = intro.t >= 1 ? .22 + Math.sin(time * .9) * .03 : 0;
    openTarget = Math.max(userOpen ? 1 : peek, Math.min(1, scrollP * 1.8));
    open += (openTarget - open) * Math.min(1, dt * 3.2);
    const ang = open * Math.PI * .86;
    doorL.rotation.y = -ang; doorR.rotation.y = ang;
    inner.intensity = 1.5 + open * 7;

    /* drag to turn; it eases back to face you */
    if (!drag) { spinV *= .9; spin = Math.max(-.85, Math.min(.85, spin + spinV)); spin += (0 - spin) * dt * 1.6; }
    const idle = reduce ? 0 : Math.sin(time * .6) * .16;
    const sp = ease(Math.min(1, scrollP * 1.3));
    card.rotation.y = spin + idle * (1 - open * .7) + (1 - it) * .9 + (mobile ? 0 : .28 * (1 - sp));
    card.rotation.x = (1 - it) * -.5 + Math.sin(time * .5) * .04 - my * .05;
    card.rotation.z = (1 - it) * .2 + Math.sin(time * .45) * .02;
    const s = base.s * (1 + sp * (mobile ? .25 : .35));
    card.scale.setScalar(s);
    card.position.set(base.x * (1 - sp), base.y + (1 - it) * 4 + Math.sin(time * .8) * .06 + sp * (mobile ? 0 : .05), sp * 1.2);
    shadow.position.set(card.position.x, card.position.y - H / 2 * s - .35, .3);
    shadow.material.opacity = .5 * it;
    shadow.scale.setScalar(1 + Math.sin(time * .8) * .04);

    /* the room breathes, and follows your eye a little */
    camera.position.x += ((mx * .25) - camera.position.x) * dt * 2;
    camera.position.y += ((-my * .15) - camera.position.y) * dt * 2;
    camera.lookAt(0, 0, 0);
    strings.position.x = Math.sin(time * .1) * .2;

    /* twinkle */
    const c = bg.attributes.color;
    bulbs.forEach((b, i) => { const k = .55 + .45 * Math.sin(time * b.sp + b.ph); if (b.warm) c.setXYZ(i, 1 * k, .45 * k, .5 * k); else c.setXYZ(i, 1 * k, .78 * k, .48 * k); });
    c.needsUpdate = true;
    const kc = bkG.attributes.color;
    bk.forEach((b, i) => { const k = (.12 + .1 * Math.sin(time * b.sp + b.ph)); kc.setXYZ(i, k * 1.2, k * .6, k * .55); });
    kc.needsUpdate = true;

    /* gold dust rises while it is open */
    burst = Math.max(0, burst - dt * .5);
    dustMat.opacity = Math.min(.95, open * .9 + burst * .4);
    const p = dG.attributes.position;
    dust.forEach((d, i) => {
      d.life += dt * d.v * .5; if (d.life > 1) { d.life = 0; d.x = (Math.random() - .5) * 1.1; d.y = -.6 + Math.random() * .6; }
      p.setXYZ(i, d.x + Math.sin(time + i) * .05, d.y + d.life * 1.6, d.z);
    });
    p.needsUpdate = true;

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  hero.classList.add('gl-on');

  /* ---------- paper, painted ---------- */
  function sheet(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function archPath(x, w, h, top) { const ctx = this; const r = w / 2; ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x, top + r); ctx.arc(x + r, top + r, r, Math.PI, 0); ctx.lineTo(x + w, h); ctx.closePath(); }
  function paper(ctx, w, h, a, b) {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h), d = img.data; /* a little fibre */
    for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    ctx.putImageData(img, 0, 0);
  }
  function frameLines(ctx, w, h, inset, color, lw) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; archPath.call(ctx, inset, w - inset * 2, h - inset, inset); ctx.stroke(); ctx.restore(); }
  function drawInside(img) {
    const w = 1024, h = 1536, c = sheet(w, h), ctx = c.getContext('2d');
    paper(ctx, w, h, '#fffaf5', '#f7ebe3');
    /* window with the couple */
    ctx.save(); archPath.call(ctx, 222, 580, 760, 150); ctx.clip();
    const g = ctx.createRadialGradient(512, 360, 40, 512, 420, 420); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f2dfe1'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (img) { const iw = 520, ih = iw * 1.25; ctx.drawImage(img, 512 - iw / 2, 760 - ih + 20, iw, ih); }
    ctx.restore();
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.fillStyle = '#7a6a70';
    ctx.font = '400 40px Amiri'; ctx.fillText('بكل الحب، ومع عائلتيهما', 512, 852);
    ctx.fillStyle = '#6e1422'; ctx.font = '700 128px Amiri'; ctx.fillText('أحمد  ♥  منال', 512, 1010);
    ctx.fillStyle = '#2c1b21'; ctx.font = '400 44px Amiri'; ctx.fillText('يتشرّفان بدعوتكم لمشاركتهما فرحة العمر', 512, 1100);
    ctx.fillStyle = '#2c1b21'; ctx.font = '700 50px Amiri'; ctx.fillText('الأحد  ١٤ · ٠٢ · ٢٠٢٧', 512, 1270);
    ctx.fillStyle = '#7a6a70'; ctx.font = '400 40px Amiri'; ctx.fillText('قاعة الفرح · الساعة السابعة مساءً', 512, 1336);
    return c;
  }
  /* the doors: deep burgundy paper; everything gold is a separate foil layer that catches the light */
  function drawCover() {
    const w = 1024, h = 1536, c = sheet(w, h), ctx = c.getContext('2d');
    paper(ctx, w, h, '#5e0f1c', '#430a14');
    const g = ctx.createRadialGradient(512, 700, 100, 512, 760, 900); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    return c;
  }
  function gold(ctx) { ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; }
  function sunburst(ctx, cx, cy, r0, r1, n, a0, a1, lw) { ctx.lineWidth = lw; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * (r1 - (i % 2 ? 26 : 0)), cy + Math.sin(a) * (r1 - (i % 2 ? 26 : 0))); ctx.stroke(); } }
  function drawCoverFoil() {
    const w = 1024, h = 1536, c = sheet(w, h), ctx = c.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); gold(ctx);
    ctx.lineWidth = 10; archPath.call(ctx, 30, w - 60, h - 30, 30); ctx.stroke();
    ctx.lineWidth = 4; archPath.call(ctx, 52, w - 104, h - 52, 52); ctx.stroke();
    /* art-deco rays rising inside the arch */
    ctx.save(); archPath.call(ctx, 50, w - 100, h - 50, 50); ctx.clip();
    sunburst(ctx, 512, 640, 210, 470, 36, Math.PI * 1.02, Math.PI * 1.98, 3.4);
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(512, 640, 200, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(512, 640, 470, Math.PI, 0); ctx.stroke();
    ctx.restore();
    /* the monogram across the seam */
    ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(512, 780, 150, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(512, 780, 130, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; ctx.beginPath(); ctx.arc(512 + Math.cos(a) * 168, 780 + Math.sin(a) * 168, i % 2 ? 3 : 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 132px Amiri'; ctx.fillText('أ', 512 + 54, 770); ctx.fillText('م', 512 - 54, 770);
    ctx.font = '700 46px sans-serif'; ctx.fillText('♥', 512, 790);
    ctx.textBaseline = 'alphabetic';
    ctx.font = '700 56px Amiri'; ctx.fillText('إلى أحبّتنا الكرام', 512, 1060);
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(392, 1104); ctx.lineTo(632, 1104); ctx.stroke();
    /* a row of small stitches along the bottom */
    for (let x = 120; x <= 904; x += 36) { ctx.save(); ctx.translate(x, 1400); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); }
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(100, 1370); ctx.lineTo(924, 1370); ctx.moveTo(100, 1430); ctx.lineTo(924, 1430); ctx.stroke();
    return c;
  }
  /* the inside of the doors: ivory, with a fine gold lattice */
  function drawLining() { const c = sheet(512, 768), ctx = c.getContext('2d'); paper(ctx, 512, 768, '#fbf4ee', '#f2e6dc'); return c; }
  function drawLiningFoil() {
    const w = 512, h = 768, c = sheet(w, h), ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); gold(ctx);
    ctx.lineWidth = 1.4;
    for (let k = -h; k < w + h; k += 34) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + h, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k, h); ctx.lineTo(k + h, 0); ctx.stroke(); }
    ctx.lineWidth = 4; archPath.call(ctx, 16, w - 32, h - 16, 16); ctx.stroke();
    return c;
  }
  function drawInsideFoil() {
    const w = 1024, h = 1536, c = sheet(w, h), ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); gold(ctx);
    ctx.lineWidth = 6; archPath.call(ctx, 30, w - 60, h - 30, 30); ctx.stroke();
    ctx.lineWidth = 2; archPath.call(ctx, 48, w - 96, h - 48, 48); ctx.stroke();
    ctx.lineWidth = 3; archPath.call(ctx, 222, 580, 760, 150); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(332, 1182); ctx.lineTo(480, 1182); ctx.moveTo(544, 1182); ctx.lineTo(692, 1182); ctx.stroke();
    ctx.save(); ctx.translate(512, 1182); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore();
    return c;
  }
  function drawPlain() { const c = sheet(256, 384), ctx = c.getContext('2d'); paper(ctx, 256, 384, '#fbf3ee', '#f3e6de'); return c; }
  function drawShadow() { const c = sheet(256, 128), ctx = c.getContext('2d'), g = ctx.createRadialGradient(128, 64, 4, 128, 64, 120); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.setTransform(1, 0, 0, .5, 0, 32); ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256); return c; }
  function drawGlow() { const c = sheet(128, 128), ctx = c.getContext('2d'), g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.85)'); g.addColorStop(.45, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); return c; }
}

function loadImg(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
