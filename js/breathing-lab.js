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
      '  <div class="pacer-rings">',
      '    <div class="pacer-outer-ring"></div>',
      '    <div class="pacer-circle" id="pacer-circle">',
      '      <span class="pacer-phase-txt" id="pacer-phase">準備</span>',
      '      <span class="pacer-count-txt" id="pacer-count">4s</span>',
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
    const phaseEl = container.querySelector('#pacer-phase');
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

    return { destroy: stop };
  }

  /* ========================================================================
     3. 180 BPM Slow-Jogging Metronome & Cardio Logger
     ======================================================================== */
  function mountMetronome(container, onLogMinutes) {
    let bpm = 180;
    let running = false;
    let beatTimer = null;
    let secTimer = null;
    let elapsedSec = 0;
    let beatCount = 0;

    container.innerHTML = [
      '<div class="section-title-row">',
      '  <div>',
      '    <h3 class="section-title">180 BPM 超慢跑節拍器（Zone 2）</h3>',
      '    <p class="section-sub">每分鐘 180 步小碎步：雙腳輕快交換、零衝擊護膝，還能邊紀錄每週有氧分鐘數</p>',
      '  </div>',
      '</div>',
      '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:12px 0;">',
      '  <div class="metronome-pulse" id="metro-pulse">180</div>',
      '  <div style="flex:1;min-width:190px;">',
      '    <div style="font-size:0.88rem;color:var(--ink-muted);font-weight:700;">累計進行時間</div>',
      '    <div id="metro-clock" style="font-size:1.9rem;font-weight:800;font-variant-numeric:tabular-nums;color:var(--sage-dark);">00:00</div>',
      '  </div>',
      '  <div class="hero-cta-row">',
      '    <button type="button" class="btn btn-coral" id="metro-toggle-btn">▶ 開始 180 BPM</button>',
      '    <button type="button" class="btn btn-outline" id="metro-bpm-btn">切換 170 BPM</button>',
      '    <button type="button" class="btn btn-primary" id="metro-save-btn">＋ 紀錄本次有氧</button>',
      '  </div>',
      '</div>'
    ].join('');

    const pulseEl = container.querySelector('#metro-pulse');
    const clockEl = container.querySelector('#metro-clock');
    const toggleBtn = container.querySelector('#metro-toggle-btn');
    const bpmBtn = container.querySelector('#metro-bpm-btn');
    const saveBtn = container.querySelector('#metro-save-btn');

    function tickBeat() {
      beatCount += 1;
      const accent = beatCount % 2 === 1;
      playTone(accent ? 880 : 660, null, 0.045, accent ? 0.08 : 0.05);
      pulseEl.classList.add('beat');
      setTimeout(() => pulseEl.classList.remove('beat'), 90);
    }

    function stop() {
      running = false;
      clearInterval(beatTimer);
      clearInterval(secTimer);
      toggleBtn.textContent = '▶ 開始 ' + bpm + ' BPM';
    }

    function start() {
      getAudioCtx();
      running = true;
      toggleBtn.textContent = '⏸ 暫停節拍';
      const intervalMs = Math.round(60000 / bpm);
      tickBeat();
      beatTimer = setInterval(tickBeat, intervalMs);
      secTimer = setInterval(() => {
        elapsedSec += 1;
        const m = Math.floor(elapsedSec / 60);
        const s = elapsedSec % 60;
        clockEl.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      }, 1000);
    }

    toggleBtn.addEventListener('click', () => {
      if (running) stop();
      else start();
    });

    bpmBtn.addEventListener('click', () => {
      bpm = bpm === 180 ? 170 : 180;
      pulseEl.textContent = String(bpm);
      bpmBtn.textContent = bpm === 180 ? '切換 170 BPM' : '切換 180 BPM';
      if (running) {
        stop();
        start();
      } else {
        toggleBtn.textContent = '▶ 開始 ' + bpm + ' BPM';
      }
    });

    saveBtn.addEventListener('click', () => {
      const mins = Math.max(10, Math.round(elapsedSec / 60) || 30);
      if (onLogMinutes) onLogMinutes(mins);
      elapsedSec = 0;
      clockEl.textContent = '00:00';
      stop();
    });

    return { destroy: stop };
  }

  ns.initRestTimerControls = initRestTimerControls;
  ns.startRestTimer = startRestTimer;
  ns.mountBreathingPacer = mountBreathingPacer;
  ns.mountMetronome = mountMetronome;
})(window.JalinApp);
