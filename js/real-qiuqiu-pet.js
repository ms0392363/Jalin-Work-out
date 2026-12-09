window.JalinApp = window.JalinApp || {};

(function (ns) {
  'use strict';

  /* ==========================================================================
     RealQiuQiuPet — 100% Authentic Real-Photo Articulated Desktop-Pet Engine
     Uses real cutout body parts directly from 球球1.jpg, 球球2.HEIC, and 球球3.mp4:
       - stand: standing upright on all 4 legs wearing yellow bandana, wagging tail & tilting head
       - walk:  smooth 4-leg stroll back & forth above the timer dock, auto-turning left/right
       - run:   lively diagonal-trot run across the timer dock with bouncy stride & fast tail wag
       - sit:   real sitting 球球1 rig with wagging feathery plume tail & curious head tilt
       - lie:   real ultra-HD lounging 球球2 rig with calm resting breathing & loving head sway
     ========================================================================== */

  const PET_PARTS = {
    walkHead: 'assets/pet-walk-head.png',
    walkTorso: 'assets/pet-walk-torso.png',
    walkFLeg: 'assets/pet-walk-fleg.png',
    walkBLeg: 'assets/pet-walk-bleg.png',
    walkTail: 'assets/pet-walk-tail.png',
    sitBody: 'assets/pet-sit-body.png',
    sitHead: 'assets/pet-sit-head.png',
    sitTail: 'assets/pet-sit-tail.png',
    lieBody: 'assets/pet-lie-body.png',
    lieHead: 'assets/pet-lie-head.png'
  };

  const REAL_QIUQIU_QUOTES = [
    '汪！球球在這裡陪妳喔～今天先從 360° 輕鬆深呼吸開始 🐾',
    '保加利亞分腿蹲慢慢下放 3 秒，球球盯著幫妳數 1、2、3！💛',
    '記得吸氣時肋骨往前後左右撐開，肩膀放輕鬆不要聳起來喔 ✨',
    '做完這組記得喝一小口水，球球搖尾巴等妳休息好 🐾',
    '15kg 彈力帶面拉把胸口打開、肩膀外旋，整個人會越練越挺拔！💛',
    '15kg 彈力帶坐姿划船記得手肘沿身體往後拉、夾緊背肌，球球給妳拍拍手 🐾',
    '不需要勉強拼大重量，穩定呼吸＋不折腰就是最棒的訓練！✨',
    '膝蓋對準第二、三腳趾，穩穩踩實地板，球球幫妳加油 💛',
    '汪！妳每完成一組，球球就多搖十下尾巴慶祝喔 🐾',
    '覺得累的時候吐一口長長慢氣，核心穩住再慢慢推起～',
    'Zone 2 超慢跑保持可以微笑說話的節奏，球球一路陪跑 💛',
    '動作寧可慢一點、標準一點，肌肉與骨骼會非常感謝妳喔 ✨',
    '組間休息直接點下面計時器，時間到球球會準時叫妳 🐾',
    '下背不拱、肋骨不外翻，像穿了隱形氣囊護腰一樣穩！💛',
    '今天願意打開課表動起來，就已經贏過昨天的自己 100 分了 🐾',
    '保加利亞分腿蹲身體微前傾 25°，力量就會乖乖走到臀部喔 ✨',
    '彈力帶動作慢慢放回不急著彈回去，離心控制讓效果直接翻倍！💛',
    '記得微收下巴、頭頂往天花板延伸，脖子放鬆才不會痠喔 🐾',
    '訓練完別忘了留 10 分鐘伸展＋躺姿長吐氣，晚上會更好睡 ✨',
    '汪汪！點我一下球球就會開心跳起來換動作跟講新語錄喔 💛',
    '每週穩定 3 天重訓＋低衝擊有氧，體力跟骨密度會越來越強壯 🐾',
    '臀橋頂峰停頓 2 秒感受臀部緊實，千萬不要用腰去硬頂喔！✨',
    '就算今天精神沒那麼滿，先做完 10 分鐘熱身與核心也超級棒 💛',
    '練完記得補充優質蛋白質與水分，球球陪妳一起變更健康 🐾',
    '不管切到哪一頁，球球都會乖乖在計時器上面走來走去幫妳打氣喔！💛'
  ];

  // Weighted next-state transitions for organic doggie behavior
  const STATE_TRANSITIONS = {
    stand: [
      { state: 'walk', w: 34 },
      { state: 'run', w: 18 },
      { state: 'sit', w: 28 },
      { state: 'lie', w: 20 }
    ],
    walk: [
      { state: 'sit', w: 30 },
      { state: 'stand', w: 26 },
      { state: 'run', w: 24 },
      { state: 'lie', w: 20 }
    ],
    run: [
      { state: 'walk', w: 32 },
      { state: 'stand', w: 28 },
      { state: 'sit', w: 28 },
      { state: 'lie', w: 12 }
    ],
    sit: [
      { state: 'walk', w: 34 },
      { state: 'stand', w: 24 },
      { state: 'lie', w: 24 },
      { state: 'run', w: 18 }
    ],
    lie: [
      { state: 'sit', w: 34 },
      { state: 'stand', w: 32 },
      { state: 'walk', w: 34 }
    ]
  };

  const STATE_DURATIONS = {
    stand: [3.2, 5.4],
    walk: [4.5, 8.2],
    run: [2.8, 4.8],
    sit: [4.6, 8.0],
    lie: [5.5, 9.0]
  };

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function pickWeightedNext(current) {
    const list = STATE_TRANSITIONS[current] || STATE_TRANSITIONS.stand;
    let total = 0;
    for (let i = 0; i < list.length; i++) total += list[i].w;
    let r = Math.random() * total;
    for (let i = 0; i < list.length; i++) {
      r -= list[i].w;
      if (r <= 0) return list[i].state;
    }
    return list[0].state;
  }

  function drawSparkle(ctx, x, y, r, color) {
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
    ctx.moveTo(0, r * 0.72);
    ctx.bezierCurveTo(-r * 1.15, r * 0.05, -r * 1.1, -r * 0.9, 0, -r * 0.28);
    ctx.bezierCurveTo(r * 1.1, -r * 0.9, r * 1.15, r * 0.05, 0, r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  class RealQiuQiuPet {
    constructor(canvas, hitBtn, bubbleEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hitBtn = hitBtn;
      this.bubbleEl = bubbleEl;

      this.imgs = {};
      this.loadedCount = 0;
      this.totalCount = Object.keys(PET_PARTS).length;
      this.ready = false;

      // Current visual state & crossfade transition
      this.state = 'sit'; // 'stand' | 'walk' | 'run' | 'sit' | 'lie'
      this.prevState = 'sit';
      this.fadeAlpha = 1.0;
      this.stateTimer = randRange(4.0, 6.2);

      // Position along the timer-top runway (normalized 0..1 within safe margins)
      this.posRatio = 0.78; // starts nicely near the right side above timer
      this.facing = -1; // -1 = facing left (native orientation of photos), +1 = facing right
      this.clockSec = 0;
      this.stridePhase = 0;
      this.hopTimer = 0;
      this.excitedTimer = 0;
      this.sparkleTimer = 0;
      this.tapCount = 0;

      // Subtle floating dust puffs behind running paws
      this.puffs = [];

      this.rafId = null;
      this.lastTs = 0;
      this.destroyed = false;

      this.loadAssets();
      this.startLoop();
    }

    loadAssets() {
      Object.keys(PET_PARTS).forEach((key) => {
        const img = new Image();
        img.onload = () => {
          this.loadedCount += 1;
          if (this.loadedCount >= this.totalCount) {
            this.ready = true;
          }
        };
        img.src = PET_PARTS[key];
        this.imgs[key] = img;
      });
    }

    getRigGroup(st) {
      if (st === 'sit') return 'sit';
      if (st === 'lie') return 'lie';
      return 'quad'; // stand, walk, run share one seamless 4-leg articulated rig!
    }

    setState(nextState) {
      if (!STATE_DURATIONS[nextState]) return;
      const oldGroup = this.getRigGroup(this.state);
      const newGroup = this.getRigGroup(nextState);
      if (oldGroup !== newGroup) {
        this.prevState = this.state;
        this.fadeAlpha = 0.0;
      }
      this.state = nextState;
      const range = STATE_DURATIONS[nextState];
      this.stateTimer = randRange(range[0], range[1]);

      // Choose a smart walk/run direction away from the closer boundary
      if (nextState === 'walk' || nextState === 'run') {
        if (this.posRatio < 0.25) {
          this.facing = 1;
        } else if (this.posRatio > 0.75) {
          this.facing = -1;
        } else {
          this.facing = Math.random() < 0.5 ? -1 : 1;
        }
      }
    }

    triggerCheerInteraction() {
      this.tapCount += 1;
      this.hopTimer = 0.52;
      this.excitedTimer = 2.4;
      this.sparkleTimer = 1.1;

      // Playfully wake up or cycle pose on clicks so user sees every behavior!
      if (this.state === 'lie') {
        this.setState(Math.random() < 0.5 ? 'sit' : 'stand');
      } else if (this.tapCount % 2 === 0) {
        const pool = ['walk', 'run', 'sit', 'stand', 'lie'].filter((s) => s !== this.state);
        this.setState(pool[Math.floor(Math.random() * pool.length)]);
      } else {
        this.stateTimer = Math.max(this.stateTimer, 3.0);
      }
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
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
      if (this.fadeAlpha < 1.0) {
        this.fadeAlpha = Math.min(1.0, this.fadeAlpha + dt * 5.2);
      }
      if (this.hopTimer > 0) this.hopTimer = Math.max(0, this.hopTimer - dt);
      if (this.excitedTimer > 0) this.excitedTimer = Math.max(0, this.excitedTimer - dt);
      if (this.sparkleTimer > 0) this.sparkleTimer = Math.max(0, this.sparkleTimer - dt);

      // Autonomous state switcher
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.setState(pickWeightedNext(this.state));
      }

      // Movement along the timer-top runway
      const rect = this.canvas.getBoundingClientRect();
      const viewW = Math.max(220, rect.width || 276);
      const padPx = 56;
      const trackSpan = Math.max(40, viewW - padPx * 2);

      if (this.state === 'walk') {
        const speedPx = 30;
        this.posRatio += (this.facing * speedPx * dt) / trackSpan;
        this.stridePhase += dt * 7.2;
        if (this.posRatio <= 0.0) {
          this.posRatio = 0.0;
          this.facing = 1;
        } else if (this.posRatio >= 1.0) {
          this.posRatio = 1.0;
          this.facing = -1;
        }
      } else if (this.state === 'run') {
        const speedPx = 70;
        this.posRatio += (this.facing * speedPx * dt) / trackSpan;
        this.stridePhase += dt * 15.2;
        if (Math.random() < dt * 7.5 && this.puffs.length < 6) {
          const px = padPx + this.posRatio * trackSpan - this.facing * 18;
          this.puffs.push({ x: px, y: 0, life: 0.45, maxLife: 0.45, r: 3.5 + Math.random() * 2.5 });
        }
        if (this.posRatio <= 0.0) {
          this.posRatio = 0.0;
          this.facing = 1;
        } else if (this.posRatio >= 1.0) {
          this.posRatio = 1.0;
          this.facing = -1;
        }
      } else {
        this.stridePhase += dt * 2.4;
      }

      // Update tiny paw dust puffs
      for (let i = this.puffs.length - 1; i >= 0; i--) {
        this.puffs[i].life -= dt;
        this.puffs[i].y -= dt * 12;
        if (this.puffs[i].life <= 0) this.puffs.splice(i, 1);
      }

      // Sync clickable hit button & speech-bubble pointer directly to QiuQiu's live X coordinate!
      const liveX = padPx + this.posRatio * trackSpan;
      if (this.hitBtn) {
        this.hitBtn.style.left = Math.round(liveX - 48) + 'px';
      }
      if (this.bubbleEl) {
        const distFromRight = Math.max(22, Math.min(viewW - 24, Math.round(viewW - liveX)));
        this.bubbleEl.style.setProperty('--qq-arrow-right', distFromRight + 'px');
      }
    }

    drawPart(ctx, img, px, py, ax, ay, w, h, rad) {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      ctx.save();
      ctx.translate(px, py);
      if (rad) ctx.rotate(rad);
      ctx.drawImage(img, -w * ax, -h * ay, w, h);
      ctx.restore();
    }

    drawQuadRig(ctx, cx, groundY, scale, mode) {
      const isWalk = mode === 'walk';
      const isRun = mode === 'run';
      const isMoving = isWalk || isRun;
      const excited = this.excitedTimer > 0;
      const s = this.stridePhase;

      const bounce = isRun
        ? Math.abs(Math.sin(s)) * 7.5 * scale
        : isWalk
          ? Math.abs(Math.sin(s)) * 2.6 * scale
          : Math.sin(this.clockSec * 2.6) * 0.9 * scale;
      const hopArc = this.hopTimer > 0 ? Math.sin((this.hopTimer / 0.52) * Math.PI) * 18 * scale : 0;

      // Ground contact shadow right under real paws
      const shScale = Math.max(0.65, 1 - (bounce + hopArc) / (45 * scale));
      ctx.fillStyle = 'rgba(31, 41, 51, 0.20)';
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 2 * scale, 40 * scale * shScale, 5.5 * scale * shScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, groundY - 38 * scale - bounce - hopArc);
      // Native photos face LEFT (-1); flip horizontally when moving/facing RIGHT (+1)
      if (this.facing === 1) ctx.scale(-1, 1);

      const torsoTilt = isRun
        ? Math.sin(s * 2) * 0.05
        : isWalk
          ? Math.sin(s) * 0.025
          : 0;
      ctx.rotate(torsoTilt);

      // Leg stride angles (diagonal trot when running, gentle stroll when walking, planted when standing)
      const amp = isRun ? 0.44 : isWalk ? 0.24 : 0;
      const legA = isMoving ? Math.sin(s) * amp : 0;
      const legB = isMoving ? -Math.sin(s) * amp : 0;
      const liftA = isMoving ? Math.max(0, Math.cos(s)) * (isRun ? 6 : 2.5) * scale : 0;
      const liftB = isMoving ? Math.max(0, -Math.cos(s)) * (isRun ? 6 : 2.5) * scale : 0;

      // Subtle warm shadow behind real dog
      ctx.shadowColor = 'rgba(31, 41, 51, 0.22)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;

      // 1. Far-side legs (behind torso & near legs — zero GPU filter overhead on iPhone!)
      this.drawPart(ctx, this.imgs.walkBLeg, 22 * scale, -1 * scale - liftB * 0.5, 0.5, 0.16, 24 * scale, 45 * scale, legB);
      this.drawPart(ctx, this.imgs.walkFLeg, -14 * scale, 0 - liftA * 0.5, 0.5, 0.16, 24 * scale, 46 * scale, legA);

      // 2. Real feathery plume tail wagging happily!
      const wagFreq = excited ? 18 : isRun ? 15 : isWalk ? 9.5 : 6.2;
      const wagAmp = excited ? 0.44 : isRun ? 0.36 : 0.24;
      const tailRad = -2.48 + Math.sin(this.clockSec * wagFreq) * wagAmp;
      this.drawPart(ctx, this.imgs.walkTail, 34 * scale, -12 * scale, 0.34, 0.16, 27 * scale, 43 * scale, tailRad);

      // 3. Near-side legs (tucked neatly right under the fluffy white Bichon belly -> ZERO visible joint seam!)
      this.drawPart(ctx, this.imgs.walkBLeg, 29 * scale, 0 - liftA * 0.5, 0.5, 0.16, 26 * scale, 47 * scale, legA);
      this.drawPart(ctx, this.imgs.walkFLeg, -22 * scale, 1 * scale - liftB * 0.5, 0.5, 0.16, 26 * scale, 48 * scale, legB);

      // 4. Real plush Bichon side torso (gentle breathing scaleY)
      const breath = 1 + Math.sin(this.clockSec * 2.5) * 0.022;
      ctx.save();
      ctx.scale(1, breath);
      this.drawPart(ctx, this.imgs.walkTorso, 6 * scale, -9 * scale, 0.5, 0.5, 80 * scale, 43 * scale, 0);
      ctx.restore();

      // 5. Real 球球 head + bright yellow patterned dog bandana!
      const headBob = isRun ? Math.sin(s * 2 - 0.4) * 2.4 * scale : isWalk ? Math.sin(s * 2) * 1.0 * scale : 0;
      const headTilt = isMoving
        ? Math.sin(s) * 0.055
        : Math.sin(this.clockSec * 1.45) * 0.10 + (excited ? Math.sin(this.clockSec * 10) * 0.07 : 0);
      this.drawPart(ctx, this.imgs.walkHead, -31 * scale, -10 * scale + headBob, 0.54, 0.64, 70 * scale, 88 * scale, headTilt);

      ctx.restore();
    }

    drawSitRig(ctx, cx, groundY, scale) {
      const excited = this.excitedTimer > 0;
      const hopArc = this.hopTimer > 0 ? Math.sin((this.hopTimer / 0.52) * Math.PI) * 16 * scale : 0;
      const breath = 1 + Math.sin(this.clockSec * 2.3) * 0.024;

      // Ground shadow
      ctx.fillStyle = 'rgba(31, 41, 51, 0.20)';
      ctx.beginPath();
      ctx.ellipse(cx + 2 * scale, groundY - 2 * scale, 39 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, groundY - 40 * scale - hopArc);
      if (this.facing === 1) ctx.scale(-1, 1);

      ctx.shadowColor = 'rgba(31, 41, 51, 0.22)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;

      // 1. Real feathery sitting plume tail wagging continuously!
      const wagFreq = excited ? 17.5 : 7.8;
      const wagAmp = excited ? 0.36 : 0.20;
      const tailRad = -0.18 + Math.sin(this.clockSec * wagFreq) * wagAmp;
      this.drawPart(ctx, this.imgs.sitTail, 34 * scale, 4 * scale, 0.28, 0.16, 26 * scale, 44 * scale, tailRad);

      // 2. Real sitting body + grey harness + front & hind paws
      ctx.save();
      ctx.scale(1, breath);
      this.drawPart(ctx, this.imgs.sitBody, 0, 6 * scale, 0.5, 0.5, 98 * scale, 76 * scale, 0);
      ctx.restore();

      // 3. Real fluffy sitting head — gentle curious head tilt (歪頭看妳!)
      const headTilt = Math.sin(this.clockSec * 1.25) * 0.11 + (excited ? Math.sin(this.clockSec * 9) * 0.06 : 0);
      this.drawPart(ctx, this.imgs.sitHead, -20 * scale, -19 * scale, 0.52, 0.78, 59 * scale, 59 * scale, headTilt);

      ctx.restore();
    }

    drawLieRig(ctx, cx, groundY, scale) {
      const excited = this.excitedTimer > 0;
      const hopArc = this.hopTimer > 0 ? Math.sin((this.hopTimer / 0.52) * Math.PI) * 12 * scale : 0;
      const breathY = 1 + Math.sin(this.clockSec * 1.75) * 0.032;
      const breathX = 1 + Math.sin(this.clockSec * 1.75) * 0.012;

      // Ground shadow
      ctx.fillStyle = 'rgba(31, 41, 51, 0.19)';
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 2 * scale, 44 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, groundY - 35 * scale - hopArc);

      ctx.shadowColor = 'rgba(31, 41, 51, 0.22)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;

      // 1. Ultra-HD lounging body & crossed front paws expanding softly with resting breath
      ctx.save();
      ctx.scale(breathX, breathY);
      this.drawPart(ctx, this.imgs.lieBody, 0, 6 * scale, 0.5, 0.5, 102 * scale, 79 * scale, 0);
      ctx.restore();

      // 2. Ultra-HD front marshmallow head gently swaying lovingly
      const headTilt = Math.sin(this.clockSec * 1.1) * 0.08 + (excited ? Math.sin(this.clockSec * 9) * 0.06 : 0);
      this.drawPart(ctx, this.imgs.lieHead, 4 * scale, -13 * scale - (breathY - 1) * 28 * scale, 0.5, 0.68, 79 * scale, 77 * scale, headTilt);

      ctx.restore();
    }

    drawPose(ctx, pose, cx, groundY, scale) {
      if (pose === 'sit') {
        this.drawSitRig(ctx, cx, groundY, scale);
      } else if (pose === 'lie') {
        this.drawLieRig(ctx, cx, groundY, scale);
      } else {
        this.drawQuadRig(ctx, cx, groundY, scale, pose);
      }
    }

    render() {
      if (!this.ready) return;
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(220, Math.round(rect.width || 276));
      const h = Math.max(90, Math.round(rect.height || 104));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
      }

      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const padPx = 56;
      const trackSpan = Math.max(40, w - padPx * 2);
      const cx = padPx + this.posRatio * trackSpan;
      const groundY = h - 4;
      const scale = h / 104;

      // Tiny paw-dust puffs when running excitedly
      for (let i = 0; i < this.puffs.length; i++) {
        const pf = this.puffs[i];
        const a = Math.max(0, (pf.life / pf.maxLife) * 0.45);
        ctx.fillStyle = 'rgba(217, 107, 79, ' + a + ')';
        ctx.beginPath();
        ctx.arc(pf.x, groundY - 8 + pf.y, pf.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth crossfade when transitioning between sit / lie / standing-walking rigs
      if (this.fadeAlpha < 0.99 && this.getRigGroup(this.prevState) !== this.getRigGroup(this.state)) {
        ctx.save();
        ctx.globalAlpha = 1 - this.fadeAlpha;
        this.drawPose(ctx, this.prevState, cx, groundY, scale);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = this.fadeAlpha;
        this.drawPose(ctx, this.state, cx, groundY, scale);
        ctx.restore();
      } else {
        this.drawPose(ctx, this.state, cx, groundY, scale);
      }

      // Cute celebratory sparkles & heart when user clicks real QiuQiu!
      if (this.sparkleTimer > 0) {
        const p = 1 - this.sparkleTimer / 1.1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p);
        drawSparkle(ctx, cx - 34 * scale, groundY - 68 * scale - p * 18, 6.5 * scale, '#F4B942');
        drawMiniHeart(ctx, cx + 32 * scale, groundY - 72 * scale - p * 22, 6 * scale, '#E6735C');
        drawSparkle(ctx, cx + 12 * scale, groundY - 86 * scale - p * 14, 5 * scale, '#4FB2A0');
        ctx.restore();
      }

      ctx.restore();
    }
  }

  /* ==========================================================================
     Bootstrap Persistent Real QiuQiu Dock (Stays across all 5 tabs above timer)
     ========================================================================== */
  function initRealQiuQiuDock() {
    const dock = document.getElementById('real-qiuqiu-dock');
    const bubble = document.getElementById('real-qq-bubble');
    const quoteEl = document.getElementById('real-qq-quote');
    const closeBtn = document.getElementById('real-qq-bubble-close');
    const petCanvas = document.getElementById('real-qq-pet-canvas');
    const hitBtn = document.getElementById('real-qq-hit-btn');
    if (!dock || !bubble || !quoteEl || !petCanvas || !hitBtn) return;

    const pet = new RealQiuQiuPet(petCanvas, hitBtn, bubble);

    let quoteBag = [];
    let lastQuote = '';
    let hideTimer = null;
    let nextPopTimer = null;

    function nextShuffledQuote() {
      if (quoteBag.length === 0) {
        quoteBag = REAL_QIUQIU_QUOTES.slice();
        for (let i = quoteBag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = quoteBag[i];
          quoteBag[i] = quoteBag[j];
          quoteBag[j] = tmp;
        }
        if (quoteBag.length > 1 && quoteBag[quoteBag.length - 1] === lastQuote) {
          const first = quoteBag.shift();
          quoteBag.push(first);
        }
      }
      const picked = quoteBag.pop();
      lastQuote = picked;
      return picked;
    }

    function scheduleNextRandomPopup() {
      clearTimeout(nextPopTimer);
      const delayMs = 18000 + Math.floor(Math.random() * 14000); // random 18s - 32s
      nextPopTimer = setTimeout(() => {
        if (document.hidden) {
          scheduleNextRandomPopup();
          return;
        }
        showRandomCheer(false);
      }, delayMs);
    }

    function hideBubble() {
      clearTimeout(hideTimer);
      bubble.classList.add('hidden');
      scheduleNextRandomPopup();
    }

    function showRandomCheer(fromClick) {
      clearTimeout(hideTimer);
      clearTimeout(nextPopTimer);
      quoteEl.textContent = nextShuffledQuote();
      bubble.classList.remove('hidden');

      if (fromClick) {
        pet.triggerCheerInteraction();
      } else {
        pet.excitedTimer = 1.6;
      }

      hideTimer = setTimeout(() => {
        hideBubble();
      }, 9500);
    }

    hitBtn.addEventListener('click', () => {
      showRandomCheer(true);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideBubble();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && bubble.classList.contains('hidden')) {
        scheduleNextRandomPopup();
      }
    });

    // Warm welcome cheer 1.8s after load, then random popups forever across all 5 tabs
    nextPopTimer = setTimeout(() => {
      if (!document.hidden) {
        showRandomCheer(false);
      } else {
        scheduleNextRandomPopup();
      }
    }, 1800);

    ns.realQiuQiuPet = pet;
  }

  ns.RealQiuQiuPet = RealQiuQiuPet;
  ns.REAL_QIUQIU_QUOTES = REAL_QIUQIU_QUOTES;
  ns.initRealQiuQiuDock = initRealQiuQiuDock;
})(window.JalinApp);
