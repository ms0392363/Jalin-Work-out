window.JalinApp = window.JalinApp || {};

(function (ns) {
  'use strict';

  /* ========================================================================
     Shared Web Audio Helper
     ======================================================================== */
  let labAudioCtx = null;

  function getAudioCtx() {
    if (!labAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) labAudioCtx = new AC();
    }
    if (labAudioCtx && labAudioCtx.state === 'suspended') {
      labAudioCtx.resume().catch(function () {});
    }
    return labAudioCtx;
  }

  function playTone(freqStart, freqEnd, dur, vol) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + dur * 0.85);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol || 0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) {}
  }

  /* ========================================================================
     1. Persistent Bottom-Right Quick Timer Dock (60 / 90 / 120 / 150 / 180 + Free Zoom)
     ======================================================================== */
  const PRESET_SECONDS = [60, 90, 120, 150, 180];

  const restTimer = {
    remaining: 0,
    total: 60,
    activePreset: 60,
    running: false,
    viewMode: 'mini', // 'mini' | 'normal' | 'large'
    lastExpandedMode: 'normal',
    finished: false,
    intervalId: null,
    doneTimeoutId: null,
    label: '快捷倒數'
  };

  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function renderRestBar() {
    const dock = document.getElementById('quick-timer-dock');
    const pill = document.getElementById('qt-dock-pill');
    const idleBar = document.getElementById('qt-idle-bar');
    const miniRun = document.getElementById('qt-mini-running');
    const miniClock = document.getElementById('qt-mini-clock');
    const miniToggleBtn = document.getElementById('qt-mini-toggle-btn');
    const card = document.getElementById('qt-dock-card');
    const lbl = document.getElementById('qt-label');
    const clock = document.getElementById('qt-clock');
    const fill = document.getElementById('qt-progress-fill');
    const toggleBtn = document.getElementById('qt-toggle-btn');
    const zoomBtn = document.getElementById('qt-zoom-btn');
    if (!dock || !pill || !card) return;

    const hasTimer = restTimer.remaining > 0 || restTimer.running || restTimer.finished;
    const isExpanded = restTimer.viewMode !== 'mini';

    pill.classList.toggle('hidden', isExpanded);
    card.classList.toggle('hidden', !isExpanded);
    card.classList.toggle('qt-large', restTimer.viewMode === 'large');
    card.classList.toggle('qt-done', restTimer.finished);

    if (zoomBtn) {
      zoomBtn.textContent = restTimer.viewMode === 'large' ? '⤡' : '⤢';
      zoomBtn.setAttribute('aria-label', restTimer.viewMode === 'large' ? '縮小為標準卡片' : '放大計時器尺寸');
      zoomBtn.title = restTimer.viewMode === 'large' ? '縮小為標準尺寸' : '放大尺寸';
    }

    if (idleBar && miniRun) {
      idleBar.classList.toggle('hidden', hasTimer);
      miniRun.classList.toggle('hidden', !hasTimer);
      miniRun.classList.toggle('paused', hasTimer && !restTimer.running && !restTimer.finished);
      miniRun.classList.toggle('done', restTimer.finished);
    }

    if (restTimer.finished) {
      if (miniClock) miniClock.textContent = '時間到!';
      if (miniToggleBtn) miniToggleBtn.textContent = '↻';
      clock.textContent = '時間到！✓';
      fill.style.width = '0%';
      toggleBtn.textContent = '再來';
    } else if (hasTimer) {
      const str = fmtClock(restTimer.remaining);
      if (miniClock) miniClock.textContent = str;
      if (miniToggleBtn) miniToggleBtn.textContent = restTimer.running ? '⏸' : '▶';
      clock.textContent = str;
      const pct = restTimer.total > 0 ? Math.max(0, Math.min(100, (restTimer.remaining / restTimer.total) * 100)) : 0;
      fill.style.width = pct + '%';
      toggleBtn.textContent = restTimer.running ? '暫停' : '繼續';
    } else {
      clock.textContent = fmtClock(restTimer.total || 60);
      fill.style.width = '100%';
      toggleBtn.textContent = '開始';
    }

    lbl.textContent = restTimer.label;

    dock.querySelectorAll('[data-qt-preset]').forEach((btn) => {
      const sec = parseInt(btn.getAttribute('data-qt-preset'), 10);
      btn.classList.toggle('active', hasTimer && restTimer.activePreset === sec);
    });
  }

  function stopRestTimer() {
    clearInterval(restTimer.intervalId);
    clearTimeout(restTimer.doneTimeoutId);
    restTimer.running = false;
    restTimer.finished = false;
    restTimer.remaining = 0;
    restTimer.total = 60;
    restTimer.activePreset = 0;
    restTimer.viewMode = 'mini';
    renderRestBar();
  }

  function startRestTimer(seconds, label, presetSec) {
    if (!seconds || seconds <= 0) return;
    getAudioCtx();
    clearInterval(restTimer.intervalId);
    clearTimeout(restTimer.doneTimeoutId);
    restTimer.total = seconds;
    restTimer.remaining = seconds;
    restTimer.activePreset = presetSec || (PRESET_SECONDS.indexOf(seconds) !== -1 ? seconds : 0);
    restTimer.label = label || ('快捷倒數 ' + seconds + ' 秒');
    restTimer.running = true;
    restTimer.finished = false;
    if (restTimer.viewMode === 'mini') {
      restTimer.viewMode = restTimer.lastExpandedMode || 'normal';
    }
    renderRestBar();

    restTimer.intervalId = setInterval(() => {
      if (!restTimer.running) return;
      restTimer.remaining -= 1;
      if (restTimer.remaining <= 0) {
        restTimer.remaining = 0;
        restTimer.running = false;
        restTimer.finished = true;
        clearInterval(restTimer.intervalId);
        playTone(523.25, 659.25, 0.28, 0.09);
        setTimeout(() => playTone(659.25, 783.99, 0.32, 0.09), 220);
        if (navigator.vibrate) {
          try { navigator.vibrate([120, 80, 120]); } catch (e) {}
        }
        showQiuQiuCheer('休息時間到囉！🐾', '球球幫妳加油～吸飽 360° 腹壓，準備下一組！', 'bandana');
        renderRestBar();
        restTimer.doneTimeoutId = setTimeout(() => {
          if (!restTimer.running && restTimer.finished) {
            stopRestTimer();
          }
        }, 3000);
      } else {
        renderRestBar();
      }
    }, 1000);
  }

  function initRestTimerControls() {
    const dock = document.getElementById('quick-timer-dock');
    if (!dock) return;

    dock.querySelectorAll('[data-qt-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = parseInt(btn.getAttribute('data-qt-preset'), 10);
        startRestTimer(sec, '快捷倒數 ' + sec + ' 秒', sec);
      });
    });

    dock.querySelectorAll('[data-qt-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = parseInt(btn.getAttribute('data-qt-delta'), 10);
        restTimer.finished = false;
        const base = restTimer.remaining > 0 ? restTimer.remaining : (restTimer.total || 60);
        restTimer.remaining = Math.max(5, base + delta);
        if (restTimer.remaining > restTimer.total) restTimer.total = restTimer.remaining;
        renderRestBar();
      });
    });

    function expandFromMini() {
      restTimer.viewMode = restTimer.lastExpandedMode || 'normal';
      renderRestBar();
    }

    document.getElementById('qt-expand-idle-btn')?.addEventListener('click', () => {
      if (!restTimer.total) restTimer.total = 60;
      restTimer.label = '快捷倒數 ' + restTimer.total + ' 秒';
      expandFromMini();
    });

    document.getElementById('qt-mini-clock')?.addEventListener('click', expandFromMini);
    document.getElementById('qt-mini-expand-btn')?.addEventListener('click', expandFromMini);

    document.getElementById('qt-mini-toggle-btn')?.addEventListener('click', () => {
      if (restTimer.finished) {
        startRestTimer(restTimer.total || 60, restTimer.label, restTimer.activePreset);
        return;
      }
      if (restTimer.remaining <= 0) return;
      restTimer.running = !restTimer.running;
      renderRestBar();
    });

    document.getElementById('qt-minimize-btn')?.addEventListener('click', () => {
      if (restTimer.viewMode !== 'mini') {
        restTimer.lastExpandedMode = restTimer.viewMode;
      }
      restTimer.viewMode = 'mini';
      renderRestBar();
    });

    document.getElementById('qt-zoom-btn')?.addEventListener('click', () => {
      restTimer.viewMode = restTimer.viewMode === 'large' ? 'normal' : 'large';
      restTimer.lastExpandedMode = restTimer.viewMode;
      renderRestBar();
    });

    document.getElementById('qt-close-btn')?.addEventListener('click', stopRestTimer);

    document.getElementById('qt-toggle-btn')?.addEventListener('click', () => {
      if (restTimer.finished || restTimer.remaining <= 0) {
        startRestTimer(restTimer.total || 60, restTimer.label, restTimer.activePreset);
        return;
      }
      restTimer.running = !restTimer.running;
      renderRestBar();
    });

    document.getElementById('qt-reset-btn')?.addEventListener('click', () => {
      startRestTimer(restTimer.total || 60, restTimer.label, restTimer.activePreset);
    });

    renderRestBar();
  }

  /* ========================================================================
     2. 360° IAP Breathing Pacer Component
     ======================================================================== */
  const BREATH_MODES = {
    warmup: {
      label: '訓前啟動 4-1-6',
      inhale: 4,
      hold: 1,
      exhale: 6,
      inhaleCue: '鼻吸 4 秒：前後左右 360° 撐開腹壓（胸口不抬）',
      holdCue: '穩壓 1 秒：肋骨對齊骨盆、像內建氣囊護腰',
      exhaleCue: '口吐 6 秒：肋骨柔和下沉、輕微上提骨盆底肌'
    },
    strength: {
      label: '重訓發力 3-1-2',
      inhale: 3,
      hold: 1,
      exhale: 2,
      inhaleCue: '鼻吸 3 秒：建立 360° 腹壓並控制離心下放',
      holdCue: '底部穩壓 1 秒：核心保持張力、絕不塌腰',
      exhaleCue: '口吐 2 秒：臀腿/目標肌發力推起，絕不憋氣'
    },
    sleep: {
      label: '訓後修復 4-2-7',
      inhale: 4,
      hold: 2,
      exhale: 7,
      inhaleCue: '鼻吸 4 秒：柔和充盈後背與側腰',
      holdCue: '輕停 2 秒：感受肩膀下沉遠離耳朵',
      exhaleCue: '絲線慢吐 7 秒：啟動副交感神經修復與助眠'
    }
  };

  function mountBreathingPacer(container) {
    let modeKey = 'warmup';
    let running = false;
    let soundOn = false;
    let timerId = null;
    let stepTick = 0;
    let rounds = 0;

    container.innerHTML = [
      '<div class="section-title-row">',
      '  <div>',
      '    <h3 class="section-title">360° 腹內壓節奏呼吸引導器</h3>',
      '    <p class="section-sub">依照 David Miao 呼吸順序：先建立橫膈膜下降與肋骨對位，再進行負重動作</p>',
      '  </div>',
      '  <div class="video-mode-tabs" id="pacer-mode-tabs">',
      '    <button type="button" class="vmode-btn active" data-bmode="warmup">訓前 4-1-6</button>',
      '    <button type="button" class="vmode-btn" data-bmode="strength">重訓 3-1-2</button>',
      '    <button type="button" class="vmode-btn" data-bmode="sleep">訓後 4-2-7</button>',
      '  </div>',
      '</div>',
      '<div class="pacer-stage">',
      '  <div class="pacer-visual-row">',
      '    <div class="pacer-rings">',
      '      <div class="pacer-outer-ring"></div>',
      '      <div class="pacer-circle" id="pacer-circle">',
      '        <span class="pacer-phase-txt" id="pacer-phase">準備</span>',
      '        <span class="pacer-count-txt" id="pacer-count">4s</span>',
      '      </div>',
      '    </div>',
      '    <div class="qq-breath-buddy" id="qq-breath-buddy">',
      '      <canvas id="qq-breath-canvas" class="qq-breath-canvas" width="168" height="144" aria-label="動畫球球陪妳一起 360 度深呼吸"></canvas>',
      '      <span class="qq-breath-caption" id="qq-breath-caption">球球陪妳一起 360° 呼吸 🐾</span>',
      '    </div>',
      '  </div>',
      '  <div class="pacer-cue-banner" id="pacer-cue">點擊下方「開始引導」跟隨呼吸節奏</div>',
      '  <div class="hero-cta-row">',
      '    <button type="button" class="btn btn-primary" id="pacer-start-btn">▶ 開始呼吸引導</button>',
      '    <button type="button" class="btn btn-outline" id="pacer-sound-btn">🔇 提示音效：關</button>',
      '    <span class="chip sage" id="pacer-rounds">已完成 0 輪</span>',
      '  </div>',
      '</div>'
    ].join('');

    const circle = container.querySelector('#pacer-circle');
    const qqBreathBuddy = container.querySelector('#qq-breath-buddy');
    const qqBreathCanvas = container.querySelector('#qq-breath-canvas');
    const qqBreathCaption = container.querySelector('#qq-breath-caption');
    const phaseEl = container.querySelector('#pacer-phase');

    const breathAnimator =
      qqBreathCanvas && ns.QiuQiuAnimator
        ? new ns.QiuQiuAnimator(qqBreathCanvas, { mode: 'breathe', outfit: 'harness', showTrack: false })
        : null;
    const countEl = container.querySelector('#pacer-count');
    const cueEl = container.querySelector('#pacer-cue');
    const startBtn = container.querySelector('#pacer-start-btn');
    const soundBtn = container.querySelector('#pacer-sound-btn');
    const roundsEl = container.querySelector('#pacer-rounds');

    function updateFrame() {
      const m = BREATH_MODES[modeKey];
      const cycle = m.inhale + m.hold + m.exhale;
      const pos = stepTick % cycle;
      let phase = 'inhale';
      let remain = 0;

      if (pos < m.inhale) {
        phase = 'inhale';
        remain = m.inhale - pos;
        phaseEl.textContent = '鼻吸';
        cueEl.textContent = m.inhaleCue;
        if (pos === 0 && running && soundOn) playTone(320, 440, 0.25, 0.05);
      } else if (pos < m.inhale + m.hold) {
        phase = 'hold';
        remain = m.inhale + m.hold - pos;
        phaseEl.textContent = '穩壓';
        cueEl.textContent = m.holdCue;
        if (pos === m.inhale && running && soundOn) playTone(440, 440, 0.14, 0.035);
      } else {
        phase = 'exhale';
        remain = cycle - pos;
        phaseEl.textContent = '口吐';
        cueEl.textContent = m.exhaleCue;
        if (pos === m.inhale + m.hold && running && soundOn) playTone(420, 270, 0.3, 0.05);
      }

      circle.className = 'pacer-circle ' + phase;
      if (qqBreathBuddy) {
        qqBreathBuddy.className = 'qq-breath-buddy ' + phase;
      }
      if (breathAnimator) {
        breathAnimator.setBreathPhase(phase);
      }
      if (qqBreathCaption) {
        qqBreathCaption.textContent =
          phase === 'inhale'
            ? '球球一起慢慢吸氣 🌬️'
            : phase === 'hold'
              ? '球球乖乖穩住核心 ✨'
              : '球球一起柔和慢吐氣 🐾';
      }
      countEl.textContent = remain + 's';

      if (running && stepTick > 0 && pos === 0) {
        rounds += 1;
        roundsEl.textContent = '已完成 ' + rounds + ' 輪';
      }
    }

    function stop() {
      running = false;
      clearInterval(timerId);
      startBtn.textContent = '▶ 開始呼吸引導';
      circle.className = 'pacer-circle';
      if (qqBreathBuddy) qqBreathBuddy.className = 'qq-breath-buddy';
      if (breathAnimator) breathAnimator.setBreathPhase('idle');
      if (qqBreathCaption) qqBreathCaption.textContent = '球球陪妳一起 360° 呼吸 🐾';
      phaseEl.textContent = '準備';
      countEl.textContent = BREATH_MODES[modeKey].inhale + 's';
    }

    container.querySelectorAll('[data-bmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modeKey = btn.getAttribute('data-bmode');
        container.querySelectorAll('[data-bmode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        stepTick = 0;
        if (running) {
          updateFrame();
        } else {
          countEl.textContent = BREATH_MODES[modeKey].inhale + 's';
          cueEl.textContent = BREATH_MODES[modeKey].inhaleCue;
        }
      });
    });

    startBtn.addEventListener('click', () => {
      if (running) {
        stop();
      } else {
        getAudioCtx();
        running = true;
        stepTick = 0;
        startBtn.textContent = '⏸ 暫停引導';
        updateFrame();
        timerId = setInterval(() => {
          stepTick += 1;
          updateFrame();
        }, 1000);
      }
    });

    soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      if (soundOn) getAudioCtx();
      soundBtn.textContent = soundOn ? '🔊 提示音效：開' : '🔇 提示音效：關';
    });

    return {
      destroy: function () {
        stop();
        if (breathAnimator) breathAnimator.destroy();
      }
    };
  }

  /* ========================================================================
     3. Long-Duration Drift-Free Adjustable BPM Metronome + Animated QiuQiu Stage
     ======================================================================== */
  const SLOWJOG_CHECKPOINT_KEY = 'jalin_slowjog_checkpoint_v1';

  const QIUQIU_MODES = {
    bandana: { label: '💛 黃領巾動畫球球', type: 'anim', outfit: 'bandana' },
    harness: { label: '💙 灰藍背帶動畫球球', type: 'anim', outfit: 'harness' },
    video: { label: '🎬 本尊實拍影片', type: 'video', src: 'assets/qiuqiu-clip.mp4' }
  };

  function getQiuQiuMilestoneText(sec, running, bpm) {
    if (!running && sec === 0) return '按下開始，動畫球球就跟著 ' + bpm + ' BPM 陪妳一起超慢跑喔 🐾';
    if (!running && sec > 0) return '休息一下喝口水～準備好就點繼續，球球搖尾巴等妳 💛';
    if (sec < 60) return '汪！四隻小短腿邁開步～球球正跟著 ' + bpm + ' BPM 陪妳起跑 🐾';
    if (sec < 300) return '節奏超穩！膝蓋微彎保持彈性，呼吸記得放輕鬆微笑～';
    if (sec < 600) return '已經 5 分鐘囉！身體暖開了，球球搖尾巴給妳拍拍手 💛';
    if (sec < 900) return '突破 10 分鐘！進入黃金 Zone 2 燃脂區間，球球超驕傲 🔥';
    if (sec < 1200) return '15 分鐘達標！過一半囉，肩膀放鬆、腳步繼續輕盈 🐾';
    if (sec < 1500) return '已經 20 分鐘！耐力大升級，球球一路緊緊跟著妳 💛';
    if (sec < 1800) return '25 分鐘最後衝刺階段！超棒的穩定節奏，快達標囉 ✨';
    return '🏆 突破 30 分鐘滿分達標！球球給妳大大親親與滿分歡呼 🐾💛';
  }

  function mountMetronome(container, onLogSession) {
    let bpm = 180;
    let running = false;
    let soundOn = true;
    let qiuMode = 'bandana';

    // Wall-clock drift-free tracking (safe for 60+ minute sessions)
    let accumulatedMs = 0;
    let startedAtMs = 0;
    let totalSteps = 0;
    let lastShownSec = -1;
    let lastMilestoneMsg = '';
    let lastCheckpointSec = 0;

    // Web Audio lookahead scheduler state (Chris Wilson pattern)
    const LOOKAHEAD_MS = 25;
    const SCHEDULE_AHEAD_SEC = 0.12;
    let schedulerTimer = null;
    let clockTimer = null;
    let nextBeatTime = 0;
    let scheduledBeatIndex = 0;
    // Continuous hardware-audio-synced beat phase anchor for 60fps animation
    let beatPhaseAnchor = 0;
    let beatTimeAnchor = 0;
    const pendingVisualTimers = new Set();

    // Screen Wake Lock (prevents iPhone / desktop sleep during 30-60 min slow jogging)
    let wakeLockSentinel = null;

    // Restore accidental refresh checkpoint if any
    try {
      const savedRaw = sessionStorage.getItem(SLOWJOG_CHECKPOINT_KEY);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw);
        if (saved && saved.elapsedSec > 0) {
          accumulatedMs = saved.elapsedSec * 1000;
          if (saved.bpm >= 140 && saved.bpm <= 200) bpm = saved.bpm;
          if (saved.steps > 0) totalSteps = saved.steps;
        }
      }
    } catch (e) {}

    container.innerHTML = [
      '<div class="section-title-row">',
      '  <div>',
      '    <h3 class="section-title">超慢跑節拍器（Zone 2・動畫球球陪跑版）</h3>',
      '    <p class="section-sub">獨立全身動畫球球鎖定硬體音訊節拍＋螢幕防休眠機制，長時間跑 30–60 分鐘依然流暢不漂移</p>',
      '  </div>',
      '  <span id="metro-wakelock-badge" class="chip sage hidden">🔆 螢幕防休眠已啟動</span>',
      '</div>',

      '<!-- Independent Full-Body Animated QiuQiu Running Stage -->',
      '<div class="qiuqiu-run-stage" id="qiuqiu-run-stage">',
      '  <div class="qq-speech-bubble" id="qq-speech-bubble"></div>',
      '  <div class="qq-canvas-viewport">',
      '    <canvas id="qq-run-canvas" class="qq-run-canvas" width="600" height="230" aria-label="獨立動畫球球陪跑舞台"></canvas>',
      '    <video id="qq-runner-video" src="assets/qiuqiu-clip.mp4" class="qq-stage-video hidden" muted loop playsinline webkit-playsinline preload="metadata"></video>',
      '  </div>',
      '  <div class="qq-stage-footer">',
      '    <div class="qq-mode-pills">',
      '      <button type="button" class="qq-mode-btn active" data-qqmode="bandana">💛 黃領巾動畫球球</button>',
      '      <button type="button" class="qq-mode-btn" data-qqmode="harness">💙 灰藍背帶動畫球球</button>',
      '      <button type="button" class="qq-mode-btn" data-qqmode="video">🎬 本尊實拍影片</button>',
      '    </div>',
      '    <span class="qq-step-counter" id="qq-step-counter">🐾 與球球同跑：0 步</span>',
      '  </div>',
      '</div>',

      '<div class="metro-bpm-controls">',
      '  <div class="metro-preset-row">',
      '    <span class="metro-preset-label">快捷步頻：</span>',
      '    <button type="button" class="metro-preset-btn" data-bpm-preset="168">168 BPM</button>',
      '    <button type="button" class="metro-preset-btn" data-bpm-preset="172">172 BPM</button>',
      '    <button type="button" class="metro-preset-btn active" data-bpm-preset="180">180 BPM</button>',
      '  </div>',
      '  <div class="metro-slider-row">',
      '    <button type="button" class="metro-step-btn" id="metro-minus-btn" aria-label="減少 1 BPM">−1</button>',
      '    <input type="range" id="metro-bpm-slider" class="metro-slider" min="140" max="200" step="1" value="180" aria-label="調整 BPM 步頻">',
      '    <button type="button" class="metro-step-btn" id="metro-plus-btn" aria-label="增加 1 BPM">＋1</button>',
      '    <span id="metro-bpm-val" class="metro-bpm-val">180 BPM</span>',
      '  </div>',
      '</div>',

      '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:12px 0;">',
      '  <div class="metronome-pulse" id="metro-pulse">180</div>',
      '  <div style="flex:1;min-width:170px;">',
      '    <div style="font-size:0.88rem;color:var(--ink-muted);font-weight:700;">實際累計進行時間</div>',
      '    <div id="metro-clock" style="font-size:1.9rem;font-weight:800;font-variant-numeric:tabular-nums;color:var(--sage-dark);">00:00</div>',
      '  </div>',
      '  <div class="hero-cta-row">',
      '    <button type="button" class="btn btn-coral" id="metro-toggle-btn">▶ 開始 180 BPM</button>',
      '    <button type="button" class="btn btn-outline" id="metro-sound-btn">🔊 節拍聲：開</button>',
      '    <button type="button" class="btn btn-primary" id="metro-save-btn">＋ 紀錄本次有氧</button>',
      '    <button type="button" class="btn btn-outline" id="metro-reset-btn">歸零</button>',
      '  </div>',
      '</div>'
    ].join('');

    const stageEl = container.querySelector('#qiuqiu-run-stage');
    const runCanvas = container.querySelector('#qq-run-canvas');
    const runnerVideo = container.querySelector('#qq-runner-video');
    const speechEl = container.querySelector('#qq-speech-bubble');
    const stepCounterEl = container.querySelector('#qq-step-counter');
    const wakeBadge = container.querySelector('#metro-wakelock-badge');

    const pulseEl = container.querySelector('#metro-pulse');
    const clockEl = container.querySelector('#metro-clock');
    const toggleBtn = container.querySelector('#metro-toggle-btn');
    const soundBtn = container.querySelector('#metro-sound-btn');
    const saveBtn = container.querySelector('#metro-save-btn');
    const resetBtn = container.querySelector('#metro-reset-btn');
    const sliderEl = container.querySelector('#metro-bpm-slider');
    const bpmValEl = container.querySelector('#metro-bpm-val');
    const minusBtn = container.querySelector('#metro-minus-btn');
    const plusBtn = container.querySelector('#metro-plus-btn');
    const presetBtns = container.querySelectorAll('[data-bpm-preset]');
    const qqModeBtns = container.querySelectorAll('[data-qqmode]');

    let lastPhaseSource = null;

    function getContinuousBeatPhase() {
      if (!running) return beatPhaseAnchor;
      const ctx = labAudioCtx;
      const useAudio = !!(ctx && ctx.state === 'running');
      const now = useAudio ? ctx.currentTime : performance.now() / 1000;
      const src = useAudio ? 'audio' : 'perf';
      if (lastPhaseSource !== src || now < beatTimeAnchor) {
        lastPhaseSource = src;
        beatTimeAnchor = now;
        return beatPhaseAnchor;
      }
      const delta = now - beatTimeAnchor;
      beatPhaseAnchor += delta * (bpm / 60);
      beatTimeAnchor = now;
      return beatPhaseAnchor;
    }

    const jogAnimator =
      runCanvas && ns.QiuQiuAnimator
        ? new ns.QiuQiuAnimator(runCanvas, {
            mode: 'jog',
            outfit: 'bandana',
            showTrack: true,
            bpm: bpm,
            running: false,
            getBeatPhase: getContinuousBeatPhase
          })
        : null;

    if (runCanvas && jogAnimator) {
      runCanvas.addEventListener('click', () => jogAnimator.triggerHop());
    }

    function getElapsedSec() {
      const ms = accumulatedMs + (running ? Math.max(0, Date.now() - startedAtMs) : 0);
      return Math.floor(ms / 1000);
    }

    function updateClockAndMilestone() {
      const sec = getElapsedSec();
      if (sec !== lastShownSec) {
        lastShownSec = sec;
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        clockEl.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      }

      const msg = getQiuQiuMilestoneText(sec, running, bpm);
      if (msg !== lastMilestoneMsg) {
        lastMilestoneMsg = msg;
        speechEl.textContent = msg;
      }

      if (running && sec - lastCheckpointSec >= 10) {
        lastCheckpointSec = sec;
        try {
          sessionStorage.setItem(
            SLOWJOG_CHECKPOINT_KEY,
            JSON.stringify({ elapsedSec: sec, bpm: bpm, steps: totalSteps })
          );
        } catch (e) {}
      }
    }

    async function requestWakeLock() {
      if (!('wakeLock' in navigator) || !navigator.wakeLock) return;
      try {
        if (wakeLockSentinel) return;
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeBadge.classList.remove('hidden');
        wakeLockSentinel.addEventListener('release', () => {
          wakeLockSentinel = null;
          wakeBadge.classList.add('hidden');
        });
      } catch (e) {
        wakeBadge.classList.add('hidden');
      }
    }

    function releaseWakeLock() {
      if (wakeLockSentinel) {
        try { wakeLockSentinel.release(); } catch (e) {}
        wakeLockSentinel = null;
      }
      wakeBadge.classList.add('hidden');
    }

    function clearPendingVisuals() {
      pendingVisualTimers.forEach((id) => clearTimeout(id));
      pendingVisualTimers.clear();
    }

    function scheduleAudioBeat(time, beatNum) {
      const ctx = getAudioCtx();
      if (!ctx || !soundOn) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const isAccent = beatNum % 2 === 1;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(isAccent ? 880 : 660, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.exponentialRampToValueAtTime(isAccent ? 0.085 : 0.052, time + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.048);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + 0.055);
      } catch (e) {}
    }

    function triggerBeatVisual() {
      if (!running) return;
      totalSteps += 1;
      if (document.hidden) return;

      stepCounterEl.textContent = '🐾 與球球同跑：' + totalSteps + ' 步';
      pulseEl.classList.add('beat');
      const pid = setTimeout(() => {
        pendingVisualTimers.delete(pid);
        pulseEl.classList.remove('beat');
      }, 85);
      pendingVisualTimers.add(pid);
    }

    function schedulerTick() {
      if (!running) return;
      const ctx = getAudioCtx();
      const now = ctx ? ctx.currentTime : performance.now() / 1000;

      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }

      if (nextBeatTime < now - 0.25) {
        nextBeatTime = now + 0.04;
      }

      const secPerBeat = 60.0 / bpm;
      while (nextBeatTime < now + SCHEDULE_AHEAD_SEC) {
        scheduledBeatIndex += 1;
        const beatNum = scheduledBeatIndex;
        const beatTime = nextBeatTime;

        if (ctx) {
          scheduleAudioBeat(beatTime, beatNum);
        }

        const delayMs = Math.max(0, Math.round((beatTime - now) * 1000));
        const vid = setTimeout(() => {
          pendingVisualTimers.delete(vid);
          triggerBeatVisual();
        }, delayMs);
        pendingVisualTimers.add(vid);

        nextBeatTime += secPerBeat;
      }
    }

    function syncStageSpeed() {
      if (jogAnimator) jogAnimator.setBpm(bpm);
      if (runnerVideo) {
        runnerVideo.playbackRate = Math.max(0.75, Math.min(1.25, bpm / 180));
      }
    }

    function applyQiuMode(nextMode) {
      qiuMode = QIUQIU_MODES[nextMode] ? nextMode : 'bandana';
      const cfg = QIUQIU_MODES[qiuMode];
      qqModeBtns.forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-qqmode') === qiuMode);
      });

      if (cfg.type === 'video') {
        runCanvas.classList.add('hidden');
        runnerVideo.classList.remove('hidden');
        syncStageSpeed();
        if (running) {
          runnerVideo.play().catch(function () {});
        } else {
          runnerVideo.pause();
        }
      } else {
        runnerVideo.pause();
        runnerVideo.classList.add('hidden');
        runCanvas.classList.remove('hidden');
        if (jogAnimator) {
          jogAnimator.setOutfit(cfg.outfit);
          jogAnimator.triggerHop();
        }
      }
    }

    function updateBpmUI() {
      pulseEl.textContent = String(bpm);
      sliderEl.value = String(bpm);
      bpmValEl.textContent = bpm + ' BPM';
      syncStageSpeed();
      if (!running) {
        toggleBtn.textContent = '▶ 開始 ' + bpm + ' BPM';
      }
      presetBtns.forEach((b) => {
        b.classList.toggle('active', parseInt(b.getAttribute('data-bpm-preset'), 10) === bpm);
      });
      lastMilestoneMsg = '';
      updateClockAndMilestone();
    }

    function setBpm(nextBpm) {
      // Smoothly re-anchor beat phase so animation never jumps when changing BPM live
      if (running) {
        getContinuousBeatPhase();
      }
      bpm = Math.max(140, Math.min(200, parseInt(nextBpm, 10) || 180));
      updateBpmUI();
    }

    function stop() {
      if (running) {
        getContinuousBeatPhase();
        accumulatedMs += Math.max(0, Date.now() - startedAtMs);
      }
      running = false;
      lastPhaseSource = null;
      clearInterval(schedulerTimer);
      clearInterval(clockTimer);
      clearPendingVisuals();
      releaseWakeLock();

      stageEl.classList.remove('is-running');
      pulseEl.classList.remove('beat');
      if (jogAnimator) jogAnimator.setRunning(false);
      runnerVideo.pause();
      toggleBtn.textContent = '▶ 開始 ' + bpm + ' BPM';
      lastMilestoneMsg = '';
      updateClockAndMilestone();
    }

    function start() {
      const ctx = getAudioCtx();
      running = true;
      startedAtMs = Date.now();
      lastPhaseSource = null;
      beatTimeAnchor = ctx && ctx.state === 'running' ? ctx.currentTime : performance.now() / 1000;
      nextBeatTime = (ctx ? ctx.currentTime : performance.now() / 1000) + 0.04;

      stageEl.classList.add('is-running');
      toggleBtn.textContent = '⏸ 暫停節拍';
      if (jogAnimator) jogAnimator.setRunning(true);
      requestWakeLock();

      if (qiuMode === 'video') {
        syncStageSpeed();
        runnerVideo.play().catch(function () {});
      }

      schedulerTick();
      schedulerTimer = setInterval(schedulerTick, LOOKAHEAD_MS);
      clockTimer = setInterval(updateClockAndMilestone, 250);
      lastMilestoneMsg = '';
      updateClockAndMilestone();
    }

    function handleVisibilityChange() {
      if (!running) return;
      if (!document.hidden) {
        const ctx = getAudioCtx();
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
        getContinuousBeatPhase();
        lastPhaseSource = null;
        nextBeatTime = (ctx ? ctx.currentTime : performance.now() / 1000) + 0.05;
        requestWakeLock();
        if (qiuMode === 'video') {
          runnerVideo.play().catch(function () {});
        }
        updateClockAndMilestone();
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);

    toggleBtn.addEventListener('click', () => {
      if (running) stop();
      else start();
    });

    soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      if (soundOn) getAudioCtx();
      soundBtn.textContent = soundOn ? '🔊 節拍聲：開' : '🔇 節拍聲：靜音';
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setBpm(parseInt(btn.getAttribute('data-bpm-preset'), 10));
      });
    });

    qqModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyQiuMode(btn.getAttribute('data-qqmode'));
      });
    });

    sliderEl.addEventListener('input', () => setBpm(sliderEl.value));
    minusBtn.addEventListener('click', () => setBpm(bpm - 1));
    plusBtn.addEventListener('click', () => setBpm(bpm + 1));

    resetBtn.addEventListener('click', () => {
      stop();
      accumulatedMs = 0;
      totalSteps = 0;
      lastShownSec = -1;
      lastCheckpointSec = 0;
      try { sessionStorage.removeItem(SLOWJOG_CHECKPOINT_KEY); } catch (e) {}
      stepCounterEl.textContent = '🐾 與球球同跑：0 步';
      lastMilestoneMsg = '';
      updateClockAndMilestone();
    });

    saveBtn.addEventListener('click', () => {
      const elapsedSec = getElapsedSec();
      if (elapsedSec <= 0) {
        showQiuQiuCheer('球球等你起跑喔 🐾', '請先按「開始 ' + bpm + ' BPM」和球球一起跑完後，再點紀錄！', 'harness');
        return;
      }
      const m = Math.floor(elapsedSec / 60);
      const s = elapsedSec % 60;
      const exactMins = Math.max(0.1, Math.round((elapsedSec / 60) * 10) / 10);
      const durationText = (m > 0 ? m + '分' : '') + s + '秒';
      const stepsLogged = totalSteps;

      stop();
      accumulatedMs = 0;
      totalSteps = 0;
      lastShownSec = -1;
      lastCheckpointSec = 0;
      try { sessionStorage.removeItem(SLOWJOG_CHECKPOINT_KEY); } catch (e) {}
      stepCounterEl.textContent = '🐾 與球球同跑：0 步';
      lastMilestoneMsg = '';
      updateClockAndMilestone();

      if (onLogSession) {
        onLogSession({
          mins: exactMins,
          seconds: elapsedSec,
          bpm: bpm,
          steps: stepsLogged,
          durationText: durationText
        });
      }
    });

    stepCounterEl.textContent = '🐾 與球球同跑：' + totalSteps + ' 步';
    applyQiuMode(qiuMode);
    updateBpmUI();

    return {
      destroy: function () {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        stop();
        if (jogAnimator) jogAnimator.destroy();
      }
    };
  }

  /* ========================================================================
     4. Global Animated QiuQiu Cheering Celebration Toast
     ======================================================================== */
  let cheerToastTimer = null;
  let toastAnimator = null;

  function hideCheerToast() {
    clearTimeout(cheerToastTimer);
    if (toastAnimator) {
      toastAnimator.destroy();
      toastAnimator = null;
    }
    const toast = document.getElementById('qiuqiu-cheer-toast');
    if (toast) toast.classList.add('hidden');
  }

  function showQiuQiuCheer(title, message, outfit) {
    let toast = document.getElementById('qiuqiu-cheer-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'qiuqiu-cheer-toast';
      toast.className = 'qq-cheer-toast hidden';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.innerHTML = [
        '<canvas id="qq-toast-canvas" class="qq-toast-canvas" width="84" height="84" aria-label="球球歡呼動畫"></canvas>',
        '<div class="qq-toast-body">',
        '  <strong id="qq-toast-title" class="qq-toast-title"></strong>',
        '  <div id="qq-toast-msg" class="qq-toast-msg"></div>',
        '</div>',
        '<button type="button" id="qq-toast-close" class="qq-toast-close" aria-label="關閉提示">✕</button>'
      ].join('');
      document.body.appendChild(toast);
      toast.querySelector('#qq-toast-close').addEventListener('click', hideCheerToast);
    }

    if (toastAnimator) {
      toastAnimator.destroy();
      toastAnimator = null;
    }

    toast.querySelector('#qq-toast-title').textContent = title || '球球幫妳拍拍手！🐾';
    toast.querySelector('#qq-toast-msg').textContent = message || '';
    toast.classList.remove('hidden');

    const canvas = toast.querySelector('#qq-toast-canvas');
    if (canvas && ns.QiuQiuAnimator) {
      toastAnimator = new ns.QiuQiuAnimator(canvas, {
        mode: 'cheer',
        outfit: outfit === 'harness' ? 'harness' : 'bandana',
        showTrack: false
      });
    }

    clearTimeout(cheerToastTimer);
    cheerToastTimer = setTimeout(hideCheerToast, 5400);
  }

  ns.initRestTimerControls = initRestTimerControls;
  ns.startRestTimer = startRestTimer;
  ns.mountBreathingPacer = mountBreathingPacer;
  ns.mountMetronome = mountMetronome;
  ns.showQiuQiuCheer = showQiuQiuCheer;
})(window.JalinApp);
