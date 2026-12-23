/* تفصيلة · site v2 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AR = function (n) { return String(n).replace(/\d/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[c]; }); };
  var data = {};
  try { data = JSON.parse($('#data').textContent); } catch (e) {}
  var WA = data.wa || '972566900092';
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- WhatsApp: every order goes through one place (api.js logs it) ---------- */
  function wa(text) { window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-wa]'); if (!a) return;
    e.preventDefault(); wa(a.getAttribute('data-wa'));
  });

  /* ---------- designs ---------- */
  var CAT = { wedding: 'زفاف', ishhar: 'إشهار', grad: 'تخرج', bday: 'عيد ميلاد' };
  var track = $('#d-track');
  (data.designs || []).forEach(function (d) {
    var slug = (d.l || '').split('/').filter(Boolean).pop() || '';
    var a = document.createElement('div'); a.className = 'dcard';
    a.innerHTML = '<a class="d-link" href="' + d.l + '" target="_blank" rel="noopener" aria-label="افتحوا تصميم ' + d.n + '">' +
      '<div class="d-arch" style="--c1:' + d.c1 + ';--c2:' + d.c2 + '">' +
      (slug ? '<img src="img/designs/' + slug + '.webp" alt="" loading="lazy" width="600" height="1200" onerror="this.remove()">' : '') +
      '<span class="d-open">افتحوا الدعوة</span></div></a>' +
      '<div class="d-meta"><h3>' + d.n + '</h3><span>' + (CAT[d.c] || '') + '</span></div>' +
      '<a class="d-order" href="#contact" data-wa="أهلاً تفصيلة، عجبني تصميم «' + d.n + '» وبدي أطلبه">اطلبوا هالتصميم</a>';
    track.appendChild(a);
  });

  /* ---------- prices ---------- */
  var sheet = $('#sheet');
  (data.packages || []).forEach(function (p) {
    var el = document.createElement('div'); el.className = 'pk' + (p.hot ? ' hot' : '');
    var price = String(p.p).replace('₪', '').trim();
    el.innerHTML = (p.hot ? '<span class="hot-t">الأكثر طلبًا</span>' : '') + '<h3>' + p.n + '</h3>' +
      '<p class="price">' + price + '<small>₪ للدعوة</small></p><ul>' +
      String(p.f || '').split('\n').filter(Boolean).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<a class="btn ' + (p.hot ? 'btn-paper' : 'btn-line') + '" href="#contact" data-wa="أهلاً تفصيلة، بدي الباقة ' + p.n + '">اطلبوا الباقة ' + p.n + '</a>';
    sheet.appendChild(el);
  });

  /* ---------- the phone's four screens ---------- */
  var lg = '<i class="lg" aria-hidden="true"></i>';
  var designs = (data.designs || []).slice(0, 4);
  var SCR = {
    1: '<div class="s-bar">' + lg + '<span>المعرض</span></div><div class="s-grid">' + designs.map(function (d) {
        var slug = (d.l || '').split('/').filter(Boolean).pop();
        return '<div><img src="img/designs/' + slug + '.webp" alt="" loading="lazy"><span>' + d.n + '</span></div>'; }).join('') + '</div>',
    2: '<div class="wa"><div class="wa-top"><i>' + lg + '</i>تفصيلة</div><div class="wa-b">' +
       '<div class="bub me">أهلاً، عجبني تصميم «ذهب كلاسيك»<small>٨:١٢</small></div>' +
       '<div class="bub me">أحمد وليان، الجمعة ١٨ حزيران، قاعة الياسمين بنابلس<small>٨:١٣</small></div>' +
       '<div class="bub them">ألف مبروك! بنبلّش فيها هلّق وبنبعتلكم المعاينة<small>٨:١٥</small></div></div></div>',
    3: '<div class="prev"><img src="img/designs/gold.webp" alt="" loading="lazy"><span class="tag">معاينة</span></div>',
    4: '<div class="rsvp"><h4>تأكيدات الحضور</h4>' +
       [['سارة', 'أكدت حضورها مع شخصين'], ['أبو محمد', 'أكد حضوره'], ['رهف', 'أكدت حضورها'], ['خالد', 'اعتذر بلطف']].map(function (n) {
         return '<div class="note"><i></i><div><b>' + n[0] + '</b><span>' + n[1] + '</span></div></div>'; }).join('') +
       '<div class="sum"><span>أكدوا لحد هلّق</span><b>١٢٤ ضيف</b></div></div>'
  };
  $$('#ph-screen .scr').forEach(function (s, i) { s.innerHTML = SCR[i + 1]; });
  $$('.st-mini').forEach(function (m) { m.innerHTML = '<div class="scr on">' + SCR[m.dataset.s] + '</div>'; });

  /* ---------- the hero invitation ---------- */
  var ART = {
    eng: '<svg class="art" viewBox="0 0 120 110"><g class="r1"><circle cx="50" cy="66" r="24" fill="none" stroke="#d6b062" stroke-width="7"/><path d="M42 40l8-12 8 12z" fill="#eef4ff" stroke="#b9c9e6"/></g><g class="r2"><circle cx="76" cy="70" r="22" fill="none" stroke="#c7ccd6" stroke-width="6"/></g><g fill="#d6b062"><path d="M24 28l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M98 34l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z"/></g></svg>',
    grad: '<svg class="art" viewBox="0 0 120 110"><g class="cap"><path d="M14 46L60 28l46 18-46 18z" fill="#26324f"/><path d="M32 54v14c16 10 40 10 56 0V54L60 64z" fill="#1d2740"/><path d="M60 46Q86 50 92 56v16" fill="none" stroke="#a01c2c" stroke-width="2.6"/><path d="M89 70h7l-1 11h-5z" fill="#a01c2c"/></g><rect x="30" y="88" width="60" height="12" rx="6" fill="#fff" stroke="#e6d3a8"/><rect x="56" y="86" width="8" height="16" fill="#a01c2c"/></svg>',
    bday: '<svg class="art" viewBox="0 0 120 110"><ellipse cx="24" cy="32" rx="12" ry="14" fill="#f3b6c2"/><path d="M24 46q-3 16 3 34" fill="none" stroke="#c9a2ab"/><ellipse cx="98" cy="28" rx="11" ry="13" fill="#bcd0ee"/><path d="M98 41q3 16-3 36" fill="none" stroke="#a9b6ca"/><rect x="36" y="64" width="48" height="30" rx="5" fill="#fff" stroke="#f0c8d0"/><path d="M36 73q6 7 12 0t12 0 12 0 12 0" fill="none" stroke="#e08a9a" stroke-width="2.2"/><rect x="32" y="92" width="56" height="6" rx="3" fill="#f3d5dc"/><rect x="58" y="48" width="4" height="16" rx="1" fill="#bcd0ee"/><path class="fl" d="M60 34c5 6 5 10 0 13-5-3-5-7 0-13z" fill="#f2b84b"/></svg>'
  };
  var OCC = {
    wed: { fam: 'بكل الحب، ومع عائلتيهما', n: ['أحمد', 'منال'], inv: 'يتشرّفان بدعوتكم لمشاركتهما فرحة العمر', d: ['الأحد', '١٤ · ٠٢ · ٢٠٢٧', 'قاعة الفرح'], t: [2027, 1, 14], w: 'الفرح' },
    eng: { fam: 'بفرحة كبيرة، ومع عائلتيهما', n: ['نور', 'يزن'], inv: 'يسعدنا دعوتكم لمشاركتنا حفل إشهار زواجنا', d: ['الجمعة', '٠٢ · ٠٧ · ٢٠٢٧', 'حديقة الورد'], t: [2027, 6, 2], w: 'الإشهار' },
    grad: { fam: 'بكل فخر واعتزاز', n: ['ريم خالد'], inv: 'تدعوكم لمشاركتها فرحة التخرج', d: ['الخميس', '٢٤ · ٠٦ · ٢٠٢٧', 'مسرح الجامعة'], t: [2027, 5, 24], w: 'التخرج' },
    bday: { fam: 'تعالوا نحتفل سوا', n: ['جود'], inv: 'بعيد ميلادها الخامس، والكيكة بتستنّاكم', d: ['السبت', '١٤ · ٠٥ · ٢٠٢٧', 'بيت العيلة'], t: [2027, 4, 14], w: 'عيد الميلاد' }
  };
  var card = $('#card'), win = $('#win'), cur = 'wed', couple = '';
  fetch('img/couple.svg').then(function (r) { return r.text(); }).then(function (t) {
    couple = t.replace(/id="([^"]+)"/g, 'id="cp_$1"').replace(/url\(#([^)]+)\)/g, 'url(#cp_$1)').replace(/href="#([^"]+)"/g, 'href="#cp_$1"')
      .replace('<svg ', '<svg class="cv2-svg" ');
    if (cur === 'wed') win.innerHTML = couple;
  }).catch(function () {});
  function fill(k) {
    var o = OCC[k];
    win.innerHTML = k === 'wed' ? couple : ART[k];
    $('#c-fam').textContent = o.fam;
    $('#c-nm').innerHTML = o.n.length > 1 ? '<b>' + o.n[0] + '</b><i>♥\ufe0e</i><b>' + o.n[1] + '</b>' : '<b>' + o.n[0] + '</b>';
    $('#c-inv').textContent = o.inv;
    $('#c-dt').innerHTML = '<span>' + o.d[0] + '</span><b>' + o.d[1] + '</b><span>' + o.d[2] + '</span>';
    $('#cd-l').textContent = 'باقي على ' + o.w;
    tick();
  }
  function go(k) {
    if (k === cur) return; cur = k;
    $$('.occ button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.o === k ? 'true' : 'false'); });
    card.classList.remove('flip'); card.classList.add('turn');
    setTimeout(function () { fill(k); card.classList.remove('turn'); }, 380);
  }
  $('.occ').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { idle = Date.now() + 15000; go(b.dataset.o); } });
  /* tap the card to turn it over; tap the art for its little moment */
  card.addEventListener('click', function (e) {
    idle = Date.now() + 15000;
    var svg = e.target.closest('svg');
    if (svg && !card.classList.contains('flip')) {
      if (svg.classList.contains('cv2-svg')) { svg.classList.remove('kiss'); void svg.getBoundingClientRect(); svg.classList.add('kiss'); return; }
      var fl = e.target.closest('.fl'), cap = e.target.closest('.cap'), ring = e.target.closest('.r1, .r2');
      if (fl && !svg.classList.contains('off')) {
        svg.classList.add('off'); svg.insertAdjacentHTML('beforeend', '<g class="smk"><circle cx="60" cy="40" r="3"/><circle cx="58" cy="34" r="4"/><circle cx="62" cy="27" r="5"/></g>');
        setTimeout(function () { var s = svg.querySelector('.smk'); if (s) s.remove(); }, 1600);
        setTimeout(function () { svg.classList.remove('off'); }, 2600); return;
      }
      if (cap) { cap.classList.remove('toss'); requestAnimationFrame(function () { cap.classList.add('toss'); }); setTimeout(function () { cap.classList.remove('toss'); }, 950); return; }
      if (ring && !svg.classList.contains('join')) {
        svg.classList.add('join');
        svg.insertAdjacentHTML('beforeend', '<g class="burst">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<path style="--a:' + (i * 60 - 90) + 'deg" d="M63 60c-2-2.4-5-1-4 1.6.6 1.6 4 3.4 4 3.4s3.4-1.8 4-3.4c1-2.6-2-4-4-1.6z"/>'; }).join('') + '</g>');
        setTimeout(function () { var b = svg.querySelector('.burst'); if (b) b.remove(); svg.classList.remove('join'); }, 2200); return;
      }
    }
    card.classList.toggle('flip');
  });
  card.setAttribute('role', 'button'); card.setAttribute('tabindex', '0'); card.setAttribute('aria-label', 'اقلبوا الدعوة');
  card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('flip'); } });

  /* countdown on the back */
  var cd = $('#cd'), U = [['d', 'يوم'], ['h', 'ساعة'], ['m', 'دقيقة'], ['s', 'ثانية']];
  cd.innerHTML = U.map(function (u) { return '<div class="cd-u"><b data-u="' + u[0] + '">٠٠</b><small>' + u[1] + '</small></div>'; }).join('');
  function tick() {
    var t = OCC[cur].t, s = Math.max(0, new Date(t[0], t[1], t[2], 19).getTime() - Date.now()) / 1000;
    var v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: Math.floor(s) % 60 };
    for (var k in v) cd.querySelector('[data-u="' + k + '"]').textContent = AR(v[k] < 10 ? '0' + v[k] : v[k]);
  }
  (function loop() { tick(); setTimeout(loop, 1000 - (Date.now() % 1000) + 5); })();

  /* the occasions turn by themselves until someone touches the card */
  var ORD = ['wed', 'eng', 'grad', 'bday'], idle = Date.now() + 4000, heroVis = true;
  new IntersectionObserver(function (es) { heroVis = es[0].isIntersecting; }).observe(card);
  if (!reduce) setInterval(function () {
    if (!heroVis || document.hidden || Date.now() < idle || card.classList.contains('flip') || card.matches(':hover')) return;
    go(ORD[(ORD.indexOf(cur) + 1) % 4]); idle = Date.now() + 6500;
  }, 500);

  /* ---------- nav: hides going down, returns going up; marks the section you're in ---------- */
  var nav = $('.nav'), lastY = 0;
  addEventListener('scroll', function () {
    var y = scrollY; nav.classList.toggle('hide', y > 300 && y > lastY + 4); if (y < lastY - 4 || y < 300) nav.classList.remove('hide'); lastY = y;
  }, { passive: true });
  var links = $$('.nav-in > a[href^="#"]:not(.logo):not(.nav-cta)');
  var navIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['designs', 'how', 'prices', 'faq', 'contact'].forEach(function (id) { var el = document.getElementById(id); if (el) navIO.observe(el); });

  /* ---------- steps (phone screens follow the step you're reading) ---------- */
  var steps = $$('.step'), scr = $$('#ph-screen .scr');
  function setStep(n) { steps.forEach(function (s) { s.classList.toggle('on', +s.dataset.s === n); }); scr.forEach(function (s, i) { s.classList.toggle('on', i + 1 === n); }); }
  setStep(1);
  var stepIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setStep(+e.target.dataset.s); }); }, { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(function (s) { stepIO.observe(s); });

  /* ---------- motion (GSAP + Lenis) ---------- */
  function motion() {
    var g = window.gsap, ST = window.ScrollTrigger;
    if (!g || !ST) { $$('.hero-h .ln, .hero-p, .hero-act, .card3d, .occ, .stage-hint').forEach(function (e) { e.style.opacity = 1; }); return; }
    g.registerPlugin(ST);
    if (window.Lenis && !reduce) {
      var lenis = new Lenis({ lerp: .1, smoothWheel: true });
      lenis.on('scroll', ST.update);
      g.ticker.add(function (t) { lenis.raf(t * 1000); }); g.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (a.hasAttribute('data-wa') || id.length < 2) return; var t = document.querySelector(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: id === '#top' ? 0 : -20 }); }); });
    }
    if (reduce) { g.set('.hero-h .ln, .hero-p, .hero-act, .card3d, .occ, .stage-hint', { opacity: 1 }); return; }

    /* the one orchestrated moment: the invitation rises and settles, the words are written in */
    var tl = g.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.card3d', { opacity: 0, y: 120, rotateX: 55, rotateZ: -6 }, { opacity: 1, y: 0, rotateX: 0, rotateZ: 0, duration: 1.6 })
      .fromTo('.hero-h .ln', { opacity: 0, clipPath: 'inset(0 0 0 100%)' }, { opacity: 1, clipPath: 'inset(0 0 0 0%)', duration: 1.3, stagger: .25, ease: 'power3.inOut' }, .25)
      .fromTo('.hero-p, .hero-act', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .9, stagger: .12 }, .9)
      .fromTo('.occ, .stage-hint', { opacity: 0 }, { opacity: 1, duration: .8 }, 1.2);

    /* a slow breath while it waits */
    g.to('.card3d', { rotateY: 8, rotateX: -4, y: -10, duration: 4.5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });

    /* scrolling away, the card tips back in 3D and the stage drifts */
    g.to('.stage', { yPercent: 18, rotateX: 18, scale: .92, opacity: .35, ease: 'none', transformPerspective: 1400,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    g.to('.hero-copy', { yPercent: -12, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

    /* the ribbon leans into the scroll */
    g.to('.rib-track', { x: '+=240', ease: 'none', scrollTrigger: { trigger: '.ribbon', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* designs: on wide screens the page scrolls sideways past the invitations */
    var mm = g.matchMedia();
    mm.add('(min-width: 900px)', function () {
      var tr = $('#d-track');
      var dist = function () { return Math.max(0, tr.scrollWidth - innerWidth + 40); };
      g.to(tr, { x: function () { return dist(); }, ease: 'none',
        scrollTrigger: { trigger: '.designs', start: 'center center', end: function () { return '+=' + dist(); }, pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('.dcard').forEach(function (c, i) {
        g.fromTo(c.querySelector('.d-arch img'), { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.designs', start: 'center center', end: function () { return '+=' + dist(); }, scrub: true } });
      });
    });
    mm.add('(max-width: 899px)', function () {
      g.from('.dcard', { opacity: 0, y: 30, duration: .8, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.designs', start: 'top 75%', once: true } });
    });

    /* headings are written in once, right to left */
    $$('.h2, .final-h').forEach(function (h) {
      g.fromTo(h, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });
    /* the price sheet is laid on the table */
    g.from('.sheet', { y: 60, rotateX: 12, transformPerspective: 1200, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.sheet', start: 'top 85%', once: true } });
    /* the finale arch is drawn */
    var ap = $('.final-arch path'); if (ap) { var L = ap.getTotalLength(); g.fromTo(ap, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', scrollTrigger: { trigger: '.final', start: 'top 70%', once: true } }); }
    addEventListener('load', function () { ST.refresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', motion); else motion();
})();
