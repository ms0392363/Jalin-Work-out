window.JalinApp = window.JalinApp || {};

(function (ns) {
  'use strict';

  const CUSTOM_YT_STORAGE_KEY = 'jalin_custom_videos_v2';
  // Remove legacy v1 overrides so updated default videos apply consistently across all devices/browsers.
  try { localStorage.removeItem('jalin_custom_videos_v1'); } catch (e) {}
  const isHttpOrigin =
    window.location.protocol === 'http:' || window.location.protocol === 'https:';

  const activeYouTubeContainers = new Map();

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadCustomStore() {
    try {
      const raw = localStorage.getItem(CUSTOM_YT_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveCustomStore(store) {
    try {
      localStorage.setItem(CUSTOM_YT_STORAGE_KEY, JSON.stringify(store));
    } catch (e) {}
  }

  ns.getCustomVideosStore = function () {
    return loadCustomStore();
  };

  ns.setCustomVideosStore = function (nextStore) {
    if (nextStore && typeof nextStore === 'object') {
      saveCustomStore(nextStore);
    }
  };

  function parseStartTime(val) {
    if (!val) return 0;
    if (/^\d+$/.test(val)) return parseInt(val, 10);
    let total = 0;
    const h = val.match(/(\d+)h/i);
    const m = val.match(/(\d+)m/i);
    const s = val.match(/(\d+)s/i);
    if (h) total += parseInt(h[1], 10) * 3600;
    if (m) total += parseInt(m[1], 10) * 60;
    if (s) total += parseInt(s[1], 10);
    return total;
  }

  function parseYouTubeInput(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;

    if (/^[A-Za-z0-9_-]{11}$/.test(text)) {
      return { id: text, start: 0 };
    }

    let urlStr = text;
    if (!/^https?:\/\//i.test(urlStr)) {
      urlStr = 'https://' + urlStr;
    }

    try {
      const u = new URL(urlStr);
      const host = u.hostname.replace(/^www\./i, '').toLowerCase();
      let id = '';

      if (host === 'youtu.be') {
        id = u.pathname.replace(/^\/+/, '').split('/')[0];
      } else if (host.endsWith('youtube.com') || host === 'youtube-nocookie.com') {
        if (u.pathname === '/watch') {
          id = u.searchParams.get('v') || '';
        } else {
          const parts = u.pathname.split('/').filter(Boolean);
          if (
            parts.length >= 2 &&
            (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live' || parts[0] === 'v')
          ) {
            id = parts[1];
          }
        }
      }

      if (/^[A-Za-z0-9_-]{11}$/.test(id)) {
        const tParam = u.searchParams.get('t') || u.searchParams.get('start') || '';
        return { id: id, start: parseStartTime(tParam) };
      }
    } catch (e) {}

    // Fallback regex extraction for messy copy-paste strings
    const m = text.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/);
    if (m && m[1]) {
      return { id: m[1], start: 0 };
    }

    return null;
  }

  ns.onPauseAllYouTube = function (exceptEl) {
    activeYouTubeContainers.forEach(function (restoreFn, el) {
      if (el !== exceptEl) {
        restoreFn();
      }
    });
  };

  function createVideoComponent(exercise) {
    const wrapper = document.createElement('div');
    wrapper.className = 'video-module';

    const defaultPrimary = {
      id: exercise.youtubeId,
      label: '預設教學',
      title: exercise.youtubeTitle,
      channel: exercise.youtubeChannel,
      duration: exercise.youtubeDuration || '',
      start: exercise.youtubeStart || 0,
      isCustom: false
    };

    const baseList =
      Array.isArray(exercise.bonusVideos) && exercise.bonusVideos.length > 0
        ? exercise.bonusVideos.map((bv) => ({
            id: bv.id,
            label: bv.label,
            title: bv.title,
            channel: bv.channel,
            duration: bv.duration || '',
            start: bv.start || 0,
            isCustom: false
          }))
        : [defaultPrimary];

    function getExRecord() {
      const store = loadCustomStore();
      const rec = store[exercise.id] || { customList: [], activeId: null };
      return {
        customList: Array.isArray(rec.customList) ? rec.customList : [],
        activeId: rec.activeId || null
      };
    }

    function saveExRecord(rec) {
      const store = loadCustomStore();
      store[exercise.id] = rec;
      saveCustomStore(store);
    }

    function getCombinedVideos() {
      const rec = getExRecord();
      return baseList.concat(
        rec.customList.map((cv) => ({
          id: cv.id,
          label: cv.label,
          title: cv.title || ('自訂 YouTube 教學（' + cv.id + '）'),
          channel: cv.channel || '自訂收藏影片',
          duration: cv.duration || 'YouTube',
          start: cv.start || 0,
          isCustom: true
        }))
      );
    }

    function resolveActiveVideo() {
      const list = getCombinedVideos();
      const rec = getExRecord();
      if (rec.activeId) {
        const found = list.find((v) => v.id === rec.activeId);
        if (found) return found;
      }
      return list[0];
    }

    let currentMode = isHttpOrigin ? 'youtube' : 'motion';
    let selectedVideo = resolveActiveVideo();
    let motionPlayer = null;
    let isIframeActive = false;
    let drawerOpen = false;

    // Header mode bar
    const modeBar = document.createElement('div');
    modeBar.className = 'video-mode-bar';
    modeBar.innerHTML = [
      '<div class="video-mode-tabs" role="tablist">',
      '  <button type="button" class="vmode-btn" data-vmode="youtube">🎬 真人 YouTube 教學</button>',
      '  <button type="button" class="vmode-btn" data-vmode="motion">🌬️ 呼吸節奏示範影片</button>',
      '</div>',
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">',
      '  <span class="video-credit-tag"></span>',
      '  <button type="button" class="yt-edit-trigger" aria-expanded="false">✏️ 更換 YT</button>',
      '</div>'
    ].join('');

    const stage = document.createElement('div');
    stage.className = 'yt-stage';

    const fileHintEl = document.createElement('div');
    fileHintEl.className = 'yt-file-hint hidden';
    fileHintEl.innerHTML =
      '目前為本機雙擊開啟（<code>file://</code>）。如遇 YouTube 限制內嵌錯誤 153，可先切換「呼吸節奏示範影片」離線跟練，或將本資料夾上架至 <strong>GitHub Pages</strong>（免費 <code>https://</code>）即可在電腦與 iPhone App 無限制站內播放。';

    const drawerEl = document.createElement('div');
    drawerEl.className = 'yt-custom-drawer hidden';
    drawerEl.innerHTML = [
      '<div class="yt-custom-head">自由切換／新增此動作的 YouTube 教學影片（貼上網址或 11 碼影片 ID，立即站內播放）</div>',
      '<div class="yt-custom-row">',
      '  <input type="text" class="yt-custom-input" data-field="url" placeholder="貼上 YouTube 連結（如 https://youtu.be/... 或 Shorts / ID）">',
      '  <input type="text" class="yt-custom-input yt-custom-label-input" data-field="label" placeholder="標籤名稱（選填，如：我的版本）">',
      '</div>',
      '<div class="yt-custom-error hidden"></div>',
      '<div class="yt-custom-actions">',
      '  <button type="button" class="btn btn-primary" style="min-height:38px;padding:6px 14px;" data-act="apply">✓ 套用並站內播放</button>',
      '  <button type="button" class="btn btn-outline hidden" style="min-height:38px;padding:6px 14px;" data-act="reset">↺ 恢復預設影片</button>',
      '  <button type="button" class="btn btn-outline" style="min-height:38px;padding:6px 14px;" data-act="cancel">取消</button>',
      '</div>'
    ].join('');

    const chipsContainer = document.createElement('div');
    chipsContainer.className = 'bonus-video-row hidden';

    wrapper.appendChild(modeBar);
    wrapper.appendChild(drawerEl);
    wrapper.appendChild(stage);
    wrapper.appendChild(fileHintEl);
    wrapper.appendChild(chipsContainer);

    const ytBtn = modeBar.querySelector('[data-vmode="youtube"]');
    const motionBtn = modeBar.querySelector('[data-vmode="motion"]');
    const creditTag = modeBar.querySelector('.video-credit-tag');
    const editTriggerBtn = modeBar.querySelector('.yt-edit-trigger');
    const urlInput = drawerEl.querySelector('[data-field="url"]');
    const labelInput = drawerEl.querySelector('[data-field="label"]');
    const errorBox = drawerEl.querySelector('.yt-custom-error');
    const applyBtn = drawerEl.querySelector('[data-act="apply"]');
    const resetBtn = drawerEl.querySelector('[data-act="reset"]');
    const cancelBtn = drawerEl.querySelector('[data-act="cancel"]');

    function cleanupMotion() {
      if (motionPlayer) {
        motionPlayer.destroy();
        motionPlayer = null;
      }
    }

    function restorePoster() {
      if (!isIframeActive) return;
      isIframeActive = false;
      activeYouTubeContainers.delete(stage);
      renderYouTubePoster();
    }

    function mountYouTubeIframe() {
      cleanupMotion();
      ns.pauseAllMedia(stage);
      isIframeActive = true;
      activeYouTubeContainers.set(stage, restorePoster);

      let src =
        'https://www.youtube.com/embed/' +
        encodeURIComponent(selectedVideo.id) +
        '?autoplay=1&rel=0&playsinline=1&iv_load_policy=3';
      if (selectedVideo.start && selectedVideo.start > 0) {
        src += '&start=' + encodeURIComponent(String(selectedVideo.start));
      }
      if (isHttpOrigin && window.location.origin) {
        src += '&origin=' + encodeURIComponent(window.location.origin);
      }

      stage.innerHTML = '';
      const iframe = document.createElement('iframe');
      iframe.className = 'yt-iframe';
      iframe.src = src;
      iframe.title = selectedVideo.title || exercise.name;
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.setAttribute(
        'allow',
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen'
      );
      iframe.allowFullscreen = true;
      stage.appendChild(iframe);
      fileHintEl.classList.toggle('hidden', isHttpOrigin);
    }

    function renderYouTubePoster() {
      cleanupMotion();
      isIframeActive = false;
      activeYouTubeContainers.delete(stage);

      const thumbUrl = 'https://i.ytimg.com/vi/' + encodeURIComponent(selectedVideo.id) + '/hqdefault.jpg';

      const poster = document.createElement('div');
      poster.className = 'yt-poster';
      poster.innerHTML = [
        '<img src="' + thumbUrl + '" alt="' + escapeHtml(selectedVideo.title) + '" loading="lazy">',
        '<div class="yt-poster-top">',
        '  <div>',
        '    <div class="yt-poster-title">' + escapeHtml(selectedVideo.title) + '</div>',
        '    <div class="yt-poster-author">' + escapeHtml(selectedVideo.channel) + '</div>',
        '  </div>',
        '</div>',
        '<div class="yt-big-play" role="button" aria-label="站內播放 YouTube 影片"></div>',
        '<div class="yt-poster-bottom">',
        '  <span class="yt-duration-pill">站內播放・不跳離本頁</span>',
        '  <span class="yt-duration-pill">' + escapeHtml(selectedVideo.duration || 'YouTube 教學') + '</span>',
        '</div>'
      ].join('');

      poster.addEventListener('click', mountYouTubeIframe);

      stage.innerHTML = '';
      stage.appendChild(poster);
      fileHintEl.classList.toggle('hidden', isHttpOrigin);
    }

    function renderMotion() {
      isIframeActive = false;
      activeYouTubeContainers.delete(stage);
      cleanupMotion();
      fileHintEl.classList.add('hidden');
      motionPlayer = new ns.MotionPlayer(stage, exercise);
    }

    function renderChips() {
      const list = getCombinedVideos();
      const rec = getExRecord();
      resetBtn.classList.toggle('hidden', rec.customList.length === 0);

      if (list.length <= 1) {
        chipsContainer.classList.add('hidden');
        chipsContainer.innerHTML = '';
        return;
      }

      chipsContainer.classList.remove('hidden');
      chipsContainer.innerHTML = '';
      const lbl = document.createElement('span');
      lbl.className = 'bonus-label';
      lbl.textContent = '切換影片：';
      chipsContainer.appendChild(lbl);

      list.forEach((v) => {
        const isActive = v.id === selectedVideo.id;
        const wrap = document.createElement('span');
        wrap.className = 'bonus-chip-wrap' + (isActive ? ' active' : '');

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bonus-chip' + (isActive ? ' active' : '');
        btn.textContent = v.isCustom ? '★ ' + v.label : v.label;
        btn.addEventListener('click', () => {
          const r = getExRecord();
          r.activeId = v.id;
          saveExRecord(r);
          selectedVideo = v;
          currentMode = 'youtube';
          render();
          mountYouTubeIframe();
        });
        wrap.appendChild(btn);

        if (v.isCustom) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'bonus-chip-del';
          delBtn.setAttribute('aria-label', '移除自訂影片 ' + v.label);
          delBtn.textContent = '×';
          delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const r = getExRecord();
            r.customList = r.customList.filter((item) => item.id !== v.id);
            if (r.activeId === v.id) r.activeId = null;
            saveExRecord(r);
            selectedVideo = resolveActiveVideo();
            render();
          });
          wrap.appendChild(delBtn);
        }

        chipsContainer.appendChild(wrap);
      });
    }

    function render() {
      ytBtn.classList.toggle('active', currentMode === 'youtube');
      motionBtn.classList.toggle('active', currentMode === 'motion');
      editTriggerBtn.classList.toggle('active', drawerOpen);
      editTriggerBtn.setAttribute('aria-expanded', drawerOpen ? 'true' : 'false');
      drawerEl.classList.toggle('hidden', !drawerOpen);

      renderChips();

      if (currentMode === 'youtube') {
        creditTag.textContent = selectedVideo.channel || 'YouTube 實拍教學';
        renderYouTubePoster();
      } else {
        creditTag.textContent = '離線可用・類 YouTube 慢速／呼吸字幕播放器';
        renderMotion();
      }
    }

    ytBtn.addEventListener('click', () => {
      if (currentMode === 'youtube') return;
      currentMode = 'youtube';
      render();
    });

    motionBtn.addEventListener('click', () => {
      if (currentMode === 'motion') return;
      currentMode = 'motion';
      render();
    });

    editTriggerBtn.addEventListener('click', () => {
      drawerOpen = !drawerOpen;
      errorBox.classList.add('hidden');
      drawerEl.classList.toggle('hidden', !drawerOpen);
      editTriggerBtn.classList.toggle('active', drawerOpen);
      editTriggerBtn.setAttribute('aria-expanded', drawerOpen ? 'true' : 'false');
      if (drawerOpen) {
        urlInput.focus();
      }
    });

    cancelBtn.addEventListener('click', () => {
      drawerOpen = false;
      errorBox.classList.add('hidden');
      drawerEl.classList.add('hidden');
      editTriggerBtn.classList.remove('active');
      editTriggerBtn.setAttribute('aria-expanded', 'false');
    });

    applyBtn.addEventListener('click', () => {
      const parsed = parseYouTubeInput(urlInput.value);
      if (!parsed) {
        errorBox.textContent = '請貼上有效的 YouTube 網址（例如 https://youtu.be/... 或 11 碼影片 ID）。';
        errorBox.classList.remove('hidden');
        return;
      }

      errorBox.classList.add('hidden');
      const rec = getExRecord();
      const existing = rec.customList.find((c) => c.id === parsed.id);
      const customLabel =
        labelInput.value.trim() ||
        (existing ? existing.label : '自訂影片 #' + (rec.customList.length + 1));

      if (existing) {
        existing.label = customLabel;
        existing.start = parsed.start;
      } else {
        rec.customList.push({
          id: parsed.id,
          label: customLabel,
          title: customLabel + '｜' + exercise.name,
          channel: '自訂 YouTube 教學',
          duration: '自訂',
          start: parsed.start
        });
      }
      rec.activeId = parsed.id;
      saveExRecord(rec);

      selectedVideo = resolveActiveVideo();
      currentMode = 'youtube';
      drawerOpen = false;
      urlInput.value = '';
      labelInput.value = '';
      render();
      mountYouTubeIframe();
    });

    resetBtn.addEventListener('click', () => {
      const rec = { customList: [], activeId: null };
      saveExRecord(rec);
      selectedVideo = resolveActiveVideo();
      currentMode = 'youtube';
      drawerOpen = false;
      render();
    });

    render();

    wrapper.destroyVideo = function () {
      cleanupMotion();
      activeYouTubeContainers.delete(stage);
    };

    return wrapper;
  }

  ns.isHttpOrigin = isHttpOrigin;
  ns.createVideoComponent = createVideoComponent;
})(window.JalinApp);
