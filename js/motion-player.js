window.JalinApp = window.JalinApp || {};

(function (ns) {
  'use strict';

  const TOTAL_DURATION = 16.0; // seconds per instructional loop
  const SPEEDS = [0.5, 0.75, 1, 1.25];
  const activePlayers = new Set();
  let sharedAudioCtx = null;

  function ensureAudioCtx() {
    if (!sharedAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) sharedAudioCtx = new AC();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(function () {});
    }
    return sharedAudioCtx;
  }

  function playBreathChime(kind) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      if (kind === 'inhale') {
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.18);
      } else if (kind === 'hold') {
        osc.frequency.setValueAtTime(440, now);
      } else {
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.22);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (e) {}
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  // Computes phase info & normalized rep progress p in [0, 1] (0 = start, 1 = peak flexion/effort)
  function getCycleState(t, animType) {
    // 0..2s: prep, 2..9s: rep 1, 9..16s: rep 2
    if (t < 2.0) {
      return {
        phase: 'prep',
        phaseLabel: '預備對位',
        p: 0,
        breath: 0.35,
        subtitle: '建立 360° 肋骨骨盆對齊・準備開始'
      };
    }
    const repTime = (t - 2.0) % 7.0; // 7s per full controlled rep (3s eccentric, 1s hold, 2s concentric, 1s reset)
    const isStretchOrCardio =
      animType === 'breathing360' ||
      animType === 'hipFlexorStretch' ||
      animType === 'figure4Stretch' ||
      animType === 'childPose' ||
      animType === 'legsUpRecovery' ||
      animType === 'slowJogging';

    if (animType === 'slowJogging') {
      const p = (Math.sin(t * Math.PI * 3.0) + 1) * 0.5;
      const inPhase = (t % 4.0) < 2.0;
      return {
        phase: inPhase ? 'inhale' : 'exhale',
        phaseLabel: inPhase ? '鼻吸 2 拍' : '鼻吐 2 拍',
        p: p,
        breath: inPhase ? 0.75 : 0.45,
        subtitle: '180 BPM 小碎步微屈膝・輕柔落地不震膝蓋'
      };
    }

    if (isStretchOrCardio) {
      if (repTime < 2.8) {
        const k = smoothstep(repTime / 2.8);
        return {
          phase: 'inhale',
          phaseLabel: '鼻吸 360° 擴張',
          p: k,
          breath: lerp(0.35, 1.0, k),
          subtitle: '鼻子緩慢吸氣：橫膈膜下降、前後左右撐開腹壓'
        };
      }
      if (repTime < 3.6) {
        return {
          phase: 'hold',
          phaseLabel: '穩壓停留',
          p: 1.0,
          breath: 1.0,
          subtitle: '停頓穩壓 1 秒：保持肋骨下緣對齊骨盆不翹腰'
        };
      }
      const k = smoothstep((repTime - 3.6) / 3.4);
      return {
        phase: 'exhale',
        phaseLabel: '長慢吐氣放鬆',
        p: lerp(1.0, 0.15, k),
        breath: lerp(1.0, 0.25, k),
        subtitle: '噘嘴長吐氣：肋骨柔和內收下沉、深層放鬆'
      };
    }

    // Standard strength rep:
    const isExhaleEffortFirst =
      animType === 'deadBug' ||
      animType === 'seatedBandRow' ||
      animType === 'gluteBridge' ||
      animType === 'bandOverheadPress' ||
      animType === 'bandPullApart' ||
      animType === 'dumbbellLateralRaise' ||
      animType === 'pallofPress' ||
      animType === 'birdDog' ||
      animType === 'bandFacePull' ||
      animType === 'bilateralBandRow' ||
      animType === 'singleArmBandRow' ||
      animType === 'bandChestPress' ||
      animType === 'kneeSidePlank' ||
      animType === 'calfRaise';

    if (isExhaleEffortFirst) {
      if (repTime < 2.2) {
        const k = smoothstep(repTime / 2.2);
        return {
          phase: 'exhale',
          phaseLabel: '口吐發力',
          p: k,
          breath: lerp(0.75, 0.35, k),
          subtitle: '吐氣配合發力：肋骨穩住不外翻、盆底肌微上提'
        };
      }
      if (repTime < 3.4) {
        return {
          phase: 'hold',
          phaseLabel: '頂峰穩壓',
          p: 1.0,
          breath: 0.45,
          subtitle: '頂峰停留 1–2 秒：感受目標肌群控制張力'
        };
      }
      if (repTime < 6.0) {
        const k = smoothstep((repTime - 3.4) / 2.6);
        return {
          phase: 'inhale',
          phaseLabel: '鼻吸慢回',
          p: lerp(1.0, 0.0, k),
          breath: lerp(0.45, 0.85, k),
          subtitle: '鼻吸 3 秒有控制地還原，維持腹壓不卸力'
        };
      }
      return {
        phase: 'prep',
        phaseLabel: '換氣準備',
        p: 0,
        breath: 0.85,
        subtitle: '穩定核心腹內壓，準備下一下發力'
      };
    }

    // Eccentric inhale down -> hold -> concentric exhale drive up (BSS, RDL, Pushup, Squat, OpenBook, CatCow)
    if (repTime < 3.0) {
      const k = smoothstep(repTime / 3.0);
      return {
        phase: 'inhale',
        phaseLabel: '鼻吸離心 3s',
        p: k,
        breath: lerp(0.45, 1.0, k),
        subtitle: '鼻吸 3 秒撐開 360° 腹壓，有控制地離心下放'
      };
    }
    if (repTime < 4.0) {
      return {
        phase: 'hold',
        phaseLabel: '底部穩壓 1s',
        p: 1.0,
        breath: 0.95,
        subtitle: '底部停頓 1 秒：保持核心氣囊穩壓、膝蓋不內夾'
      };
    }
    if (repTime < 6.0) {
      const k = smoothstep((repTime - 4.0) / 2.0);
      return {
        phase: 'exhale',
        phaseLabel: '口吐推起 2s',
        p: lerp(1.0, 0.0, k),
        breath: lerp(0.95, 0.35, k),
        subtitle: '口吐氣同時由腳跟與臀腿蹬起，不憋氣鎖喉'
      };
    }
    return {
      phase: 'prep',
      phaseLabel: '頂端回氣',
      p: 0,
      breath: 0.5,
      subtitle: '重新吸飽 360° 腹壓，預備下一次反覆'
    };
  }

  /* ========================================================================
     Articulated Anatomical Canvas Renderer
     ======================================================================== */
  function drawStudioBackdrop(ctx, w, h, state, animType) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#131C24');
    grad.addColorStop(1, '#0B1015');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle anatomical reference grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    const step = w / 16;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h * 0.82);
      ctx.stroke();
    }
    for (let y = step; y < h * 0.82; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Floor plane
    const floorY = h * 0.8;
    ctx.fillStyle = '#18222B';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = 'rgba(235, 244, 241, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, floorY);
    ctx.lineTo(w * 0.94, floorY);
    ctx.stroke();

    // Top-left live phase indicator badge
    const phaseColors = {
      prep: '#64748B',
      inhale: '#2D9D8F',
      hold: '#D49A3A',
      exhale: '#D96B4F'
    };
    const pillColor = phaseColors[state.phase] || '#2D9D8F';
    ctx.save();
    ctx.fillStyle = pillColor;
    roundRect(ctx, 18, 16, 134, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 12.5px "Noto Sans TC", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.phaseLabel, 30, 30);

    // Top-right 360 Breath Gauge
    const gx = w - 82;
    const gy = 38;
    const br = 12 + state.breath * 10;
    ctx.beginPath();
    ctx.arc(gx, gy, 24, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(gx, gy, br, 0, Math.PI * 2);
    ctx.fillStyle = state.phase === 'exhale' ? 'rgba(217,107,79,0.55)' : 'rgba(56,178,172,0.55)';
    ctx.fill();
    ctx.strokeStyle = state.phase === 'exhale' ? '#F39C84' : '#7EE8D4';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '600 11px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('360° 腹壓', gx - 30, gy + 4);
    ctx.restore();

    // Extra visual note for Bulgarian Split Squat 151cm tip
    if (animType === 'bulgarianSplitSquat' || animType === 'bandedBulgarianSplitSquat') {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '600 11.5px "Noto Sans TC", sans-serif';
      ctx.fillText('前傾 25° 護腰導臀・腳尖輕點椅緣', 18, 60);
      ctx.restore();
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawMat(ctx, x1, y, x2) {
    ctx.save();
    ctx.strokeStyle = '#3B8275';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
  }

  function drawChair(ctx, x, floorY, seatW, seatH, backOnRight) {
    ctx.save();
    ctx.strokeStyle = '#8C9BA5';
    ctx.fillStyle = 'rgba(140, 155, 165, 0.2)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const seatY = floorY - seatH;
    // Seat
    roundRect(ctx, x, seatY, seatW, 10, 4);
    ctx.fill();
    ctx.stroke();
    // Legs
    ctx.beginPath();
    ctx.moveTo(x + 8, seatY + 10);
    ctx.lineTo(x + 8, floorY);
    ctx.moveTo(x + seatW - 8, seatY + 10);
    ctx.lineTo(x + seatW - 8, floorY);
    ctx.stroke();
    // Backrest
    const bx = backOnRight ? x + seatW - 6 : x + 6;
    ctx.beginPath();
    ctx.moveTo(bx, seatY);
    ctx.lineTo(bx, seatY - seatH * 0.95);
    ctx.stroke();
    ctx.restore();
  }

  function drawLimb(ctx, x1, y1, x2, y2, width, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawJoint(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color || '#EBF4F1';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHead(ctx, x, y, r, facingDir) {
    ctx.save();
    ctx.fillStyle = '#E6DCD2';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // Ponytail indicator for friendly female silhouette
    ctx.strokeStyle = '#4A3F35';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - facingDir * r * 0.85, y - 2);
    ctx.quadraticCurveTo(x - facingDir * r * 1.45, y + 6, x - facingDir * r * 1.35, y + 16);
    ctx.stroke();
    ctx.restore();
  }

  function drawIapBelt(ctx, cx, cy, breath, angleRad) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad || 0);
    const rx = 14 + breath * 8;
    const ry = 18 + breath * 5;
    ctx.fillStyle = 'rgba(56, 178, 172, 0.28)';
    ctx.strokeStyle = '#68D8C6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawTargetGlow(ctx, x, y, r, intensity) {
    ctx.save();
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, 'rgba(217, 107, 79, ' + (0.65 * intensity) + ')');
    grad.addColorStop(1, 'rgba(217, 107, 79, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDumbbell(ctx, x, y) {
    ctx.save();
    ctx.fillStyle = '#E8A87C';
    roundRect(ctx, x - 9, y - 4, 18, 8, 4);
    ctx.fill();
    ctx.restore();
  }

  function drawBand(ctx, points, tension) {
    if (!points || points.length < 2) return;
    ctx.save();
    ctx.strokeStyle = tension > 0.5 ? '#F59E0B' : '#E5B24C';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  function renderPose(ctx, w, h, animType, state) {
    const floorY = h * 0.8;
    const p = state.p;
    const b = state.breath;
    const cx = w * 0.5;
    const bodyCol = '#DCE7E4';
    const backCol = '#8BA39E';
    const accentCol = '#D96B4F';

    switch (animType) {
      case 'bulgarianSplitSquat':
      case 'bandedBulgarianSplitSquat': {
        const isBanded = animType === 'bandedBulgarianSplitSquat';
        // Chair on left, athlete facing right
        const chairX = w * 0.22;
        drawChair(ctx, chairX, floorY, 72, 92, false);
        const seatTop = floorY - 92;

        // Front foot planted right of center
        const frontAnkle = [w * 0.59, floorY - 6];
        const rearAnkle = [chairX + 66, seatTop - 4];

        // Hip moves down and slightly back
        const hipX = lerp(w * 0.50, w * 0.45, p);
        const hipY = lerp(floorY - 152, floorY - 94, p);

        const frontKnee = [lerp(w * 0.56, w * 0.61, p), lerp(floorY - 76, floorY - 72, p)];
        const rearKnee = [lerp(w * 0.41, w * 0.37, p), lerp(floorY - 74, floorY - 26, p)];

        // Forward trunk lean ~25 deg (more glute activation!)
        const shX = hipX + lerp(14, 34, p);
        const shY = hipY - lerp(84, 72, p);

        // Rear leg (muted depth)
        drawLimb(ctx, hipX, hipY, rearKnee[0], rearKnee[1], 14, backCol);
        drawLimb(ctx, rearKnee[0], rearKnee[1], rearAnkle[0], rearAnkle[1], 12, backCol);

        // Target glow on front glute & quad
        drawTargetGlow(ctx, hipX + 4, hipY + 4, 34, 0.5 + 0.5 * p);
        drawTargetGlow(ctx, (hipX + frontKnee[0]) * 0.5, (hipY + frontKnee[1]) * 0.5, 28, 0.4 + 0.4 * p);

        // Front leg
        drawLimb(ctx, hipX, hipY, frontKnee[0], frontKnee[1], 16, bodyCol);
        drawLimb(ctx, frontKnee[0], frontKnee[1], frontAnkle[0], frontAnkle[1], 13, bodyCol);
        drawLimb(ctx, frontAnkle[0] - 4, floorY - 3, frontAnkle[0] + 18, floorY - 3, 7, bodyCol);

        // Torso & IAP Core
        drawLimb(ctx, hipX, hipY, shX, shY, 20, bodyCol);
        drawIapBelt(ctx, (hipX + shX) * 0.5, (hipY + shY) * 0.5, b, 0.25);

        // Head
        drawHead(ctx, shX + 6, shY - 24, 15, 1);

        // Arms
        const handX = isBanded ? frontAnkle[0] - 8 : shX + 6;
        const handY = lerp(hipY + 26, hipY + 18, p);
        drawLimb(ctx, shX, shY + 6, (shX + handX) * 0.5, (shY + handY) * 0.5 + 4, 10, bodyCol);
        drawLimb(ctx, (shX + handX) * 0.5, (shY + handY) * 0.5 + 4, handX, handY, 9, bodyCol);

        if (isBanded) {
          drawBand(ctx, [[frontAnkle[0], floorY - 2], [handX, handY], [shX, shY + 2]], 1 - p * 0.4);
        } else {
          drawDumbbell(ctx, handX, handY);
        }
        drawJoint(ctx, hipX, hipY, 5, accentCol);
        drawJoint(ctx, frontKnee[0], frontKnee[1], 5, '#FFFFFF');
        break;
      }

      case 'breathing360':
      case 'legsUpRecovery': {
        drawMat(ctx, w * 0.14, floorY - 4, w * 0.68);
        drawChair(ctx, w * 0.62, floorY, 78, 86, true);
        const hip = [w * 0.44, floorY - 14];
        const sh = [w * 0.24, floorY - 14];
        const knee = [w * 0.58, floorY - 88];
        const ankle = [w * 0.72, floorY - 90];

        drawLimb(ctx, hip[0], hip[1], knee[0], knee[1], 15, bodyCol);
        drawLimb(ctx, knee[0], knee[1], ankle[0], ankle[1], 12, bodyCol);
        drawLimb(ctx, sh[0], sh[1], hip[0], hip[1], 19, bodyCol);
        drawHead(ctx, sh[0] - 22, sh[1] - 4, 14, -1);

        // 360 Diaphragm expansion arrows
        const midX = (sh[0] + hip[0]) * 0.52;
        const midY = floorY - 16;
        drawIapBelt(ctx, midX, midY, b, Math.PI * 0.5);
        drawTargetGlow(ctx, midX, midY, 42, b);

        // Hand resting on belly
        drawLimb(ctx, sh[0] + 6, sh[1] - 4, midX, midY - 14 - b * 6, 9, bodyCol);
        break;
      }

      case 'catCow': {
        drawMat(ctx, w * 0.22, floorY - 4, w * 0.78);
        const knee = [w * 0.36, floorY - 10];
        const hip = [w * 0.36, floorY - 88];
        const sh = [w * 0.62, floorY - 92];
        const wrist = [w * 0.62, floorY - 8];

        drawLimb(ctx, knee[0] - 24, floorY - 10, knee[0], knee[1], 12, bodyCol);
        drawLimb(ctx, knee[0], knee[1], hip[0], hip[1], 14, bodyCol);
        drawLimb(ctx, sh[0], sh[1], wrist[0], wrist[1], 10, bodyCol);

        // Arch (p=1 cow/cat alternation)
        const arch = Math.sin((p - 0.5) * Math.PI) * 26;
        const midX = (hip[0] + sh[0]) * 0.5;
        const midY = (hip[1] + sh[1]) * 0.5 - arch;

        ctx.save();
        ctx.strokeStyle = bodyCol;
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hip[0], hip[1]);
        ctx.quadraticCurveTo(midX, midY, sh[0], sh[1]);
        ctx.stroke();
        ctx.restore();

        drawTargetGlow(ctx, midX, midY, 32, 0.75);
        drawHead(ctx, sh[0] + 22, sh[1] + arch * 0.35, 14, 1);
        break;
      }

      case 'openBook': {
        drawMat(ctx, w * 0.2, floorY - 4, w * 0.8);
        // Side-lying thoracic rotation viewed from slightly above
        const hip = [w * 0.44, floorY - 22];
        const sh = [w * 0.44, floorY - 96];
        const knee = [w * 0.58, floorY - 22];
        drawLimb(ctx, hip[0], hip[1], knee[0], knee[1], 15, bodyCol);
        drawLimb(ctx, knee[0], knee[1], w * 0.55, floorY - 6, 12, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawHead(ctx, sh[0], sh[1] - 24, 14, 1);
        // Fixed arm forward
        drawLimb(ctx, sh[0], sh[1] + 4, sh[0] + 64, sh[1] + 10, 9, backCol);
        // Opening arm sweeping backward
        const ang = lerp(0.08, -Math.PI * 0.88, p);
        const handX = sh[0] + Math.cos(ang) * 66;
        const handY = sh[1] + 4 + Math.sin(ang) * 52;
        drawTargetGlow(ctx, sh[0], sh[1] + 10, 34, 0.4 + 0.6 * p);
        drawLimb(ctx, sh[0], sh[1] + 4, handX, handY, 10, accentCol);
        drawJoint(ctx, handX, handY, 5, '#FFFFFF');
        break;
      }

      case 'bandFacePull': {
        // Anchor post on left at face height; athlete pulls band toward ears with external rotation
        const anc = [w * 0.22, floorY - 224];
        drawLimb(ctx, anc[0], floorY, anc[0], floorY - 252, 6, '#64748B');
        const fFoot = [w * 0.56, floorY - 6];
        const bFoot = [w * 0.68, floorY - 6];
        const hip = [w * 0.62, floorY - 146];
        const sh = [w * 0.62, floorY - 228];

        drawLimb(ctx, bFoot[0], bFoot[1], hip[0], hip[1], 13, backCol);
        drawLimb(ctx, fFoot[0], fFoot[1], hip[0], hip[1], 15, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 0);
        drawHead(ctx, sh[0], sh[1] - 24, 15, -1);

        // Elbows pull high & wide; hands externally rotate up near ears
        const elbX = lerp(sh[0] - 34, sh[0] + 18, p);
        const elbY = lerp(sh[1] + 6, sh[1] - 4, p);
        const handX = lerp(sh[0] - 72, sh[0] - 4, p);
        const handY = lerp(sh[1] + 4, sh[1] - 30, p);

        drawTargetGlow(ctx, sh[0] + 4, sh[1] + 4, 30, 0.4 + 0.6 * p);
        drawBand(ctx, [anc, [handX, handY]], p);
        drawLimb(ctx, sh[0], sh[1] + 4, elbX, elbY, 10, bodyCol);
        drawLimb(ctx, elbX, elbY, handX, handY, 9, accentCol);
        drawJoint(ctx, handX, handY, 5, '#FFFFFF');
        break;
      }

      case 'hipHingeHeelDrop':
      case 'bandRdl': {
        const isBand = animType === 'bandRdl';
        const ankle = [w * 0.5, floorY - 6];
        const knee = [w * 0.51, floorY - 82];
        const hipX = lerp(w * 0.48, w * 0.38, p);
        const hipY = lerp(floorY - 156, floorY - 140, p);
        const shX = hipX + lerp(6, 74, p);
        const shY = hipY - lerp(84, 34, p);

        drawTargetGlow(ctx, hipX, hipY, 34, 0.4 + 0.6 * p);
        drawLimb(ctx, ankle[0], ankle[1], knee[0], knee[1], 13, bodyCol);
        drawLimb(ctx, knee[0], knee[1], hipX, hipY, 15, bodyCol);
        drawLimb(ctx, hipX, hipY, shX, shY, 20, bodyCol);
        drawIapBelt(ctx, (hipX + shX) * 0.5, (hipY + shY) * 0.5, b, lerp(0, 1.0, p));
        drawHead(ctx, shX + lerp(0, 20, p), shY - lerp(22, 8, p), 14, 1);

        const handX = lerp(hipX + 10, shX + 6, p);
        const handY = lerp(hipY + 26, floorY - 96, p);
        drawLimb(ctx, shX, shY + 4, handX, handY, 10, bodyCol);
        if (isBand) {
          drawBand(ctx, [[ankle[0], floorY - 2], [handX, handY]], 1 - p * 0.45);
        }
        break;
      }

      case 'deadBug': {
        drawMat(ctx, w * 0.16, floorY - 4, w * 0.84);
        const hip = [w * 0.56, floorY - 14];
        const sh = [w * 0.34, floorY - 14];
        drawLimb(ctx, sh[0], sh[1], hip[0], hip[1], 20, bodyCol);
        drawIapBelt(ctx, (sh[0] + hip[0]) * 0.5, floorY - 16, b, Math.PI * 0.5);
        drawHead(ctx, sh[0] - 22, sh[1] - 4, 14, -1);

        // Fixed leg & arm (90/90)
        drawLimb(ctx, hip[0], hip[1], hip[0], hip[1] - 58, 13, backCol);
        drawLimb(ctx, hip[0], hip[1] - 58, hip[0] + 48, hip[1] - 58, 11, backCol);
        drawLimb(ctx, sh[0], sh[1] - 4, sh[0], sh[1] - 66, 9, backCol);

        // Moving opposite leg & arm
        const kX = lerp(hip[0], hip[0] + 64, p);
        const kY = lerp(hip[1] - 58, floorY - 22, p);
        const fX = lerp(hip[0] + 48, hip[0] + 116, p);
        const fY = lerp(hip[1] - 58, floorY - 20, p);
        drawLimb(ctx, hip[0], hip[1], kX, kY, 14, bodyCol);
        drawLimb(ctx, kX, kY, fX, fY, 12, bodyCol);

        const hX = lerp(sh[0], sh[0] - 62, p);
        const hY = lerp(sh[1] - 68, floorY - 28, p);
        drawLimb(ctx, sh[0], sh[1] - 4, hX, hY, 10, bodyCol);
        drawDumbbell(ctx, hX, hY);
        drawTargetGlow(ctx, (sh[0] + hip[0]) * 0.5, floorY - 14, 34, 0.5 + 0.5 * p);
        break;
      }

      case 'inclinePushUp': {
        drawChair(ctx, w * 0.62, floorY, 76, 92, true);
        const hand = [w * 0.63, floorY - 94];
        const foot = [w * 0.24, floorY - 6];
        // Plank line dips toward chair
        const dip = p * 34;
        const hip = [lerp(w * 0.43, w * 0.45, p), lerp(floorY - 62, floorY - 46, p)];
        const sh = [lerp(w * 0.59, w * 0.63, p), lerp(floorY - 134, floorY - 102, p)];
        const elbow = [sh[0] - 18, (sh[1] + hand[1]) * 0.5 + dip * 0.25];

        drawTargetGlow(ctx, sh[0] - 10, sh[1] + 12, 30, 0.4 + 0.6 * p);
        drawLimb(ctx, foot[0], foot[1], hip[0], hip[1], 14, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 19, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 0.8);
        drawHead(ctx, sh[0] + 18, sh[1] - 16, 14, 1);
        drawLimb(ctx, sh[0], sh[1] + 4, elbow[0], elbow[1], 10, bodyCol);
        drawLimb(ctx, elbow[0], elbow[1], hand[0], hand[1], 9, bodyCol);
        break;
      }

      case 'kneelingPushUp': {
        drawMat(ctx, w * 0.16, floorY - 4, w * 0.84);
        const foot = [w * 0.22, floorY - 24];
        const knee = [w * 0.34, floorY - 10];
        const hand = [w * 0.66, floorY - 8];
        const sh = [lerp(w * 0.64, w * 0.67, p), lerp(floorY - 88, floorY - 42, p)];
        const hip = [lerp(knee[0], sh[0], 0.48), lerp(knee[1], sh[1], 0.48)];
        const elbow = [lerp(sh[0] - 4, sh[0] - 24, p), lerp((sh[1] + hand[1]) * 0.5, hand[1] - 28, p)];

        drawTargetGlow(ctx, sh[0] - 8, sh[1] + 10, 30, 0.4 + 0.6 * p);
        drawLimb(ctx, foot[0], foot[1], knee[0], knee[1], 12, bodyCol);
        drawLimb(ctx, knee[0], knee[1], hip[0], hip[1], 15, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 1.1);
        drawHead(ctx, sh[0] + 18, sh[1] - 10, 14, 1);
        drawLimb(ctx, sh[0], sh[1] + 4, elbow[0], elbow[1], 10, bodyCol);
        drawLimb(ctx, elbow[0], elbow[1], hand[0], hand[1], 9, bodyCol);
        drawJoint(ctx, elbow[0], elbow[1], 4.5, '#FFFFFF');
        break;
      }

      case 'calfRaise': {
        const heelLift = lerp(0, 24, p);
        const toe = [cx + 16, floorY - 4];
        const heel = [cx - 8, floorY - 4 - heelLift];
        const ankle = [cx - 2, floorY - 12 - heelLift];
        const knee = [cx + 2, floorY - 84 - heelLift];
        const hip = [cx - 2, floorY - 156 - heelLift];
        const sh = [cx, floorY - 238 - heelLift];

        drawTargetGlow(ctx, (ankle[0] + knee[0]) * 0.5 - 6, (ankle[1] + knee[1]) * 0.5, 30, 0.4 + 0.6 * p);
        drawLimb(ctx, heel[0], heel[1], toe[0], toe[1], 8, bodyCol);
        drawLimb(ctx, ankle[0], ankle[1], heel[0], heel[1], 9, bodyCol);
        drawLimb(ctx, ankle[0], ankle[1], knee[0], knee[1], 14, bodyCol);
        drawLimb(ctx, knee[0], knee[1], hip[0], hip[1], 16, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 0);
        drawHead(ctx, sh[0] + 2, sh[1] - 24, 15, 1);

        const handX = sh[0] + 4;
        const handY = hip[1] + 18;
        drawLimb(ctx, sh[0], sh[1] + 6, handX, handY, 10, bodyCol);
        drawDumbbell(ctx, handX, handY);
        drawJoint(ctx, ankle[0], ankle[1], 4.5, accentCol);
        break;
      }

      case 'seatedBandRow': {
        drawMat(ctx, w * 0.18, floorY - 4, w * 0.82);
        const hip = [w * 0.36, floorY - 14];
        const knee = [w * 0.52, floorY - 24];
        const foot = [w * 0.70, floorY - 14];
        const sh = [w * 0.33, floorY - 94];

        drawLimb(ctx, hip[0], hip[1], knee[0], knee[1], 15, bodyCol);
        drawLimb(ctx, knee[0], knee[1], foot[0], foot[1], 12, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 0);
        drawHead(ctx, sh[0] + 2, sh[1] - 24, 14, 1);

        const handX = lerp(w * 0.58, hip[0] + 8, p);
        const handY = lerp(sh[1] + 12, hip[1] - 26, p);
        const elbX = lerp(w * 0.46, hip[0] - 24, p);
        const elbY = lerp(sh[1] + 14, hip[1] - 28, p);

        drawTargetGlow(ctx, sh[0] - 4, sh[1] + 18, 30, 0.35 + 0.65 * p);
        drawBand(ctx, [[foot[0], foot[1] - 6], [handX, handY]], p);
        drawLimb(ctx, sh[0], sh[1] + 6, elbX, elbY, 10, bodyCol);
        drawLimb(ctx, elbX, elbY, handX, handY, 9, bodyCol);
        break;
      }

      case 'gluteBridge': {
        drawMat(ctx, w * 0.18, floorY - 4, w * 0.82);
        const sh = [w * 0.30, floorY - 14];
        const foot = [w * 0.64, floorY - 6];
        const knee = [w * 0.58, floorY - 72];
        const hipX = w * 0.44;
        const hipY = lerp(floorY - 14, floorY - 70, p);

        drawTargetGlow(ctx, hipX, hipY, 34, 0.35 + 0.65 * p);
        drawLimb(ctx, sh[0], sh[1], hipX, hipY, 19, bodyCol);
        drawLimb(ctx, hipX, hipY, knee[0], knee[1], 15, bodyCol);
        drawLimb(ctx, knee[0], knee[1], foot[0], foot[1], 12, bodyCol);
        drawIapBelt(ctx, (sh[0] + hipX) * 0.5, (sh[1] + hipY) * 0.5, b, 1.3);
        drawHead(ctx, sh[0] - 22, sh[1] - 4, 14, -1);
        drawBand(ctx, [[knee[0] - 18, knee[1] + 12], [knee[0] + 6, knee[1] + 16]], 0.7);
        break;
      }

      case 'bandOverheadPress': {
        const foot = [cx, floorY - 6];
        const hip = [cx, floorY - 148];
        const sh = [cx, floorY - 232];
        drawLimb(ctx, foot[0], foot[1], hip[0], hip[1], 15, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 21, bodyCol);
        drawIapBelt(ctx, cx, (hip[1] + sh[1]) * 0.5, b, 0);
        drawHead(ctx, cx, sh[1] - 24, 15, 1);

        const handY = lerp(sh[1] - 2, sh[1] - 78, p);
        const handX = cx + 22;
        const elbY = lerp(sh[1] + 34, sh[1] - 34, p);
        drawTargetGlow(ctx, cx, sh[1], 32, 0.4 + 0.6 * p);
        drawBand(ctx, [[foot[0] + 10, floorY - 4], [handX, handY]], p);
        drawLimb(ctx, sh[0] + 12, sh[1] + 4, handX + 10, elbY, 10, bodyCol);
        drawLimb(ctx, handX + 10, elbY, handX, handY, 9, bodyCol);
        break;
      }

      case 'bandPullApart': {
        // Front-facing silhouette for horizontal abduction
        drawLimb(ctx, cx - 18, floorY - 6, cx - 12, floorY - 146, 14, bodyCol);
        drawLimb(ctx, cx + 18, floorY - 6, cx + 12, floorY - 146, 14, bodyCol);
        drawLimb(ctx, cx, floorY - 146, cx, floorY - 230, 28, bodyCol);
        drawIapBelt(ctx, cx, floorY - 178, b, 0);
        drawHead(ctx, cx, floorY - 254, 15, 1);

        const span = lerp(34, 96, p);
        const yArm = floorY - 214;
        drawTargetGlow(ctx, cx, yArm, 36, 0.4 + 0.6 * p);
        drawLimb(ctx, cx - 18, yArm, cx - span, yArm, 10, bodyCol);
        drawLimb(ctx, cx + 18, yArm, cx + span, yArm, 10, bodyCol);
        drawBand(ctx, [[cx - span, yArm], [cx + span, yArm]], p);
        break;
      }

      case 'dumbbellLateralRaise': {
        drawLimb(ctx, cx - 16, floorY - 6, cx - 12, floorY - 146, 14, bodyCol);
        drawLimb(ctx, cx + 16, floorY - 6, cx + 12, floorY - 146, 14, bodyCol);
        drawLimb(ctx, cx, floorY - 146, cx, floorY - 230, 28, bodyCol);
        drawIapBelt(ctx, cx, floorY - 178, b, 0);
        drawHead(ctx, cx, floorY - 254, 15, 1);

        const ang = lerp(Math.PI * 0.44, 0.04, p);
        const len = 76;
        const lx = cx - 18 - Math.cos(ang) * len;
        const ly = floorY - 218 + Math.sin(ang) * len;
        const rx = cx + 18 + Math.cos(ang) * len;
        const ry = floorY - 218 + Math.sin(ang) * len;

        drawTargetGlow(ctx, cx - 22, floorY - 218, 22, 0.4 + 0.6 * p);
        drawTargetGlow(ctx, cx + 22, floorY - 218, 22, 0.4 + 0.6 * p);
        drawLimb(ctx, cx - 18, floorY - 218, lx, ly, 10, bodyCol);
        drawLimb(ctx, cx + 18, floorY - 218, rx, ry, 10, bodyCol);
        drawDumbbell(ctx, lx, ly);
        drawDumbbell(ctx, rx, ry);
        break;
      }

      case 'pallofPress': {
        // Anchor on left, athlete facing front pressing forward/out
        const anc = [w * 0.22, floorY - 188];
        drawLimb(ctx, anc[0], floorY, anc[0], floorY - 220, 6, '#64748B');
        drawLimb(ctx, cx + 22, floorY - 6, cx + 28, floorY - 142, 14, bodyCol);
        drawLimb(ctx, cx + 52, floorY - 6, cx + 46, floorY - 142, 14, bodyCol);
        drawLimb(ctx, cx + 37, floorY - 142, cx + 37, floorY - 224, 26, bodyCol);
        drawIapBelt(ctx, cx + 37, floorY - 176, b, 0);
        drawHead(ctx, cx + 37, floorY - 248, 15, 1);

        const handX = cx + 37;
        const handY = floorY - 188;
        const reach = lerp(18, 56, p);
        drawTargetGlow(ctx, cx + 37, floorY - 176, 36, 0.4 + 0.6 * p);
        drawBand(ctx, [anc, [handX - reach * 0.25, handY + reach * 0.22]], p);
        drawLimb(ctx, cx + 25, floorY - 210, handX - reach * 0.25, handY + reach * 0.22, 10, bodyCol);
        drawLimb(ctx, cx + 49, floorY - 210, handX - reach * 0.25, handY + reach * 0.22, 10, bodyCol);
        break;
      }

      case 'birdDog': {
        drawMat(ctx, w * 0.2, floorY - 4, w * 0.8);
        const knee = [w * 0.40, floorY - 10];
        const hip = [w * 0.40, floorY - 92];
        const sh = [w * 0.62, floorY - 94];
        const wrist = [w * 0.62, floorY - 8];

        drawLimb(ctx, knee[0], knee[1], hip[0], hip[1], 14, bodyCol);
        drawLimb(ctx, sh[0], sh[1], wrist[0], wrist[1], 10, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, hip[1], b, Math.PI * 0.5);
        drawHead(ctx, sh[0] + 22, sh[1] - 4, 14, 1);

        // Extending opposite leg & arm horizontally
        const legX = lerp(knee[0], w * 0.16, p);
        const legY = lerp(floorY - 12, hip[1] + 4, p);
        const armX = lerp(wrist[0], w * 0.84, p);
        const armY = lerp(floorY - 10, sh[1] - 2, p);
        drawTargetGlow(ctx, hip[0], hip[1], 30, 0.4 + 0.6 * p);
        drawLimb(ctx, hip[0], hip[1], legX, legY, 13, accentCol);
        drawLimb(ctx, sh[0], sh[1] + 2, armX, armY, 10, accentCol);
        break;
      }

      case 'bandBoxSquat': {
        drawChair(ctx, w * 0.28, floorY, 72, 86, false);
        const foot = [w * 0.52, floorY - 6];
        const knee = [lerp(w * 0.52, w * 0.50, p), lerp(floorY - 82, floorY - 86, p)];
        const hip = [lerp(w * 0.50, w * 0.37, p), lerp(floorY - 154, floorY - 96, p)];
        const sh = [hip[0] + lerp(6, 36, p), hip[1] - lerp(84, 70, p)];

        drawTargetGlow(ctx, hip[0], hip[1], 34, 0.45 + 0.55 * p);
        drawLimb(ctx, foot[0], foot[1], knee[0], knee[1], 13, bodyCol);
        drawLimb(ctx, knee[0], knee[1], hip[0], hip[1], 15, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 0.35 * p);
        drawHead(ctx, sh[0] + 6, sh[1] - 24, 14, 1);
        drawBand(ctx, [[foot[0], floorY - 2], [sh[0] + 10, sh[1] + 10]], 1 - p * 0.4);
        drawLimb(ctx, sh[0], sh[1] + 6, sh[0] + 18, sh[1] + 20, 10, bodyCol);
        break;
      }

      case 'bilateralBandRow':
      case 'singleArmBandRow': {
        // Bent-over bilateral resistance band row (both feet on band, both arms pulling symmetrically)
        const footL = [w * 0.48, floorY - 6];
        const footR = [w * 0.54, floorY - 6];
        const knee = [w * 0.49, floorY - 78];
        const hip = [w * 0.36, floorY - 142];
        const sh = [w * 0.59, floorY - 172];

        drawLimb(ctx, footR[0], footR[1], knee[0] + 6, knee[1], 13, backCol);
        drawLimb(ctx, knee[0] + 6, knee[1], hip[0] + 4, hip[1], 14, backCol);
        drawLimb(ctx, footL[0], footL[1], knee[0], knee[1], 14, bodyCol);
        drawLimb(ctx, knee[0], knee[1], hip[0], hip[1], 15, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 21, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 1.15);
        drawHead(ctx, sh[0] + 22, sh[1] - 10, 14, 1);

        // Both arms rowing symmetrically from stretched down to waist squeeze
        const handX = lerp(footL[0] + 8, hip[0] + 26, p);
        const handY = lerp(floorY - 70, hip[1] + 18, p);
        const elbX = lerp(sh[0] - 4, hip[0] + 20, p);
        const elbY = lerp(sh[1] + 48, sh[1] - 6, p);

        // Far arm (slightly offset for crisp two-arm depth)
        drawBand(ctx, [[footR[0], floorY - 2], [handX + 8, handY - 6]], p);
        drawLimb(ctx, sh[0] + 4, sh[1] + 4, elbX + 10, elbY - 6, 9, backCol);
        drawLimb(ctx, elbX + 10, elbY - 6, handX + 8, handY - 6, 8, backCol);

        // Near arm
        drawTargetGlow(ctx, sh[0] - 12, sh[1] + 10, 32, 0.4 + 0.6 * p);
        drawBand(ctx, [[footL[0], floorY - 2], [handX, handY]], p);
        drawLimb(ctx, sh[0], sh[1] + 6, elbX, elbY, 10, accentCol);
        drawLimb(ctx, elbX, elbY, handX, handY, 9, accentCol);
        break;
      }

      case 'bandChestPress': {
        const fFoot = [w * 0.56, floorY - 6];
        const bFoot = [w * 0.40, floorY - 6];
        const hip = [w * 0.48, floorY - 146];
        const sh = [w * 0.49, floorY - 230];
        drawLimb(ctx, bFoot[0], bFoot[1], hip[0], hip[1], 13, backCol);
        drawLimb(ctx, fFoot[0], fFoot[1], hip[0], hip[1], 15, bodyCol);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 0);
        drawHead(ctx, sh[0], sh[1] - 24, 15, 1);

        const handX = lerp(sh[0] + 18, sh[0] + 76, p);
        const elbX = lerp(sh[0] - 16, sh[0] + 38, p);
        const y = sh[1] + 12;
        drawTargetGlow(ctx, sh[0] + 14, y, 28, 0.4 + 0.6 * p);
        drawBand(ctx, [[sh[0] - 12, y - 4], [handX, y]], p);
        drawLimb(ctx, sh[0], sh[1] + 6, elbX, y + 8, 10, bodyCol);
        drawLimb(ctx, elbX, y + 8, handX, y, 9, bodyCol);
        break;
      }

      case 'kneeSidePlank': {
        drawMat(ctx, w * 0.2, floorY - 4, w * 0.8);
        const elbow = [w * 0.34, floorY - 10];
        const knee = [w * 0.66, floorY - 10];
        const lift = lerp(18, 62, p);
        const sh = [w * 0.34, floorY - 66];
        const hip = [w * 0.50, floorY - 16 - lift];

        drawTargetGlow(ctx, hip[0], hip[1] + 8, 34, 0.5 + 0.5 * p);
        drawLimb(ctx, elbow[0], elbow[1], elbow[0] + 24, elbow[1], 9, bodyCol);
        drawLimb(ctx, elbow[0], elbow[1], sh[0], sh[1], 10, bodyCol);
        drawLimb(ctx, sh[0], sh[1], hip[0], hip[1], 20, bodyCol);
        drawLimb(ctx, hip[0], hip[1], knee[0], knee[1], 15, bodyCol);
        drawLimb(ctx, knee[0], knee[1], w * 0.60, floorY - 38, 12, backCol);
        drawIapBelt(ctx, (sh[0] + hip[0]) * 0.5, (sh[1] + hip[1]) * 0.5, b, 1.3);
        drawHead(ctx, sh[0] - 20, sh[1] - 12, 14, -1);
        break;
      }

      case 'hipFlexorStretch': {
        drawMat(ctx, w * 0.22, floorY - 4, w * 0.78);
        const backKnee = [w * 0.38, floorY - 10];
        const frontFoot = [w * 0.62, floorY - 6];
        const hipX = lerp(w * 0.42, w * 0.48, p);
        const hipY = floorY - 88;
        const frontKnee = [lerp(w * 0.58, w * 0.63, p), floorY - 82];
        const sh = [hipX - 2, hipY - 86];

        drawTargetGlow(ctx, hipX - 4, hipY + 14, 34, 0.4 + 0.6 * p);
        drawLimb(ctx, w * 0.26, floorY - 10, backKnee[0], backKnee[1], 12, backCol);
        drawLimb(ctx, backKnee[0], backKnee[1], hipX, hipY, 14, backCol);
        drawLimb(ctx, hipX, hipY, frontKnee[0], frontKnee[1], 15, bodyCol);
        drawLimb(ctx, frontKnee[0], frontKnee[1], frontFoot[0], frontFoot[1], 12, bodyCol);
        drawLimb(ctx, hipX, hipY, sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, hipX, hipY - 36, b, 0);
        drawHead(ctx, sh[0], sh[1] - 24, 14, 1);
        break;
      }

      case 'figure4Stretch': {
        drawMat(ctx, w * 0.16, floorY - 4, w * 0.84);
        const sh = [w * 0.30, floorY - 14];
        const hip = [w * 0.54, floorY - 14];
        drawLimb(ctx, sh[0], sh[1], hip[0], hip[1], 20, bodyCol);
        drawHead(ctx, sh[0] - 22, sh[1] - 4, 14, -1);

        const knee = [lerp(w * 0.64, w * 0.52, p), lerp(floorY - 66, floorY - 76, p)];
        drawTargetGlow(ctx, hip[0], hip[1] - 12, 34, 0.4 + 0.6 * p);
        drawLimb(ctx, hip[0], hip[1], knee[0], knee[1], 15, bodyCol);
        drawLimb(ctx, knee[0], knee[1], knee[0] + 28, knee[1] + 22, 12, bodyCol);
        // Crossed shin
        drawLimb(ctx, hip[0], hip[1], knee[0] - 8, knee[1] - 18, 13, accentCol);
        drawLimb(ctx, sh[0], sh[1] - 4, knee[0] - 4, knee[1] + 6, 9, bodyCol);
        break;
      }

      case 'childPose': {
        drawMat(ctx, w * 0.18, floorY - 4, w * 0.82);
        const ankle = [w * 0.30, floorY - 10];
        const knee = [w * 0.46, floorY - 10];
        const hip = [w * 0.34, floorY - 46];
        const sh = [w * 0.58, floorY - 26 - b * 8];
        const hand = [w * 0.76, floorY - 10];

        drawLimb(ctx, ankle[0], ankle[1], knee[0], knee[1], 12, bodyCol);
        drawLimb(ctx, knee[0], knee[1], hip[0], hip[1], 15, bodyCol);
        drawTargetGlow(ctx, (hip[0] + sh[0]) * 0.5, sh[1] - 6, 40, b);
        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawLimb(ctx, sh[0], sh[1], hand[0], hand[1], 9, bodyCol);
        drawHead(ctx, sh[0] + 18, floorY - 20, 14, 1);
        break;
      }

      case 'slowJogging':
      default: {
        drawMat(ctx, w * 0.28, floorY - 4, w * 0.72);
        const bob = Math.abs(Math.sin(p * Math.PI)) * 10;
        const hip = [cx, floorY - 142 - bob];
        const sh = [cx + 8, floorY - 224 - bob];
        const stride = (p - 0.5) * 34;

        drawLimb(ctx, hip[0], hip[1], cx - stride * 0.5, floorY - 74 - bob, 14, backCol);
        drawLimb(ctx, cx - stride * 0.5, floorY - 74 - bob, cx - stride, floorY - 6 - (1 - p) * 14, 12, backCol);
        drawLimb(ctx, hip[0], hip[1], cx + stride * 0.5, floorY - 72 - bob, 15, bodyCol);
        drawLimb(ctx, cx + stride * 0.5, floorY - 72 - bob, cx + stride, floorY - 6 - p * 14, 12, bodyCol);

        drawLimb(ctx, hip[0], hip[1], sh[0], sh[1], 20, bodyCol);
        drawIapBelt(ctx, (hip[0] + sh[0]) * 0.5, (hip[1] + sh[1]) * 0.5, b, 0.08);
        drawHead(ctx, sh[0] + 2, sh[1] - 24, 15, 1);
        drawLimb(ctx, sh[0], sh[1] + 6, sh[0] + 18 - stride * 0.4, sh[1] + 44, 9, bodyCol);
        drawLimb(ctx, sh[0] + 18 - stride * 0.4, sh[1] + 44, sh[0] + 38 - stride * 0.3, sh[1] + 34, 8, bodyCol);
        break;
      }
    }
  }

  /* ========================================================================
     MotionPlayer Controller Class
     ======================================================================== */
  class MotionPlayer {
    constructor(stageEl, exercise) {
      this.stage = stageEl;
      this.exercise = exercise;
      this.animType = exercise.anim || 'breathing360';
      this.time = 0;
      this.speed = 1;
      this.loop = true;
      this.sound = false;
      this.playing = false;
      this.rafId = null;
      this.lastTs = 0;
      this.lastPhase = 'prep';
      this.dragging = false;

      this.buildDOM();
      this.drawFrame();
      activePlayers.add(this);
    }

    buildDOM() {
      this.stage.innerHTML = '';
      this.stage.classList.remove('is-playing');

      this.canvas = document.createElement('canvas');
      this.canvas.className = 'yt-canvas';
      this.stage.appendChild(this.canvas);

      this.centerPlayBtn = document.createElement('button');
      this.centerPlayBtn.type = 'button';
      this.centerPlayBtn.className = 'yt-motion-center-play';
      this.centerPlayBtn.setAttribute('aria-label', '播放呼吸節奏示範影片');
      this.stage.appendChild(this.centerPlayBtn);

      this.ccPill = document.createElement('div');
      this.ccPill.className = 'yt-cc-pill';
      this.stage.appendChild(this.ccPill);

      const controls = document.createElement('div');
      controls.className = 'yt-controls';
      controls.innerHTML = [
        '<div class="yt-scrub-wrap" role="slider" aria-label="影片時間軸" aria-valuemin="0" aria-valuemax="16" aria-valuenow="0" tabindex="0">',
        '  <div class="yt-scrub-track">',
        '    <span class="yt-seg prep" style="width:12.5%"></span>',
        '    <span class="yt-seg inhale" style="width:18.75%"></span>',
        '    <span class="yt-seg hold" style="width:6.25%"></span>',
        '    <span class="yt-seg exhale" style="width:18.75%"></span>',
        '    <span class="yt-seg inhale" style="width:18.75%"></span>',
        '    <span class="yt-seg hold" style="width:6.25%"></span>',
        '    <span class="yt-seg exhale" style="width:18.75%"></span>',
        '    <div class="yt-scrub-progress"></div>',
        '  </div>',
        '  <div class="yt-scrub-thumb"></div>',
        '</div>',
        '<div class="yt-ctrl-row">',
        '  <div class="yt-ctrl-left">',
        '    <button type="button" class="yt-btn" data-act="play" aria-label="播放或暫停">▶</button>',
        '    <button type="button" class="yt-btn" data-act="back5" aria-label="倒轉5秒">-5s</button>',
        '    <button type="button" class="yt-btn" data-act="fwd5" aria-label="快轉5秒">+5s</button>',
        '    <span class="yt-time">00:00 / 00:16</span>',
        '  </div>',
        '  <div class="yt-ctrl-right">',
        '    <button type="button" class="yt-btn active-toggle" data-act="loop" aria-label="循環播放">🔁</button>',
        '    <button type="button" class="yt-btn" data-act="sound" aria-label="呼吸提示音效">🔇</button>',
        '    <button type="button" class="yt-btn" data-act="speed" aria-label="播放速度">1x</button>',
        '    <button type="button" class="yt-btn" data-act="fs" aria-label="全螢幕">⛶</button>',
        '  </div>',
        '</div>'
      ].join('');
      this.stage.appendChild(controls);

      this.scrubWrap = controls.querySelector('.yt-scrub-wrap');
      this.scrubFill = controls.querySelector('.yt-scrub-progress');
      this.scrubThumb = controls.querySelector('.yt-scrub-thumb');
      this.playBtn = controls.querySelector('[data-act="play"]');
      this.timeLabel = controls.querySelector('.yt-time');
      this.loopBtn = controls.querySelector('[data-act="loop"]');
      this.soundBtn = controls.querySelector('[data-act="sound"]');
      this.speedBtn = controls.querySelector('[data-act="speed"]');
      this.fsBtn = controls.querySelector('[data-act="fs"]');

      this.bindEvents();
    }

    bindEvents() {
      this.canvas.addEventListener('click', () => this.togglePlay());
      this.centerPlayBtn.addEventListener('click', () => this.togglePlay());
      this.playBtn.addEventListener('click', () => this.togglePlay());

      this.stage.querySelector('[data-act="back5"]').addEventListener('click', () => this.seekDelta(-5));
      this.stage.querySelector('[data-act="fwd5"]').addEventListener('click', () => this.seekDelta(5));

      this.loopBtn.addEventListener('click', () => {
        this.loop = !this.loop;
        this.loopBtn.classList.toggle('active-toggle', this.loop);
      });

      this.soundBtn.addEventListener('click', () => {
        this.sound = !this.sound;
        if (this.sound) ensureAudioCtx();
        this.soundBtn.classList.toggle('active-toggle', this.sound);
        this.soundBtn.textContent = this.sound ? '🔊' : '🔇';
      });

      this.speedBtn.addEventListener('click', () => {
        const idx = (SPEEDS.indexOf(this.speed) + 1) % SPEEDS.length;
        this.speed = SPEEDS[idx];
        this.speedBtn.textContent = this.speed + 'x';
      });

      this.fsBtn.addEventListener('click', () => this.toggleFullscreen());

      const scrubFromEvent = (clientX) => {
        const rect = this.scrubWrap.getBoundingClientRect();
        if (!rect.width) return;
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        this.time = ratio * TOTAL_DURATION;
        this.drawFrame();
      };

      this.scrubWrap.addEventListener('pointerdown', (e) => {
        this.dragging = true;
        this.scrubWrap.setPointerCapture?.(e.pointerId);
        scrubFromEvent(e.clientX);
      });
      this.scrubWrap.addEventListener('pointermove', (e) => {
        if (this.dragging) scrubFromEvent(e.clientX);
      });
      this.scrubWrap.addEventListener('pointerup', () => {
        this.dragging = false;
      });
    }

    toggleFullscreen() {
      const isFs = this.stage.classList.contains('yt-player-fullscreen') || document.fullscreenElement === this.stage;
      if (isFs) {
        this.stage.classList.remove('yt-player-fullscreen');
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
      } else if (this.stage.requestFullscreen) {
        this.stage.requestFullscreen().catch(() => {
          this.stage.classList.add('yt-player-fullscreen');
        });
      } else {
        this.stage.classList.add('yt-player-fullscreen');
      }
      setTimeout(() => this.drawFrame(), 60);
    }

    seekDelta(delta) {
      this.time = (this.time + delta + TOTAL_DURATION) % TOTAL_DURATION;
      this.drawFrame();
    }

    togglePlay() {
      if (this.playing) {
        this.pause();
      } else {
        this.play();
      }
    }

    play() {
      ns.pauseAllMedia(this);
      if (this.sound) ensureAudioCtx();
      this.playing = true;
      this.stage.classList.add('is-playing');
      this.playBtn.textContent = '⏸';
      this.lastTs = performance.now();
      const step = (ts) => {
        if (!this.playing) return;
        const dt = Math.min(0.1, (ts - this.lastTs) / 1000);
        this.lastTs = ts;
        this.time += dt * this.speed;
        if (this.time >= TOTAL_DURATION) {
          if (this.loop) {
            this.time = this.time % TOTAL_DURATION;
          } else {
            this.time = TOTAL_DURATION;
            this.drawFrame();
            this.pause();
            return;
          }
        }
        this.drawFrame();
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    }

    pause() {
      this.playing = false;
      this.stage.classList.remove('is-playing');
      this.playBtn.textContent = '▶';
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    destroy() {
      this.pause();
      activePlayers.delete(this);
    }

    drawFrame() {
      const rect = this.stage.getBoundingClientRect();
      const cssW = Math.max(320, Math.round(rect.width || 640));
      const cssH = Math.max(180, Math.round(rect.height || 360));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      if (this.canvas.width !== cssW * dpr || this.canvas.height !== cssH * dpr) {
        this.canvas.width = cssW * dpr;
        this.canvas.height = cssH * dpr;
      }

      const ctx = this.canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);

      const state = getCycleState(this.time, this.animType);
      if (this.playing && this.sound && state.phase !== this.lastPhase) {
        playBreathChime(state.phase);
      }
      this.lastPhase = state.phase;

      drawStudioBackdrop(ctx, cssW, cssH, state, this.animType);
      renderPose(ctx, cssW, cssH, this.animType, state);
      ctx.restore();

      // Update overlay DOM
      const pct = ((this.time / TOTAL_DURATION) * 100).toFixed(2) + '%';
      this.scrubFill.style.width = pct;
      this.scrubThumb.style.left = pct;
      this.scrubWrap.setAttribute('aria-valuenow', String(Math.floor(this.time)));
      this.timeLabel.textContent = fmtTime(this.time) + ' / ' + fmtTime(TOTAL_DURATION);
      this.ccPill.textContent = state.subtitle;
    }
  }

  ns.pauseAllMedia = function (exceptPlayer) {
    activePlayers.forEach(function (player) {
      if (player !== exceptPlayer) player.pause();
    });
    if (ns.onPauseAllYouTube) {
      ns.onPauseAllYouTube(exceptPlayer);
    }
  };

  ns.MotionPlayer = MotionPlayer;
})(window.JalinApp);
