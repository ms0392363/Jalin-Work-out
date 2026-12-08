window.JalinApp = window.JalinApp || {};

(function (ns) {
  'use strict';

  /* ==========================================================================
     QiuQiuAnimator — 100%-Faithful Full-Body Articulated Bichon Frisé Engine
     Modeled directly after 球球1.jpg (slate-blue harness + fluffy tail),
     球球2.HEIC (round marshmallow cloud head, glossy dark eyes with soft
     pinkish inner corners, matte black nose, black-rimmed smile), and
     球球3.mp4 (bright yellow patterned dog bandana, happy pink tongue,
     plush cylindrical white legs).
     ========================================================================== */

  // Precomputed fluffy cloud-tuft offsets (zero per-frame allocations for 60+ min stability)
  const HEAD_PUFFS = [
    { a: -Math.PI * 0.85, r: 0.88, s: 0.40 },
    { a: -Math.PI * 0.65, r: 0.92, s: 0.44 },
    { a: -Math.PI * 0.50, r: 0.94, s: 0.46 },
    { a: -Math.PI * 0.35, r: 0.92, s: 0.44 },
    { a: -Math.PI * 0.15, r: 0.88, s: 0.40 },
    { a: Math.PI * 0.04, r: 0.90, s: 0.42 },
    { a: Math.PI * 0.22, r: 0.88, s: 0.42 },
    { a: Math.PI * 0.42, r: 0.80, s: 0.38 },
    { a: Math.PI * 0.62, r: 0.82, s: 0.39 },
    { a: Math.PI * 0.82, r: 0.88, s: 0.42 },
    { a: Math.PI * 0.98, r: 0.88, s: 0.40 }
  ];

  const BODY_PUFFS = [
    { x: -0.78, y: -0.18, r: 0.44 },
    { x: -0.45, y: -0.34, r: 0.48 },
    { x: 0.0, y: -0.38, r: 0.50 },
    { x: 0.48, y: -0.34, r: 0.48 },
    { x: 0.78, y: -0.12, r: 0.44 },
    { x: -0.58, y: 0.24, r: 0.44 },
    { x: 0.0, y: 0.30, r: 0.46 },
    { x: 0.58, y: 0.22, r: 0.44 }
  ];

  const CLOUDS = [
    { x: 0.14, y: 0.18, s: 1.0 },
    { x: 0.52, y: 0.13, s: 0.82 },
    { x: 0.86, y: 0.21, s: 0.92 }
  ];

  function drawRoundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawSparkleStar(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r, 0);
    ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r);
    ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r, 0);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMiniHeart(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.75);
    ctx.bezierCurveTo(-r * 1.15, r * 0.05, -r * 1.1, -r * 0.9, 0, -r * 0.28);
    ctx.bezierCurveTo(r * 1.1, -r * 0.9, r * 1.15, r * 0.05, 0, r * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFluffyPuff(ctx, x, y, r, warmTint) {
    // Soft warm perimeter rim so snow-white fur pops crisply on any backdrop
    ctx.fillStyle = warmTint ? '#E4DDD1' : '#EAE4D9';
    ctx.beginPath();
    ctx.arc(x, y, r + 1.2, 0, Math.PI * 2);
    ctx.fill();

    const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.1, x, y, r);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.84, warmTint ? '#FCFBF8' : '#FFFFFF');
    g.addColorStop(1, '#F3EFE7');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFluffyLeg(ctx, hipX, hipY, swingRad, liftY, len, thick, isBack, padVisible) {
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(swingRad);

    const effLen = len - liftY * 0.24;
    const pawY = effLen - thick * 0.16;

    // Soft outer silhouette border (seamless fluffy Bichon leg, no detached paw ring)
    ctx.fillStyle = isBack ? '#D2C9BA' : '#DDD5C8';
    drawRoundRectPath(ctx, -thick * 0.56 - 1.3, -thick * 0.28 - 1.3, thick * 1.12 + 2.6, effLen + 2.6, thick * 0.56);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(thick * 0.14, pawY, thick * 0.62 + 1.3, thick * 0.43 + 1.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Seamless snow-white plush Bichon pillar leg fill
    const legGrad = ctx.createLinearGradient(-thick, 0, thick, effLen);
    if (isBack) {
      legGrad.addColorStop(0, '#F1ECE4');
      legGrad.addColorStop(0.7, '#E8E1D6');
      legGrad.addColorStop(1, '#DDD5C7');
    } else {
      legGrad.addColorStop(0, '#FFFFFF');
      legGrad.addColorStop(0.72, '#FCFBF8');
      legGrad.addColorStop(1, '#F1ECE3');
    }
    ctx.fillStyle = legGrad;
    drawRoundRectPath(ctx, -thick * 0.56, -thick * 0.28, thick * 1.12, effLen, thick * 0.54);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(thick * 0.14, pawY, thick * 0.62, thick * 0.43, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute tiny dark-pink paw pad peeking when lifted mid-stride
    if (padVisible) {
      ctx.fillStyle = 'rgba(72, 58, 56, 0.52)';
      ctx.beginPath();
      ctx.ellipse(thick * 0.16, pawY + thick * 0.17, thick * 0.24, thick * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawPlumeTail(ctx, x, y, wagRad, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.62 + wagRad);

    // Silky feathered white Bichon tail (seamless merged puffs, faithful to 球球1.jpg)
    const tufts = [
      { cx: -6 * scale, cy: -8 * scale, rx: 10 * scale, ry: 8.5 * scale },
      { cx: -14 * scale, cy: -18 * scale, rx: 12 * scale, ry: 9.5 * scale },
      { cx: -19 * scale, cy: -28 * scale, rx: 11.5 * scale, ry: 10 * scale },
      { cx: -11 * scale, cy: -33 * scale, rx: 10 * scale, ry: 8.5 * scale }
    ];
    // Outer soft outline pass
    ctx.fillStyle = '#DDD5C8';
    tufts.forEach((t) => {
      ctx.beginPath();
      ctx.ellipse(t.cx, t.cy, t.rx + 1.4, t.ry + 1.4, -0.35, 0, Math.PI * 2);
      ctx.fill();
    });
    // Seamless snow-white inner fill pass
    ctx.fillStyle = '#FFFFFF';
    tufts.forEach((t) => {
      ctx.beginPath();
      ctx.ellipse(t.cx, t.cy, t.rx, t.ry, -0.35, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawYellowBandana(ctx, neckX, neckY, scale, flutter) {
    ctx.save();
    ctx.translate(neckX, neckY);
    ctx.rotate(flutter * 0.08);

    // Soft wrap collar around the fluffy neck
    ctx.fillStyle = '#E8C52E';
    ctx.beginPath();
    ctx.ellipse(0, -2 * scale, 22 * scale, 8 * scale, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Iconic sunny-yellow triangular Snoopy/dog bandana from 球球3.mp4
    const grad = ctx.createLinearGradient(-16 * scale, -4 * scale, 24 * scale, 30 * scale);
    grad.addColorStop(0, '#FCE354');
    grad.addColorStop(0.6, '#F4D03F');
    grad.addColorStop(1, '#DFB624');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(-16 * scale, -2 * scale);
    ctx.quadraticCurveTo(6 * scale, -6 * scale, 22 * scale, 1 * scale);
    ctx.quadraticCurveTo(18 * scale + flutter * 3 * scale, 19 * scale, 8 * scale + flutter * 4 * scale, 29 * scale);
    ctx.quadraticCurveTo(-5 * scale, 16 * scale, -16 * scale, -2 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(182, 138, 12, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Cute miniature black-and-white cartoon dog pattern prints (matching 球球3.mp4!)
    const prints = [
      { x: 4 * scale, y: 8 * scale, r: 4.0 * scale },
      { x: 13 * scale, y: 12 * scale, r: 3.3 * scale },
      { x: -3 * scale, y: 12 * scale, r: 3.1 * scale }
    ];
    prints.forEach((pt) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, pt.r, pt.r * 0.78, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#232629';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      // Tiny dark dog ear & dot
      ctx.fillStyle = '#232629';
      ctx.beginPath();
      ctx.ellipse(pt.x - pt.r * 0.55, pt.y + pt.r * 0.15, pt.r * 0.32, pt.r * 0.52, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pt.x + pt.r * 0.42, pt.y - pt.r * 0.1, pt.r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawGreyHarness(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);

    // Exact slate-blue-grey padded mesh harness from 球球1.jpg & 球球2.HEIC
    const strapGrad = ctx.createLinearGradient(-16 * scale, -18 * scale, 24 * scale, 22 * scale);
    strapGrad.addColorStop(0, '#6F8196');
    strapGrad.addColorStop(0.5, '#596A7E');
    strapGrad.addColorStop(1, '#485668');

    ctx.strokeStyle = strapGrad;
    ctx.lineCap = 'round';

    // Chest V-panel strap
    ctx.lineWidth = 9.5 * scale;
    ctx.beginPath();
    ctx.moveTo(22 * scale, -10 * scale);
    ctx.quadraticCurveTo(26 * scale, 6 * scale, 12 * scale, 16 * scale);
    ctx.stroke();

    // Belly girth strap
    ctx.lineWidth = 7.5 * scale;
    ctx.beginPath();
    ctx.moveTo(-2 * scale, -22 * scale);
    ctx.quadraticCurveTo(-5 * scale, 2 * scale, 2 * scale, 22 * scale);
    ctx.stroke();

    // Side connector strap
    ctx.lineWidth = 6.5 * scale;
    ctx.beginPath();
    ctx.moveTo(20 * scale, 2 * scale);
    ctx.lineTo(-2 * scale, 4 * scale);
    ctx.stroke();

    // Signature fine white dashed stitching on harness edges
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 1.2 * scale;
    ctx.setLineDash([3 * scale, 2.5 * scale]);
    ctx.beginPath();
    ctx.moveTo(21 * scale, -8 * scale);
    ctx.quadraticCurveTo(24 * scale, 6 * scale, 12 * scale, 15 * scale);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small shiny silver D-ring buckle on upper back
    ctx.strokeStyle = '#D7DEE6';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(-3 * scale, -23 * scale, 4.2 * scale, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawBichonHead(ctx, hx, hy, headR, opts) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(opts.headTilt || 0);

    const earBounce = opts.earBounce || 0;
    const isBlinking = !!opts.blinking;
    const isHappyEyes = !!opts.happyEyes;
    const showTongue = !!opts.showTongue;
    const facingFront = !!opts.facingFront;
    const tongueWag = opts.tongueWag || 0;

    // 1. Unified seamless marshmallow Bichon cloud silhouette (outer soft contour pass -> snow-white merge pass)
    const earL_x = facingFront ? -headR * 0.86 : -headR * 0.72;
    const earR_x = facingFront ? headR * 0.86 : headR * 0.72;
    const earY = headR * 0.10 + earBounce;

    function traceHeadCloud(pad) {
      // Soft merged perimeter puffs (gentle Bichon cotton-ball roundness, no poodle bumps!)
      HEAD_PUFFS.forEach((pf) => {
        const px = Math.cos(pf.a) * headR * (pf.r * 0.86);
        const py = Math.sin(pf.a) * headR * (pf.r * 0.82);
        ctx.beginPath();
        ctx.arc(px, py, headR * (pf.s * 0.94) + pad, 0, Math.PI * 2);
        ctx.fill();
      });
      // Main plush round Bichon head dome
      ctx.beginPath();
      ctx.ellipse(0, 0, headR * 1.06 + pad, headR * 0.98 + pad, 0, 0, Math.PI * 2);
      ctx.fill();
      // Left & right droopy Bichon ears seamlessly blended into cotton cheeks
      ctx.beginPath();
      ctx.ellipse(earL_x, earY + headR * 0.14, headR * 0.42 + pad, headR * 0.56 + pad, 0.16, 0, Math.PI * 2);
      ctx.ellipse(earR_x, earY + headR * 0.10, headR * 0.39 + pad, headR * 0.52 + pad, -0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pass A: delicate warm-stone outline so pure white Bichon pops against sky
    ctx.fillStyle = '#D9D0C2';
    traceHeadCloud(1.8);

    // Pass B: seamless pure snow-white marshmallow interior
    const domeGrad = ctx.createRadialGradient(-headR * 0.18, -headR * 0.3, headR * 0.12, 0, headR * 0.08, headR * 1.32);
    domeGrad.addColorStop(0, '#FFFFFF');
    domeGrad.addColorStop(0.74, '#FFFDFB');
    domeGrad.addColorStop(1, '#F3EEE5');
    ctx.fillStyle = domeGrad;
    traceHeadCloud(0);

    // Subtle gentle inner ear crease on near ear (soft plush hint, never harsh)
    ctx.strokeStyle = 'rgba(196, 184, 166, 0.34)';
    ctx.lineWidth = Math.max(1.3, headR * 0.045);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(earL_x + headR * 0.06, earY + headR * 0.18, headR * 0.34, 0.55, Math.PI * 0.92);
    ctx.stroke();

    // Face center shifts gently right in 3/4 running view, centered in front view
    const fx = facingFront ? 0 : headR * 0.20;
    const fy = headR * 0.06;

    // Subtle soft plush cheek highlight under eyes (no dark rings!)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(fx, fy + headR * 0.28, headR * 0.42, headR * 0.30, 0, 0, Math.PI * 2);
    ctx.fill();

    // 5. Eyes — authentic glossy dark Bichon eyes (spaced harmoniously like 球球2.HEIC & 球球3.mp4)
    const eyeSpread = facingFront ? headR * 0.36 : headR * 0.31;
    const eyeY = fy - headR * 0.06;
    const leftEyeX = fx - eyeSpread;
    const rightEyeX = fx + eyeSpread * (facingFront ? 1 : 0.88);
    const eyeR = headR * 0.118;

    [
      { x: leftEyeX, dir: 1 },
      { x: rightEyeX, dir: -1 }
    ].forEach((e) => {
      // Subtle authentic Bichon soft pinkish-peach tear corner warmth
      ctx.fillStyle = 'rgba(218, 162, 156, 0.34)';
      ctx.beginPath();
      ctx.arc(e.x + e.dir * eyeR * 0.55, eyeY + eyeR * 0.32, eyeR * 0.72, 0, Math.PI * 2);
      ctx.fill();

      if (isHappyEyes) {
        ctx.strokeStyle = '#1E1917';
        ctx.lineWidth = Math.max(2.2, headR * 0.065);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(e.x, eyeY + eyeR * 0.35, eyeR * 0.95, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else if (isBlinking) {
        ctx.strokeStyle = '#2A221F';
        ctx.lineWidth = Math.max(2, headR * 0.055);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(e.x - eyeR, eyeY + 1);
        ctx.quadraticCurveTo(e.x, eyeY + eyeR * 0.45, e.x + eyeR, eyeY + 1);
        ctx.stroke();
      } else {
        // Dark glossy orb
        ctx.fillStyle = '#1A1412';
        ctx.beginPath();
        ctx.ellipse(e.x, eyeY, eyeR * 1.02, eyeR * 0.98, 0, 0, Math.PI * 2);
        ctx.fill();

        // Twin catchlights (lively loving expression from 球球2.HEIC)
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(e.x - eyeR * 0.34, eyeY - eyeR * 0.34, eyeR * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(e.x + eyeR * 0.3, eyeY + eyeR * 0.28, eyeR * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 6. Matte black button nose (inverted rounded triangle)
    const noseX = fx + (facingFront ? 0 : headR * 0.03);
    const noseY = fy + headR * 0.14;
    const nw = headR * 0.175;
    const nh = headR * 0.135;

    ctx.fillStyle = '#1B1B1E';
    ctx.beginPath();
    ctx.moveTo(noseX - nw, noseY - nh * 0.25);
    ctx.quadraticCurveTo(noseX, noseY - nh * 0.95, noseX + nw, noseY - nh * 0.25);
    ctx.quadraticCurveTo(noseX + nw * 0.9, noseY + nh * 0.95, noseX, noseY + nh * 1.02);
    ctx.quadraticCurveTo(noseX - nw * 0.9, noseY + nh * 0.95, noseX - nw, noseY - nh * 0.25);
    ctx.closePath();
    ctx.fill();

    // Subtle matte sheen on top of nose
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.beginPath();
    ctx.ellipse(noseX - nw * 0.25, noseY - nh * 0.28, nw * 0.32, nh * 0.18, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // 7. Authentic Bichon black-rimmed smile & happy bobbing pink tongue (from 球球3.mp4!)
    const mouthY = noseY + nh * 1.25;
    ctx.strokeStyle = '#252221';
    ctx.lineWidth = Math.max(1.8, headR * 0.05);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(noseX, noseY + nh * 0.92);
    ctx.lineTo(noseX, mouthY + headR * 0.03);
    ctx.stroke();

    if (showTongue) {
      // Open joyful smile cavity
      ctx.fillStyle = '#2E2323';
      ctx.beginPath();
      ctx.arc(noseX, mouthY + headR * 0.04, headR * 0.15, 0, Math.PI);
      ctx.fill();

      // Cute pink tongue bobbing with stride
      ctx.save();
      ctx.translate(noseX, mouthY + headR * 0.08);
      ctx.rotate(tongueWag * 0.12);
      const tGrad = ctx.createLinearGradient(0, 0, 0, headR * 0.24);
      tGrad.addColorStop(0, '#F28A9B');
      tGrad.addColorStop(1, '#DF667B');
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.ellipse(0, headR * 0.11, headR * 0.105, headR * 0.145, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(175, 62, 82, 0.4)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, headR * 0.02);
      ctx.lineTo(0, headR * 0.18);
      ctx.stroke();
      ctx.restore();
    }

    // Gentle Bichon smile curve
    ctx.strokeStyle = '#24201F';
    ctx.lineWidth = Math.max(2, headR * 0.052);
    ctx.beginPath();
    ctx.moveTo(noseX - headR * 0.17, mouthY + headR * 0.02);
    ctx.quadraticCurveTo(noseX - headR * 0.07, mouthY + headR * 0.13, noseX, mouthY + headR * 0.04);
    ctx.quadraticCurveTo(noseX + headR * 0.07, mouthY + headR * 0.13, noseX + headR * 0.17, mouthY + headR * 0.02);
    ctx.stroke();

    ctx.restore();
  }

  /* ==========================================================================
     Scene Renderers (Park Jog Track vs Clean Transparent Character)
     ========================================================================== */
  function drawParkBackdrop(ctx, w, h, scrollPx, active) {
    // Soft sunlit morning eucalyptus-meadow sky with crisp contrast for snow-white QiuQiu
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#CFE7E0');
    sky.addColorStop(0.56, '#E8F3EE');
    sky.addColorStop(0.60, '#C7E0D5');
    sky.addColorStop(0.75, '#B7D5C8');
    sky.addColorStop(0.76, '#E9DAC4');
    sky.addColorStop(1, '#DFCCB1');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft rolling distant hills (parallax 0.25x)
    const hillOffset = (scrollPx * 0.22) % w;
    ctx.fillStyle = 'rgba(155, 198, 184, 0.38)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    for (let x = -w; x <= w * 2; x += w * 0.5) {
      const px = x - hillOffset;
      ctx.quadraticCurveTo(px + w * 0.25, h * 0.52, px + w * 0.5, h * 0.72);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Soft floating clouds (parallax 0.15x)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    CLOUDS.forEach((c) => {
      let cx = ((c.x * w - scrollPx * 0.14) % (w + 120));
      if (cx < -60) cx += w + 120;
      const cy = c.y * h;
      const r = 14 * c.s;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.9, cy - r * 0.25, r * 1.15, 0, Math.PI * 2);
      ctx.arc(cx + r * 1.85, cy, r * 0.9, 0, Math.PI * 2);
      ctx.fill();
    });

    // Warm sunlit jogging path dashes (1.0x scroll synced to BPM!)
    const trackY = h * 0.84;
    ctx.strokeStyle = 'rgba(45, 106, 94, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.76);
    ctx.lineTo(w, h * 0.76);
    ctx.stroke();

    const dashGap = 54;
    const dashShift = scrollPx % dashGap;
    ctx.fillStyle = 'rgba(217, 107, 79, 0.28)';
    for (let x = -dashGap; x < w + dashGap; x += dashGap) {
      drawRoundRectPath(ctx, x - dashShift, trackY, 22, 5, 3);
      ctx.fill();
    }

    // Tiny cute grass blades & wildflowers along edge (0.65x parallax)
    const flowerGap = 92;
    const flowerShift = (scrollPx * 0.65) % flowerGap;
    for (let x = -flowerGap; x < w + flowerGap; x += flowerGap) {
      const fx = x - flowerShift;
      const fy = h * 0.75;
      ctx.strokeStyle = '#5F9A88';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx - 3, fy - 9);
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 4, fy - 7);
      ctx.stroke();

      ctx.fillStyle = '#F6D848';
      ctx.beginPath();
      ctx.arc(fx + 6, fy - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little paw-print puffs drifting behind QiuQiu when running
    if (active) {
      const pawShift = (scrollPx * 0.9) % 72;
      for (let i = 0; i < 3; i++) {
        const px = w * 0.36 - i * 36 - pawShift * 0.5;
        const py = h * 0.82 - (i % 2) * 6;
        const alpha = Math.max(0, 0.52 - i * 0.16);
        ctx.fillStyle = 'rgba(217, 107, 79, ' + alpha + ')';
        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.arc(px - 4, py - 4, 2, 0, Math.PI * 2);
        ctx.arc(px, py - 5.5, 2, 0, Math.PI * 2);
        ctx.arc(px + 4, py - 4, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* ==========================================================================
     QiuQiuAnimator Controller Class
     ========================================================================== */
  class QiuQiuAnimator {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      const opts = options || {};
      this.mode = opts.mode || 'idle'; // 'jog' | 'idle' | 'cheer' | 'breathe' | 'squat'
      this.outfit = opts.outfit || 'bandana'; // 'bandana' (球球3) | 'harness' (球球1/2)
      this.showTrack = !!opts.showTrack;
      this.bpm = opts.bpm || 180;
      this.running = !!opts.running;
      this.breathPhase = 'idle'; // 'idle' | 'inhale' | 'hold' | 'exhale'

      this.rafId = null;
      this.lastTs = 0;
      this.clockSec = 0;
      this.scrollPx = 0;
      this.stridePhase = 0;
      this.hopTimer = 0;
      this.nextBlinkAt = 2.6 + Math.random() * 2.0;
      this.destroyed = false;

      // Optional external audio clock sync callback returning current continuous beat count
      this.getBeatPhase = opts.getBeatPhase || null;

      this.startLoop();
    }

    setMode(nextMode) {
      this.mode = nextMode;
    }

    setOutfit(nextOutfit) {
      this.outfit = nextOutfit === 'harness' ? 'harness' : 'bandana';
    }

    setBpm(nextBpm) {
      this.bpm = Math.max(140, Math.min(200, nextBpm || 180));
    }

    setRunning(isRunning) {
      this.running = !!isRunning;
    }

    setBreathPhase(phase) {
      this.breathPhase = phase || 'idle';
    }

    triggerHop() {
      this.hopTimer = 0.55;
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    startLoop() {
      const tick = (ts) => {
        if (this.destroyed) return;
        if (!this.lastTs) this.lastTs = ts;
        const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
        this.lastTs = ts;

        if (!document.hidden) {
          this.update(dt);
          this.render();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    update(dt) {
      this.clockSec += dt;
      if (this.hopTimer > 0) {
        this.hopTimer = Math.max(0, this.hopTimer - dt);
      }

      if (this.clockSec > this.nextBlinkAt + 0.16) {
        this.nextBlinkAt = this.clockSec + 2.8 + Math.random() * 2.4;
      }

      if (this.mode === 'jog' && this.running) {
        const beatsPerSec = this.bpm / 60;
        if (this.getBeatPhase) {
          // Exact hardware AudioContext beat phase lock (1 stride half-cycle per beat -> zero drift over 60+ min!)
          this.stridePhase = this.getBeatPhase() * Math.PI;
        } else {
          this.stridePhase += dt * beatsPerSec * Math.PI;
        }
        this.scrollPx += dt * beatsPerSec * 44;
      } else if (this.mode === 'cheer') {
        this.stridePhase += dt * 7.5;
      } else if (this.mode === 'squat') {
        this.stridePhase += dt * 1.4;
      } else {
        this.stridePhase += dt * 2.6;
      }
    }

    render() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(80, Math.round(rect.width || this.canvas.width || 240));
      const h = Math.max(80, Math.round(rect.height || this.canvas.height || 180));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
      }

      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      if (this.showTrack) {
        drawParkBackdrop(ctx, w, h, this.scrollPx, this.running);
      }

      const blinking = this.clockSec >= this.nextBlinkAt && this.clockSec <= this.nextBlinkAt + 0.14;
      const hopArc = this.hopTimer > 0 ? Math.sin((this.hopTimer / 0.55) * Math.PI) * 16 : 0;

      if (this.mode === 'cheer') {
        this.drawCheerPose(ctx, w, h, blinking, hopArc);
      } else if (this.mode === 'breathe') {
        this.drawBreathePose(ctx, w, h, blinking);
      } else {
        this.drawFullBodyJogOrIdle(ctx, w, h, blinking, hopArc);
      }

      ctx.restore();
    }

    drawFullBodyJogOrIdle(ctx, w, h, blinking, hopArc) {
      const isJogging = this.mode === 'jog' && this.running;
      const scale = Math.min(w / 220, h / 172) * (this.showTrack ? 1.0 : 1.18);
      const groundY = this.showTrack ? h * 0.80 : h * 0.84;
      const cx = w * 0.50;

      const s = this.stridePhase;
      const bounce = isJogging ? Math.abs(Math.sin(s)) * 11 * scale : Math.sin(this.clockSec * 2.2) * 1.6 * scale;
      const bodyY = groundY - 46 * scale - bounce - hopArc * scale;
      const bodyTilt = isJogging ? Math.sin(s * 2) * 0.045 : 0;

      // Ground contact shadow (shrinks naturally as QiuQiu bounces up!)
      ctx.fillStyle = 'rgba(31, 41, 51, 0.16)';
      const shadowScale = Math.max(0.68, 1 - (bounce + hopArc) / (46 * scale));
      ctx.beginPath();
      ctx.ellipse(cx + 2 * scale, groundY + 4 * scale, 52 * scale * shadowScale, 8.5 * scale * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, bodyY);
      ctx.rotate(bodyTilt);

      // Diagonal trot angles (pair A: front-right + back-left, pair B: front-left + back-right)
      const swingA = isJogging ? Math.sin(s) * 0.56 : 0;
      const swingB = isJogging ? -Math.sin(s) * 0.56 : 0;
      const liftA = isJogging ? Math.max(0, Math.cos(s)) * 9 * scale : 0;
      const liftB = isJogging ? Math.max(0, -Math.cos(s)) * 9 * scale : 0;

      const legLen = 37 * scale;
      const legThick = 15 * scale;

      // 1. Far-side legs (drawn behind fluffy body)
      drawFluffyLeg(ctx, -26 * scale, 10 * scale, swingB, liftB, legLen, legThick, true, liftB > 4 * scale);
      drawFluffyLeg(ctx, 19 * scale, 10 * scale, swingA, liftA, legLen, legThick, true, liftA > 4 * scale);

      // 2. Wagging feathery white Bichon tail (happy faster wag when jogging!)
      const wagSpeed = isJogging ? Math.sin(s * 2) * 0.36 : Math.sin(this.clockSec * 5.2) * 0.26;
      drawPlumeTail(ctx, -38 * scale, -8 * scale, wagSpeed, scale);

      // 3. Seamless plump snow-white Bichon torso (outer soft contour -> unified marshmallow fill)
      const rx = 40 * scale;
      const ry = 25 * scale;
      ctx.fillStyle = '#DDD5C8';
      BODY_PUFFS.forEach((pf) => {
        ctx.beginPath();
        ctx.arc(pf.x * rx, pf.y * ry, pf.r * ry * 1.14 + 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.beginPath();
      ctx.ellipse(0, 0, rx + 1.6, ry + 1.6, 0, 0, Math.PI * 2);
      ctx.fill();

      const bodyGrad = ctx.createRadialGradient(-8 * scale, -14 * scale, 4 * scale, 0, 4 * scale, rx * 1.25);
      bodyGrad.addColorStop(0, '#FFFFFF');
      bodyGrad.addColorStop(0.76, '#FFFDFB');
      bodyGrad.addColorStop(1, '#F1ECE3');
      ctx.fillStyle = bodyGrad;
      BODY_PUFFS.forEach((pf) => {
        ctx.beginPath();
        ctx.arc(pf.x * rx, pf.y * ry, pf.r * ry * 1.14, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // 4. Grey harness if selected (wraps torso cleanly!)
      if (this.outfit === 'harness') {
        drawGreyHarness(ctx, 4 * scale, 0, scale);
      }

      // 5. Near-side plush Bichon legs
      drawFluffyLeg(ctx, -22 * scale, 12 * scale, swingA, liftA, legLen, legThick, false, liftA > 4 * scale);
      drawFluffyLeg(ctx, 22 * scale, 12 * scale, swingB, liftB, legLen, legThick, false, liftB > 4 * scale);

      // 6. Yellow patterned bandana if selected (draped right beneath head!)
      const flutter = isJogging ? Math.sin(s * 2) : Math.sin(this.clockSec * 2.5) * 0.3;
      if (this.outfit === 'bandana') {
        drawYellowBandana(ctx, 32 * scale, -4 * scale, scale, flutter);
      }

      // 7. Iconic round marshmallow Bichon head
      const earBounce = isJogging ? Math.sin(s * 2 - 0.5) * 3.8 * scale : Math.sin(this.clockSec * 2.4) * 0.9 * scale;
      const headTilt = isJogging ? Math.sin(s) * 0.05 : Math.sin(this.clockSec * 1.4) * 0.06;
      drawBichonHead(ctx, 36 * scale, -26 * scale, 29 * scale, {
        earBounce: earBounce,
        headTilt: headTilt,
        blinking: blinking,
        happyEyes: hopArc > 6,
        showTongue: isJogging || hopArc > 3,
        facingFront: false,
        tongueWag: Math.sin(s * 2)
      });

      ctx.restore();
    }

    drawCheerPose(ctx, w, h, blinking, hopArc) {
      const scale = Math.min(w / 150, h / 150);
      const cx = w * 0.5;
      const cy = h * 0.60 - hopArc * 0.5 - Math.abs(Math.sin(this.stridePhase)) * 5 * scale;

      // Ground shadow
      ctx.fillStyle = 'rgba(31, 41, 51, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.89, 36 * scale, 7 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Floating crisp vector celebration sparkles & mini heart around cheering QiuQiu
      const sparkPhase = this.clockSec * 3.2;
      drawSparkleStar(ctx, cx - 48 * scale, cy - 30 * scale + Math.sin(sparkPhase) * 4, 8 * scale, '#F4B942');
      drawMiniHeart(ctx, cx + 48 * scale, cy - 32 * scale + Math.cos(sparkPhase) * 4, 7.5 * scale, '#E6735C');
      drawSparkleStar(ctx, cx + 38 * scale, cy - 52 * scale - Math.sin(sparkPhase) * 3, 5.5 * scale, '#4FB2A0');

      ctx.save();
      ctx.translate(cx, cy);

      // Tail wagging excitedly behind
      drawPlumeTail(ctx, 26 * scale, 18 * scale, Math.sin(this.clockSec * 10) * 0.45, scale * 0.85);

      // Seated hind paws
      drawFluffyPuff(ctx, -20 * scale, 32 * scale, 13 * scale, true);
      drawFluffyPuff(ctx, 20 * scale, 32 * scale, 13 * scale, true);

      // Upright fluffy seated body
      drawFluffyPuff(ctx, 0, 12 * scale, 28 * scale, false);
      drawFluffyPuff(ctx, -14 * scale, 22 * scale, 18 * scale, true);
      drawFluffyPuff(ctx, 14 * scale, 22 * scale, 18 * scale, true);

      // Outfit on front chest
      if (this.outfit === 'bandana') {
        drawYellowBandana(ctx, 0, -4 * scale, scale * 0.95, Math.sin(this.stridePhase) * 0.7);
      } else {
        drawGreyHarness(ctx, -4 * scale, 6 * scale, scale * 0.85);
      }

      // Both fluffy front paws raised high waving cheerfully!
      const waveL = Math.sin(this.stridePhase) * 0.28;
      const waveR = -Math.sin(this.stridePhase) * 0.28;
      drawFluffyLeg(ctx, -22 * scale, -2 * scale, -2.45 + waveL, 0, 26 * scale, 13 * scale, false, true);
      drawFluffyLeg(ctx, 22 * scale, -2 * scale, 2.45 + waveR, 0, 26 * scale, 13 * scale, false, true);

      // Joyful front-facing Bichon head!
      drawBichonHead(ctx, 0, -24 * scale, 30 * scale, {
        earBounce: Math.sin(this.stridePhase * 1.2) * 2.5 * scale,
        headTilt: Math.sin(this.stridePhase * 0.6) * 0.06,
        blinking: blinking,
        happyEyes: Math.sin(this.clockSec * 2) > 0.4,
        showTongue: true,
        facingFront: true,
        tongueWag: Math.sin(this.stridePhase)
      });

      ctx.restore();
    }

    drawBreathePose(ctx, w, h, blinking) {
      const scale = Math.min(w / 170, h / 145);
      const cx = w * 0.5;
      const baseY = h * 0.66;

      // Smooth breathing expansion linked to 360° pacer phase
      let targetExp = 0;
      if (this.breathPhase === 'inhale' || this.breathPhase === 'hold') {
        targetExp = 1;
      } else if (this.breathPhase === 'exhale') {
        targetExp = -0.35;
      } else {
        targetExp = Math.sin(this.clockSec * 1.4) * 0.35;
      }
      if (typeof this._exp !== 'number') this._exp = 0;
      this._exp += (targetExp - this._exp) * 0.07;

      // Gentle 360° eucalyptus breath halo behind QiuQiu
      const haloR = (48 + this._exp * 11) * scale;
      const haloColor =
        this.breathPhase === 'exhale'
          ? 'rgba(217, 107, 79, 0.18)'
          : this.breathPhase === 'hold'
            ? 'rgba(212, 154, 58, 0.22)'
            : 'rgba(75, 139, 126, 0.20)';
      ctx.fillStyle = haloColor;
      ctx.beginPath();
      ctx.arc(cx, baseY - 12 * scale, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Cozy yoga mat oval under resting QiuQiu
      ctx.fillStyle = 'rgba(45, 106, 94, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 24 * scale, 64 * scale, 12 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, baseY);

      // Resting curled belly expanding smoothly with 360° breath
      const bScaleX = 1 + this._exp * 0.075;
      const bScaleY = 1 + this._exp * 0.095;
      ctx.save();
      ctx.scale(bScaleX, bScaleY);
      drawPlumeTail(ctx, -40 * scale, 4 * scale, Math.sin(this.clockSec * 1.6) * 0.15, scale * 0.8);
      drawFluffyPuff(ctx, -18 * scale, 8 * scale, 26 * scale, true);
      drawFluffyPuff(ctx, 10 * scale, 10 * scale, 24 * scale, false);
      if (this.outfit === 'harness') {
        drawGreyHarness(ctx, -2 * scale, 4 * scale, scale * 0.85);
      }
      ctx.restore();

      // Front paws neatly tucked forward (just like 球球2.HEIC lying on the sofa!)
      drawFluffyPuff(ctx, -14 * scale, 22 * scale, 12 * scale, false);
      drawFluffyPuff(ctx, 16 * scale, 22 * scale, 12 * scale, false);

      if (this.outfit === 'bandana') {
        drawYellowBandana(ctx, 2 * scale, 6 * scale, scale * 0.85, 0);
      }

      // Calm serene Bichon face resting warmly forward
      drawBichonHead(ctx, 2 * scale, -14 * scale - this._exp * 2.5 * scale, 29 * scale, {
        earBounce: -this._exp * 1.4 * scale,
        headTilt: Math.sin(this.clockSec * 0.9) * 0.03,
        blinking: blinking || this.breathPhase === 'exhale',
        happyEyes: this.breathPhase === 'hold',
        showTongue: false,
        facingFront: true
      });

      ctx.restore();
    }
  }

  ns.QiuQiuAnimator = QiuQiuAnimator;
})(window.JalinApp);
