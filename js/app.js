window.JalinApp = window.JalinApp || {};

(function (ns) {
  'use strict';

  const STORAGE_KEY = 'jalin_rehab_state_v1';
  const FONT_SCALE_KEY = 'jalin_font_scale_v1';
  const FONT_SCALES = [
    { id: 'comfortable', label: 'A+ 舒適大字', cls: '' },
    { id: 'xl', label: 'A+ 特大字', cls: 'font-xl' },
    { id: 'normal', label: 'A 標準字', cls: 'font-normal' }
  ];

  const DEFAULT_STATE = {
    activeTab: 'home',
    activeDay: 'day1',
    activePhaseFilter: 'all',
    completedSets: {}, // { "day1:ex_bss_glute:1": true }
    completedWorkouts: [], // [{ date: "2026-12-06", dayId: "day1", title: "..." }]
    cardioMinutes: 0,
    cardioLog: [], // [{ date: "2026-12-06", mins: 30, note: "180 BPM 超慢跑" }]
    currentWeek: 1,
    notes: ''
  };

  let state = loadState();
  let activeCleanupFns = [];
  let activeWorkoutCheerFn = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function registerCleanup(fn) {
    if (typeof fn === 'function') activeCleanupFns.push(fn);
  }

  function runCleanup() {
    ns.pauseAllMedia(null);
    activeWorkoutCheerFn = null;
    activeCleanupFns.forEach((fn) => {
      try { fn(); } catch (e) {}
    });
    activeCleanupFns = [];
  }

  function registerServiceWorker() {
    const canSW =
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');
    if (!canSW) return;

    const hadController = !!navigator.serviceWorker.controller;
    let swRefreshing = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !swRefreshing) {
        swRefreshing = true;
        window.location.reload();
      }
    });

    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        reg.update().catch(function () {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            reg.update().catch(function () {});
          }
        });
      })
      .catch(function () {});
  }

  function navigateTo(tab, options) {
    state.activeTab = tab;
    if (options && options.dayId) state.activeDay = options.dayId;
    if (options && options.phase) state.activePhaseFilter = options.phase;
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncNavUI() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      const target = el.getAttribute('data-nav');
      if (el.classList.contains('nav-pill') || el.classList.contains('mobile-tab')) {
        el.classList.toggle('active', target === state.activeTab);
      }
    });
  }

  function getDayExercises(dayId) {
    const w = ns.DATA.workouts[dayId];
    const exMap = ns.DATA.exercises;
    return {
      warmup: w.warmupIds.map((id) => exMap[id]),
      main: w.mainIds.map((id) => exMap[id]),
      cooldown: w.cooldownIds.map((id) => exMap[id])
    };
  }

  function getDaySetProgress(dayId) {
    const groups = getDayExercises(dayId);
    const all = groups.warmup.concat(groups.main, groups.cooldown);
    let total = 0;
    let done = 0;
    all.forEach((ex) => {
      const sets = ex.sets || 1;
      total += sets;
      for (let s = 1; s <= sets; s++) {
        if (state.completedSets[dayId + ':' + ex.id + ':' + s]) done += 1;
      }
    });
    return { done: done, total: total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  /* ========================================================================
     View 1: 今日總覽 Home
     ======================================================================== */
  function renderHomeView(root) {
    const p = ns.DATA.profile;
    const d1Prog = getDaySetProgress('day1');
    const cardioPct = Math.min(100, Math.round((state.cardioMinutes / 90) * 100));

    const stack = document.createElement('div');
    stack.className = 'section-stack';

    // Hero Card — Core Concept + Real QiuQiu Greeting Strip
    const QIU_QUOTES = [
      '汪！今天先做 360° 深呼吸，球球在旁邊陪妳一起開機 🐾',
      '保加利亞分腿蹲慢慢下放 3 秒，球球幫妳數 1、2、3～加油！💛',
      '做完一組記得喝口水、看右下角計時器休息一下喔 🐾',
      '去「Zone 2 有氧」按開始，球球馬上跟著節拍陪妳一起超慢跑！',
      '不需要追求大重量，穩定呼吸＋不折腰就是最棒的訓練 ✨'
    ];
    let qiuQuoteIdx = Math.floor(Math.random() * QIU_QUOTES.length);

    const hero = document.createElement('section');
    hero.className = 'card card-hero';
    hero.innerHTML = [
      '<div class="hero-eyebrow">✨ 核心概念｜David Miao 康復呼吸 × 科學居家重訓</div>',
      '<h1 class="hero-title" style="margin-bottom:14px;">先建立 360° 呼吸與腹內壓穩定，再結合科學漸進阻力與低衝擊有氧，打造護骨、護腰、長久可持續的居家肌力。</h1>',
      '<button type="button" class="qq-home-buddy" id="qq-home-buddy" aria-label="點擊動畫球球打氣與換裝">',
      '  <canvas id="qq-home-canvas" class="qq-home-canvas" width="92" height="82" aria-label="獨立動畫球球打氣"></canvas>',
      '  <div class="qq-home-copy">',
      '    <span class="qq-home-tag">🐾 獨立動畫球球陪練中・點我打氣換裝</span>',
      '    <span class="qq-home-quote" id="qq-home-quote">' + escapeHtml(QIU_QUOTES[qiuQuoteIdx]) + '</span>',
      '  </div>',
      '</button>'
    ].join('');
    stack.appendChild(hero);

    // 7-Day Schedule Strip (Directly Below Core Concept)
    const weekCard = document.createElement('section');
    weekCard.className = 'card';
    weekCard.innerHTML = [
      '<div class="section-title-row">',
      '  <div>',
      '    <h2 class="section-title">一週 7 天科學排程（3天重訓 ＋ 3天低衝擊有氧 ＋ 1天修復）</h2>',
      '    <p class="section-sub">點擊任一天數可直接開啟對應訓練或有氧工具</p>',
      '  </div>',
      '</div>',
      '<div class="week-strip">',
      ns.DATA.weeklySchedule
        .map((item, idx) => {
          return [
            '<button type="button" class="day-tile ' + item.type + '" data-week-idx="' + idx + '">',
            '  <div class="day-tile-head"><span>' + escapeHtml(item.day) + '</span><span>' + (item.type === 'strength' ? '重訓' : item.type === 'cardio' ? '有氧' : '修復') + '</span></div>',
            '  <div class="day-tile-title">' + escapeHtml(item.title) + '</div>',
            '  <div class="day-tile-meta">' + escapeHtml(item.meta) + '</div>',
            '</button>'
          ].join('');
        })
        .join(''),
      '</div>'
    ].join('');
    stack.appendChild(weekCard);

    // Quick Biometrics & Progress Stats
    const stats = document.createElement('section');
    stats.className = 'stats-grid';
    stats.innerHTML = [
      '<div class="stat-card">',
      '  <div class="stat-label">個人基線數值</div>',
      '  <div class="stat-value">' + p.heightCm + ' cm / ' + p.weightKg + ' kg</div>',
      '  <div class="stat-note">BMI ' + p.bmi + '・重在增肌與保骨密度</div>',
      '</div>',
      '<div class="stat-card">',
      '  <div class="stat-label">Zone 2 有氧心率</div>',
      '  <div class="stat-value">' + p.zone2Bpm + '</div>',
      '  <div class="stat-note">建議有氧強度（可順暢對話）</div>',
      '</div>',
      '<div class="stat-card">',
      '  <div class="stat-label">本週有氧累計</div>',
      '  <div class="stat-value">' + state.cardioMinutes + ' / 90 分</div>',
      '  <div class="stat-note">已達建議低標 ' + cardioPct + '%（目標 90–120 分）</div>',
      '</div>',
      '<div class="stat-card">',
      '  <div class="stat-label">每日蛋白質建議</div>',
      '  <div class="stat-value">' + p.proteinTarget + '</div>',
      '  <div class="stat-note">1.2–1.6g / kg・搭配重訓抗肌少</div>',
      '</div>'
    ].join('');
    stack.appendChild(stats);

    // Equipment & Day 1 Shortcut
    const equipCard = document.createElement('section');
    equipCard.className = 'card';
    equipCard.innerHTML = [
      '<div class="section-title-row">',
      '  <div>',
      '    <h2 class="section-title">家裡現有器材全數活用（免再買器材）</h2>',
      '    <p class="section-sub">' + p.sessionDuration + '</p>',
      '  </div>',
      '  <span class="chip coral">Day 1 進度 ' + d1Prog.done + '/' + d1Prog.total + ' 組</span>',
      '</div>',
      '<div class="equip-chips">',
      p.equipment.map((eq) => '<span class="chip sage">✓ ' + escapeHtml(eq) + '</span>').join(''),
      '</div>'
    ].join('');
    stack.appendChild(equipCard);

    // 3 Scientific + Rehab Pillars
    const pillarCard = document.createElement('section');
    pillarCard.className = 'card';
    pillarCard.innerHTML = [
      '<div class="section-title-row">',
      '  <div>',
      '    <h2 class="section-title">為什麼這份課表這麼有效？</h2>',
      '    <p class="section-sub">融合 David Miao 康復底層邏輯與全球實證運動醫學</p>',
      '  </div>',
      '</div>',
      '<div class="roadmap-grid">',
      p.principles
        .map(
          (pr, i) =>
            '<div class="roadmap-card ' + (i === 0 ? 'current' : '') + '">' +
            '<h3 style="margin:0 0 8px;font-size:1.05rem;color:var(--sage-dark);">' + escapeHtml(pr.title) + '</h3>' +
            '<p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">' + escapeHtml(pr.detail) + '</p>' +
            '</div>'
        )
        .join(''),
      '</div>'
    ].join('');
    stack.appendChild(pillarCard);

    root.appendChild(stack);

    const qqBuddyBtn = hero.querySelector('#qq-home-buddy');
    const qqHomeCanvas = hero.querySelector('#qq-home-canvas');
    const qqQuoteEl = hero.querySelector('#qq-home-quote');
    let homeOutfit = 'bandana';
    let homeCheerTimer = null;
    const homeAnimator =
      qqHomeCanvas && ns.QiuQiuAnimator
        ? new ns.QiuQiuAnimator(qqHomeCanvas, { mode: 'idle', outfit: homeOutfit, showTrack: false })
        : null;
    registerCleanup(() => {
      clearTimeout(homeCheerTimer);
      if (homeAnimator) homeAnimator.destroy();
    });
    if (qqBuddyBtn && qqQuoteEl) {
      qqBuddyBtn.addEventListener('click', () => {
        qiuQuoteIdx = (qiuQuoteIdx + 1) % QIU_QUOTES.length;
        qqQuoteEl.textContent = QIU_QUOTES[qiuQuoteIdx];
        if (homeAnimator) {
          homeOutfit = homeOutfit === 'bandana' ? 'harness' : 'bandana';
          homeAnimator.setOutfit(homeOutfit);
          homeAnimator.setMode('cheer');
          homeAnimator.triggerHop();
          clearTimeout(homeCheerTimer);
          homeCheerTimer = setTimeout(() => {
            homeAnimator.setMode('idle');
          }, 1900);
        }
      });
    }

    weekCard.querySelectorAll('[data-week-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = ns.DATA.weeklySchedule[parseInt(btn.getAttribute('data-week-idx'), 10)];
        if (item.type === 'strength' && item.workoutId) {
          navigateTo('workouts', { dayId: item.workoutId });
        } else if (item.type === 'cardio') {
          navigateTo('cardio');
        } else {
          navigateTo('rehab');
        }
      });
    });
  }

  /* ========================================================================
     Exercise Card Builder (Reusable for Workouts & Cardio)
     ======================================================================== */
  function buildExerciseCard(ex, dayKey) {
    const card = document.createElement('article');
    card.className = 'exercise-card' + (ex.featured ? ' featured-bss' : '');

    const phaseBadges = {
      warmup: '<span class="chip sage">訓前熱身</span>',
      main: ex.featured ? '<span class="chip coral">⭐ 核心必練・保加利亞分腿蹲</span>' : '<span class="chip sage">科學主訓</span>',
      cooldown: '<span class="chip amber">訓後伸展修復</span>',
      cardio: '<span class="chip amber">Zone 2 有氧</span>'
    };

    const headerHtml = [
      '<div class="ex-header">',
      '  <div>',
      '    <div class="ex-badges">',
      phaseBadges[ex.phase] || '',
      ex.equipment.map((eq) => '<span class="chip">' + escapeHtml(eq) + '</span>').join(''),
      '    </div>',
      '    <h4 class="ex-title">' + escapeHtml(ex.name) + '</h4>',
      '    <div class="ex-en">' + escapeHtml(ex.enName) + '</div>',
      '  </div>',
      '</div>',
      '<div class="ex-prescription">',
      '  <div class="ex-presc-item"><span>組數／次數：</span>' + (ex.sets > 1 ? ex.sets + ' 組 × ' : '') + escapeHtml(ex.reps) + '</div>',
      '  <div class="ex-presc-item"><span>呼吸節奏：</span>' + escapeHtml(ex.tempo) + '</div>',
      ex.restSec > 0 ? '<div class="ex-presc-item"><span>組間休息：</span>' + ex.restSec + ' 秒</div>' : '',
      '  <div class="ex-presc-item"><span>預估時間：</span>' + escapeHtml(ex.durationLabel) + '</div>',
      '</div>'
    ].join('');

    const headerWrap = document.createElement('div');
    headerWrap.innerHTML = headerHtml;
    card.appendChild(headerWrap);

    // Dual-Engine Video Player
    const videoEl = ns.createVideoComponent(ex);
    registerCleanup(() => videoEl.destroyVideo && videoEl.destroyVideo());
    card.appendChild(videoEl);

    // Breathing + David Miao Rehab + Science + Form Cues
    const cuesWrap = document.createElement('div');
    cuesWrap.className = 'cue-grid';
    cuesWrap.innerHTML = [
      '<div class="cue-box breath">',
      '  <div class="cue-box-title">🌬️ 呼吸方式（David Miao 腹內壓節奏）</div>',
      '  <p>' + escapeHtml(ex.breathing) + '</p>',
      '</div>',
      '<div class="cue-box rehab">',
      '  <div class="cue-box-title">🐻 康復保護＆151cm 居家調校重點</div>',
      '  <p>' + escapeHtml(ex.rehabNote) + '</p>',
      '</div>'
    ].join('');
    card.appendChild(cuesWrap);

    const stepsWrap = document.createElement('div');
    stepsWrap.className = 'cue-box science';
    stepsWrap.innerHTML = [
      '<div class="cue-box-title">🔬 動作步驟與科學實證（' + escapeHtml(ex.scienceNote) + '）</div>',
      '<ol class="form-steps">',
      ex.steps.map((s) => '<li>' + escapeHtml(s) + '</li>').join(''),
      '</ol>'
    ].join('');
    card.appendChild(stepsWrap);

    // Set Completion Tracker
    const totalSets = ex.sets || 1;
    const tracker = document.createElement('div');
    tracker.className = 'set-tracker';

    const pillsWrap = document.createElement('div');
    pillsWrap.className = 'set-pills';

    function checkAllDone() {
      let all = true;
      for (let i = 1; i <= totalSets; i++) {
        if (!state.completedSets[dayKey + ':' + ex.id + ':' + i]) all = false;
      }
      card.classList.toggle('all-done', all);
    }

    for (let s = 1; s <= totalSets; s++) {
      const key = dayKey + ':' + ex.id + ':' + s;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'set-check-btn' + (state.completedSets[key] ? ' done' : '');
      btn.textContent = totalSets === 1 ? (state.completedSets[key] ? '✓ 已完成此項' : '○ 標記完成') : (state.completedSets[key] ? '✓ 第 ' + s + ' 組' : '○ 第 ' + s + ' 組');

      btn.addEventListener('click', () => {
        const nextVal = !state.completedSets[key];
        state.completedSets[key] = nextVal;
        saveState();
        btn.classList.toggle('done', nextVal);
        btn.textContent = totalSets === 1 ? (nextVal ? '✓ 已完成此項' : '○ 標記完成') : (nextVal ? '✓ 第 ' + s + ' 組' : '○ 第 ' + s + ' 組');
        checkAllDone();
        updateSessionProgressBanner(dayKey);
        if (nextVal && activeWorkoutCheerFn) {
          activeWorkoutCheerFn(ex, dayKey);
        }
        if (nextVal && ex.restSec > 0) {
          ns.startRestTimer(ex.restSec, ex.name);
        }
      });
      pillsWrap.appendChild(btn);
    }

    tracker.appendChild(pillsWrap);
    if (ex.restSec > 0) {
      const restBtn = document.createElement('button');
      restBtn.type = 'button';
      restBtn.className = 'btn btn-outline';
      restBtn.style.minHeight = '38px';
      restBtn.style.padding = '6px 14px';
      restBtn.textContent = '⏱ 休息計時 ' + ex.restSec + 's';
      restBtn.addEventListener('click', () => ns.startRestTimer(ex.restSec, ex.name));
      tracker.appendChild(restBtn);
    }

    card.appendChild(tracker);
    checkAllDone();
    return card;
  }

  function updateSessionProgressBanner(dayId) {
    const prog = getDaySetProgress(dayId);
    const txt = document.getElementById('session-prog-text');
    const fill = document.getElementById('session-prog-fill');
    if (txt) txt.textContent = prog.done + ' / ' + prog.total + ' 組（' + prog.pct + '%）';
    if (fill) fill.style.width = prog.pct + '%';
  }

  /* ========================================================================
     View 2: 3日重訓課表 Workouts
     ======================================================================== */
  function renderWorkoutsView(root) {
    const w = ns.DATA.workouts[state.activeDay] || ns.DATA.workouts.day1;
    const groups = getDayExercises(w.id);
    const prog = getDaySetProgress(w.id);

    const stack = document.createElement('div');
    stack.className = 'section-stack';

    // Day Switcher
    const switcher = document.createElement('div');
    switcher.className = 'day-switcher';
    ['day1', 'day2', 'day3'].forEach((dKey) => {
      const dw = ns.DATA.workouts[dKey];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-switch-btn' + (dKey === w.id ? ' active' : '');
      btn.innerHTML = '<span class="d-label">' + escapeHtml(dw.label) + '</span><span class="d-name">' + (dKey === 'day1' ? '⭐臀腿分腿蹲' : dKey === 'day2' ? '美背肩袖核心' : '⭐全身整合力') + '</span>';
      btn.addEventListener('click', () => {
        state.activeDay = dKey;
        saveState();
        render();
      });
      switcher.appendChild(btn);
    });
    stack.appendChild(switcher);

    // Session Summary Banner + Live Animated QiuQiu Workout Companion
    const workoutIntroMsgs = {
      day1: '今天有必練保加利亞分腿蹲！先做 360° 呼吸開機，每完成一組勾起來球球會舉手歡呼喔 🐾',
      day2: '美背肩袖與核心日～記得收下巴、肩膀遠離耳朵，球球在旁邊幫妳加油 🐾',
      day3: '全身整合力量訓練日！穩住保加利亞分腿蹲、啞鈴小腿提踵與坐姿划船，球球陪妳一起數 1、2、3 💛'
    };
    const defaultWorkoutMsg =
      prog.pct === 100
        ? '🏆 太強了！本日 100% 組數達標，球球舉雙手給妳滿分歡呼 💛'
        : (workoutIntroMsgs[w.id] || workoutIntroMsgs.day1);

    const banner = document.createElement('section');
    banner.className = 'session-summary-bar';
    banner.innerHTML = [
      '<div style="flex:1;min-width:220px;">',
      '  <div style="font-size:0.84rem;font-weight:700;color:var(--sage-dark);">' + escapeHtml(w.label) + '・' + escapeHtml(w.duration) + '</div>',
      '  <h2 style="margin:2px 0 4px;font-size:1.22rem;">' + escapeHtml(w.title) + '</h2>',
      '  <div style="font-size:0.9rem;color:var(--ink-muted);">' + escapeHtml(w.focus) + '</div>',
      '  <div class="progress-track"><div id="session-prog-fill" class="progress-fill" style="width:' + prog.pct + '%"></div></div>',
      '</div>',
      '<div style="text-align:right;">',
      '  <div style="font-size:0.8rem;color:var(--ink-muted);font-weight:700;">今日訓練進度</div>',
      '  <div id="session-prog-text" style="font-size:1.15rem;font-weight:800;color:var(--sage-dark);">' + prog.done + ' / ' + prog.total + ' 組（' + prog.pct + '%）</div>',
      '</div>',
      '<button type="button" class="qq-workout-buddy' + (prog.pct === 100 ? ' cheering' : '') + '" id="qq-workout-buddy" aria-label="點擊動畫球球打氣與換裝">',
      '  <canvas id="qq-workout-canvas" class="qq-workout-canvas" width="92" height="82" aria-label="獨立動畫球球重訓陪練"></canvas>',
      '  <div class="qq-workout-copy">',
      '    <span class="qq-workout-tag" id="qq-workout-tag">🐾 動畫球球重訓陪練中・點我換裝打氣</span>',
      '    <span class="qq-workout-msg" id="qq-workout-msg">' + escapeHtml(defaultWorkoutMsg) + '</span>',
      '  </div>',
      '</button>'
    ].join('');
    stack.appendChild(banner);

    const qqWorkoutBtn = banner.querySelector('#qq-workout-buddy');
    const qqWorkoutCanvas = banner.querySelector('#qq-workout-canvas');
    const qqWorkoutTag = banner.querySelector('#qq-workout-tag');
    const qqWorkoutMsg = banner.querySelector('#qq-workout-msg');
    let workoutOutfit = w.id === 'day3' ? 'bandana' : 'harness';
    let workoutCheerTimer = null;
    const workoutAnimator =
      qqWorkoutCanvas && ns.QiuQiuAnimator
        ? new ns.QiuQiuAnimator(qqWorkoutCanvas, {
            mode: prog.pct === 100 ? 'cheer' : 'idle',
            outfit: workoutOutfit,
            showTrack: false
          })
        : null;

    function triggerWorkoutCheer(msgText, keepCheering) {
      if (qqWorkoutMsg && msgText) qqWorkoutMsg.textContent = msgText;
      if (qqWorkoutBtn) qqWorkoutBtn.classList.add('cheering');
      if (workoutAnimator) {
        workoutAnimator.setMode('cheer');
        workoutAnimator.triggerHop();
      }
      clearTimeout(workoutCheerTimer);
      if (!keepCheering) {
        workoutCheerTimer = setTimeout(() => {
          if (qqWorkoutBtn) qqWorkoutBtn.classList.remove('cheering');
          if (workoutAnimator) workoutAnimator.setMode('idle');
        }, 2800);
      }
    }

    activeWorkoutCheerFn = function (ex, dKey) {
      if (dKey !== w.id) return;
      const latest = getDaySetProgress(w.id);
      if (latest.pct === 100) {
        triggerWorkoutCheer('🏆 太棒了！' + w.label + ' 全部組數 100% 完成，球球滿分歡呼 🐾💛', true);
      } else {
        triggerWorkoutCheer('完成一組「' + ex.name + '」！目前進度 ' + latest.pct + '%，球球搖尾巴拍拍手 🐾', false);
      }
    };

    if (qqWorkoutBtn) {
      qqWorkoutBtn.addEventListener('click', () => {
        workoutOutfit = workoutOutfit === 'bandana' ? 'harness' : 'bandana';
        if (workoutAnimator) workoutAnimator.setOutfit(workoutOutfit);
        if (qqWorkoutTag) {
          qqWorkoutTag.textContent =
            workoutOutfit === 'bandana'
              ? '💛 黃領巾球球陪練中・點我換灰藍背帶'
              : '💙 灰藍背帶球球陪練中・點我換黃領巾';
        }
        const latest = getDaySetProgress(w.id);
        triggerWorkoutCheer(
          workoutOutfit === 'bandana'
            ? '換上黃色狗狗領巾幫妳打氣！呼吸穩住、核心繃緊，下一組一定更穩 💛'
            : '換上灰藍色背帶陪妳訓練！膝蓋對準第二腳趾，球球幫妳加油 🐾',
          latest.pct === 100
        );
      });
    }

    registerCleanup(() => {
      clearTimeout(workoutCheerTimer);
      if (workoutAnimator) workoutAnimator.destroy();
    });

    // Phase Filter Pills
    const filterBar = document.createElement('div');
    filterBar.className = 'phase-filter-bar';
    [
      { key: 'all', label: '完整 60 分鐘課表' },
      { key: 'warmup', label: '1. 訓前熱身 (10分)' },
      { key: 'main', label: '2. 科學主訓 (40分)' },
      { key: 'cooldown', label: '3. 訓後緩和 (10分)' }
    ].forEach((ph) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'phase-pill' + (state.activePhaseFilter === ph.key ? ' active' : '');
      btn.textContent = ph.label;
      btn.addEventListener('click', () => {
        state.activePhaseFilter = ph.key;
        saveState();
        render();
      });
      filterBar.appendChild(btn);
    });
    stack.appendChild(filterBar);

    // Render Phases
    function appendPhase(phaseKey, title, timeHint, list) {
      if (state.activePhaseFilter !== 'all' && state.activePhaseFilter !== phaseKey) return;
      const head = document.createElement('div');
      head.className = 'phase-heading';
      head.innerHTML = '<h3>' + escapeHtml(title) + '</h3><span>' + escapeHtml(timeHint) + '</span>';
      stack.appendChild(head);
      list.forEach((ex) => stack.appendChild(buildExerciseCard(ex, w.id)));
    }

    appendPhase('warmup', '第一階段｜訓前熱身與 360° 呼吸啟動', '共 10 分鐘', groups.warmup);
    appendPhase('main', '第二階段｜科學實證重訓主課表', '共 40 分鐘', groups.main);
    appendPhase('cooldown', '第三階段｜訓後伸展與副交感神經收操', '共 10 分鐘', groups.cooldown);

    // Finish Session Log Card
    const finishCard = document.createElement('section');
    finishCard.className = 'card';
    finishCard.style.display = 'flex';
    finishCard.style.flexWrap = 'wrap';
    finishCard.style.alignItems = 'center';
    finishCard.style.justifyContent = 'space-between';
    finishCard.style.gap = '12px';
    finishCard.innerHTML = [
      '<div>',
      '  <h3 style="margin:0 0 4px;font-size:1.1rem;">完成今天的 60 分鐘重訓了嗎？</h3>',
      '  <p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">點選右側按鈕寫入訓練紀錄，系統也會自動重置這天下一輪的組數勾選。</p>',
      '</div>',
      '<div class="hero-cta-row">',
      '  <button type="button" class="btn btn-primary" id="complete-workout-btn">🎉 紀錄完成今日重訓</button>',
      '  <button type="button" class="btn btn-outline" id="reset-day-sets-btn">清除本日勾選</button>',
      '</div>'
    ].join('');
    stack.appendChild(finishCard);

    // 8-Week Progression Roadmap (Moved into 3-Day Strength View)
    const roadCard = document.createElement('section');
    roadCard.className = 'card';
    roadCard.innerHTML = [
      '<div class="section-title-row">',
      '  <div>',
      '    <h2 class="section-title">8 週漸進超負荷週計畫（1kg 啞鈴 × 15kg 彈力帶）</h2>',
      '    <p class="section-sub">沒重器材也能透過「離心慢放、單腳力學、彈力帶變阻、1.5 次數法」持續進步</p>',
      '  </div>',
      '</div>',
      '<div class="roadmap-grid">',
      ns.DATA.roadmap
        .map(
          (r, i) =>
            '<div class="roadmap-card ' + (i === 0 ? 'current' : '') + '">' +
            '<span class="chip sage" style="margin-bottom:8px;">' + escapeHtml(r.badge) + '</span>' +
            '<h3 style="margin:0 0 8px;font-size:1.05rem;color:var(--ink);">' + escapeHtml(r.phase) + '</h3>' +
            '<ul style="margin:0;padding-left:18px;font-size:0.9rem;color:var(--ink-muted);">' +
            r.details.map((d) => '<li style="margin-bottom:4px;">' + escapeHtml(d) + '</li>').join('') +
            '</ul>' +
            '</div>'
        )
        .join(''),
      '</div>'
    ].join('');
    stack.appendChild(roadCard);

    root.appendChild(stack);

    finishCard.querySelector('#complete-workout-btn').addEventListener('click', () => {
      state.completedWorkouts.unshift({
        date: todayStr(),
        dayId: w.id,
        title: w.label + ' ' + w.title
      });
      saveState();
      if (ns.showQiuQiuCheer) {
        ns.showQiuQiuCheer('重訓達標！球球拍拍手 🐾', '太棒了！已完成「' + w.label + '」，記得補充蛋白質並喝水喔 💛', 'bandana');
      }
    });

    finishCard.querySelector('#reset-day-sets-btn').addEventListener('click', () => {
      Object.keys(state.completedSets).forEach((k) => {
        if (k.startsWith(w.id + ':')) delete state.completedSets[k];
      });
      saveState();
      render();
    });
  }

  /* ========================================================================
     View 3: 呼吸＆金剛熊核心 Rehab
     ======================================================================== */
  function renderRehabView(root) {
    const stack = document.createElement('div');
    stack.className = 'section-stack';

    // Interactive 360 Breathing Pacer
    const pacerCard = document.createElement('section');
    pacerCard.className = 'card';
    const pacerHandle = ns.mountBreathingPacer(pacerCard);
    registerCleanup(() => pacerHandle && pacerHandle.destroy && pacerHandle.destroy());
    stack.appendChild(pacerCard);

    // Core Rules Summary
    const rulesCard = document.createElement('section');
    rulesCard.className = 'card';
    rulesCard.innerHTML = [
      '<h2 class="section-title" style="margin-bottom:10px;">David Miao | 金剛熊說康復｜三大呼吸與核心鐵律</h2>',
      '<div class="roadmap-grid">',
      '  <div class="roadmap-card current"><h3 style="margin:0 0 6px;font-size:1.02rem;color:var(--sage-dark);">1. 不懂呼吸＝訓練內傷</h3><p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">訓練時聳肩吸氣或拼命憋氣，會讓壓力集中到頸椎與腰椎。吸氣要讓橫膈膜向下沉、肋骨 360° 撐開。</p></div>',
      '  <div class="roadmap-card"><h3 style="margin:0 0 6px;font-size:1.02rem;color:var(--sage-dark);">2. 不要過度死命收小腹</h3><p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">過度 Draw-in 凹肚會鎖死橫膈膜活動。正確的核心是「肋骨下緣對齊骨盆」，保持像充飽氣的易開罐般的 360° 剛性。</p></div>',
      '  <div class="roadmap-card"><h3 style="margin:0 0 6px;font-size:1.02rem;color:var(--sage-dark);">3. 保護女性盆底肌的臀腿呼吸</h3><p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">做保加利亞分腿蹲與深蹲向上推起時，配合口吐氣並感覺會陰／盆底肌柔和上提，絕不往下鼓肚硬壓。</p></div>',
      '</div>'
    ].join('');
    stack.appendChild(rulesCard);

    // David Miao Curated Video Library
    const libSection = document.createElement('section');
    libSection.className = 'section-stack';
    const libHead = document.createElement('div');
    libHead.className = 'section-title-row';
    libHead.innerHTML = '<div><h2 class="section-title">David Miao｜金剛熊說康復 精選必修影片庫</h2><p class="section-sub">每一部都可以直接在站內以類 YouTube 播放器觀看（離線時可切換至呼吸節奏示範）</p></div>';
    libSection.appendChild(libHead);

    const grid = document.createElement('div');
    grid.className = 'video-grid';
    ns.DATA.davidMiaoLibrary.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'card';
      card.style.display = 'flex';
      card.style.flexDirection = 'column';
      card.style.gap = '10px';
      card.innerHTML =
        '<h3 style="margin:0;font-size:1.05rem;font-weight:800;color:var(--ink);">' + escapeHtml(item.title) + '</h3>' +
        '<p style="margin:0;font-size:0.88rem;color:var(--ink-muted);">' + escapeHtml(item.summary) + '</p>';

      const vc = ns.createVideoComponent({
        id: item.id,
        name: item.title,
        anim: item.anim,
        youtubeId: item.youtubeId,
        youtubeTitle: item.title,
        youtubeChannel: 'David Miao | 金剛熊說康復',
        youtubeDuration: item.duration,
        bonusVideos: []
      });
      registerCleanup(() => vc.destroyVideo && vc.destroyVideo());
      card.appendChild(vc);
      grid.appendChild(card);
    });
    libSection.appendChild(grid);
    stack.appendChild(libSection);

    root.appendChild(stack);
  }

  /* ========================================================================
     View 4: Zone 2 有氧 Cardio
     ======================================================================== */
  function renderCardioView(root) {
    const stack = document.createElement('div');
    stack.className = 'section-stack';

    // Cardio Prescription Header
    const infoCard = document.createElement('section');
    infoCard.className = 'card';
    infoCard.innerHTML = [
      '<div class="section-title-row">',
      '  <div>',
      '    <h2 class="section-title">專屬有氧處方：低衝擊 Zone 2 為核心</h2>',
      '    <p class="section-sub">重訓週一三五為主軸，有氧安排在非重訓日（週二、週四、週六各 25–40 分鐘，每週總計 90–120 分鐘）</p>',
      '  </div>',
      '  <span class="chip amber">目標心率 105–122 bpm</span>',
      '</div>',
      '<p style="margin:6px 0 0;font-size:0.94rem;color:var(--ink);">',
      '  <strong>為什麼不建議天天爆汗 HIIT？</strong> 在每週 3 天肌力訓練外若再做過多高強度喘跳，容易拉高壓力荷爾蒙（皮質醇）影響睡眠與肌肉修復。Zone 2「邊動邊能輕鬆聊天」的超慢跑或快走，最能穩定代謝、燃脂並護膝護骨！',
      '</p>'
    ].join('');
    stack.appendChild(infoCard);

    // Adjustable BPM Metronome Card
    const metroCard = document.createElement('section');
    metroCard.className = 'card';
    const metroHandle = ns.mountMetronome(metroCard, (session) => {
      addCardioLog(session);
    });
    registerCleanup(() => metroHandle && metroHandle.destroy && metroHandle.destroy());
    stack.appendChild(metroCard);

    // Slow Jogging Video Exercise Card
    stack.appendChild(buildExerciseCard(ns.DATA.exercises.cardio_slowjog, 'cardio'));

    root.appendChild(stack);
  }

  function addCardioLog(session) {
    const mins = typeof session === 'number' ? session : (session.mins || 0);
    if (mins <= 0) return;
    const durationText = (session && session.durationText) ? session.durationText : (mins + ' 分鐘');
    const note = (session && session.bpm) ? (session.bpm + ' BPM 超慢跑') : 'Zone 2 超慢跑／快走';
    state.cardioMinutes = Math.round((state.cardioMinutes + mins) * 10) / 10;
    state.cardioLog.unshift({ date: todayStr(), mins: mins, durationText: durationText, note: note });
    saveState();
    const stepsNote = (session && session.steps) ? ('・共 ' + session.steps + ' 步') : '';
    if (ns.showQiuQiuCheer) {
      ns.showQiuQiuCheer(
        '球球陪跑完成！🐾',
        '已紀錄本次有氧 ' + durationText + '（約 ' + mins + ' 分鐘・' + note + stepsNote + '）💛',
        'bandana'
      );
    }
  }

  /* ========================================================================
     View 5: 訓練紀錄 Progress
     ======================================================================== */
  function renderProgressView(root) {
    const stack = document.createElement('div');
    stack.className = 'section-stack';

    const d1 = getDaySetProgress('day1');
    const d2 = getDaySetProgress('day2');
    const d3 = getDaySetProgress('day3');

    const summaryCard = document.createElement('section');
    summaryCard.className = 'card';
    summaryCard.innerHTML = [
      '<h2 class="section-title" style="margin-bottom:12px;">個人訓練紀錄本（自動儲存於本機手機／電腦）</h2>',
      '<div class="stats-grid">',
      '  <div class="stat-card"><div class="stat-label">累計完成重訓次數</div><div class="stat-value">' + state.completedWorkouts.length + ' 次</div><div class="stat-note">建議每週穩定 3 次</div></div>',
      '  <div class="stat-card"><div class="stat-label">本週有氧時間</div><div class="stat-value">' + state.cardioMinutes + ' 分</div><div class="stat-note">目標 90–120 分鐘</div></div>',
      '  <div class="stat-card"><div class="stat-label">Day 1 / Day 2 組數</div><div class="stat-value">' + d1.pct + '% / ' + d2.pct + '%</div><div class="stat-note">即時組數進度</div></div>',
      '  <div class="stat-card"><div class="stat-label">Day 3 全身整合</div><div class="stat-value">' + d3.pct + '%</div><div class="stat-note">包含保加利亞分腿蹲與小腿提踵</div></div>',
      '</div>',
      '<div style="margin-top:16px;">',
      '  <label for="sister-notes" style="display:block;font-size:0.92rem;font-weight:700;margin-bottom:6px;">身體回饋＆訓練小筆記（例如：保加利亞分腿蹲今天穩定度更好了）</label>',
      '  <textarea id="sister-notes" rows="3" style="width:100%;padding:12px;border-radius:12px;border:1px solid var(--border-strong);font-family:inherit;font-size:1rem;" placeholder="寫下今天的膝蓋感受、呼吸是否順暢、或下次想調整的重量...">' + escapeHtml(state.notes) + '</textarea>',
      '  <div class="hero-cta-row" style="margin-top:10px;">',
      '    <button type="button" class="btn btn-primary" id="save-notes-btn">儲存筆記</button>',
      '    <button type="button" class="btn btn-outline" id="reset-cardio-btn">重置本週有氧分鐘數</button>',
      '    <button type="button" class="btn btn-outline" id="export-data-btn">匯出紀錄備份 (.json)</button>',
      '    <button type="button" class="btn btn-outline" id="import-data-btn">匯入還原紀錄 (.json)</button>',
      '    <input type="file" id="import-data-file" accept=".json,application/json" class="hidden">',
      '  </div>',
      '</div>'
    ].join('');
    stack.appendChild(summaryCard);

    // Recent Logs
    const logCard = document.createElement('section');
    logCard.className = 'card';
    const wLogs = state.completedWorkouts.slice(0, 8);
    const cLogs = state.cardioLog.slice(0, 8);
    logCard.innerHTML = [
      '<h3 class="section-title" style="margin-bottom:10px;">最近完成紀錄</h3>',
      '<div class="two-col-grid">',
      '  <div class="roadmap-card">',
      '    <h4 style="margin:0 0 8px;">🏋️‍♀️ 重訓完成歷史</h4>',
      wLogs.length
        ? '<ul style="margin:0;padding-left:18px;font-size:0.9rem;">' + wLogs.map((x) => '<li><strong>' + escapeHtml(x.date) + '</strong>｜' + escapeHtml(x.title) + '</li>').join('') + '</ul>'
        : '<p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">尚無紀錄，完成 Day 1 後按「紀錄完成今日重訓」就會出現在這裡！</p>',
      '  </div>',
      '  <div class="roadmap-card">',
      '    <h4 style="margin:0 0 8px;">❤️ 有氧紀錄歷史</h4>',
      cLogs.length
        ? '<ul style="margin:0;padding-left:18px;font-size:0.9rem;">' + cLogs.map((x) => '<li><strong>' + escapeHtml(x.date) + '</strong>｜' + escapeHtml(x.durationText ? (x.durationText + '（' + x.mins + ' 分鐘）') : ('+' + x.mins + ' 分鐘')) + '・' + escapeHtml(x.note) + '</li>').join('') + '</ul>'
        : '<p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">尚無有氧紀錄，可到「Zone 2 有氧」分頁使用節拍器計時打卡。</p>',
      '  </div>',
      '</div>'
    ].join('');
    stack.appendChild(logCard);

    root.appendChild(stack);

    summaryCard.querySelector('#save-notes-btn').addEventListener('click', () => {
      state.notes = document.getElementById('sister-notes').value;
      saveState();
      alert('筆記已儲存！');
    });

    summaryCard.querySelector('#reset-cardio-btn').addEventListener('click', () => {
      state.cardioMinutes = 0;
      state.cardioLog = [];
      saveState();
      render();
    });

    summaryCard.querySelector('#export-data-btn').addEventListener('click', () => {
      const payload = {
        version: 2,
        exportedAt: todayStr(),
        state: state,
        customVideos: ns.getCustomVideosStore ? ns.getCustomVideosStore() : {}
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'jalin-workout-backup-' + todayStr() + '.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    const importFileInput = summaryCard.querySelector('#import-data-file');
    summaryCard.querySelector('#import-data-btn').addEventListener('click', () => {
      importFileInput.click();
    });
    importFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (parsed && parsed.state) {
            state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed.state);
            saveState();
            if (parsed.customVideos && ns.setCustomVideosStore) {
              ns.setCustomVideosStore(parsed.customVideos);
            }
          } else if (parsed && typeof parsed === 'object') {
            state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
            saveState();
          }
          alert('紀錄與自訂影片已成功還原！');
          render();
        } catch (err) {
          alert('檔案格式不正確，請選擇原本匯出的 .json 備份檔。');
        }
      };
      reader.readAsText(file);
    });
  }

  function render() {
    runCleanup();
    syncNavUI();

    const main = document.getElementById('app-main');
    if (!main) return;
    main.innerHTML = '';

    switch (state.activeTab) {
      case 'workouts':
        renderWorkoutsView(main);
        break;
      case 'rehab':
        renderRehabView(main);
        break;
      case 'cardio':
        renderCardioView(main);
        break;
      case 'progress':
        renderProgressView(main);
        break;
      case 'home':
      default:
        renderHomeView(main);
        break;
    }
  }

  function applyFontScale(scaleId) {
    const found = FONT_SCALES.find((s) => s.id === scaleId) || FONT_SCALES[0];
    document.documentElement.classList.remove('font-normal', 'font-xl');
    if (found.cls) document.documentElement.classList.add(found.cls);
    const btn = document.getElementById('font-scale-btn');
    if (btn) btn.textContent = found.label;
    try { localStorage.setItem(FONT_SCALE_KEY, found.id); } catch (e) {}
    return found.id;
  }

  function initFontScaleToggle() {
    let saved = 'comfortable';
    try { saved = localStorage.getItem(FONT_SCALE_KEY) || 'comfortable'; } catch (e) {}
    let current = applyFontScale(saved);
    const btn = document.getElementById('font-scale-btn');
    if (btn) {
      btn.addEventListener('click', () => {
        const idx = FONT_SCALES.findIndex((s) => s.id === current);
        const next = FONT_SCALES[(idx + 1) % FONT_SCALES.length];
        current = applyFontScale(next.id);
      });
    }
  }

  function init() {
    registerServiceWorker();
    initFontScaleToggle();
    ns.initRestTimerControls();
    if (ns.initRealQiuQiuDock) ns.initRealQiuQiuDock();

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateTo(btn.getAttribute('data-nav'));
      });
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.JalinApp);
