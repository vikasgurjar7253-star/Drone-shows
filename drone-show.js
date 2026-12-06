/*
 * Drone Show Portrait Studio
 * Plain HTML/CSS/JS local app: photo editor & segmentation, selectable drone
 * formation styles (HD Photo, Classic Dots, Line Art, Neon Glow), 27s drone
 * choreography, skyline, fireworks, customizable Web Audio firecrackers +
 * device music track mixing, and MediaRecorder video export with audio.
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. DOM ELEMENTS & STATE
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  const welcomeEl = document.getElementById("welcome");
  const welcomeNameInput = document.getElementById("welcome-name");
  const welcomeChooseBtn = document.getElementById("welcome-choose");
  const welcomeAudioBtn = document.getElementById("welcome-audio");
  const welcomeAudioStatus = document.getElementById("welcome-audio-status");

  const controlsEl = document.getElementById("controls");
  const btnPhoto = document.getElementById("btn-photo");
  const btnName = document.getElementById("btn-name");
  const btnReplay = document.getElementById("btn-replay");
  const btnRecord = document.getElementById("btn-record");
  const btnStudio = document.getElementById("btn-studio");
  const btnSave = document.getElementById("btn-save");
  const btnSound = document.getElementById("btn-sound");
  const iconSoundPath = document.getElementById("icon-sound-path");

  const recBadge = document.getElementById("rec-badge");
  const recTimeEl = document.getElementById("rec-time");

  const studioEl = document.getElementById("studio");
  const studioCloseBtn = document.getElementById("studio-close");
  const studioNameInput = document.getElementById("studio-name");
  const optBgRemove = document.getElementById("opt-bg-remove");
  const optZoom = document.getElementById("opt-zoom");
  const optPanX = document.getElementById("opt-panx");
  const optPanY = document.getElementById("opt-pany");
  const optBright = document.getElementById("opt-bright");
  const optContrast = document.getElementById("opt-contrast");
  const optDensity = document.getElementById("opt-density");
  const optDotSize = document.getElementById("opt-dotsize");
  const optSharp = document.getElementById("opt-sharp");
  const valZoom = document.getElementById("val-zoom");
  const valPanX = document.getElementById("val-panx");
  const valPanY = document.getElementById("val-pany");
  const valBright = document.getElementById("val-bright");
  const valContrast = document.getElementById("val-contrast");
  const valDensity = document.getElementById("val-density");
  const valDotSize = document.getElementById("val-dotsize");
  const valSharp = document.getElementById("val-sharp");
  const btnChangePhotoPanel = document.getElementById("btn-change-photo-panel");
  const btnResetPortrait = document.getElementById("btn-reset-portrait");

  const audioTrackNameEl = document.getElementById("audio-track-name");
  const btnChooseAudio = document.getElementById("btn-choose-audio");
  const btnClearAudio = document.getElementById("btn-clear-audio");
  const optMusicVol = document.getElementById("opt-music-vol");
  const valMusicVol = document.getElementById("val-music-vol");
  const optFxVol = document.getElementById("opt-fx-vol");
  const valFxVol = document.getElementById("val-fx-vol");
  const optFxBass = document.getElementById("opt-fx-bass");
  const valFxBass = document.getElementById("val-fx-bass");
  const optFxCrackle = document.getElementById("opt-fx-crackle");
  const valFxCrackle = document.getElementById("val-fx-crackle");
  const optFxWhistle = document.getElementById("opt-fx-whistle");
  const valFxWhistle = document.getElementById("val-fx-whistle");
  const btnTestBoom = document.getElementById("btn-test-boom");

  const btnRecManual = document.getElementById("btn-rec-manual");
  const btnRecFull = document.getElementById("btn-rec-full");
  const btnSavePngPanel = document.getElementById("btn-save-png-panel");
  const exportToastEl = document.getElementById("export-toast");
  const exportToastTitle = document.getElementById("export-toast-title");
  const exportToastClose = document.getElementById("export-toast-close");
  const btnExportSave = document.getElementById("btn-export-save");
  const btnExportShare = document.getElementById("btn-export-share");
  const btnExportCopy = document.getElementById("btn-export-copy");
  const exportToastHint = document.getElementById("export-toast-hint");
  const lastExportBox = document.getElementById("last-export-box");
  const lastExportLabel = document.getElementById("last-export-label");
  const btnLastDownload = document.getElementById("btn-last-download");
  const btnLastShare = document.getElementById("btn-last-share");
  const offlinePill = document.getElementById("offline-pill");

  const nameModal = document.getElementById("name-modal");
  const nameForm = document.getElementById("name-form");
  const nameInput = document.getElementById("name-input");
  const nameCancelBtn = document.getElementById("name-cancel");
  const fileInput = document.getElementById("file-input");
  const audioInput = document.getElementById("audio-input");

  const SOUND_ON_PATH =
    "M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z";
  const SOUND_OFF_PATH =
    "M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z";

  const LOOP_DURATION = 27.0;
  const STORAGE_NAME_KEY = "droneShowName";
  const STORAGE_SOUND_KEY = "droneShowSound";

  // Editable photo, drone, and sound settings
  const settings = {
    style: "hd", // "hd" | "classic" | "lines" | "glow"
    revealStyle: "globe", // "globe" | "vortex" | "heart" | "curtain" | "burst" | "wings"
    playMode: "loop", // "loop" | "reveal" | "hold"
    bgRemove: false,
    zoom: 1.0,
    panX: 0, // -45..45 (%)
    panY: 0, // -45..45 (%)
    brightness: 1.0,
    contrast: 1.0,
    density: 1.0,
    dotSize: 1.0,
    sharpness: 1.0,
    musicVolume: 0.85,
    fxPreset: "classic",
    fxVolume: 0.7,
    fxBass: 1.0,
    fxCrackle: 1.0,
    fxWhistle: 1.0,
    fxRate: "normal", // "calm" | "normal" | "finale"
  };

  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(2, window.devicePixelRatio || 1);
  let horizon = H * 0.965;

  let skylineCanvas = document.createElement("canvas");
  let skylineCtx = skylineCanvas.getContext("2d");

  let currentImg = null;
  let photoModel = null;
  let showData = null;

  let showTime = 0;
  let totalTime = 0;
  let lastFrameMs = performance.now();

  let rockets = [];
  let sparks = [];
  let flashes = [];
  let nextFireworkIn = 0.7;

  let idleTimer = null;
  let rebuildDebounceTimer = null;

  // ---------------------------------------------------------------------------
  // 2. MATH & HELPERS
  // ---------------------------------------------------------------------------
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(x) {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function smootherstep(x) {
    const t = clamp(x, 0, 1);
    return t * t * t * (t * (6 * t - 15) + 10);
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function percentile(arr, p) {
    if (!arr.length) return 0;
    const copy = Float64Array.from(arr);
    copy.sort();
    const idx = clamp(p, 0, 1) * (copy.length - 1);
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    if (lo === hi) return copy[lo];
    return lerp(copy[lo], copy[hi], idx - lo);
  }

  function rgbString(r, g, b) {
    return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
  }

  function rgbaString(r, g, b, a) {
    return "rgba(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + "," + a.toFixed(2) + ")";
  }

  function rgbToHslHueSat(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    const l = (max + min) * 0.5;
    if (d < 1e-6) return { h: 0, s: 0 };
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = 0;
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
    return { h: h, s: s };
  }

  // ---------------------------------------------------------------------------
  // 3. NAME & URL PARAMETERS
  // ---------------------------------------------------------------------------
  const urlParams = new URLSearchParams(window.location.search);

  function sanitizeName(raw) {
    return String(raw || "")
      .trim()
      .toUpperCase()
      .slice(0, 24);
  }

  function getInitialName() {
    if (urlParams.has("name")) {
      return sanitizeName(urlParams.get("name"));
    }
    try {
      const saved = localStorage.getItem(STORAGE_NAME_KEY);
      if (saved !== null) return sanitizeName(saved);
    } catch (_) {}
    return "YOUR NAME";
  }

  let currentName = getInitialName();

  function syncNameInputs() {
    welcomeNameInput.value = currentName;
    studioNameInput.value = currentName;
  }

  function setShowName(newName) {
    currentName = sanitizeName(newName);
    syncNameInputs();
    try {
      localStorage.setItem(STORAGE_NAME_KEY, currentName);
    } catch (_) {}
    if (photoModel) {
      rebuildShow(false);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. WEB AUDIO ENGINE: FIRECRACKERS + DEVICE MUSIC TRACK + RECORDING BUS
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  let masterComp = null;
  let speakerGain = null;
  let fxMasterGain = null;
  let musicGain = null;
  let recordDest = null;
  let noiseBuffer = null;

  let userAudioArrayBuffer = null;
  let userAudioBuffer = null;
  let userAudioSource = null;
  let userAudioName = "";

  let soundEnabled = false;
  let desiredSoundOn = false;
  try {
    desiredSoundOn = localStorage.getItem(STORAGE_SOUND_KEY) === "1";
  } catch (_) {}

  function updateSoundIcon() {
    iconSoundPath.setAttribute("d", soundEnabled ? SOUND_ON_PATH : SOUND_OFF_PATH);
    btnSound.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
  }

  function initAudioEngine() {
    if (audioCtx) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    audioCtx = new AudioCtor();

    masterComp = audioCtx.createDynamicsCompressor();
    masterComp.threshold.value = -16;
    masterComp.ratio.value = 6;
    masterComp.knee.value = 12;
    masterComp.attack.value = 0.003;
    masterComp.release.value = 0.15;

    fxMasterGain = audioCtx.createGain();
    fxMasterGain.gain.value = settings.fxVolume;

    musicGain = audioCtx.createGain();
    musicGain.gain.value = settings.musicVolume;

    speakerGain = audioCtx.createGain();
    speakerGain.gain.value = soundEnabled ? 1 : 0;

    recordDest = audioCtx.createMediaStreamDestination();

    // Silent keep-alive source keeps the MediaStream audio track alive during quiet gaps
    const keepAliveOsc = audioCtx.createOscillator();
    const keepAliveGain = audioCtx.createGain();
    keepAliveGain.gain.value = 0.00001;
    keepAliveOsc.connect(keepAliveGain);
    keepAliveGain.connect(recordDest);
    keepAliveOsc.start();

    fxMasterGain.connect(masterComp);
    musicGain.connect(masterComp);
    masterComp.connect(speakerGain);
    speakerGain.connect(audioCtx.destination);
    masterComp.connect(recordDest);

    // 2-second white-noise buffer
    const len = Math.floor(audioCtx.sampleRate * 2.0);
    noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // If user selected an audio file before AudioContext was initialized, decode & start it now
    if (userAudioArrayBuffer && !userAudioBuffer) {
      decodeUserAudioBuffer(userAudioArrayBuffer);
    }
  }

  function decodeUserAudioBuffer(arrayBuf) {
    if (!audioCtx) return;
    audioCtx.decodeAudioData(
      arrayBuf.slice(0),
      function (decoded) {
        userAudioBuffer = decoded;
        startUserAudioPlayback();
      },
      function () {
        audioTrackNameEl.textContent = "Could not decode this audio file.";
      }
    );
  }

  function stopUserAudioPlayback() {
    if (userAudioSource) {
      try {
        userAudioSource.stop();
        userAudioSource.disconnect();
      } catch (_) {}
      userAudioSource = null;
    }
  }

  function startUserAudioPlayback() {
    if (!audioCtx || !userAudioBuffer) return;
    stopUserAudioPlayback();
    const src = audioCtx.createBufferSource();
    src.buffer = userAudioBuffer;
    src.loop = true;
    src.connect(musicGain);
    src.start(0);
    userAudioSource = src;
  }

  function loadAudioFile(file) {
    if (!file) return;
    userAudioName = file.name;
    audioTrackNameEl.textContent = "Track: " + userAudioName;
    btnClearAudio.classList.remove("hidden");
    welcomeAudioStatus.textContent = "Audio ready: " + userAudioName;
    welcomeAudioStatus.classList.remove("hidden");

    const reader = new FileReader();
    reader.onload = function (ev) {
      if (ev.target && ev.target.result instanceof ArrayBuffer) {
        userAudioArrayBuffer = ev.target.result;
        enableSound();
        if (audioCtx) {
          decodeUserAudioBuffer(userAudioArrayBuffer);
        }
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function clearAudioFile() {
    stopUserAudioPlayback();
    userAudioArrayBuffer = null;
    userAudioBuffer = null;
    userAudioName = "";
    audioTrackNameEl.textContent = "No audio selected (firecrackers only)";
    btnClearAudio.classList.add("hidden");
    welcomeAudioStatus.classList.add("hidden");
  }

  function enableSound() {
    initAudioEngine();
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") audioCtx.resume();
    soundEnabled = true;
    desiredSoundOn = true;
    if (speakerGain) speakerGain.gain.setTargetAtTime(1, audioCtx.currentTime, 0.02);
    if (userAudioBuffer && !userAudioSource) startUserAudioPlayback();
    try {
      localStorage.setItem(STORAGE_SOUND_KEY, "1");
    } catch (_) {}
    updateSoundIcon();
  }

  function disableSound() {
    soundEnabled = false;
    desiredSoundOn = false;
    if (speakerGain && audioCtx) speakerGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.02);
    try {
      localStorage.setItem(STORAGE_SOUND_KEY, "0");
    } catch (_) {}
    updateSoundIcon();
  }

  function toggleSound() {
    if (soundEnabled) disableSound();
    else enableSound();
  }

  function resumeDesiredSoundOnGesture() {
    if (desiredSoundOn && !soundEnabled) {
      enableSound();
    } else if (soundEnabled && audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function makePanner(x) {
    const panner = audioCtx.createStereoPanner();
    panner.pan.value = clamp((x / Math.max(1, W)) * 2 - 1, -0.9, 0.9);
    panner.connect(fxMasterGain);
    return panner;
  }

  function playLaunchSound(x, dur, forcePlay) {
    if (!audioCtx || audioCtx.state !== "running") return;
    if (!forcePlay && !soundEnabled && !isRecording) return;
    if (settings.fxVolume <= 0.01) return;

    const now = audioCtx.currentTime;
    const pan = makePanner(x);
    const whistleAmt = settings.fxWhistle;

    if (whistleAmt > 0.05 && Math.random() < 0.55) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      const f0 = 700 + Math.random() * 300;
      const f1 = 1800 + Math.random() * 900;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + dur);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.035 * whistleAmt, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(pan);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(2500, now);
    filter.frequency.exponentialRampToValueAtTime(5000, now + dur);

    const hissGain = audioCtx.createGain();
    hissGain.gain.setValueAtTime(0.0001, now);
    hissGain.gain.linearRampToValueAtTime(0.05 * Math.max(0.3, whistleAmt), now + 0.04);
    hissGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(hissGain);
    hissGain.connect(pan);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  function playBurstSound(x, y, isWillow, forcePlay) {
    if (!audioCtx || audioCtx.state !== "running") return;
    if (!forcePlay && !soundEnabled && !isRecording) return;
    if (settings.fxVolume <= 0.01) return;

    const dx = (x - W * 0.5) / Math.max(1, W * 0.5);
    const dy = (horizon - y) / Math.max(1, horizon);
    const distNorm = clamp(Math.hypot(dx * 0.7, dy * 0.8), 0, 1);
    const delay = 0.04 + distNorm * 0.18;
    const distAtten = 1.0 - distNorm * 0.45;

    const t0 = audioCtx.currentTime + delay;
    const pan = makePanner(x);
    const bassAmt = settings.fxBass;
    const crackleAmt = settings.fxCrackle;

    // 1) Sine thump 95 -> 38 Hz over 0.45 s
    if (bassAmt > 0.02) {
      const thumpOsc = audioCtx.createOscillator();
      const thumpGain = audioCtx.createGain();
      thumpOsc.type = "sine";
      thumpOsc.frequency.setValueAtTime(95, t0);
      thumpOsc.frequency.exponentialRampToValueAtTime(36, t0 + 0.45);
      thumpGain.gain.setValueAtTime(0.45 * distAtten * bassAmt, t0);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
      thumpOsc.connect(thumpGain);
      thumpGain.connect(pan);
      thumpOsc.start(t0);
      thumpOsc.stop(t0 + 0.48);

      // 2) Low-pass noise rumble 1200 -> 160 Hz over 1.2-2.0 s
      const rumbleDur = 1.2 + Math.random() * 0.8;
      const rumbleSrc = audioCtx.createBufferSource();
      rumbleSrc.buffer = noiseBuffer;
      const lp = audioCtx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1200, t0);
      lp.frequency.exponentialRampToValueAtTime(160, t0 + rumbleDur);
      const rumbleGain = audioCtx.createGain();
      rumbleGain.gain.setValueAtTime(0.32 * distAtten * bassAmt, t0);
      rumbleGain.gain.exponentialRampToValueAtTime(0.0001, t0 + rumbleDur);
      rumbleSrc.connect(lp);
      lp.connect(rumbleGain);
      rumbleGain.connect(pan);
      rumbleSrc.start(t0);
      rumbleSrc.stop(t0 + rumbleDur + 0.02);
    }

    // 3) 0.12 s high-pass noise crack
    const crackSrc = audioCtx.createBufferSource();
    crackSrc.buffer = noiseBuffer;
    const hp = audioCtx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const crackGain = audioCtx.createGain();
    crackGain.gain.setValueAtTime(0.38 * distAtten * Math.max(0.25, crackleAmt), t0);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
    crackSrc.connect(hp);
    hp.connect(crackGain);
    crackGain.connect(pan);
    crackSrc.start(t0);
    crackSrc.stop(t0 + 0.13);

    // 4) Crackle pops
    if (crackleAmt > 0.05 && (isWillow || Math.random() < 0.35 + crackleAmt * 0.25)) {
      const count = Math.floor((26 + Math.random() * 31) * clamp(crackleAmt, 0.3, 1.5));
      const startOffset = isWillow ? 1.4 : 0.8;
      for (let i = 0; i < count; i++) {
        const pt = t0 + startOffset + Math.random() * 1.1;
        const popDur = 0.012 + Math.random() * 0.02;
        const popSrc = audioCtx.createBufferSource();
        popSrc.buffer = noiseBuffer;
        const popHp = audioCtx.createBiquadFilter();
        popHp.type = "highpass";
        popHp.frequency.value = 2400 + Math.random() * 2200;
        const popGain = audioCtx.createGain();
        popGain.gain.setValueAtTime((0.06 + Math.random() * 0.08) * distAtten * crackleAmt, pt);
        popGain.gain.exponentialRampToValueAtTime(0.0001, pt + popDur);
        popSrc.connect(popHp);
        popHp.connect(popGain);
        popGain.connect(pan);
        popSrc.start(pt, Math.random() * 1.5, popDur + 0.01);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. SKYLINE PRE-RENDERING
  // ---------------------------------------------------------------------------
  function buildSkyline() {
    horizon = H * 0.965;
    skylineCanvas.width = Math.round(W * dpr);
    skylineCanvas.height = Math.round(H * dpr);
    skylineCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    skylineCtx.clearRect(0, 0, W, H);

    const glowTop = H * 0.8;
    const glowGrad = skylineCtx.createLinearGradient(0, glowTop, 0, horizon);
    glowGrad.addColorStop(0, "rgba(70, 35, 90, 0)");
    glowGrad.addColorStop(1, "rgba(90, 45, 80, 0.45)");
    skylineCtx.fillStyle = glowGrad;
    skylineCtx.fillRect(0, glowTop, W, horizon - glowTop);

    const rand = mulberry32(42197);
    const widthScale = clamp(W / 1100, 0.45, 1);
    const maxHeightFactor = W > H ? 0.1 : 0.07;

    let bx = 0;
    while (bx < W) {
      const bw = (18 + rand() * 55) * widthScale;
      const rH = rand();
      const bh = H * (0.03 + rH * rH * maxHeightFactor);
      const topY = horizon - bh;

      skylineCtx.fillStyle = "#030306";
      skylineCtx.fillRect(bx, topY, Math.ceil(bw) + 1, bh + 1);

      if (rand() < 0.12) {
        const antH = H * 0.025;
        const antX = Math.round(bx + bw * 0.5 - 1);
        skylineCtx.fillRect(antX, topY - antH, 2, antH + 1);
      }

      for (let wy = topY + 4; wy < horizon - 4; wy += 7) {
        for (let wx = bx + 3; wx < bx + bw - 4; wx += 6) {
          if (rand() < 0.06) {
            const green = Math.round(190 + rand() * 50);
            const alpha = (0.25 + rand() * 0.35).toFixed(3);
            skylineCtx.fillStyle = "rgba(255," + green + ",120," + alpha + ")";
            skylineCtx.fillRect(Math.round(wx), Math.round(wy), 2, 2);
          }
        }
      }

      bx += bw;
    }

    skylineCtx.fillStyle = "#000000";
    skylineCtx.fillRect(0, horizon, W, H - horizon + 2);
  }

  // ---------------------------------------------------------------------------
  // 6. PHOTO SEGMENTATION, FACE FINDING & USER ADJUSTMENTS
  // ---------------------------------------------------------------------------
  function getScaledImagePixels(img, sx, sy, sw, sh, targetW, userEdit) {
    const aw = targetW;
    const ah = Math.max(1, Math.round((sh * targetW) / sw));
    const off = document.createElement("canvas");
    off.width = aw;
    off.height = ah;
    const octx = off.getContext("2d");

    if (userEdit) {
      const z = userEdit.zoom;
      const cx = aw * 0.5 + (userEdit.panX / 100) * aw;
      const cy = ah * 0.5 + (userEdit.panY / 100) * ah;
      const dw = aw * z;
      const dh = ah * z;
      octx.drawImage(img, sx, sy, sw, sh, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
    } else {
      octx.drawImage(img, sx, sy, sw, sh, 0, 0, aw, ah);
    }

    const imgData = octx.getImageData(0, 0, aw, ah);
    return { aw: aw, ah: ah, data: imgData.data };
  }

  function keepLargestComponent(mask, aw, ah) {
    const total = aw * ah;
    const labels = new Int32Array(total);
    const queue = new Int32Array(total);
    let label = 0;
    let bestLabel = 0;
    let bestCount = 0;

    for (let i = 0; i < total; i++) {
      if (mask[i] === 1 && labels[i] === 0) {
        label++;
        let head = 0;
        let tail = 0;
        labels[i] = label;
        queue[tail++] = i;
        while (head < tail) {
          const cur = queue[head++];
          const cx = cur % aw;
          const cy = (cur - cx) / aw;
          if (cx > 0) {
            const n = cur - 1;
            if (mask[n] === 1 && labels[n] === 0) {
              labels[n] = label;
              queue[tail++] = n;
            }
          }
          if (cx < aw - 1) {
            const n = cur + 1;
            if (mask[n] === 1 && labels[n] === 0) {
              labels[n] = label;
              queue[tail++] = n;
            }
          }
          if (cy > 0) {
            const n = cur - aw;
            if (mask[n] === 1 && labels[n] === 0) {
              labels[n] = label;
              queue[tail++] = n;
            }
          }
          if (cy < ah - 1) {
            const n = cur + aw;
            if (mask[n] === 1 && labels[n] === 0) {
              labels[n] = label;
              queue[tail++] = n;
            }
          }
        }
        if (tail > bestCount) {
          bestCount = tail;
          bestLabel = label;
        }
      }
    }

    const out = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (labels[i] === bestLabel && bestLabel > 0) out[i] = 1;
    }
    return { mask: out, ratio: bestCount / total };
  }

  function removeBackground(data, aw, ah, protectedOval) {
    const total = aw * ah;
    const samples = [];

    for (let y = 0; y < Math.min(3, ah); y++) {
      for (let x = 0; x < aw; x++) {
        const idx = (y * aw + x) * 4;
        if (data[idx + 3] >= 128) {
          samples.push([data[idx], data[idx + 1], data[idx + 2]]);
        }
      }
    }
    const maxY = Math.floor(ah * 0.62);
    for (let y = 3; y < maxY; y++) {
      for (let dx = 0; dx < 3; dx++) {
        const lx = dx;
        const rx = aw - 1 - dx;
        if (lx < aw) {
          const i1 = (y * aw + lx) * 4;
          if (data[i1 + 3] >= 128) {
            const r = data[i1], g = data[i1 + 1], b = data[i1 + 2];
            const cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
            const cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
            const isSkinSide = y > ah * 0.45 && cr > 136 && cr < 176 && cb > 80 && cb < 132 && r > b + 6;
            if (!isSkinSide) samples.push([r, g, b]);
          }
        }
        if (rx >= 3 && rx < aw) {
          const i2 = (y * aw + rx) * 4;
          if (data[i2 + 3] >= 128) {
            const r = data[i2], g = data[i2 + 1], b = data[i2 + 2];
            const cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
            const cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
            const isSkinSide = y > ah * 0.45 && cr > 136 && cr < 176 && cb > 80 && cb < 132 && r > b + 6;
            if (!isSkinSide) samples.push([r, g, b]);
          }
        }
      }
    }

    const mask = new Uint8Array(total);
    if (samples.length < 4) {
      for (let i = 0; i < total; i++) {
        if (data[i * 4 + 3] >= 128) mask[i] = 1;
      }
      return keepLargestComponent(mask, aw, ah);
    }

    const sortedIndices = new Array(samples.length);
    for (let i = 0; i < samples.length; i++) sortedIndices[i] = i;
    sortedIndices.sort(function (a, b) {
      return (
        samples[a][0] +
        samples[a][1] +
        samples[a][2] -
        (samples[b][0] + samples[b][1] + samples[b][2])
      );
    });

    const k = 6;
    const centroids = [];
    for (let c = 0; c < k; c++) {
      const si = sortedIndices[Math.floor(((c + 0.5) / k) * samples.length)];
      centroids.push([samples[si][0], samples[si][1], samples[si][2]]);
    }

    const assign = new Uint8Array(samples.length);
    for (let iter = 0; iter < 12; iter++) {
      const sumR = new Float64Array(k);
      const sumG = new Float64Array(k);
      const sumB = new Float64Array(k);
      const counts = new Int32Array(k);

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        let bestC = 0;
        let bestD = Infinity;
        for (let c = 0; c < k; c++) {
          const dr = s[0] - centroids[c][0];
          const dg = s[1] - centroids[c][1];
          const db = s[2] - centroids[c][2];
          const d2 = dr * dr + dg * dg + db * db;
          if (d2 < bestD) {
            bestD = d2;
            bestC = c;
          }
        }
        assign[i] = bestC;
        sumR[bestC] += s[0];
        sumG[bestC] += s[1];
        sumB[bestC] += s[2];
        counts[bestC]++;
      }

      for (let c = 0; c < k; c++) {
        if (counts[c] > 0) {
          centroids[c][0] = sumR[c] / counts[c];
          centroids[c][1] = sumG[c] / counts[c];
          centroids[c][2] = sumB[c] / counts[c];
        }
      }
    }

    const finalCounts = new Int32Array(k);
    for (let i = 0; i < samples.length; i++) finalCounts[assign[i]]++;
    const keptCentroids = [];
    for (let c = 0; c < k; c++) {
      if (finalCounts[c] >= samples.length * 0.03) keptCentroids.push(centroids[c]);
    }
    if (keptCentroids.length === 0) keptCentroids.push(centroids[0]);

    function minClusterDist(r, g, b) {
      let best = Infinity;
      for (let c = 0; c < keptCentroids.length; c++) {
        const dr = r - keptCentroids[c][0];
        const dg = g - keptCentroids[c][1];
        const db = b - keptCentroids[c][2];
        const dRG = r - g - (keptCentroids[c][0] - keptCentroids[c][1]);
        const dGB = g - b - (keptCentroids[c][1] - keptCentroids[c][2]);
        const d2 = dr * dr + dg * dg + db * db + 0.6 * (dRG * dRG + dGB * dGB);
        if (d2 < best) best = d2;
      }
      return Math.sqrt(best);
    }

    const sampleDists = new Float32Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      sampleDists[i] = minClusterDist(s[0], s[1], s[2]);
    }
    const spread = percentile(sampleDists, 0.85);
    const tol = clamp(spread * 1.65 + 16, 20, 74);

    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    function inProtectedOval(x, y) {
      const dx = (x - protectedOval.cx) / Math.max(1, protectedOval.rx);
      const dy = (y - protectedOval.cy) / Math.max(1, protectedOval.ry);
      return dx * dx + dy * dy <= 1;
    }

    function canFlood(idx, x, y) {
      const p = idx * 4;
      if (data[p + 3] < 128) return true;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const dist = minClusterDist(r, g, b);
      if (protectedOval.allowRimTrim) {
        const dx = (x - protectedOval.cx) / Math.max(1, protectedOval.rx);
        const dy = (y - protectedOval.cy) / Math.max(1, protectedOval.ry);
        const r2 = dx * dx + dy * dy;
        // Always protect full face & cheeks; only trim unmistakable bright sky/wall at outer rim when bg spread is clean
        if (r2 <= 0.74) return false;
        if (r2 <= 1.0) {
          const lumPx = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
          const cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
          const looksSkin = lumPx > 0.09 && cr > 130 && cr < 182 && cb > 76 && cb < 136 && r > b - 4;
          if (!looksSkin && tol <= 48 && lumPx > 0.5 && dist < Math.min(28, tol * 0.65)) return true;
          return false;
        }
        // Protect rounded dark hair crown just above forehead against dark indoor walls
        if (protectedOval.crownCy !== undefined) {
          const cdx = (x - protectedOval.cx) / Math.max(1, protectedOval.crownRx);
          const cdy = (y - protectedOval.crownCy) / Math.max(1, protectedOval.crownRy);
          if (cdx * cdx + cdy * cdy <= 1.0 && dist >= tol * 0.52) return false;
        }
      } else if (inProtectedOval(x, y)) {
        return false;
      }
      return dist < tol;
    }

    function tryPush(x, y) {
      if (x < 0 || x >= aw || y < 0 || y >= ah) return;
      const idx = y * aw + x;
      if (visited[idx]) return;
      if (canFlood(idx, x, y)) {
        visited[idx] = 1;
        queue[qTail++] = idx;
      }
    }

    for (let x = 0; x < aw; x++) {
      tryPush(x, 0);
      tryPush(x, ah - 1);
    }
    for (let y = 1; y < ah - 1; y++) {
      tryPush(0, y);
      tryPush(aw - 1, y);
    }

    while (qHead < qTail) {
      const idx = queue[qHead++];
      const x = idx % aw;
      const y = (idx - x) / aw;
      tryPush(x - 1, y);
      tryPush(x + 1, y);
      tryPush(x, y - 1);
      tryPush(x, y + 1);
    }

    for (let i = 0; i < total; i++) {
      if (!visited[i] && data[i * 4 + 3] >= 128) mask[i] = 1;
    }
    return keepLargestComponent(mask, aw, ah);
  }

  function findFace(data, aw, ah, subjectMask) {
    const total = aw * ah;
    let subjMinY = ah;
    let subjMaxY = 0;
    let subjCount = 0;
    let colorPixels = 0;

    const lum = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      if (subjectMask[i]) {
        subjCount++;
        const y = (i / aw) | 0;
        if (y < subjMinY) subjMinY = y;
        if (y > subjMaxY) subjMaxY = y;
        if (Math.max(r, g, b) - Math.min(r, g, b) >= 18) colorPixels++;
      }
    }

    if (subjCount === 0) {
      subjMinY = 0;
      subjMaxY = ah - 1;
      subjCount = total;
    }

    const candidate = new Uint8Array(total);
    const skinMask = new Uint8Array(total);
    const skinLums = [];

    // First test strict YCbCr skin so a large neutral white/black shirt never forces B&W brightness mode
    for (let i = 0; i < total; i++) {
      if (!subjectMask[i]) continue;
      const p = i * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const Y = lum[i];
      const Cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
      const Cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
      if (Y > 30 && Cr > 136 && Cr < 178 && Cb > 80 && Cb < 132 && r > b) {
        skinMask[i] = 1;
        skinLums.push(Y);
      }
    }

    // Relaxed skin fallback only when photo has color pixels but strict skin was sparse
    if (skinLums.length < 100 && colorPixels >= subjCount * 0.04) {
      skinMask.fill(0);
      skinLums.length = 0;
      for (let i = 0; i < total; i++) {
        if (!subjectMask[i]) continue;
        const p = i * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const Y = lum[i];
        const Cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
        const Cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
        if (Y > 22 && Cr > 131 && Cr < 182 && Cb > 76 && Cb < 136 && r > b - 6) {
          skinMask[i] = 1;
          skinLums.push(Y);
        }
      }
    }

    if (skinLums.length >= 60 && colorPixels >= subjCount * 0.02) {
      const cutoff = 0.55 * percentile(skinLums, 0.9);
      for (let i = 0; i < total; i++) {
        if (skinMask[i] && lum[i] > cutoff) candidate[i] = 1;
      }
    } else {
      // True black-and-white / monochrome fallback
      const upperCutoff = subjMinY + (subjMaxY - subjMinY) * 0.7;
      const upperLums = [];
      for (let y = subjMinY; y <= Math.min(ah - 1, Math.floor(upperCutoff)); y++) {
        for (let x = 0; x < aw; x++) {
          const idx = y * aw + x;
          if (subjectMask[idx]) upperLums.push(lum[idx]);
        }
      }
      const p62 = percentile(upperLums, 0.62);
      for (let y = subjMinY; y <= Math.min(ah - 1, Math.floor(upperCutoff)); y++) {
        for (let x = 0; x < aw; x++) {
          const idx = y * aw + x;
          if (subjectMask[idx] && lum[idx] >= p62) candidate[idx] = 1;
        }
      }
    }

    const minBlobArea = Math.max(80, total * 0.0012);
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let bestBlob = null;
    let bestScore = -1;

    for (let i = 0; i < total; i++) {
      if (candidate[i] && !visited[i]) {
        let head = 0;
        let tail = 0;
        visited[i] = 1;
        queue[tail++] = i;
        let minX = aw;
        let maxX = 0;
        let minY = ah;
        let maxY = 0;
        let sumX = 0;
        let sumY = 0;

        while (head < tail) {
          const cur = queue[head++];
          const cx = cur % aw;
          const cy = (cur - cx) / aw;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;
          sumX += cx;
          sumY += cy;

          for (let dy = -1; dy <= 1; dy++) {
            const ny = cy + dy;
            if (ny < 0 || ny >= ah) continue;
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = cx + dx;
              if (nx < 0 || nx >= aw) continue;
              const nIdx = ny * aw + nx;
              if (candidate[nIdx] && !visited[nIdx]) {
                visited[nIdx] = 1;
                queue[tail++] = nIdx;
              }
            }
          }
        }

        const area = tail;
        if (area < minBlobArea) continue;
        const w = maxX - minX + 1;
        const h = maxY - minY + 1;
        const aspect = h / w;
        const fill = area / (w * h);
        const shape =
          (aspect >= 0.7 && aspect <= 3.0 ? 1 : 0.35) *
          (fill > 0.4 ? 1 : fill > 0.25 ? 0.6 : 0.3);
        const touchesSideOrTop = minX === 0 || maxX === aw - 1 || minY === 0;
        const touchesBottom = maxY === ah - 1;
        const touchesEdge = touchesSideOrTop ? 0.16 : touchesBottom ? 0.55 : 1;
        const tooLarge = area > 0.25 * total ? 0.35 : 1;
        const bx = sumX / area;
        const by = sumY / area;
        const centrality = clamp(1 - 0.65 * (Math.abs(bx - aw * 0.5) / (aw * 0.5)), 0.15, 1);
        const topness = clamp(1 - 0.7 * ((by - subjMinY) / Math.max(1, subjMaxY - subjMinY)), 0.15, 1);
        const score = Math.sqrt(area) * shape * touchesEdge * tooLarge * centrality * topness;
        if (score > bestScore) {
          bestScore = score;
          bestBlob = {
            pixels: queue.slice(0, tail),
            minX: minX,
            maxX: maxX,
            minY: minY,
            maxY: maxY,
          };
        }
      }
    }

    if (!bestBlob) {
      const fw = aw * 0.26;
      const fh = 1.32 * fw;
      const fcx = aw * 0.5;
      const ftop = ah * 0.24;
      return {
        x: fcx - fw * 0.5,
        y: ftop,
        w: fw,
        h: fh,
        cx: fcx,
        cy: ftop + fh * 0.5,
        ovalRx: fw * 0.5 * 1.06,
        ovalRy: fh * 0.5 * 1.06,
      };
    }

    const blobH = bestBlob.maxY - bestBlob.minY + 1;
    const blobW = bestBlob.maxX - bestBlob.minX + 1;
    // Measure upper 45% of face blob (or 28% only if neck/chest skin merged vertically)
    const rowsFrac = blobH > 2.0 * blobW ? 0.28 : 0.45;
    const topRowsEnd = bestBlob.minY + Math.max(1, Math.floor(blobH * rowsFrac));
    const rowMinX = new Int32Array(topRowsEnd + 1).fill(aw);
    const rowMaxX = new Int32Array(topRowsEnd + 1).fill(-1);

    for (let k = 0; k < bestBlob.pixels.length; k++) {
      const idx = bestBlob.pixels[k];
      const x = idx % aw;
      const y = (idx - x) / aw;
      if (y <= topRowsEnd) {
        if (x < rowMinX[y]) rowMinX[y] = x;
        if (x > rowMaxX[y]) rowMaxX[y] = x;
      }
    }

    const rowWidths = [];
    const rowCenters = [];
    for (let y = bestBlob.minY; y <= topRowsEnd; y++) {
      if (rowMaxX[y] >= rowMinX[y]) {
        rowWidths.push(rowMaxX[y] - rowMinX[y] + 1);
        rowCenters.push((rowMinX[y] + rowMaxX[y]) * 0.5);
      }
    }

    const faceW = Math.max(12, percentile(rowWidths, 0.7));
    const faceH = 1.32 * faceW;
    const faceCx = rowCenters.length ? percentile(rowCenters, 0.5) : (bestBlob.minX + bestBlob.maxX) * 0.5;
    const faceTop = Math.max(0, bestBlob.minY - 0.08 * faceW);

    return {
      x: faceCx - faceW * 0.5,
      y: faceTop,
      w: faceW,
      h: faceH,
      cx: faceCx,
      cy: faceTop + faceH * 0.5,
      ovalRx: faceW * 0.5 * 1.06,
      ovalRy: faceH * 0.5 * 1.06,
    };
  }

  function makeHeadAndShouldersMask(aw, ah, face) {
    const mask = new Uint8Array(aw * ah);
    const shCx = face.cx;
    const shCy = face.cy + face.ovalRy * 1.6;
    const shRx = face.ovalRx * 2.55;
    const shRy = face.ovalRy * 1.95;

    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const fdx = (x - face.cx) / (face.ovalRx * 1.25);
        const fdy = (y - face.cy) / (face.ovalRy * 1.25);
        const inHead = fdx * fdx + fdy * fdy <= 1;
        const sdx = (x - shCx) / shRx;
        const sdy = (y - shCy) / shRy;
        const inShoulders = y >= face.cy - face.ovalRy * 0.1 && sdx * sdx + sdy * sdy <= 1;
        if (inHead || inShoulders) mask[y * aw + x] = 1;
      }
    }
    return mask;
  }

  function analyzePhoto(img) {
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth || img.width;
    let sh = img.naturalHeight || img.height;

    const userEdit = {
      zoom: settings.zoom,
      panX: settings.panX,
      panY: settings.panY,
    };

    function runPass(cropX, cropY, cropW, cropH, applyUserTransform) {
      const scaled = getScaledImagePixels(
        img,
        cropX,
        cropY,
        cropW,
        cropH,
        360,
        applyUserTransform ? userEdit : null
      );
      const { aw, ah, data } = scaled;

      let searchMask;
      if (settings.bgRemove) {
        const oval1 = { cx: aw * 0.5, cy: ah * 0.42, rx: aw * 0.13, ry: ah * 0.18 };
        const bg1 = removeBackground(data, aw, ah, oval1);
        searchMask = bg1.mask;
        if (bg1.ratio < 0.05 || bg1.ratio > 0.92) {
          searchMask = new Uint8Array(aw * ah);
          for (let i = 0; i < aw * ah; i++) {
            if (data[i * 4 + 3] >= 128) searchMask[i] = 1;
          }
        }
      } else {
        searchMask = new Uint8Array(aw * ah);
        for (let i = 0; i < aw * ah; i++) {
          if (data[i * 4 + 3] >= 128) searchMask[i] = 1;
        }
      }

      const face = findFace(data, aw, ah, searchMask);
      return { aw: aw, ah: ah, data: data, face: face };
    }

    // Pass 1 auto-crop only when Remove Background is explicitly enabled
    if (settings.bgRemove) {
      const pass1 = runPass(sx, sy, sw, sh, false);
      const faceTooSmall = pass1.face.h < 0.29 * pass1.ah || pass1.face.w < 0.24 * pass1.aw;
      const offCenter =
        Math.abs(pass1.face.cx - pass1.aw * 0.5) > 0.1 * pass1.aw || pass1.face.y > 0.38 * pass1.ah;
      const tooTallOrWide = pass1.ah > pass1.aw * 1.28 || pass1.aw > pass1.ah * 1.38;
      if (faceTooSmall || offCenter || tooTallOrWide) {
        const scaleToOrig = sw / pass1.aw;
        let targetW = Math.max(pass1.face.w * 3.15, Math.min(pass1.aw, pass1.face.h * 2.65));
        let targetH = Math.max(pass1.face.h * 2.85, Math.min(pass1.ah, pass1.face.w * 3.05));
        if (!faceTooSmall) {
          targetW = Math.min(pass1.aw, Math.max(targetW, pass1.aw * 0.8));
          targetH = Math.min(pass1.ah, Math.max(targetH, pass1.ah * 0.8));
        }
        const cropW = Math.min(
          sw,
          Math.max(Math.round(pass1.face.w * 2.2 * scaleToOrig), Math.round(targetW * scaleToOrig))
        );
        const cropH = Math.min(
          sh,
          Math.max(Math.round(pass1.face.h * 2.0 * scaleToOrig), Math.round(targetH * scaleToOrig))
        );
        const desiredX = Math.round(pass1.face.cx * scaleToOrig - cropW * 0.5);
        const desiredY = Math.round((pass1.face.y - 0.72 * pass1.face.h) * scaleToOrig);
        sx = clamp(desiredX, 0, Math.max(0, sw - cropW));
        sy = clamp(desiredY, 0, Math.max(0, sh - cropH));
        sw = cropW;
        sh = cropH;
      }
    }

    // Apply user's zoom & pan on the full or framed photo
    const pass = runPass(sx, sy, sw, sh, true);
    const { aw, ah, data, face } = pass;
    const total = aw * ah;

    let fgMask = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (data[i * 4 + 3] >= 128) fgMask[i] = 1;
    }

    if (settings.bgRemove) {
      const finalOval = {
        cx: face.cx,
        cy: face.cy,
        rx: face.ovalRx * 0.98,
        ry: face.ovalRy * 1.02,
        allowRimTrim: true,
        crownCy: face.cy - face.h * 0.16,
        crownRx: face.ovalRx * 0.96,
        crownRy: face.ovalRy * 1.08,
      };
      const bgFinal = removeBackground(data, aw, ah, finalOval);
      fgMask = bgFinal.mask;
      if (bgFinal.ratio < 0.05 || bgFinal.ratio > 0.88) {
        fgMask = makeHeadAndShouldersMask(aw, ah, face);
      } else {
        const crownCy = face.cy - face.h * 0.1;
        const eroded = new Uint8Array(total);
        for (let y = 2; y < ah - 2; y++) {
          for (let x = 2; x < aw - 2; x++) {
            const idx = y * aw + x;
            if (!fgMask[idx]) continue;
            const dx = (x - face.cx) / (face.ovalRx * 1.15);
            const dy = (y - crownCy) / (face.ovalRy * 1.24);
            if (dx * dx + dy * dy <= 1) {
              eroded[idx] = 1;
              continue;
            }
            let ok = 1;
            for (let oy = -2; oy <= 2 && ok; oy++) {
              for (let ox = -2; ox <= 2; ox++) {
                if (!fgMask[(y + oy) * aw + (x + ox)]) {
                  ok = 0;
                  break;
                }
              }
            }
            eroded[idx] = ok;
          }
        }
        const core = keepLargestComponent(eroded, aw, ah).mask;
        const opened = new Uint8Array(total);
        for (let y = 0; y < ah; y++) {
          for (let x = 0; x < aw; x++) {
            const idx = y * aw + x;
            if (!fgMask[idx]) continue;
            const dx = (x - face.cx) / (face.ovalRx * 1.15);
            const dy = (y - crownCy) / (face.ovalRy * 1.24);
            if (dx * dx + dy * dy <= 1 || y >= ah - 3) {
              opened[idx] = 1;
              continue;
            }
            let nearCore = 0;
            for (let oy = -2; oy <= 2 && !nearCore; oy++) {
              const yy = y + oy;
              if (yy < 0 || yy >= ah) continue;
              for (let ox = -2; ox <= 2; ox++) {
                const xx = x + ox;
                if (xx < 0 || xx >= aw) continue;
                if (core[yy * aw + xx]) {
                  nearCore = 1;
                  break;
                }
              }
            }
            opened[idx] = nearCore;
          }
        }
        const shoulderY = face.y + face.h * 0.94;
        for (let y = 0; y < ah; y++) {
          for (let x = 0; x < aw; x++) {
            const idx = y * aw + x;
            if (!opened[idx]) continue;
            const dxFromCenter = Math.abs(x - face.cx);
            if (y < shoulderY) {
              const hdx = (x - face.cx) / (face.ovalRx * 1.56);
              const hdy = (y - (face.cy - face.h * 0.14)) / (face.ovalRy * 1.56);
              if (hdx * hdx + hdy * hdy > 1.0) opened[idx] = 0;
            } else if (dxFromCenter > face.ovalRx * 2.45) {
              opened[idx] = 0;
            } else if (dxFromCenter > face.ovalRx * 1.15) {
              const shSlope = clamp((dxFromCenter - face.ovalRx * 1.15) / (face.ovalRx * 1.3), 0, 1);
              if (y < shoulderY + face.h * 0.42 * shSlope) opened[idx] = 0;
            }
          }
        }
        fgMask = keepLargestComponent(opened, aw, ah).mask;
        if (!fgMask.some(Boolean)) fgMask = makeHeadAndShouldersMask(aw, ah, face);
      }
    }

    const subjectMask = fgMask;

    const origL = new Float32Array(total);
    const adjData = new Uint8ClampedArray(data.length);
    const adjL = new Float32Array(total);

    if (settings.bgRemove) {
      // Face-centric auto-exposure + contrast calibration when cutting out subject
      const subjLums = [];
      const faceRawLums = [];
      for (let y = 0; y < ah; y++) {
        for (let x = 0; x < aw; x++) {
          const i = y * aw + x;
          const p = i * 4;
          const l = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
          origL[i] = l;
          if (fgMask[i]) {
            subjLums.push(l);
            const fdx = (x - face.cx) / (face.ovalRx * 0.8);
            const fdy = (y - face.cy) / (face.ovalRy * 0.8);
            if (fdx * fdx + fdy * fdy <= 1) faceRawLums.push(l);
          }
        }
      }

      const p2 = percentile(subjLums, 0.02);
      const p985 = percentile(subjLums, 0.985);
      const faceP12 = faceRawLums.length ? percentile(faceRawLums, 0.12) : p2;
      const faceP92 = faceRawLums.length ? percentile(faceRawLums, 0.92) : p985;

      const effLow = Math.min(p2, faceP12 * 0.35);
      const effHigh = Math.max(faceP92 * 1.08, Math.min(p985, faceP92 * 1.25));
      const span = Math.max(0.05, effHigh - effLow);

      const stretchedL = new Float32Array(total);
      const faceStretched = [];
      for (let y = 0; y < ah; y++) {
        for (let x = 0; x < aw; x++) {
          const i = y * aw + x;
          const sl = clamp((origL[i] - effLow) / span, 0, 1);
          stretchedL[i] = sl;
          if (fgMask[i]) {
            const fdx = (x - face.cx) / face.ovalRx;
            const fdy = (y - face.cy) / face.ovalRy;
            if (fdx * fdx + fdy * fdy <= 1) faceStretched.push(sl);
          }
        }
      }

      const faceP60 = clamp(percentile(faceStretched, 0.58), 0.08, 0.92);
      const gamma = clamp(Math.log(0.63) / Math.log(faceP60), 0.35, 2.4);
      const faceSpan = Math.max(0.12, faceP92 - faceP12);
      const autoContrast = clamp(0.3 / faceSpan, 1.0, 1.24);

      for (let i = 0; i < total; i++) {
        const p = i * 4;
        let newL = Math.pow(stretchedL[i], gamma);
        newL = clamp((newL - 0.5) * (settings.contrast * autoContrast) + 0.5, 0, 1);
        newL = clamp(newL * settings.brightness, 0, 1);
        adjL[i] = newL;

        const oldL = origL[i];
        if (oldL > 1e-4) {
          const ratio = newL / oldL;
          adjData[p] = clamp(Math.round(data[p] * ratio), 0, 255);
          adjData[p + 1] = clamp(Math.round(data[p + 1] * ratio), 0, 255);
          adjData[p + 2] = clamp(Math.round(data[p + 2] * ratio), 0, 255);
        } else {
          const v = Math.round(newL * 255);
          adjData[p] = v;
          adjData[p + 1] = v;
          adjData[p + 2] = v;
        }
        adjData[p + 3] = data[p + 3];
      }
    } else {
      // Exact full photo mode: preserve original colors & exposure with user sliders only
      const useExact =
        Math.abs(settings.contrast - 1.0) < 0.001 && Math.abs(settings.brightness - 1.0) < 0.001;
      for (let i = 0; i < total; i++) {
        const p = i * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        origL[i] = l;
        if (useExact) {
          adjL[i] = l;
          adjData[p] = r;
          adjData[p + 1] = g;
          adjData[p + 2] = b;
          adjData[p + 3] = data[p + 3];
        } else {
          let newL = clamp((l - 0.5) * settings.contrast + 0.5, 0, 1);
          newL = clamp(newL * settings.brightness, 0, 1);
          adjL[i] = newL;
          if (l > 1e-4) {
            const ratio = newL / l;
            adjData[p] = clamp(Math.round(r * ratio), 0, 255);
            adjData[p + 1] = clamp(Math.round(g * ratio), 0, 255);
            adjData[p + 2] = clamp(Math.round(b * ratio), 0, 255);
          } else {
            const v = Math.round(newL * 255);
            adjData[p] = v;
            adjData[p + 1] = v;
            adjData[p + 2] = v;
          }
          adjData[p + 3] = data[p + 3];
        }
      }
    }

    // Skin map
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let sumL = 0;
    let centerCount = 0;
    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const idx = y * aw + x;
        if (!subjectMask[idx]) continue;
        const dx = (x - face.cx) / (face.ovalRx * 0.5);
        const dy = (y - face.cy) / (face.ovalRy * 0.5);
        if (dx * dx + dy * dy <= 1) {
          const p = idx * 4;
          sumR += adjData[p];
          sumG += adjData[p + 1];
          sumB += adjData[p + 2];
          sumL += adjL[idx];
          centerCount++;
        }
      }
    }

    const faceR = centerCount ? sumR / centerCount : 190;
    const faceG = centerCount ? sumG / centerCount : 150;
    const faceB = centerCount ? sumB / centerCount : 130;
    const faceAvgL = centerCount ? sumL / centerCount : 0.6;
    const FACE_L = Math.max(0.3, faceAvgL);
    const faceRG = faceR - faceG;
    const faceCr = 128 + 0.5 * faceR - 0.4187 * faceG - 0.0813 * faceB;
    const isColorFace = Math.max(faceR, faceG, faceB) - Math.min(faceR, faceG, faceB) >= 16;

    const skinMap = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (!subjectMask[i]) continue;
      const p = i * 4;
      const r = adjData[p];
      const g = adjData[p + 1];
      const b = adjData[p + 2];
      const dr = r - faceR;
      const dg = g - faceG;
      const db = b - faceB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist < 62 && adjL[i] > 0.6 * faceAvgL) {
        if (isColorFace && faceRG > 14 && faceCr > 136) {
          const cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
          if (r - g <= faceRG * 0.45 || cr <= 136) continue;
        }
        skinMap[i] = 1;
      }
    }

    // Full photo edges when bgRemove is off, subtle curved bust fade when bgRemove is on
    const bustMask = new Uint8Array(total);
    const bustCutoffY = new Float32Array(aw);
    for (let x = 0; x < aw; x++) {
      if (settings.bgRemove) {
        const dx = (x - face.cx) / (aw * 0.5);
        bustCutoffY[x] = ah * 0.985 - ah * 0.06 * dx * dx;
      } else {
        bustCutoffY[x] = ah;
      }
    }

    let skinArea = 0;
    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const idx = y * aw + x;
        if (!subjectMask[idx]) continue;
        if (y < bustCutoffY[x]) {
          bustMask[idx] = 1;
          const fdx = (x - face.cx) / face.ovalRx;
          const fdy = (y - face.cy) / face.ovalRy;
          if (fdx * fdx + fdy * fdy <= 1 || skinMap[idx]) skinArea++;
        }
      }
    }

    // Integral image for 17x17 local average
    const stride = aw + 1;
    const integralL = new Float64Array(stride * (ah + 1));
    for (let y = 0; y < ah; y++) {
      let rowSum = 0;
      for (let x = 0; x < aw; x++) {
        rowSum += adjL[y * aw + x];
        integralL[(y + 1) * stride + (x + 1)] = integralL[y * stride + (x + 1)] + rowSum;
      }
    }

    // 3x3 blurred perceptual luminance + gradient magnitude
    const blurL = new Float32Array(total);
    for (let y = 0; y < ah; y++) {
      const y0 = Math.max(0, y - 1);
      const y1 = Math.min(ah - 1, y + 1);
      for (let x = 0; x < aw; x++) {
        const x0 = Math.max(0, x - 1);
        const x1 = Math.min(aw - 1, x + 1);
        let acc = 0;
        let cnt = 0;
        for (let yy = y0; yy <= y1; yy++) {
          for (let xx = x0; xx <= x1; xx++) {
            acc += adjL[yy * aw + xx];
            cnt++;
          }
        }
        blurL[y * aw + x] = Math.log(0.06 + acc / cnt);
      }
    }

    const gradMag = new Float32Array(total);
    for (let y = 1; y < ah - 1; y++) {
      for (let x = 1; x < aw - 1; x++) {
        const idx = y * aw + x;
        const gx = blurL[idx + 1] - blurL[idx - 1];
        const gy = blurL[idx + aw] - blurL[idx - aw];
        gradMag[idx] = Math.hypot(gx, gy);
      }
    }

    return {
      aw: aw,
      ah: ah,
      data: adjData,
      rawData: data,
      L: adjL,
      origL: origL,
      integralL: integralL,
      gradMag: gradMag,
      subjectMask: subjectMask,
      fgMask: fgMask,
      bustMask: bustMask,
      bustCutoffY: bustCutoffY,
      skinMap: skinMap,
      face: face,
      faceAvgColor: [faceR, faceG, faceB],
      FACE_L: FACE_L,
      skinArea: Math.max(100, skinArea),
    };
  }

  // ---------------------------------------------------------------------------
  // 7. SINGLE-STROKE DRONE FONT
  // ---------------------------------------------------------------------------
  const O_GLYPH = [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]];
  const P_GLYPH = [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]]];
  const FONT_GLYPHS = {
    A: [[[0, 6], [2, 0], [4, 6]], [[0.7, 4], [3.3, 4]]],
    B: [P_GLYPH[0], [[3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]],
    C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
    D: [[[0, 0], [0, 6], [2.5, 6], [4, 4.5], [4, 1.5], [2.5, 0], [0, 0]]],
    E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
    F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
    G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3.5], [2.5, 3.5]]],
    H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
    I: [[[1, 0], [3, 0]], [[2, 0], [2, 6]], [[1, 6], [3, 6]]],
    J: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5]]],
    K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.5]], [[1.3, 2.6], [4, 6]]],
    L: [[[0, 0], [0, 6], [4, 6]]],
    M: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
    N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
    O: O_GLYPH,
    P: P_GLYPH,
    Q: [O_GLYPH[0], [[2.5, 4.5], [4, 6]]],
    R: [P_GLYPH[0], [[2, 3], [4, 6]]],
    S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
    T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
    U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
    V: [[[0, 0], [2, 6], [4, 0]]],
    W: [[[0, 0], [1, 6], [2, 3], [3, 6], [4, 0]]],
    X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
    Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
    Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
    0: O_GLYPH,
    1: [[[1, 1], [2, 0], [2, 6]], [[1, 6], [3, 6]]],
    2: [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 6], [4, 6]]],
    3: [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1.5, 3]], [[3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
    4: [[[3, 6], [3, 0], [0, 4], [4, 4]]],
    5: [[[4, 0], [0, 0], [0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]],
    6: [[[4, 0.5], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]]],
    7: [[[0, 0], [4, 0], [1.5, 6]]],
    8: [[[1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 4], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3]]],
    9: [[[4, 3], [1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6]]],
    "-": [[[1, 3], [3, 3]]],
    "!": [[[2, 0], [2, 4.2]], [[2, 6], [2, 6]]],
    ".": [[[2, 6], [2, 6]]],
    "♥": [[[2, 6], [0, 3], [0, 1], [1, 0], [2, 1], [3, 0], [4, 1], [4, 3], [2, 6]]],
  };

  function buildNameDronePoints(text, topY, textH, radius) {
    if (!text) return [];
    const chars = Array.from(text);
    const totalUnits = chars.length * 4 + Math.max(0, chars.length - 1) * 1.6;
    let unit = textH / 6;
    if (totalUnits * unit > W * 0.82) unit = (W * 0.82) / Math.max(1, totalUnits);

    const totalW = totalUnits * unit;
    const startX = (W - totalW) * 0.5;
    const baseY = topY + (textH - unit * 6) * 0.5;
    const step = 0.78;
    const minDist2 = 0.7 * step * (0.7 * step);

    const out = [];
    const colR = 255;
    const colG = 196;
    const colB = 140;
    const outerStr = rgbString(colR, colG, colB);
    const innerStr = rgbString(255, 237, 220);

    for (let ci = 0; ci < chars.length; ci++) {
      const strokes = FONT_GLYPHS[chars[ci]];
      if (!strokes) continue;
      const offsetX = ci * 5.6;
      const charPts = [];

      function pushPoint(ux, uy) {
        for (let k = 0; k < charPts.length; k++) {
          const dx = charPts[k][0] - ux;
          const dy = charPts[k][1] - uy;
          if (dx * dx + dy * dy < minDist2) return;
        }
        charPts.push([ux, uy]);
      }

      for (let s = 0; s < strokes.length; s++) {
        const poly = strokes[s];
        if (poly.length === 1) {
          pushPoint(poly[0][0], poly[0][1]);
          continue;
        }
        for (let p = 0; p < poly.length - 1; p++) {
          const ax = poly[p][0];
          const ay = poly[p][1];
          const bx = poly[p + 1][0];
          const by = poly[p + 1][1];
          const segLen = Math.hypot(bx - ax, by - ay);
          if (segLen < 1e-4) {
            pushPoint(ax, ay);
            continue;
          }
          const n = Math.max(1, Math.round(segLen / step));
          for (let j = 0; j <= n; j++) {
            const t = j / n;
            pushPoint(ax + (bx - ax) * t, ay + (by - ay) * t);
          }
        }
      }

      for (let k = 0; k < charPts.length; k++) {
        out.push({
          tx: startX + (offsetX + charPts[k][0]) * unit,
          ty: baseY + charPts[k][1] * unit,
          px: 0,
          py: 0,
          r: colR,
          g: colG,
          b: colB,
          outerColor: outerStr,
          innerColor: innerStr,
          glowColor: rgbaString(colR, colG, colB, 0.22),
          radius: radius,
          baseAlpha: 1,
          isPortrait: false,
          isHair: false,
          hairWeight: 0,
          hairSide: 1,
          isEyeEdge: false,
          isEyelidOnly: false,
        });
      }
    }

    return out;
  }

  // ---------------------------------------------------------------------------
  // 8. BUILD DRONE SHOW (4 SELECTABLE FORMATION STYLES)
  // ---------------------------------------------------------------------------
  function buildDroneShow(model, nameText) {
    const aw = model.aw;
    const ah = model.ah;
    const face = model.face;

    const textH = nameText ? Math.min(H * 0.06, W * 0.1) : 0;
    const gap = nameText ? H * 0.02 : 0;
    const room = horizon - H * (W > H ? 0.14 : 0.11);
    const scale = Math.min((W * 0.9) / aw, (room - textH - gap) / ah);
    const portraitWidth = aw * scale;
    const portraitHeight = ah * scale;
    const spare = room - portraitHeight - gap - textH;
    const top = Math.max(H * 0.025, W > H ? spare - H * 0.04 : spare * 0.45);
    const left = (W - portraitWidth) * 0.5;

    const style = settings.style;
    const densityBoost = settings.density; // 0.5 .. 1.7
    const fullPhotoMode = !settings.bgRemove;

    let sp;
    let rad;
    let dotRadius;
    if (fullPhotoMode) {
      const frameArea = portraitWidth * portraitHeight;
      const viewportScale = clamp(Math.sqrt((W * H) / (1280 * 800)), 0.72, 1.04);
      const targetDots =
        (style === "hd" || style === "glow" ? 10200 : 4400) * densityBoost * viewportScale;
      const minSp = style === "hd" || style === "glow" ? 2.6 : 3.4;
      sp = Math.max(minSp, Math.sqrt(frameArea / (0.866 * targetDots)));
      rad = Math.max(1, Math.round((sp / scale) * 0.36));
      dotRadius =
        Math.max(1.15, sp * (style === "classic" ? 0.36 : 0.47)) * settings.dotSize;
    } else {
      // Tighter face resolution in HD Photo mode when background removal isolates the subject
      const baseTargetDots = style === "hd" || style === "glow" ? 5600 : 3200;
      const minSp = style === "hd" || style === "glow" ? 2.4 : 3.4;
      sp = Math.max(
        minSp,
        Math.sqrt(
          (model.skinArea * scale * scale) /
            (baseTargetDots * densityBoost * 0.62 * clamp(portraitWidth / 900, 0.65, 1))
        )
      );
      rad = Math.max(1, Math.round((sp / scale) * (style === "hd" ? 0.3 : 0.38)));
      dotRadius =
        Math.max(1.05, sp * (style === "hd" ? 0.34 : 0.28)) * settings.dotSize;
    }

    const cellSize = sp;
    const grid = new Map();

    function hashKey(cx, cy) {
      return (cx + 10000) * 20000 + (cy + 10000);
    }

    function hasNeighborWithin(sx, sy, minDist) {
      const minD2 = minDist * minDist;
      const gx = Math.floor(sx / cellSize);
      const gy = Math.floor(sy / cellSize);
      const reach = Math.ceil(minDist / cellSize);
      for (let oy = -reach; oy <= reach; oy++) {
        for (let ox = -reach; ox <= reach; ox++) {
          const bucket = grid.get(hashKey(gx + ox, gy + oy));
          if (!bucket) continue;
          for (let i = 0; i < bucket.length; i++) {
            const d = bucket[i];
            const dx = d.tx - sx;
            const dy = d.ty - sy;
            if (dx * dx + dy * dy < minD2) return true;
          }
        }
      }
      return false;
    }

    function insertToHash(drone) {
      const gx = Math.floor(drone.tx / cellSize);
      const gy = Math.floor(drone.ty / cellSize);
      const key = hashKey(gx, gy);
      let bucket = grid.get(key);
      if (!bucket) {
        bucket = [];
        grid.set(key, bucket);
      }
      bucket.push(drone);
    }

    function samplePatch(cx, cy, radiusPx) {
      const x0 = Math.max(0, Math.round(cx - radiusPx));
      const x1 = Math.min(aw - 1, Math.round(cx + radiusPx));
      const y0 = Math.max(0, Math.round(cy - radiusPx));
      const y1 = Math.min(ah - 1, Math.round(cy + radiusPx));
      const r2 = radiusPx * radiusPx + 0.5;

      let sr = 0;
      let sg = 0;
      let sb = 0;
      let srr = 0;
      let srg = 0;
      let srb = 0;
      let sl = 0;
      let sol = 0;
      let cnt = 0;
      let skinCnt = 0;
      let veryDarkCnt = 0;
      let eyeDarkCnt = 0;
      let eyeWhiteCnt = 0;

      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          if ((px - cx) * (px - cx) + (py - cy) * (py - cy) > r2) continue;
          const idx = py * aw + px;
          if (!model.subjectMask[idx]) continue;
          const p = idx * 4;
          const r = model.data[p];
          const g = model.data[p + 1];
          const b = model.data[p + 2];
          const l = model.L[idx];
          sr += r;
          sg += g;
          sb += b;
          srr += model.rawData[p];
          srg += model.rawData[p + 1];
          srb += model.rawData[p + 2];
          sl += l;
          sol += model.origL[idx];
          cnt++;
          if (model.skinMap[idx]) skinCnt++;
          if (l < model.FACE_L * 0.38) veryDarkCnt++;
          if (l < model.FACE_L * 0.45) eyeDarkCnt++;
          if (l > model.FACE_L * 0.88 && Math.max(r, g, b) - Math.min(r, g, b) < 42) {
            eyeWhiteCnt++;
          }
        }
      }

      if (cnt === 0) return null;
      const rr = srr / cnt;
      const rg = srg / cnt;
      const rb = srb / cnt;
      return {
        r: sr / cnt,
        g: sg / cnt,
        b: sb / cnt,
        rawR: rr,
        rawG: rg,
        rawB: rb,
        rawChroma: Math.max(rr, rg, rb) - Math.min(rr, rg, rb),
        L: sl / cnt,
        origL: sol / cnt,
        skinFrac: skinCnt / cnt,
        veryDarkFrac: veryDarkCnt / cnt,
        hasEyeDark: eyeDarkCnt > 0,
        hasEyeWhite: eyeWhiteCnt > 0,
      };
    }

    function localAvg17(px, py) {
      const x0 = Math.max(0, Math.round(px) - 8);
      const x1 = Math.min(aw - 1, Math.round(px) + 8);
      const y0 = Math.max(0, Math.round(py) - 8);
      const y1 = Math.min(ah - 1, Math.round(py) + 8);
      const stride = aw + 1;
      const sum =
        model.integralL[(y1 + 1) * stride + (x1 + 1)] -
        model.integralL[y0 * stride + (x1 + 1)] -
        model.integralL[(y1 + 1) * stride + x0] +
        model.integralL[y0 * stride + x0];
      return sum / ((x1 - x0 + 1) * (y1 - y0 + 1));
    }

    function makeDroneColors(r, g, b, L, isLineArt, isHair, isHDPhotoFace, brightMul, isCloth) {
      const mean = (r + g + b) / 3;
      const satBoost = mean > 24 ? (style === "glow" ? 1.48 : 1.12) : 1.02;
      let cr = Math.max(0, mean + (r - mean) * satBoost);
      let cg = Math.max(0, mean + (g - mean) * satBoost);
      let cb = Math.max(0, mean + (b - mean) * satBoost);

      const maxC = Math.max(1, cr, cg, cb);
      const norm = 255 / maxC;
      cr *= norm;
      cg *= norm;
      cb *= norm;

      if (isLineArt) {
        const lineBright = isHair
          ? clamp(0.16 + 0.35 * L, 0.15, 0.42)
          : isCloth
            ? clamp(0.16 + 0.18 * L, 0.16, 0.32)
            : clamp(0.3 + 0.5 * L, 0.32, 0.78);
        cr = (cr * 0.55 + 255 * 0.45) * lineBright;
        cg = (cg * 0.55 + 255 * 0.45) * lineBright;
        cb = (cb * 0.55 + 255 * 0.45) * lineBright;
      } else if (isCloth) {
        // Keep mid-tone & dark clothes cleanly visible while capping pure white shirts below face luminescence
        const clothV = clamp(0.21 + 0.14 * clamp(L, 0, 1), 0.21, 0.35) * (brightMul || 1);
        cr *= clothV;
        cg *= clothV;
        cb *= clothV;
      } else if (isHDPhotoFace) {
        // Rich photographic face curve preserving jaw/cheek midtones while keeping highlights luminous
        const sharp = settings.sharpness;
        const normL = clamp(L / Math.max(0.42, model.FACE_L * 1.15), 0, 1.12);
        const curved = Math.pow(normL, 0.85 + 0.3 * sharp);
        const v = clamp(0.14 + 0.88 * curved, 0.12, 1.0) * (brightMul || 1);
        cr *= v;
        cg *= v;
        cb *= v;
      } else {
        const sharp = settings.sharpness;
        const normL = clamp(L / Math.max(0.45, model.FACE_L * 1.15), 0, 1.15);
        const v = clamp(0.18 + 0.86 * Math.pow(normL, 1.15 * sharp), 0.16, 1.0) * (brightMul || 1);
        cr *= v;
        cg *= v;
        cb *= v;
      }

      cr = clamp(Math.round(cr), 0, 255);
      cg = clamp(Math.round(cg), 0, 255);
      cb = clamp(Math.round(cb), 0, 255);

      const coreMix = isCloth ? 0.14 : isHDPhotoFace ? 0.32 : isLineArt ? 0.35 : 0.48;
      const ir = clamp(Math.round(cr * (1 - coreMix) + 255 * coreMix), 0, 255);
      const ig = clamp(Math.round(cg * (1 - coreMix) + 255 * coreMix), 0, 255);
      const ib = clamp(Math.round(cb * (1 - coreMix) + 255 * coreMix), 0, 255);

      return {
        r: cr,
        g: cg,
        b: cb,
        outerColor: rgbString(cr, cg, cb),
        innerColor: rgbString(ir, ig, ib),
        glowColor: rgbaString(cr, cg, cb, isCloth ? 0.1 : 0.22),
      };
    }

    function makeExactPhotoDroneColors(patch) {
      const r = patch.r;
      const g = patch.g;
      const b = patch.b;
      const L = clamp(patch.L, 0, 1);

      const mean = (r + g + b) / 3;
      const satBoost = style === "glow" ? 1.42 : 1.06;
      let cr = Math.max(0, mean + (r - mean) * satBoost);
      let cg = Math.max(0, mean + (g - mean) * satBoost);
      let cb = Math.max(0, mean + (b - mean) * satBoost);

      // Keep deep shadows/night sky dark and true while giving faces, clothes, and bright details crisp LED glow
      const sharp = clamp(settings.sharpness, 0.5, 2.0);
      let toneMul = lerp(0.84, 1.24, smoothstep((L - 0.08) / 0.28));
      if (Math.abs(sharp - 1.0) > 0.02 && L > 0.015) {
        const sharpL = clamp((L - 0.45) * sharp + 0.45, 0, 1);
        toneMul *= lerp(1.0, sharpL / L, 0.45);
      }

      cr = clamp(Math.round(cr * toneMul), 0, 255);
      cg = clamp(Math.round(cg * toneMul), 0, 255);
      cb = clamp(Math.round(cb * toneMul), 0, 255);

      const coreMix = smoothstep((L - 0.14) / 0.55) * 0.32;
      const ir = clamp(Math.round(cr * (1 - coreMix) + 255 * coreMix), 0, 255);
      const ig = clamp(Math.round(cg * (1 - coreMix) + 255 * coreMix), 0, 255);
      const ib = clamp(Math.round(cb * (1 - coreMix) + 255 * coreMix), 0, 255);

      return {
        r: cr,
        g: cg,
        b: cb,
        outerColor: rgbString(cr, cg, cb),
        innerColor: rgbString(ir, ig, ib),
        glowColor: rgbaString(cr, cg, cb, 0.2),
      };
    }

    function inFaceOval(px, py) {
      const dx = (px - face.cx) / face.ovalRx;
      const dy = (py - face.cy) / face.ovalRy;
      return dx * dx + dy * dy <= 1;
    }

    function portraitFade(py) {
      if (fullPhotoMode) return 1;
      return 0.12 + 0.88 * smoothstep((ah * 0.985 - py) / (ah * 0.2));
    }

    const portraitDrones = [];
    const eyelidDrones = [];
    const skinColors = makeDroneColors(
      model.faceAvgColor[0],
      model.faceAvgColor[1],
      model.faceAvgColor[2],
      model.FACE_L,
      false,
      false,
      style === "hd",
      1,
      false
    );

    function addPortraitDrone(px, py, patch, isLineArt, isEyeEdge, customRadius, isHDPhotoFace, brightMul, isCloth) {
      const sx = left + px * scale;
      const sy = top + py * scale;
      const fdx = (px - face.cx) / face.ovalRx;
      const fdy = (py - face.cy) / face.ovalRy;
      const ovalDist = Math.sqrt(fdx * fdx + fdy * fdy);
      const isHair =
        !isCloth &&
        !inFaceOval(px, py) &&
        !model.skinMap[Math.round(py) * aw + Math.round(px)] &&
        patch.L < 0.42;
      const cols = makeDroneColors(
        patch.r,
        patch.g,
        patch.b,
        patch.L,
        isLineArt,
        isHair,
        isHDPhotoFace,
        brightMul,
        isCloth
      );
      let hairWeight = 0;
      if (isHair) {
        const downHead = clamp(
          (py - Math.max(0, face.y - face.h * 0.25)) / Math.max(1, face.h * 1.5),
          0,
          1
        );
        hairWeight = downHead * smoothstep((ovalDist - 0.95) / 0.35);
      }

      const drone = {
        tx: sx,
        ty: sy,
        px: px,
        py: py,
        r: cols.r,
        g: cols.g,
        b: cols.b,
        outerColor: cols.outerColor,
        innerColor: cols.innerColor,
        glowColor: cols.glowColor,
        radius: customRadius || dotRadius,
        baseAlpha: portraitFade(py),
        isPortrait: true,
        isHair: isHair && hairWeight > 0.01,
        hairWeight: hairWeight,
        hairSide: px >= face.cx ? 1 : -1,
        isEyeEdge: !!isEyeEdge,
        isEyelidOnly: false,
      };
      portraitDrones.push(drone);
      insertToHash(drone);
    }

    function addHairFillDrone(px, py, patch, gradVal, radiusScale) {
      // Deterministic organic jitter so real hair looks soft & textured, not a stiff grid or wireframe
      const h1 = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
      const h2 = Math.sin(px * 39.3467 + py * 11.135) * 24634.6345;
      const jx = ((h1 - Math.floor(h1)) - 0.5) * 0.36 * sp;
      const jy = ((h2 - Math.floor(h2)) - 0.5) * 0.36 * sp;
      const sx = left + px * scale + jx;
      const sy = top + py * scale + jy;

      // Preserve true hair sheen/waves even when black hair sits near p2 shadow floor
      const relHair = clamp((patch.origL - 0.025) / 0.18, 0, 1);
      const strandHighlight = clamp(gradVal * 2.2, 0, 1);
      const isDarkHair =
        patch.origL < 0.25 && (patch.rawChroma < 24 || patch.rawR - patch.rawB < 14);

      let hr, hg, hb;
      if (isDarkHair) {
        const v = clamp(
          (0.13 + 0.2 * Math.pow(relHair, 0.9) + 0.06 * strandHighlight) * settings.brightness,
          0.11,
          0.4
        );
        // Subtle natural warm-charcoal hair tone instead of pure white or neon blue/pink
        const mixR = patch.rawR * 0.45 + 132 * 0.55;
        const mixG = patch.rawG * 0.45 + 124 * 0.55;
        const mixB = patch.rawB * 0.45 + 120 * 0.55;
        const norm = 255 / Math.max(1, mixR, mixG, mixB);
        hr = clamp(Math.round(mixR * norm * v), 0, 255);
        hg = clamp(Math.round(mixG * norm * v), 0, 255);
        hb = clamp(Math.round(mixB * norm * v), 0, 255);
      } else {
        const cols = makeDroneColors(
          patch.rawR,
          patch.rawG,
          patch.rawB,
          clamp(Math.max(patch.L, patch.origL * 1.15), 0.14, 0.92),
          false,
          true,
          true
        );
        hr = cols.r;
        hg = cols.g;
        hb = cols.b;
      }

      const ir = clamp(Math.round(hr * 0.72 + 255 * 0.28), 0, 255);
      const ig = clamp(Math.round(hg * 0.72 + 255 * 0.28), 0, 255);
      const ib = clamp(Math.round(hb * 0.72 + 255 * 0.28), 0, 255);

      const fdx = (px - face.cx) / face.ovalRx;
      const fdy = (py - face.cy) / face.ovalRy;
      const ovalDist = Math.sqrt(fdx * fdx + fdy * fdy);
      const downHead = clamp(
        (py - Math.max(0, face.y - face.h * 0.25)) / Math.max(1, face.h * 1.5),
        0,
        1
      );
      const hairWeight = downHead * smoothstep((ovalDist - 0.95) / 0.35);

      const drone = {
        tx: sx,
        ty: sy,
        px: px,
        py: py,
        r: hr,
        g: hg,
        b: hb,
        outerColor: rgbString(hr, hg, hb),
        innerColor: rgbString(ir, ig, ib),
        glowColor: rgbaString(hr, hg, hb, 0.2),
        radius: dotRadius * (0.76 + 0.26 * relHair) * (radiusScale || 1),
        baseAlpha: portraitFade(py) * clamp(0.72 + 0.24 * relHair, 0.68, 0.96),
        isPortrait: true,
        isHair: hairWeight > 0.01,
        hairWeight: hairWeight,
        hairSide: px >= face.cx ? 1 : -1,
        isEyeEdge: false,
        isEyelidOnly: false,
      };
      portraitDrones.push(drone);
      insertToHash(drone);
    }

    // -------------------------------------------------------------------------
    // STEP 1: SILHOUETTE (skipped around hair/head in HD/Glow, and skipped if bgRemove is off)
    // -------------------------------------------------------------------------
    const edgePoints = [];
    for (let y = 0; settings.bgRemove && y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const idx = y * aw + x;
        if (!model.bustMask[idx]) continue;
        if (y >= model.bustCutoffY[x] - 2.2) continue;
        if (
          (style === "hd" || style === "glow") &&
          y < face.y + face.h * 0.98 &&
          Math.abs(x - face.cx) < face.ovalRx * 1.65
        ) {
          continue;
        }

        const isOuterSubjectEdge =
          x === 0 ||
          x === aw - 1 ||
          y === 0 ||
          !model.subjectMask[idx - 1] ||
          !model.subjectMask[idx + 1] ||
          !model.subjectMask[idx - aw] ||
          !model.subjectMask[idx + aw];

        if (isOuterSubjectEdge) {
          let nx = 0;
          let ny = 0;
          for (let oy = -2; oy <= 2; oy++) {
            const yy = clamp(y + oy, 0, ah - 1);
            for (let ox = -2; ox <= 2; ox++) {
              const xx = clamp(x + ox, 0, aw - 1);
              if (model.subjectMask[yy * aw + xx]) {
                nx += ox;
                ny += oy;
              }
            }
          }
          const nLen = Math.hypot(nx, ny) || 1;
          edgePoints.push({ x: x, y: y, nx: nx / nLen, ny: ny / nLen });
        }
      }
    }

    const edgeUsed = new Uint8Array(edgePoints.length);
    const edgeMap = new Int32Array(aw * ah).fill(-1);
    for (let i = 0; i < edgePoints.length; i++) {
      edgeMap[edgePoints[i].y * aw + edgePoints[i].x] = i;
    }

    const silSpacing = style === "hd" ? 1.2 * sp : 0.92 * sp;
    for (let start = 0; start < edgePoints.length; start++) {
      if (edgeUsed[start]) continue;
      let cur = start;
      while (cur !== -1) {
        edgeUsed[cur] = 1;
        const pt = edgePoints[cur];
        const sx = left + pt.x * scale;
        const sy = top + pt.y * scale;
        if (!hasNeighborWithin(sx, sy, silSpacing)) {
          const inX = clamp(pt.x + pt.nx * 2.2 * rad, 0, aw - 1);
          const inY = clamp(pt.y + pt.ny * 2.2 * rad, 0, ah - 1);
          const patch = samplePatch(inX, inY, rad) || samplePatch(pt.x, pt.y, rad);
          if (patch) {
            const softBodyEdge = style === "hd" || style === "glow";
            const edgeIsCloth = softBodyEdge && pt.y >= face.y + face.h * 0.72;
            addPortraitDrone(
              pt.x,
              pt.y,
              patch,
              !softBodyEdge,
              false,
              dotRadius * (edgeIsCloth ? 0.68 : 0.92),
              softBodyEdge,
              1,
              edgeIsCloth
            );
          }
        }

        let next = -1;
        for (let r = 1; r <= 3 && next === -1; r++) {
          for (let oy = -r; oy <= r && next === -1; oy++) {
            const yy = pt.y + oy;
            if (yy < 0 || yy >= ah) continue;
            for (let ox = -r; ox <= r; ox++) {
              const xx = pt.x + ox;
              if (xx < 0 || xx >= aw) continue;
              const cand = edgeMap[yy * aw + xx];
              if (cand !== -1 && !edgeUsed[cand]) {
                next = cand;
                break;
              }
            }
          }
        }
        cur = next;
      }
    }

    // -------------------------------------------------------------------------
    // STEP 2: FACE / SKIN / REAL HAIR / FULL PHOTO FILL
    // -------------------------------------------------------------------------
    const rowStep = sp * 0.866;
    const eyeBandTop = face.y + face.h * 0.12;
    const eyeBandBot = face.y + face.h * 0.5;
    const eyeMinX = face.x + face.w * 0.1;
    const eyeMaxX = face.x + face.w * 0.9;

    if (style !== "lines") {
      let rowIdx = 0;
      for (let sy = top; sy <= top + portraitHeight; sy += rowStep, rowIdx++) {
        const py = (sy - top) / scale;
        const pyRound = Math.round(py);
        if (pyRound < 0 || pyRound >= ah) continue;

        const xShift = rowIdx % 2 === 1 ? sp * 0.5 : 0;
        for (let sx = left + xShift; sx <= left + portraitWidth; sx += sp) {
          const px = (sx - left) / scale;
          const pxRound = Math.round(px);
          if (pxRound < 0 || pxRound >= aw) continue;
          const idx = pyRound * aw + pxRound;
          if (!model.bustMask[idx]) continue;

          const onFace = inFaceOval(px, py);
          const patch = samplePatch(px, py, rad);
          if (!patch) continue;

          const inEyeBand =
            onFace && py >= eyeBandTop && py <= eyeBandBot && px >= eyeMinX && px <= eyeMaxX;

          if (fullPhotoMode) {
            const minGap = style === "classic" ? 0.86 * sp : 0.78 * sp;
            if (hasNeighborWithin(sx, sy, minGap)) continue;
            if (patch.L < 0.015 && !inEyeBand) continue;

            let isEyeEdge = false;
            if (inEyeBand) {
              const eyeCheck = samplePatch(px, py, Math.max(rad + 1, 3));
              if (eyeCheck && eyeCheck.hasEyeDark && eyeCheck.hasEyeWhite) isEyeEdge = true;
            }

            const cols = makeExactPhotoDroneColors(patch);
            const drone = {
              tx: sx,
              ty: sy,
              px: px,
              py: py,
              r: cols.r,
              g: cols.g,
              b: cols.b,
              outerColor: cols.outerColor,
              innerColor: cols.innerColor,
              glowColor: cols.glowColor,
              radius: dotRadius,
              baseAlpha: 1,
              isPortrait: true,
              isHair: false,
              hairWeight: 0,
              hairSide: px >= face.cx ? 1 : -1,
              isEyeEdge: isEyeEdge,
              isEyelidOnly: false,
            };
            portraitDrones.push(drone);
            insertToHash(drone);
          } else if (style === "hd" || style === "glow") {
            const inFg = !!model.fgMask[idx];
            const inNeckCol =
              inFg &&
              py >= face.y + face.h * 0.75 &&
              py <= face.y + face.h * 1.38 &&
              Math.abs(px - face.cx) < face.ovalRx * 0.72 &&
              (patch.skinFrac > 0.2 || model.skinMap[idx] || patch.origL < 0.35);
            const inHairZone =
              inFg &&
              py >= Math.max(0, face.y - face.h * 0.55) &&
              py <= face.y + face.h * 0.92 &&
              Math.abs(px - face.cx) < face.ovalRx * 1.48;
            // Hair = dark pixels in head crown/temples (only allow long dark hair below ears if truly hair-dark)
            const isHairPixel =
              inHairZone &&
              !model.skinMap[idx] &&
              (!onFace ||
                py < face.y + face.h * 0.2 ||
                (py < face.y + face.h * 0.54 && Math.abs(px - face.cx) > face.ovalRx * 0.86)) &&
              (py < face.y + face.h * 0.28 ||
                (py < face.y + face.h * 0.62 && patch.origL < Math.max(0.4, model.FACE_L * 0.64)) ||
                (patch.origL < 0.22 && patch.rawChroma < 24));

            // Only neutral bright white collars or cool sky peeking into bottom corners of faceOval
            const lowerCollarOrSky =
              onFace &&
              py >= face.y + face.h * 0.78 &&
              !model.skinMap[idx] &&
              patch.skinFrac < 0.15 &&
              patch.origL > 0.72 &&
              (patch.rawChroma < 22 || patch.rawB >= patch.rawR);
            const isFaceDraw = onFace && !lowerCollarOrSky;
            const isClothPixel =
              inFg &&
              !isFaceDraw &&
              !isHairPixel &&
              !inNeckCol &&
              (py >= face.y + face.h * 0.9 || lowerCollarOrSky);
            const nearSkinInHead =
              inFg &&
              patch.skinFrac > 0.45 &&
              (model.skinMap[idx] || patch.L <= model.FACE_L * 1.08);
            const headRegion =
              isFaceDraw || nearSkinInHead || inNeckCol || isHairPixel || isClothPixel;

            if (!headRegion) continue;
            const minGap = isHairPixel ? 0.82 * sp : isClothPixel ? 1.6 * sp : 0.72 * sp;
            if (hasNeighborWithin(sx, sy, minGap)) {
              continue;
            }

            if (isHairPixel) {
              addHairFillDrone(px, py, patch, model.gradMag[idx], 1);
              continue;
            }

            // Keep dark navy/charcoal clothes subtle while skipping only pitch-black gaps
            if (patch.L < (isClothPixel ? 0.03 : 0.08) && !inEyeBand) continue;

            let isEyeEdge = false;
            if (inEyeBand) {
              const eyeCheck = samplePatch(px, py, Math.max(rad + 1, 3));
              if (eyeCheck && eyeCheck.hasEyeDark && eyeCheck.hasEyeWhite) isEyeEdge = true;
            }

            const lumScale = isFaceDraw
              ? clamp(0.58 + 0.48 * patch.L, 0.55, 1.06)
              : isClothPixel
                ? clamp(0.5 + 0.24 * patch.L, 0.48, 0.74)
                : 0.9;
            addPortraitDrone(
              px,
              py,
              patch,
              false,
              isEyeEdge,
              dotRadius * lumScale,
              style === "hd",
              1.0,
              isClothPixel
            );
          } else {
            // Classic Dots style (cutout mode)
            if (!onFace && patch.skinFrac <= 0.5) continue;
            if (onFace) {
              const avg17 = localAvg17(px, py);
              const hs = rgbToHslHueSat(patch.r, patch.g, patch.b);
              const isLips = (hs.h < 18 || hs.h > 330) && hs.s > 0.25 && patch.L > model.FACE_L * 0.36;
              const isDarkGap =
                patch.veryDarkFrac > 0.45 ||
                (patch.L < avg17 * 0.68 && !isLips) ||
                patch.L < model.FACE_L * 0.44;
              if (isDarkGap) {
                if (inEyeBand && !hasNeighborWithin(sx, sy, 0.62 * sp)) {
                  const eyeCheck = samplePatch(px, py, Math.max(rad + 1, 3));
                  if (eyeCheck && eyeCheck.hasEyeWhite && eyeCheck.hasEyeDark) {
                    eyelidDrones.push({
                      tx: sx,
                      ty: sy,
                      px: px,
                      py: py,
                      r: skinColors.r,
                      g: skinColors.g,
                      b: skinColors.b,
                      outerColor: skinColors.outerColor,
                      innerColor: skinColors.innerColor,
                      glowColor: skinColors.glowColor,
                      radius: dotRadius,
                      baseAlpha: portraitFade(py),
                      isPortrait: true,
                      isHair: false,
                      hairWeight: 0,
                      hairSide: 1,
                      isEyeEdge: false,
                      isEyelidOnly: true,
                    });
                  }
                }
                continue;
              }
            }
            if (hasNeighborWithin(sx, sy, 0.62 * sp)) continue;
            let isEyeEdge = false;
            if (inEyeBand) {
              const eyeCheck = samplePatch(px, py, Math.max(rad + 1, 3));
              if (eyeCheck && eyeCheck.hasEyeDark && eyeCheck.hasEyeWhite) isEyeEdge = true;
            }
            addPortraitDrone(px, py, patch, false, isEyeEdge, dotRadius, false);
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // STEP 3: CONTOUR / CLOTHES LINES (only in Line Art when fullPhotoMode is on)
    // -------------------------------------------------------------------------
    const lineGrads = [];
    const lineCandidates = [];
    const includeFaceInLines = style === "lines";
    const skipHeadHairLines = style === "hd" || style === "glow";
    const runLinePass = !fullPhotoMode || style === "lines";

    const edgePad = fullPhotoMode ? 3 : 1;
    for (let y = edgePad; runLinePass && y < ah - edgePad; y++) {
      for (let x = edgePad; x < aw - edgePad; x++) {
        const idx = y * aw + x;
        if (!model.bustMask[idx]) continue;
        if (y >= model.bustCutoffY[x] - 2.5) continue;
        if (!includeFaceInLines && (model.skinMap[idx] || inFaceOval(x, y))) continue;
        if (
          skipHeadHairLines &&
          y < face.y + face.h * 1.05 &&
          Math.abs(x - face.cx) < face.ovalRx * 1.65
        ) {
          continue;
        }
        const g = model.gradMag[idx];
        lineGrads.push(g);
        lineCandidates.push({ x: x, y: y, g: g });
      }
    }

    if (lineGrads.length > 0) {
      const pct = style === "lines" ? 0.56 : 0.65;
      const cut = percentile(lineGrads, pct);
      const strong = lineCandidates.filter(function (c) {
        return c.g >= cut && c.g > 0.004;
      });
      strong.sort(function (a, b) {
        return b.g - a.g;
      });

      for (let i = 0; i < strong.length; i++) {
        const c = strong[i];
        const sx = left + c.x * scale;
        const sy = top + c.y * scale;
        const lineSpacing =
          style === "lines"
            ? inFaceOval(c.x, c.y)
              ? 0.9 * sp
              : 1.2 * sp
            : style === "hd" || style === "glow"
              ? 1.55 * sp
              : 1.15 * sp;
        if (hasNeighborWithin(sx, sy, lineSpacing)) continue;
        const patch = samplePatch(c.x, c.y, rad);
        if (patch) {
          const softCloth = style === "hd" || style === "glow";
          const lineIsCloth = softCloth && c.y >= face.y + face.h * 0.72;
          addPortraitDrone(
            c.x,
            c.y,
            patch,
            !softCloth,
            false,
            dotRadius * (lineIsCloth ? 0.65 : 0.9),
            softCloth,
            1,
            lineIsCloth
          );
        }
      }
    }

    // Name drones
    const nameDroneRadius = Math.max(1.4, Math.min(dotRadius * 1.15, (textH / 6) * 0.36));
    const nameDrones = buildNameDronePoints(
      nameText,
      top + portraitHeight + gap,
      textH,
      nameDroneRadius
    );

    const drones = portraitDrones.concat(nameDrones, eyelidDrones);
    const N = drones.length;

    // Launch spots
    const sortedByX = drones.slice().sort(function (a, b) {
      return a.tx - b.tx;
    });
    const rows = 10;
    const cols = Math.max(1, Math.ceil(N / rows) - 1);
    const rand = mulberry32(90210);
    for (let i = 0; i < sortedByX.length; i++) {
      const col = Math.floor(i / rows);
      const row = i % rows;
      sortedByX[i].lx = W * 0.06 + (col / cols) * (W * 0.88);
      sortedByX[i].ly = H * 0.975 + row * (H * 0.0016);
      sortedByX[i].baseStagger = rand() * 0.22;
      sortedByX[i].stagger = sortedByX[i].baseStagger;
      sortedByX[i].fRand = rand();
    }

    // Globe pairing
    const blockHeight = portraitHeight + gap + textH;
    const globeCx = W * 0.5;
    const globeCy = top + blockHeight * 0.47;
    const globeR = 0.4 * Math.min(W, blockHeight);
    const spherePts = new Array(N);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const gy = -1 + (2 * (i + 0.5)) / Math.max(1, N);
      const radXY = Math.sqrt(Math.max(0, 1 - gy * gy));
      const theta = goldenAngle * i;
      spherePts[i] = { gx: Math.cos(theta) * radXY, gy: gy, gz: Math.sin(theta) * radXY };
    }

    const sortedByY = drones.slice().sort(function (a, b) {
      return a.ty - b.ty;
    });
    const numBands = Math.max(1, Math.round(Math.sqrt(N) / 1.4));
    for (let b = 0; b < numBands; b++) {
      const i0 = Math.floor((b * N) / numBands);
      const i1 = Math.floor(((b + 1) * N) / numBands);
      if (i1 <= i0) continue;
      const dBand = sortedByY.slice(i0, i1).sort(function (a, c) {
        return a.tx - c.tx;
      });
      const sBand = spherePts.slice(i0, i1).sort(function (a, c) {
        return a.gx - c.gx;
      });
      for (let j = 0; j < dBand.length; j++) {
        dBand[j].gx = sBand[j].gx;
        dBand[j].gy = sBand[j].gy;
        dBand[j].gz = sBand[j].gz;
        dBand[j].fx = sBand[j].gx;
        dBand[j].fy = sBand[j].gy;
        dBand[j].fz = sBand[j].gz;
        dBand[j].fStagger = dBand[j].baseStagger;
      }
    }

    const faceBottomScreenY = top + (face.y + face.h) * scale;
    const faceScreenCx = left + face.cx * scale;
    const pad = Math.min(W, H) * 0.1;

    const showObj = {
      drones: drones,
      skinColors: skinColors,
      left: left,
      top: top,
      portraitWidth: portraitWidth,
      portraitHeight: portraitHeight,
      blockHeight: blockHeight,
      globeCx: globeCx,
      globeCy: globeCy,
      globeR: globeR,
      faceScreenCx: faceScreenCx,
      faceBottomScreenY: faceBottomScreenY,
      exclusionBox: {
        x0: left - pad,
        y0: top - pad,
        x1: left + portraitWidth + pad,
        y1: top + blockHeight + pad,
      },
    };
    applyRevealFormation(showObj, settings.revealStyle);
    return showObj;
  }

  function applyRevealFormation(showObj, mode) {
    if (!showObj || !showObj.drones || showObj.drones.length === 0) return;
    const drones = showObj.drones;
    const N = drones.length;
    const cx = showObj.globeCx;
    const cy = showObj.globeCy;
    const pLeft = showObj.left || 0;
    const pTop = showObj.top || 0;
    const pW = Math.max(1, showObj.portraitWidth || W);
    const pH = Math.max(1, showObj.blockHeight || showObj.portraitHeight || H);

    if (mode === "vortex") {
      const order = new Array(N);
      for (let i = 0; i < N; i++) order[i] = i;
      order.sort(function (ia, ib) {
        const a = drones[ia];
        const b = drones[ib];
        const da = (a.tx - cx) * (a.tx - cx) + (a.ty - cy) * (a.ty - cy);
        const db = (b.tx - cx) * (b.tx - cx) + (b.ty - cy) * (b.ty - cy);
        return da - db;
      });
      for (let k = 0; k < N; k++) {
        const d = drones[order[k]];
        const u = (k + 0.5) / N;
        const arm = k % 3;
        const theta = u * Math.PI * 5.2 + arm * ((Math.PI * 2) / 3);
        const r = Math.pow(u, 0.54) * 1.24;
        const spread = (d.fRand - 0.5) * 0.14 * (0.25 + u);
        d.fx = Math.cos(theta + spread) * r;
        d.fy = Math.sin(theta + spread) * r * 0.88;
        d.fz = (1 - u) * 0.34 * Math.sin(theta * 2) - 0.22 * u;
        d.fStagger = clamp(u * 0.28 + d.baseStagger * 0.35, 0, 0.35);
      }
      return;
    }

    if (mode === "heart") {
      const order = new Array(N);
      for (let i = 0; i < N; i++) order[i] = i;
      order.sort(function (ia, ib) {
        const a = drones[ia];
        const b = drones[ib];
        return Math.atan2(a.tx - cx, -(a.ty - cy)) - Math.atan2(b.tx - cx, -(b.ty - cy));
      });
      for (let k = 0; k < N; k++) {
        const d = drones[order[k]];
        const t = ((k + 0.5) / N) * Math.PI * 2 - Math.PI;
        const hx = Math.pow(Math.sin(t), 3);
        const hy =
          -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          ) /
            16 -
          0.12;
        const isRim = k % 5 === 0;
        const scaleR = isRim ? 1.0 : Math.sqrt(d.fRand);
        const sideZ = d.fRand < 0.5 ? 1 : -1;
        d.fx = hx * 1.18 * scaleR;
        d.fy = hy * 1.18 * scaleR;
        d.fz = isRim ? 0 : sideZ * 0.28 * Math.sqrt(Math.max(0, 1 - scaleR * scaleR * 0.92));
        d.fStagger = d.baseStagger;
      }
      return;
    }

    if (mode === "curtain") {
      for (let i = 0; i < N; i++) {
        const d = drones[i];
        const nx = clamp((d.tx - pLeft) / pW, 0, 1);
        const ny = clamp((d.ty - pTop) / pH, 0, 1);
        d.fx = d.gx;
        d.fy = d.gy;
        d.fz = d.gz;
        d.fStagger = clamp(ny * 0.36 + Math.abs(nx - 0.5) * 0.24, 0, 0.64);
      }
      return;
    }

    if (mode === "burst") {
      for (let i = 0; i < N; i++) {
        const d = drones[i];
        const ang = Math.atan2(d.ty - cy, d.tx - cx) + (d.fRand - 0.5) * 0.08;
        const rayEnv = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.cos(ang * 8), 2.5);
        const coreR = (0.08 + 0.64 * Math.pow(d.fRand, 0.7)) * rayEnv;
        d.fx = Math.cos(ang) * coreR;
        d.fy = Math.sin(ang) * coreR;
        d.fz = (d.fRand - 0.5) * 0.36;
        d.fStagger = clamp(coreR * 0.26 + d.baseStagger * 0.4, 0, 0.26);
      }
      return;
    }

    if (mode === "wings") {
      const leftIdx = [];
      const rightIdx = [];
      for (let i = 0; i < N; i++) {
        if (drones[i].tx < cx) leftIdx.push(i);
        else rightIdx.push(i);
      }
      const sortWing = function (ia, ib) {
        return drones[ia].ty - drones[ib].ty;
      };
      leftIdx.sort(sortWing);
      rightIdx.sort(sortWing);

      const populateWing = function (idxList, sideSign) {
        const cnt = idxList.length;
        for (let k = 0; k < cnt; k++) {
          const d = drones[idxList[k]];
          const u = (k + 0.5) / Math.max(1, cnt);
          const t = (0.05 + 0.9 * u) * Math.PI;
          const rawR = Math.max(0.08, Math.exp(Math.cos(t)) - 1.55 * Math.cos(4 * t));
          const outerX = (Math.sin(t) * rawR) / 2.55;
          const outerY = -(Math.cos(t) * rawR) / 2.55 + 0.1;
          const isRim = k % 5 === 0;
          const fillR = isRim ? 1.0 : Math.sqrt(d.fRand);
          const coreX = 0.08 + 0.16 * Math.sin(t);
          const coreY = -0.14 * Math.cos(t);
          const wx = lerp(coreX, outerX, fillR);
          const wy = lerp(coreY, outerY, fillR);
          d.fx = sideSign * (0.02 + wx * 1.15);
          d.fy = wy * 1.15;
          d.fz = (d.fRand - 0.5) * 0.08;
          d.fStagger = clamp(u * 0.18 + d.baseStagger * 0.6, 0, 0.3);
        }
      };
      populateWing(leftIdx, -1);
      populateWing(rightIdx, 1);
      return;
    }

    // Default: Spin Globe
    for (let i = 0; i < N; i++) {
      const d = drones[i];
      d.fx = d.gx;
      d.fy = d.gy;
      d.fz = d.gz;
      d.fStagger = d.baseStagger;
    }
  }

  // ---------------------------------------------------------------------------
  // 9. FIREWORKS ENGINE
  // ---------------------------------------------------------------------------
  const FIREWORK_HUES = [
    [0, 30],
    [45, 55],
    [120, 160],
    [190, 210],
    [280, 320],
    [330, 350],
  ];

  function pickBurstSpot(exclusionBox) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const x = W * (0.04 + Math.random() * 0.92);
      const y = horizon * (0.08 + Math.random() * 0.72);
      if (
        !exclusionBox ||
        x < exclusionBox.x0 ||
        x > exclusionBox.x1 ||
        y < exclusionBox.y0 ||
        y > exclusionBox.y1
      ) {
        return { x: x, y: y };
      }
    }
    const onLeft = Math.random() < 0.5;
    return {
      x: onLeft ? W * (0.04 + Math.random() * 0.12) : W * (0.84 + Math.random() * 0.12),
      y: horizon * (0.08 + Math.random() * 0.45),
    };
  }

  function launchRocket(silent, forceSound) {
    const spot = pickBurstSpot(showData ? showData.exclusionBox : null);
    const dur = 0.9 + Math.random() * 0.6;
    rockets.push({
      sx: spot.x + (Math.random() - 0.5) * W * 0.04,
      sy: horizon,
      tx: spot.x,
      ty: spot.y,
      x: spot.x,
      y: horizon,
      prevX: spot.x,
      prevY: horizon,
      age: 0,
      dur: dur,
      forceSound: !!forceSound,
    });
    if (!silent) playLaunchSound(spot.x, dur, forceSound);
  }

  function spawnBurst(x, y, silent, forcePreset, forceSound) {
    const count = Math.floor(110 + Math.random() * 81);
    const baseSpeed = Math.min(W, H) * (0.2 + Math.random() * 0.12);
    const isRing = forcePreset ? forcePreset.isRing : Math.random() < 0.3;
    const isWillow = forcePreset ? forcePreset.isWillow : Math.random() < 0.18;

    let colorStr;
    if (isWillow) {
      colorStr = "rgb(255,200,120)";
    } else {
      const range = FIREWORK_HUES[Math.floor(Math.random() * FIREWORK_HUES.length)];
      const hue = range[0] + Math.random() * (range[1] - range[0]);
      colorStr = "hsl(" + Math.round(hue) + ",100%,64%)";
    }

    const drag = isWillow ? 1.6 : 1.1;
    const tilt = (Math.random() - 0.5) * 0.6;

    for (let i = 0; i < count; i++) {
      const angle = isRing
        ? (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.04
        : Math.random() * Math.PI * 2;
      const spd = isRing ? baseSpeed : baseSpeed * (0.28 + Math.random() * 0.72);
      const maxLife = isWillow ? 2.6 + Math.random() * 1.0 : 1.3 + Math.random() * 0.9;
      let vx = Math.cos(angle) * spd;
      let vy = Math.sin(angle) * spd;
      if (isRing) vy *= 0.65 + 0.35 * Math.cos(tilt);

      sparks.push({ x: x, y: y, vx: vx, vy: vy, age: 0, maxLife: maxLife, drag: drag, color: colorStr });
    }

    flashes.push({
      x: x,
      y: y,
      age: 0,
      maxAge: 0.6,
      radius: 0.32 * Math.min(W, H),
      color: colorStr,
    });

    if (!silent) playBurstSound(x, y, isWillow, forceSound);
  }

  function stepFireworks(dt, isPortraitHeldPhase) {
    const rateMult = settings.fxRate === "calm" ? 1.8 : settings.fxRate === "finale" ? 0.55 : 1.0;
    nextFireworkIn -= dt;
    if (nextFireworkIn <= 0) {
      launchRocket(false, false);
      if ((isPortraitHeldPhase || settings.fxRate === "finale") && Math.random() < 0.3) {
        launchRocket(false, false);
      }
      const baseInt = isPortraitHeldPhase
        ? 0.3 + Math.random() * 0.5
        : 0.9 + Math.random() * 1.3;
      nextFireworkIn = baseInt * rateMult;
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.prevX = r.x;
      r.prevY = r.y;
      r.age += dt;
      const u = clamp(r.age / r.dur, 0, 1);
      const ease = 1 - (1 - u) * (1 - u);
      r.x = lerp(r.sx, r.tx, ease);
      r.y = lerp(r.sy, r.ty, ease);
      if (u >= 1) {
        spawnBurst(r.tx, r.ty, false, null, r.forceSound);
        rockets.splice(i, 1);
      }
    }

    const gravity = H * 0.09;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      if (s.age >= s.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      const damp = Math.exp(-s.drag * dt);
      s.vx *= damp;
      s.vy = s.vy * damp + gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].age += dt;
      if (flashes[i].age >= flashes[i].maxAge) flashes.splice(i, 1);
    }
  }

  function drawFireworksToContext(targetCtx, rocketList, sparkList, flashList) {
    targetCtx.save();
    targetCtx.globalCompositeOperation = "lighter";

    for (let i = 0; i < flashList.length; i++) {
      const f = flashList[i];
      const u = clamp(f.age / f.maxAge, 0, 1);
      const alpha = 0.22 * (1 - u);
      if (alpha <= 0.002) continue;
      const grad = targetCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      grad.addColorStop(0, "rgba(255,245,220," + alpha.toFixed(3) + ")");
      grad.addColorStop(0.4, "rgba(255,200,140," + (alpha * 0.45).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      targetCtx.fill();
    }

    targetCtx.lineCap = "round";
    targetCtx.lineWidth = 2;
    targetCtx.strokeStyle = "rgba(255,220,180,0.8)";
    for (let i = 0; i < rocketList.length; i++) {
      const r = rocketList[i];
      targetCtx.beginPath();
      targetCtx.moveTo(r.prevX, r.prevY);
      targetCtx.lineTo(r.x, r.y);
      targetCtx.stroke();
    }

    targetCtx.lineWidth = 1.8;
    for (let i = 0; i < sparkList.length; i++) {
      const s = sparkList[i];
      const lifeRatio = s.age / s.maxLife;
      let alpha = Math.pow(1 - lifeRatio, 1.5);
      if (lifeRatio > 0.6) alpha *= 0.6 + 0.4 * Math.sin(40 * s.age);
      if (alpha <= 0.01) continue;
      targetCtx.globalAlpha = alpha;
      targetCtx.strokeStyle = s.color;
      targetCtx.beginPath();
      targetCtx.moveTo(s.x - s.vx * 0.07, s.y - s.vy * 0.07);
      targetCtx.lineTo(s.x, s.y);
      targetCtx.stroke();
    }

    targetCtx.restore();
  }

  // ---------------------------------------------------------------------------
  // 10. DRONE SHOW RENDERER
  // ---------------------------------------------------------------------------
  const BLINK_TIMES = [1.2, 5.1, 5.45, 9.6, 13.4];

  function getBlinkAmount(elapsedSec) {
    const mod = elapsedSec % 15.5;
    for (let i = 0; i < BLINK_TIMES.length; i++) {
      const dt = mod - BLINK_TIMES[i];
      if (dt >= 0 && dt <= 0.26) return Math.pow(Math.sin(Math.PI * (dt / 0.26)), 0.7);
    }
    return 0;
  }

  function renderShowFrame(targetCtx, tLoop, tTotal, forceEyesOpen, fxRockets, fxSparks, fxFlashes) {
    targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const skyGrad = targetCtx.createLinearGradient(0, 0, 0, horizon);
    skyGrad.addColorStop(0, "#010207");
    skyGrad.addColorStop(1, "#0a0b1a");
    targetCtx.fillStyle = skyGrad;
    targetCtx.fillRect(0, 0, W, H);

    drawFireworksToContext(targetCtx, fxRockets, fxSparks, fxFlashes);

    if (showData) {
      const drones = showData.drones;
      const N = drones.length;
      const isGlowStyle = settings.style === "glow";
      const revStyle = settings.revealStyle;

      const rot =
        2 *
        Math.PI *
        (smootherstep((tLoop - 1.5) / 6.5) + smootherstep((tLoop - 19.6) / 6.5));
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);

      const vAng = rot * 1.45;
      const cosV = Math.cos(vAng);
      const sinV = Math.sin(vAng);

      const hAng = Math.sin(rot * 0.5) * 0.42;
      const cosH = Math.cos(hAng);
      const sinH = Math.sin(hAng);
      const heartPulse = 1 + 0.055 * Math.sin(tLoop * 5.2);

      const burstPulse = 1 + 0.075 * Math.sin(tLoop * 12.0);

      const wingFlap = Math.sin(tLoop * 4.4);
      const wingFold = 0.38 * (0.5 + 0.5 * wingFlap);
      const cosFlap = Math.cos(wingFold);
      const sinFlap = Math.sin(wingFold);
      const wingYaw = Math.sin(rot * 0.5) * 0.28;
      const cosW = Math.cos(wingYaw);
      const sinW = Math.sin(wingYaw);

      const aliveWeight =
        smootherstep((tLoop - 7.8) / 0.8) * (1 - smootherstep((tLoop - 19.0) / 0.8));
      const breathPhase = Math.sin((2 * Math.PI * tLoop) / 4.8);
      const breathScale = 1 + 0.007 * breathPhase * aliveWeight;
      const breathLift = -0.003 * showData.portraitHeight * breathPhase * aliveWeight;

      const blink = forceEyesOpen ? 0 : getBlinkAmount(tTotal) * aliveWeight;
      const fadeOut26 = tLoop >= 26.0 ? 1 - smootherstep((tLoop - 26.0) / 1.0) : 1;

      const skinR = showData.skinColors.r;
      const skinG = showData.skinColors.g;
      const skinB = showData.skinColors.b;

      targetCtx.save();
      targetCtx.globalCompositeOperation = "source-over";
      let lastAlpha = -1;
      const twoPi = Math.PI * 2;

      for (let i = 0; i < N; i++) {
        const d = drones[i];
        const stagger = d.fStagger !== undefined ? d.fStagger : d.baseStagger;

        let formX = 0;
        let formY = 0;
        let formAlpha = 1;

        if (revStyle === "vortex") {
          const vx = d.fx * cosV - d.fy * sinV;
          const vy = d.fx * sinV + d.fy * cosV;
          const ty3 = vy * 0.939 - d.fz * 0.343;
          const tz3 = vy * 0.343 + d.fz * 0.939;
          const persp = 1 / (1.55 - tz3 * 0.42);
          formX = showData.globeCx + vx * showData.globeR * persp * 1.18;
          formY = showData.globeCy + ty3 * showData.globeR * persp * 1.18;
          formAlpha = clamp(0.45 + 0.55 * ((tz3 + 1) * 0.5), 0.32, 1);
        } else if (revStyle === "heart") {
          const rx = d.fx * cosH + d.fz * sinH;
          const rz = -d.fx * sinH + d.fz * cosH;
          const persp = 1 / (1.6 - rz * 0.45);
          formX = showData.globeCx + rx * showData.globeR * persp * 1.18 * heartPulse;
          formY = showData.globeCy + d.fy * showData.globeR * persp * 1.18 * heartPulse;
          formAlpha = clamp(0.45 + 0.55 * ((rz + 1) * 0.5), 0.38, 1);
        } else if (revStyle === "burst") {
          const rx = d.fx * cosV - d.fy * sinV;
          const ry = d.fx * sinV + d.fy * cosV;
          const persp = 1 / (1.6 - d.fz * 0.45);
          formX = showData.globeCx + rx * showData.globeR * persp * 1.15 * burstPulse;
          formY = showData.globeCy + ry * showData.globeR * persp * 1.15 * burstPulse;
          formAlpha = clamp(0.65 + 0.35 * ((d.fz + 0.5) * 0.8), 0.5, 1);
        } else if (revStyle === "wings") {
          const wx = d.fx * cosFlap;
          const wz = d.fz + Math.abs(d.fx) * sinFlap;
          const rx = wx * cosW + wz * sinW;
          const rz = -wx * sinW + wz * cosW;
          const persp = 1 / (1.6 - rz * 0.42);
          formX = showData.globeCx + rx * showData.globeR * persp * 1.15;
          formY = showData.globeCy + d.fy * showData.globeR * persp * 1.15;
          formAlpha = clamp(0.45 + 0.55 * ((rz + 1) * 0.5), 0.38, 1);
        } else if (revStyle !== "curtain") {
          const rx = d.fx * cosR + d.fz * sinR;
          const rz = -d.fx * sinR + d.fz * cosR;
          const persp = 1 / (1.6 - rz * 0.5);
          formX = showData.globeCx + rx * showData.globeR * persp * 1.25;
          formY = showData.globeCy + d.fy * showData.globeR * persp * 1.25;
          formAlpha = 0.35 + 0.65 * ((rz + 1) * 0.5);
        }

        let targetX = d.tx;
        let targetY = d.ty;
        if (d.isPortrait && aliveWeight > 0.001) {
          targetX = showData.faceScreenCx + (d.tx - showData.faceScreenCx) * breathScale;
          targetY =
            showData.faceBottomScreenY +
            (d.ty - showData.faceBottomScreenY) * breathScale +
            breathLift;
          if (d.isHair) {
            const w = d.hairWeight * aliveWeight;
            const yRef = d.ty;
            targetX +=
              w * (3.4 * Math.sin(1.1 * tLoop - yRef * 0.011) + Math.sin(2.3 * tLoop + yRef * 0.03)) +
              w * d.hairSide * 1.1 * Math.sin(0.55 * tLoop - yRef * 0.0055);
            targetY += w * 0.6 * Math.sin(1.1 * tLoop - yRef * 0.011 + 1.3);
          }
        }

        const targetAlpha = d.isEyelidOnly ? d.baseAlpha * blink : d.baseAlpha;
        let x;
        let y;
        let alpha;

        if (tLoop < 1.2) {
          x = d.lx;
          y = d.ly;
          alpha = d.isEyelidOnly ? 0 : 0.5 * smootherstep(clamp((tLoop - stagger * 1.5) / 0.5, 0, 1));
        } else if (revStyle === "curtain") {
          if (tLoop < 8.3) {
            const q = smootherstep(clamp(((tLoop - 1.2) / 7.1 - stagger) / Math.max(0.05, 1 - stagger), 0, 1));
            const waveX = Math.sin(q * Math.PI) * W * 0.024 * Math.sin(d.ty * 0.02 + tLoop * 2.8);
            const waveY = -Math.sin(q * Math.PI) * H * 0.032 * Math.cos(d.tx * 0.012 + tLoop * 1.9);
            x = lerp(d.lx, targetX, q) + waveX;
            y = lerp(d.ly, targetY, q) + waveY;
            alpha = d.isEyelidOnly ? targetAlpha : lerp(0.5, targetAlpha, q);
          } else if (tLoop < 19.3) {
            x = targetX;
            y = targetY;
            alpha = targetAlpha;
          } else {
            const q = smootherstep(clamp(((tLoop - 19.3) / 6.9 - stagger) / Math.max(0.05, 1 - stagger), 0, 1));
            const waveX = Math.sin(q * Math.PI) * W * 0.024 * Math.sin(d.ty * 0.02 - tLoop * 2.8);
            x = lerp(targetX, d.lx, q) + waveX;
            y = lerp(targetY, d.ly, q);
            alpha = (d.isEyelidOnly ? targetAlpha * (1 - q) : lerp(targetAlpha, 0.5, q)) * fadeOut26;
          }
        } else if (tLoop < 4.0) {
          const q = smootherstep(clamp(((tLoop - 1.2) / 2.8 - stagger) / Math.max(0.05, 1 - stagger), 0, 1));
          x = lerp(d.lx, formX, q);
          y = lerp(d.ly, formY, q);
          alpha = d.isEyelidOnly ? 0 : lerp(0.5, formAlpha, q);
        } else if (tLoop < 4.8) {
          x = formX;
          y = formY;
          alpha = d.isEyelidOnly ? 0 : formAlpha;
        } else if (tLoop < 8.3) {
          const q = smootherstep(clamp(((tLoop - 4.8) / 3.5 - stagger) / Math.max(0.05, 1 - stagger), 0, 1));
          let qPos = q;
          if (revStyle === "burst" && q < 1) {
            const u = q - 1;
            qPos = 1 + 2.35 * u * u * u + 1.35 * u * u;
          }
          x = lerp(formX, targetX, qPos);
          y = lerp(formY, targetY, qPos);
          alpha = d.isEyelidOnly ? targetAlpha : lerp(formAlpha, targetAlpha, q);
        } else if (tLoop < 19.3) {
          x = targetX;
          y = targetY;
          alpha = targetAlpha;
        } else if (tLoop < 22.8) {
          const q = smootherstep(clamp(((tLoop - 19.3) / 3.5 - stagger) / Math.max(0.05, 1 - stagger), 0, 1));
          x = lerp(targetX, formX, q);
          y = lerp(targetY, formY, q);
          alpha = d.isEyelidOnly ? targetAlpha * (1 - q) : lerp(targetAlpha, formAlpha, q);
        } else {
          const q = smootherstep(clamp(((tLoop - 22.8) / 3.4 - stagger) / Math.max(0.05, 1 - stagger), 0, 1));
          x = lerp(formX, d.lx, q);
          y = lerp(formY, d.ly, q);
          alpha = (d.isEyelidOnly ? 0 : lerp(formAlpha, 0.5, q)) * fadeOut26;
        }

        if (alpha <= 0.005) continue;

        let outerCol = d.outerColor;
        let innerCol = d.innerColor;
        if (d.isEyeEdge && blink > 0.01) {
          const cr = Math.round(lerp(d.r, skinR, blink));
          const cg = Math.round(lerp(d.g, skinG, blink));
          const cb = Math.round(lerp(d.b, skinB, blink));
          outerCol = rgbString(cr, cg, cb);
          innerCol = rgbString(
            Math.round(cr * 0.5 + 255 * 0.5),
            Math.round(cg * 0.5 + 255 * 0.5),
            Math.round(cb * 0.5 + 255 * 0.5)
          );
        }

        if (Math.abs(alpha - lastAlpha) > 0.004) {
          targetCtx.globalAlpha = alpha;
          lastAlpha = alpha;
        }
        if (isGlowStyle) {
          targetCtx.fillStyle = d.glowColor;
          targetCtx.beginPath();
          targetCtx.arc(x, y, d.radius * 1.9, 0, twoPi);
          targetCtx.fill();
        }

        targetCtx.fillStyle = outerCol;
        targetCtx.beginPath();
        targetCtx.arc(x, y, d.radius, 0, twoPi);
        targetCtx.fill();

        if (innerCol !== outerCol) {
          targetCtx.fillStyle = innerCol;
          targetCtx.beginPath();
          targetCtx.arc(x, y, d.radius * 0.54, 0, twoPi);
          targetCtx.fill();
        }
      }

      targetCtx.restore();
    }

    targetCtx.drawImage(skylineCanvas, 0, 0, W, H);
  }

  // ---------------------------------------------------------------------------
  // 11. VIDEO RECORDING (GALLERY-COMPATIBLE H.264 + AAC MP4) & PNG EXPORT
  // ---------------------------------------------------------------------------
  let mediaRecorder = null;
  let recordedChunks = [];
  let isRecording = false;
  let isFinalizingRecording = false;
  let recordAutoStopAtEnd = false;
  let recordStartMs = 0;

  let webCodecsRec = null;

  function formatTimer(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return mm + ":" + ss;
  }

  function buildDownloadFilename(ext) {
    const slug = currentName
      ? currentName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
      : "";
    return (slug ? slug + "-" : "") + "drone-show." + ext;
  }

  let lastVideoExport = null;
  let activeToastExport = null;
  let exportToastTimer = null;

  function isAndroidWebView() {
    const ua = navigator.userAgent || "";
    if (!/Android/i.test(ua)) return false;
    return /; wv\)|\bVersion\/\d+\.\d+\b/i.test(ua) || typeof window.Android !== "undefined";
  }

  function isMobileBrowser() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
  }

  function canShareExport(blob, filename) {
    try {
      if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function") {
        return false;
      }
      const f = new File([blob], filename, { type: blob.type || "application/octet-stream" });
      return navigator.canShare({ files: [f] });
    } catch (_) {
      return false;
    }
  }

  function formatBytesLabel(bytes) {
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    return Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  function clickDownloadHref(href, filename, omitDownloadAttr) {
    const a = document.createElement("a");
    a.href = href;
    if (!omitDownloadAttr && filename) a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function clickLocalBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    clickDownloadHref(url, filename, false);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 8000);
  }

  function setToastHint(msg) {
    if (!exportToastHint) return;
    if (msg) {
      exportToastHint.textContent = msg;
      exportToastHint.classList.remove("hidden");
    } else {
      exportToastHint.textContent = "";
      exportToastHint.classList.add("hidden");
    }
  }

  function uploadExportForHttpUrl(exp) {
    if (!exp) return Promise.resolve(null);
    if (exp.serverUrl) return Promise.resolve(exp.serverUrl);
    if (exp.uploadPromise) return exp.uploadPromise;

    exp.uploadPromise = fetch(
      "/api/temp-download?filename=" + encodeURIComponent(exp.filename),
      {
        method: "POST",
        headers: { "Content-Type": exp.blob.type || "application/octet-stream" },
        body: exp.blob,
      }
    )
      .then(function (res) {
        const ct = (res.headers.get("content-type") || "").toLowerCase();
        if (!res.ok || ct.indexOf("application/json") === -1) return null;
        return res.json();
      })
      .then(function (data) {
        if (data && data.url) {
          exp.serverUrl = new URL(data.url, window.location.href).href;
          return exp.serverUrl;
        }
        exp.uploadPromise = null;
        return null;
      })
      .catch(function () {
        exp.uploadPromise = null;
        return null;
      });

    return exp.uploadPromise;
  }

  function showExportToast(exp, preparing) {
    if (!exportToastEl || !exp) return;
    activeToastExport = exp;
    const isVideo = /\.(mp4|webm)$/i.test(exp.filename);
    exportToastTitle.textContent =
      (isVideo ? "Video ready · " : "Photo ready · ") + formatBytesLabel(exp.blob.size);
    const shareOk = canShareExport(exp.blob, exp.filename);
    btnExportShare.classList.toggle("hidden", !shareOk);
    if (btnExportCopy) {
      btnExportCopy.classList.toggle("hidden", !exp.serverUrl);
      btnExportCopy.textContent = "Copy Link";
    }
    btnExportSave.disabled = !!preparing;
    btnExportSave.textContent = preparing
      ? "Preparing..."
      : isAndroidWebView()
        ? "Save to Gallery"
        : "Download";
    setToastHint("");
    exportToastEl.classList.remove("hidden");

    if (exportToastTimer) clearTimeout(exportToastTimer);
    if (!isAndroidWebView()) {
      exportToastTimer = setTimeout(function () {
        exportToastEl.classList.add("hidden");
      }, 22000);
    }
  }

  function updateLastExportBox(exp) {
    if (!lastExportBox || !exp) return;
    lastExportLabel.textContent = "Last Video Ready · " + formatBytesLabel(exp.blob.size);
    const shareOk = canShareExport(exp.blob, exp.filename);
    btnLastShare.classList.toggle("hidden", !shareOk);
    lastExportBox.classList.remove("hidden");
  }

  async function copyExportLink(exp) {
    if (!exp) return;
    const httpUrl = await uploadExportForHttpUrl(exp);
    if (!httpUrl) {
      setToastHint("Could not create link right now. Check connection.");
      return;
    }
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(httpUrl);
        copied = true;
      }
    } catch (_) {}
    if (!copied) {
      try {
        const ta = document.createElement("textarea");
        ta.value = httpUrl;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (_) {}
    }
    if (btnExportCopy) btnExportCopy.textContent = copied ? "Copied!" : "Copy Link";
    setToastHint(copied ? "Link copied — paste in Chrome to download!" : "Open in Chrome: " + httpUrl);
  }

  async function saveExportManually(exp) {
    if (!exp) return;
    if (isAndroidWebView()) {
      btnExportSave.disabled = true;
      btnExportSave.textContent = "Preparing...";
      const httpUrl = await uploadExportForHttpUrl(exp);
      btnExportSave.disabled = false;
      if (httpUrl) {
        btnExportSave.textContent = "Save to Gallery";
        if (btnExportCopy) btnExportCopy.classList.remove("hidden");
        setToastHint("Downloading... If blocked, tap Copy Link & open in Chrome.");
        clickDownloadHref(httpUrl, exp.filename, true);
      } else {
        btnExportSave.textContent = "Retry Save";
        setToastHint("Server upload failed. Check internet and tap Retry Save.");
      }
      return;
    }
    if (isMobileBrowser() && exp.serverUrl) {
      clickDownloadHref(exp.serverUrl, exp.filename, false);
      return;
    }
    clickLocalBlobDownload(exp.blob, exp.filename);
  }

  async function shareExportManually(exp) {
    if (!exp || !canShareExport(exp.blob, exp.filename)) return;
    try {
      const f = new File([exp.blob], exp.filename, {
        type: exp.blob.type || "application/octet-stream",
      });
      await navigator.share({ files: [f], title: exp.filename });
    } catch (_) {}
  }

  async function triggerBlobDownload(blob, filename) {
    const exp = {
      blob: blob,
      filename: filename,
      serverUrl: null,
      uploadPromise: null,
    };
    const isVideo = /\.(mp4|webm)$/i.test(filename);
    if (isVideo) {
      lastVideoExport = exp;
      updateLastExportBox(exp);
    }

    if (isAndroidWebView()) {
      showExportToast(exp, true);
      const httpUrl = await uploadExportForHttpUrl(exp);
      btnExportSave.disabled = false;
      if (httpUrl) {
        btnExportSave.textContent = "Save to Gallery";
        if (btnExportCopy) btnExportCopy.classList.remove("hidden");
        setToastHint("Tap Save to Gallery (or Copy Link to save via Chrome).");
      } else {
        btnExportSave.textContent = "Retry Save";
        setToastHint("Could not prepare link. Check internet and tap Retry Save.");
      }
      return;
    }

    clickLocalBlobDownload(blob, filename);
    if (isMobileBrowser() || isVideo) {
      showExportToast(exp, false);
      if (isMobileBrowser()) {
        uploadExportForHttpUrl(exp).then(function (u) {
          if (u && btnExportCopy) btnExportCopy.classList.remove("hidden");
        });
      }
    }
  }

  function pickRecordingMime() {
    if (typeof MediaRecorder === "undefined") return "";
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1.42001f,mp4a.40.2",
      "video/mp4;codecs=avc1.42001E,mp4a.40.2",
      "video/mp4;codecs=avc1,mp4a.40.2",
      "video/mp4;codecs=h264,aac",
    ];
    if (isSafari) candidates.push("video/mp4");
    candidates.push("video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm");
    for (let i = 0; i < candidates.length; i++) {
      if (MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
    }
    return "";
  }

  function updateRecordingUI() {
    btnRecord.classList.toggle("recording", isRecording);
    recBadge.classList.toggle("hidden", !isRecording && !isFinalizingRecording);
    btnRecManual.classList.toggle("recording", isRecording);
    if (isFinalizingRecording) {
      recTimeEl.textContent = "SAVING MP4...";
      btnRecManual.textContent = "Saving MP4...";
    } else {
      btnRecManual.textContent = isRecording ? "Stop Recording & Save" : "Start Recording Now";
    }
  }

  // Pure-JS FastStart ISO BMFF MP4 Muxer (ftyp + moov + mdat) for universal Gallery playback
  function buildFastStartMp4(width, height, avcC, videoSamples, sampleRate, channels, audioAsc, audioSamples) {
    function u32be(n) {
      return new Uint8Array([(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff]);
    }
    function u16be(n) {
      return new Uint8Array([(n >>> 8) & 0xff, n & 0xff]);
    }
    function ascii(str) {
      const b = new Uint8Array(str.length);
      for (let i = 0; i < str.length; i++) b[i] = str.charCodeAt(i) & 0xff;
      return b;
    }
    function zeros(n) {
      return new Uint8Array(n);
    }
    function concatParts(parts) {
      let total = 0;
      for (let i = 0; i < parts.length; i++) total += parts[i].length;
      const out = new Uint8Array(total);
      let off = 0;
      for (let i = 0; i < parts.length; i++) {
        out.set(parts[i], off);
        off += parts[i].length;
      }
      return out;
    }
    function mp4Box(type) {
      const payloadParts = Array.prototype.slice.call(arguments, 1);
      const body = concatParts(payloadParts);
      return concatParts([u32be(8 + body.length), ascii(type), body]);
    }
    function mp4FullBox(type, version, flags) {
      const payloadParts = Array.prototype.slice.call(arguments, 3);
      const header = new Uint8Array([
        version & 0xff,
        (flags >>> 16) & 0xff,
        (flags >>> 8) & 0xff,
        flags & 0xff,
      ]);
      const body = concatParts([header].concat(payloadParts));
      return concatParts([u32be(8 + body.length), ascii(type), body]);
    }

    const identityMatrix = concatParts([
      u32be(0x00010000), zeros(12),
      u32be(0x00010000), zeros(12),
      u32be(0x40000000),
    ]);

    function buildStts(samples, timescale) {
      const deltas = new Array(samples.length);
      let totalTicks = 0;
      let prevTick = 0;
      for (let i = 0; i < samples.length; i++) {
        let delta;
        if (i + 1 < samples.length) {
          const nextTick = Math.max(prevTick + 1, Math.round((samples[i + 1].tsUs * timescale) / 1000000));
          delta = nextTick - prevTick;
          prevTick = nextTick;
        } else {
          const durTicks = samples[i].durUs ? Math.round((samples[i].durUs * timescale) / 1000000) : 0;
          delta = Math.max(1, durTicks || (i > 0 ? deltas[i - 1] : Math.round(timescale / 30)));
        }
        deltas[i] = delta;
        totalTicks += delta;
      }
      const runs = [];
      for (let i = 0; i < deltas.length; i++) {
        if (runs.length > 0 && runs[runs.length - 1].delta === deltas[i]) {
          runs[runs.length - 1].count++;
        } else {
          runs.push({ count: 1, delta: deltas[i] });
        }
      }
      const entries = new Uint8Array(runs.length * 8);
      for (let i = 0; i < runs.length; i++) {
        entries.set(u32be(runs[i].count), i * 8);
        entries.set(u32be(runs[i].delta), i * 8 + 4);
      }
      return {
        box: mp4FullBox("stts", 0, 0, u32be(runs.length), entries),
        duration: totalTicks,
      };
    }

    function buildStsz(samples) {
      const sizes = new Uint8Array(samples.length * 4);
      for (let i = 0; i < samples.length; i++) {
        sizes.set(u32be(samples[i].data.length), i * 4);
      }
      return mp4FullBox("stsz", 0, 0, u32be(0), u32be(samples.length), sizes);
    }

    function buildStscSingle() {
      return mp4FullBox("stsc", 0, 0, u32be(1), u32be(1), u32be(1), u32be(1));
    }

    function buildStco(samples, baseOffset) {
      const offsets = new Uint8Array(samples.length * 4);
      for (let i = 0; i < samples.length; i++) {
        offsets.set(u32be(baseOffset + samples[i].mdatRelOffset), i * 4);
      }
      return mp4FullBox("stco", 0, 0, u32be(samples.length), offsets);
    }

    function buildVideoStbl(baseOffset, sttsRes) {
      const avc1 = mp4Box(
        "avc1",
        zeros(6),
        u16be(1),
        zeros(16),
        u16be(width),
        u16be(height),
        u32be(0x00480000),
        u32be(0x00480000),
        zeros(4),
        u16be(1),
        zeros(32),
        u16be(0x0018),
        u16be(0xffff),
        mp4Box("avcC", avcC)
      );
      const stsd = mp4FullBox("stsd", 0, 0, u32be(1), avc1);

      const syncIndices = [];
      for (let i = 0; i < videoSamples.length; i++) {
        if (videoSamples[i].isKey) syncIndices.push(i + 1);
      }
      if (syncIndices.length === 0 && videoSamples.length > 0) syncIndices.push(1);
      const stssBuf = new Uint8Array(syncIndices.length * 4);
      for (let i = 0; i < syncIndices.length; i++) stssBuf.set(u32be(syncIndices[i]), i * 4);
      const stss = mp4FullBox("stss", 0, 0, u32be(syncIndices.length), stssBuf);

      return mp4Box(
        "stbl",
        stsd,
        sttsRes.box,
        stss,
        buildStscSingle(),
        buildStsz(videoSamples),
        buildStco(videoSamples, baseOffset)
      );
    }

    function buildAudioEsds(asc) {
      const len = asc.length;
      return mp4FullBox(
        "esds",
        0,
        0,
        new Uint8Array([0x03, 23 + len, 0x00, 0x01, 0x00]),
        new Uint8Array([0x04, 15 + len, 0x40, 0x15, 0x00, 0x18, 0x00]),
        u32be(128000),
        u32be(128000),
        new Uint8Array([0x05, len]),
        asc,
        new Uint8Array([0x06, 0x01, 0x02])
      );
    }

    function buildAudioStbl(baseOffset, sttsRes) {
      const mp4a = mp4Box(
        "mp4a",
        zeros(6),
        u16be(1),
        zeros(8),
        u16be(channels),
        u16be(16),
        zeros(4),
        u32be((sampleRate << 16) >>> 0),
        buildAudioEsds(audioAsc)
      );
      const stsd = mp4FullBox("stsd", 0, 0, u32be(1), mp4a);
      return mp4Box(
        "stbl",
        stsd,
        sttsRes.box,
        buildStscSingle(),
        buildStsz(audioSamples),
        buildStco(audioSamples, baseOffset)
      );
    }

    const hasAudio = audioSamples.length > 0 && audioAsc && audioAsc.length >= 2;

    // Interleave video & audio samples in timestamp order inside mdat
    const allMdatParts = [];
    let vi = 0;
    let ai = 0;
    let mdatRel = 0;
    while (vi < videoSamples.length || ai < audioSamples.length) {
      const takeVideo =
        ai >= audioSamples.length ||
        (vi < videoSamples.length && videoSamples[vi].tsUs <= audioSamples[ai].tsUs);
      if (takeVideo) {
        videoSamples[vi].mdatRelOffset = mdatRel;
        allMdatParts.push(videoSamples[vi].data);
        mdatRel += videoSamples[vi].data.length;
        vi++;
      } else {
        audioSamples[ai].mdatRelOffset = mdatRel;
        allMdatParts.push(audioSamples[ai].data);
        mdatRel += audioSamples[ai].data.length;
        ai++;
      }
    }

    const ftyp = mp4Box("ftyp", ascii("isom"), u32be(512), ascii("isomiso2avc1mp41"));
    const videoTimescale = 90000;
    const vStts = buildStts(videoSamples, videoTimescale);
    const aStts = hasAudio ? buildStts(audioSamples, sampleRate) : null;
    const movieDuration = Math.max(
      vStts.duration,
      aStts ? Math.round((aStts.duration * videoTimescale) / sampleRate) : 0
    );

    const dinf = mp4Box("dinf", mp4FullBox("dref", 0, 0, u32be(1), mp4FullBox("url ", 0, 1)));

    function buildMoov(baseOffset) {
      const mvhd = mp4FullBox(
        "mvhd",
        0,
        0,
        u32be(0),
        u32be(0),
        u32be(videoTimescale),
        u32be(movieDuration),
        u32be(0x00010000),
        u16be(0x0100),
        zeros(10),
        identityMatrix,
        zeros(24),
        u32be(hasAudio ? 3 : 2)
      );

      const vTkhd = mp4FullBox(
        "tkhd",
        0,
        3,
        u32be(0),
        u32be(0),
        u32be(1),
        u32be(0),
        u32be(vStts.duration),
        zeros(8),
        u16be(0),
        u16be(0),
        u16be(0),
        u16be(0),
        identityMatrix,
        u32be((width << 16) >>> 0),
        u32be((height << 16) >>> 0)
      );
      const vMdhd = mp4FullBox(
        "mdhd",
        0,
        0,
        u32be(0),
        u32be(0),
        u32be(videoTimescale),
        u32be(vStts.duration),
        u16be(0x55c4),
        u16be(0)
      );
      const vHdlr = mp4FullBox("hdlr", 0, 0, u32be(0), ascii("vide"), zeros(12), ascii("VideoHandler\0"));
      const vmhd = mp4FullBox("vmhd", 0, 1, u16be(0), zeros(6));
      const vMinf = mp4Box("minf", vmhd, dinf, buildVideoStbl(baseOffset, vStts));
      const vTrak = mp4Box("trak", vTkhd, mp4Box("mdia", vMdhd, vHdlr, vMinf));

      if (!hasAudio) return mp4Box("moov", mvhd, vTrak);

      const aTkhdDur = Math.round((aStts.duration * videoTimescale) / sampleRate);
      const aTkhd = mp4FullBox(
        "tkhd",
        0,
        3,
        u32be(0),
        u32be(0),
        u32be(2),
        u32be(0),
        u32be(aTkhdDur),
        zeros(8),
        u16be(0),
        u16be(1),
        u16be(0x0100),
        u16be(0),
        identityMatrix,
        u32be(0),
        u32be(0)
      );
      const aMdhd = mp4FullBox(
        "mdhd",
        0,
        0,
        u32be(0),
        u32be(0),
        u32be(sampleRate),
        u32be(aStts.duration),
        u16be(0x55c4),
        u16be(0)
      );
      const aHdlr = mp4FullBox("hdlr", 0, 0, u32be(0), ascii("soun"), zeros(12), ascii("SoundHandler\0"));
      const smhd = mp4FullBox("smhd", 0, 0, u16be(0), u16be(0));
      const aMinf = mp4Box("minf", smhd, dinf, buildAudioStbl(baseOffset, aStts));
      const aTrak = mp4Box("trak", aTkhd, mp4Box("mdia", aMdhd, aHdlr, aMinf));

      return mp4Box("moov", mvhd, vTrak, aTrak);
    }

    // Two-pass moov build: compute exact mdat payload byte offset for FastStart stco
    const dummyMoov = buildMoov(0);
    const mdatDataOffset = ftyp.length + dummyMoov.length + 8;
    const realMoov = buildMoov(mdatDataOffset);
    const mdatHeader = concatParts([u32be(8 + mdatRel), ascii("mdat")]);

    return new Blob([ftyp, realMoov, mdatHeader].concat(allMdatParts), { type: "video/mp4" });
  }

  function makeAacAudioSpecificConfig(sampleRate, channels) {
    const rates = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000];
    let idx = rates.indexOf(sampleRate);
    if (idx === -1) idx = 3; // 48000 fallback
    const b0 = (2 << 3) | (idx >> 1);
    const b1 = ((idx & 1) << 7) | (channels << 3);
    return new Uint8Array([b0, b1]);
  }

  function extractAvcNalUnitsAnnexB(bytes) {
    const units = [];
    let i = 0;
    while (i < bytes.length) {
      let scLen = 0;
      if (i + 3 < bytes.length && bytes[i] === 0 && bytes[i + 1] === 0 && bytes[i + 2] === 0 && bytes[i + 3] === 1) {
        scLen = 4;
      } else if (i + 2 < bytes.length && bytes[i] === 0 && bytes[i + 1] === 0 && bytes[i + 2] === 1) {
        scLen = 3;
      }
      if (!scLen) {
        i++;
        continue;
      }
      const start = i + scLen;
      let end = start;
      while (end < bytes.length) {
        if (
          (end + 3 < bytes.length && bytes[end] === 0 && bytes[end + 1] === 0 && bytes[end + 2] === 0 && bytes[end + 3] === 1) ||
          (end + 2 < bytes.length && bytes[end] === 0 && bytes[end + 1] === 0 && bytes[end + 2] === 1)
        ) {
          break;
        }
        end++;
      }
      if (end > start) units.push(bytes.subarray(start, end));
      i = end;
    }
    return units;
  }

  async function probeWebCodecsMp4Config(encW, encH, ctxSampleRate, allowVideoOnly) {
    if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") {
      return null;
    }

    const vCodecs =
      encW * encH > 921600
        ? ["avc1.420028", "avc1.42E028", "avc1.42001f", "avc1.42E01E"]
        : ["avc1.42001f", "avc1.42E01E", "avc1.42001E", "avc1.420028", "avc1.42E028"];

    const vBitrate = isMobileBrowser() ? 2200000 : 4500000;
    let chosenVideo = null;
    const formats = ["annexb", "avc"];
    for (let f = 0; f < formats.length && !chosenVideo; f++) {
      for (let i = 0; i < vCodecs.length && !chosenVideo; i++) {
        const cfg = {
          codec: vCodecs[i],
          width: encW,
          height: encH,
          bitrate: vBitrate,
          framerate: 30,
          latencyMode: "realtime",
          avc: { format: formats[f] },
        };
        try {
          const res = await VideoEncoder.isConfigSupported(cfg);
          if (res && res.supported) chosenVideo = res.config || cfg;
        } catch (_) {}
      }
    }
    if (!chosenVideo) return null;

    let chosenAudio = null;
    if (typeof AudioEncoder !== "undefined" && typeof AudioData !== "undefined") {
      const rates = [ctxSampleRate];
      if (rates.indexOf(44100) === -1) rates.push(44100);
      if (rates.indexOf(48000) === -1) rates.push(48000);
      const chansList = [2, 1];
      const bitrates = [128000, 96000];
      for (let r = 0; r < rates.length && !chosenAudio; r++) {
        for (let c = 0; c < chansList.length && !chosenAudio; c++) {
          for (let b = 0; b < bitrates.length && !chosenAudio; b++) {
            const aCfg = {
              codec: "mp4a.40.2",
              sampleRate: rates[r],
              numberOfChannels: chansList[c],
              bitrate: bitrates[b],
            };
            try {
              const res = await AudioEncoder.isConfigSupported(aCfg);
              if (res && res.supported) chosenAudio = res.config || aCfg;
            } catch (_) {}
          }
        }
      }
    }

    if (!chosenAudio && !allowVideoOnly) return null;
    return { videoConfig: chosenVideo, audioConfig: chosenAudio };
  }

  function startMediaRecorderFallback() {
    if (!canvas.captureStream || typeof MediaRecorder === "undefined") return false;
    const videoStream = canvas.captureStream(30);
    const tracks = videoStream.getVideoTracks().slice();
    if (recordDest && recordDest.stream) {
      const audioTracks = recordDest.stream.getAudioTracks();
      for (let i = 0; i < audioTracks.length; i++) tracks.push(audioTracks[i]);
    }
    const combinedStream = new MediaStream(tracks);
    const mimeType = pickRecordingMime();

    try {
      mediaRecorder = mimeType
        ? new MediaRecorder(combinedStream, {
            mimeType: mimeType,
            videoBitsPerSecond: isMobileBrowser() ? 2500000 : 5000000,
          })
        : new MediaRecorder(combinedStream);
    } catch (_) {
      mediaRecorder = new MediaRecorder(combinedStream);
    }

    recordedChunks = [];
    mediaRecorder.ondataavailable = function (ev) {
      if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
    };

    mediaRecorder.onstop = function () {
      const actualMime = mediaRecorder.mimeType || mimeType || "video/webm";
      const ext = actualMime.indexOf("mp4") !== -1 ? "mp4" : "webm";
      const blob = new Blob(recordedChunks, { type: actualMime });
      triggerBlobDownload(blob, buildDownloadFilename(ext));
    };

    mediaRecorder.start(250);
    return true;
  }

  function captureRecordedVideoFrame(nowMs) {
    if (!webCodecsRec || !isRecording) return;
    const rec = webCodecsRec;
    const elapsedUs = Math.max(0, Math.round((nowMs - recordStartMs) * 1000));
    if (rec.frameCount > 0 && elapsedUs - rec.lastFrameUs < 31000) return;
    if (rec.videoEncoder.encodeQueueSize >= 4) return;

    rec.recCtx.drawImage(canvas, 0, 0, rec.encW, rec.encH);
    const frameUs = rec.frameCount === 0 ? 0 : Math.max(rec.lastFrameUs + 1000, elapsedUs);
    const vf = new VideoFrame(rec.recCanvas, { timestamp: frameUs });
    const needKey = rec.frameCount === 0 || frameUs - rec.lastKeyUs >= 2000000;
    try {
      rec.videoEncoder.encode(vf, { keyFrame: needKey });
      rec.lastFrameUs = frameUs;
      if (needKey) rec.lastKeyUs = frameUs;
      rec.frameCount++;
    } finally {
      vf.close();
    }
  }

  async function startRecording(fullLoop) {
    if (isFinalizingRecording) return;
    if (isRecording) {
      stopRecording();
      return;
    }

    initAudioEngine();
    if (audioCtx && audioCtx.state === "suspended") {
      try {
        await audioCtx.resume();
      } catch (_) {}
    }
    if (userAudioBuffer && !userAudioSource) startUserAudioPlayback();

    // Scale to even dimensions within H.264 L3.1 ceiling (<= 921600 px) for universal phone Gallery playback
    let encW = Math.max(2, canvas.width & ~1);
    let encH = Math.max(2, canvas.height & ~1);
    const maxEdge = Math.max(encW, encH);
    if (maxEdge > 1280) {
      const s = 1280 / maxEdge;
      encW = Math.max(2, Math.floor(encW * s) & ~1);
      encH = Math.max(2, Math.floor(encH * s) & ~1);
    }
    if (encW * encH > 921600) {
      const s = Math.sqrt(921600 / (encW * encH));
      encW = Math.max(2, Math.floor(encW * s) & ~1);
      encH = Math.max(2, Math.floor(encH * s) & ~1);
    }

    const ctxSampleRate = audioCtx ? audioCtx.sampleRate : 48000;
    const hasActiveSound = !!(userAudioBuffer || (soundEnabled && settings.fxVolume > 0.01));
    const mrMime = pickRecordingMime();
    const mrIsMp4 = mrMime.indexOf("mp4") !== -1;
    const wcSupport = await probeWebCodecsMp4Config(encW, encH, ctxSampleRate, !hasActiveSound && !mrIsMp4);

    if (wcSupport && audioCtx) {
      const recCanvas = document.createElement("canvas");
      recCanvas.width = encW;
      recCanvas.height = encH;
      const recCtx = recCanvas.getContext("2d");

      const videoSamples = [];
      const audioSamples = [];
      let avcCData = null;

      const aCfg = wcSupport.audioConfig;
      const encSampleRate = aCfg ? aCfg.sampleRate : ctxSampleRate;
      const encChannels = aCfg ? aCfg.numberOfChannels : 2;
      let audioAsc = makeAacAudioSpecificConfig(encSampleRate, encChannels);

      const videoEncoder = new VideoEncoder({
        output: function (chunk, meta) {
          const raw = new Uint8Array(chunk.byteLength);
          chunk.copyTo(raw);
          if (!avcCData && meta && meta.decoderConfig && meta.decoderConfig.description) {
            const d = new Uint8Array(meta.decoderConfig.description);
            if (d.length >= 7 && d[0] === 1) avcCData = d;
          }

          let sampleBytes = raw;
          const isAnnexB =
            raw.length >= 4 &&
            ((raw[0] === 0 && raw[1] === 0 && raw[2] === 0 && raw[3] === 1) ||
              (raw[0] === 0 && raw[1] === 0 && raw[2] === 1));
          if (isAnnexB) {
            const nals = extractAvcNalUnitsAnnexB(raw);
            let sps = null;
            let pps = null;
            const avccChunks = [];
            let avccSize = 0;
            for (let i = 0; i < nals.length; i++) {
              const nal = nals[i];
              const nalType = nal[0] & 0x1f;
              if (nalType === 7) sps = nal;
              else if (nalType === 8) pps = nal;
              else {
                avccChunks.push(nal);
                avccSize += 4 + nal.length;
              }
            }
            if (!avcCData && sps && pps) {
              avcCData = new Uint8Array(11 + sps.length + pps.length);
              avcCData[0] = 1;
              avcCData[1] = sps[1];
              avcCData[2] = sps[2];
              avcCData[3] = sps[3];
              avcCData[4] = 0xff;
              avcCData[5] = 0xe1;
              avcCData[6] = (sps.length >>> 8) & 0xff;
              avcCData[7] = sps.length & 0xff;
              avcCData.set(sps, 8);
              let off = 8 + sps.length;
              avcCData[off++] = 1;
              avcCData[off++] = (pps.length >>> 8) & 0xff;
              avcCData[off++] = pps.length & 0xff;
              avcCData.set(pps, off);
            }
            const out = new Uint8Array(avccSize);
            let o = 0;
            for (let i = 0; i < avccChunks.length; i++) {
              const n = avccChunks[i];
              out[o++] = (n.length >>> 24) & 0xff;
              out[o++] = (n.length >>> 16) & 0xff;
              out[o++] = (n.length >>> 8) & 0xff;
              out[o++] = n.length & 0xff;
              out.set(n, o);
              o += n.length;
            }
            sampleBytes = out;
          }

          if (sampleBytes.length > 0) {
            videoSamples.push({
              data: sampleBytes,
              tsUs: chunk.timestamp,
              durUs: chunk.duration || 0,
              isKey: chunk.type === "key",
              mdatRelOffset: 0,
            });
          }
        },
        error: function () {},
      });
      videoEncoder.configure(wcSupport.videoConfig);

      let audioEncoder = null;
      let scriptNode = null;
      let silentGain = null;

      if (aCfg) {
        audioEncoder = new AudioEncoder({
          output: function (chunk, meta) {
            const raw = new Uint8Array(chunk.byteLength);
            chunk.copyTo(raw);
            if (meta && meta.decoderConfig && meta.decoderConfig.description) {
              const d = new Uint8Array(meta.decoderConfig.description);
              if (d.length >= 2) audioAsc = d;
            }
            if (raw.length > 0) {
              audioSamples.push({
                data: raw,
                tsUs: chunk.timestamp,
                durUs: chunk.duration || 0,
                mdatRelOffset: 0,
              });
            }
          },
          error: function () {},
        });
        audioEncoder.configure(aCfg);

        let capturedSamples = 0;
        scriptNode = audioCtx.createScriptProcessor(2048, 2, 2);
        silentGain = audioCtx.createGain();
        silentGain.gain.value = 0;
        scriptNode.onaudioprocess = function (ev) {
          if (!isRecording || !webCodecsRec || !audioEncoder) return;
          const leftCh = ev.inputBuffer.getChannelData(0);
          const rightCh = ev.inputBuffer.numberOfChannels > 1 ? ev.inputBuffer.getChannelData(1) : leftCh;
          const srcLen = leftCh.length;
          const dstLen =
            encSampleRate === ctxSampleRate
              ? srcLen
              : Math.max(1, Math.round((srcLen * encSampleRate) / ctxSampleRate));
          const planar = new Float32Array(dstLen * encChannels);

          if (encSampleRate === ctxSampleRate) {
            if (encChannels === 1) {
              for (let i = 0; i < srcLen; i++) planar[i] = 0.5 * (leftCh[i] + rightCh[i]);
            } else {
              planar.set(leftCh, 0);
              planar.set(rightCh, dstLen);
            }
          } else {
            const ratio = (srcLen - 1) / Math.max(1, dstLen - 1);
            for (let i = 0; i < dstLen; i++) {
              const pos = i * ratio;
              const i0 = Math.floor(pos);
              const i1 = Math.min(srcLen - 1, i0 + 1);
              const t = pos - i0;
              const l = leftCh[i0] * (1 - t) + leftCh[i1] * t;
              const r = rightCh[i0] * (1 - t) + rightCh[i1] * t;
              if (encChannels === 1) {
                planar[i] = 0.5 * (l + r);
              } else {
                planar[i] = l;
                planar[dstLen + i] = r;
              }
            }
          }

          const tsUs = Math.round((capturedSamples * 1000000) / encSampleRate);
          capturedSamples += dstLen;
          try {
            const ad = new AudioData({
              format: "f32-planar",
              sampleRate: encSampleRate,
              numberOfChannels: encChannels,
              numberOfFrames: dstLen,
              timestamp: tsUs,
              data: planar,
            });
            audioEncoder.encode(ad);
            ad.close();
          } catch (_) {}
        };
        masterComp.connect(scriptNode);
        scriptNode.connect(silentGain);
        silentGain.connect(audioCtx.destination);
      }

      webCodecsRec = {
        encW: encW,
        encH: encH,
        sampleRate: encSampleRate,
        channels: encChannels,
        recCanvas: recCanvas,
        recCtx: recCtx,
        videoEncoder: videoEncoder,
        audioEncoder: audioEncoder,
        scriptNode: scriptNode,
        silentGain: silentGain,
        videoSamples: videoSamples,
        audioSamples: audioSamples,
        getAvcC: function () {
          return avcCData;
        },
        getAudioAsc: function () {
          return audioAsc;
        },
        frameCount: 0,
        lastFrameUs: 0,
        lastKeyUs: 0,
      };
    } else if (!startMediaRecorderFallback()) {
      return;
    }

    if (fullLoop) {
      settings.playMode = "loop";
      syncPlaybackButtons();
      showTime = 0;
      recordAutoStopAtEnd = true;
    } else {
      recordAutoStopAtEnd = false;
    }

    studioEl.classList.add("hidden");
    btnStudio.classList.remove("active");

    isRecording = true;
    recordStartMs = performance.now();
    recTimeEl.textContent = "REC 00:00";
    updateRecordingUI();
    if (webCodecsRec) captureRecordedVideoFrame(recordStartMs);
  }

  async function stopRecording() {
    if (!isRecording) return;
    isRecording = false;
    recordAutoStopAtEnd = false;

    if (webCodecsRec) {
      const rec = webCodecsRec;
      webCodecsRec = null;
      isFinalizingRecording = true;
      updateRecordingUI();

      try {
        if (rec.scriptNode) {
          try {
            masterComp.disconnect(rec.scriptNode);
          } catch (_) {}
          try {
            rec.scriptNode.disconnect();
            rec.silentGain.disconnect();
          } catch (_) {}
          rec.scriptNode.onaudioprocess = null;
        }

        const flushes = [rec.videoEncoder.flush().catch(function () {})];
        if (rec.audioEncoder) flushes.push(rec.audioEncoder.flush().catch(function () {}));
        await Promise.all(flushes);

        try {
          rec.videoEncoder.close();
          if (rec.audioEncoder) rec.audioEncoder.close();
        } catch (_) {}

        const avcC = rec.getAvcC();
        if (avcC && rec.videoSamples.length > 0) {
          const mp4Blob = buildFastStartMp4(
            rec.encW,
            rec.encH,
            avcC,
            rec.videoSamples,
            rec.sampleRate,
            rec.channels,
            rec.getAudioAsc(),
            rec.audioSamples
          );
          await triggerBlobDownload(mp4Blob, buildDownloadFilename("mp4"));
        }
      } finally {
        isFinalizingRecording = false;
        updateRecordingUI();
      }
      return;
    }

    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
    updateRecordingUI();
  }

  function saveCompleteView() {
    if (!showData) return;

    const savedRockets = rockets;
    const savedSparks = sparks;
    const savedFlashes = flashes;

    rockets = [];
    sparks = [];
    flashes = [];

    const box = showData.exclusionBox;
    const cx = W * 0.5;
    const cy = Math.min(horizon * 0.45, (box.y0 + box.y1) * 0.5);
    const rx = Math.max(W * 0.28, (box.x1 - box.x0) * 0.62);
    const ry = Math.max(H * 0.24, (box.y1 - box.y0) * 0.5);

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 - Math.PI * 0.12;
      let bx = clamp(cx + Math.cos(ang) * rx, W * 0.06, W * 0.94);
      let by = clamp(cy + Math.sin(ang) * ry, horizon * 0.08, horizon * 0.78);
      if (bx >= box.x0 && bx <= box.x1 && by >= box.y0 && by <= box.y1) {
        bx = bx < cx ? Math.max(W * 0.06, box.x0 - W * 0.05) : Math.min(W * 0.94, box.x1 + W * 0.05);
      }
      spawnBurst(bx, by, true, { isRing: i % 3 === 0, isWillow: i === 1 || i === 4 }, false);
    }

    const simDt = 0.025;
    const gravity = H * 0.09;
    for (let s = 0; s < 22; s++) {
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spk = sparks[i];
        spk.age += simDt;
        const damp = Math.exp(-spk.drag * simDt);
        spk.vx *= damp;
        spk.vy = spk.vy * damp + gravity * simDt;
        spk.x += spk.vx * simDt;
        spk.y += spk.vy * simDt;
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        flashes[i].age += simDt;
      }
    }

    const snapCanvas = document.createElement("canvas");
    snapCanvas.width = canvas.width;
    snapCanvas.height = canvas.height;
    const snapCtx = snapCanvas.getContext("2d");
    renderShowFrame(snapCtx, 14.0, 14.0, true, rockets, sparks, flashes);

    rockets = savedRockets;
    sparks = savedSparks;
    flashes = savedFlashes;

    const filename = buildDownloadFilename("png");
    if (typeof snapCanvas.toBlob === "function") {
      snapCanvas.toBlob(function (pngBlob) {
        if (pngBlob) {
          triggerBlobDownload(pngBlob, filename);
        } else {
          clickDownloadHref(snapCanvas.toDataURL("image/png"), filename);
        }
      }, "image/png");
    } else {
      clickDownloadHref(snapCanvas.toDataURL("image/png"), filename);
    }
  }

  // ---------------------------------------------------------------------------
  // 12. LIFECYCLE, PHOTO LOADING & RESIZE
  // ---------------------------------------------------------------------------
  function reanalyzeAndRebuild() {
    if (!currentImg) return;
    photoModel = analyzePhoto(currentImg);
    showData = buildDroneShow(photoModel, currentName);
  }

  function scheduleReanalyze() {
    if (rebuildDebounceTimer) clearTimeout(rebuildDebounceTimer);
    rebuildDebounceTimer = setTimeout(function () {
      reanalyzeAndRebuild();
    }, 35);
  }

  function rebuildShow(restartTimeline) {
    if (!photoModel) return;
    showData = buildDroneShow(photoModel, currentName);
    if (restartTimeline) {
      showTime = 0;
      totalTime = 0;
    }
  }

  function resetPortraitEditsToAuto() {
    settings.bgRemove = false;
    settings.zoom = 1.0;
    settings.panX = 0;
    settings.panY = 0;
    settings.brightness = 1.0;
    settings.contrast = 1.0;
    syncSettingControls();
  }

  function loadPhotoFromSrc(src) {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) img.crossOrigin = "anonymous";
    img.onload = function () {
      currentImg = img;
      // Auto-reset manual adjustments so every newly uploaded photo auto-calibrates cleanly
      resetPortraitEditsToAuto();
      photoModel = analyzePhoto(img);
      welcomeEl.classList.add("hidden");
      controlsEl.classList.remove("hidden");
      controlsEl.classList.remove("idle");
      rebuildShow(true);
    };
    img.onerror = function () {
      showWelcomeScreen();
    };
    img.src = src;
  }

  function loadPhotoFromFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      if (ev.target && typeof ev.target.result === "string") {
        if (!welcomeEl.classList.contains("hidden")) {
          setShowName(welcomeNameInput.value);
        }
        loadPhotoFromSrc(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function showWelcomeScreen() {
    currentImg = null;
    photoModel = null;
    showData = null;
    welcomeEl.classList.remove("hidden");
    controlsEl.classList.add("hidden");
    studioEl.classList.add("hidden");
    syncNameInputs();
  }

  function handleResize() {
    W = Math.max(1, window.innerWidth);
    H = Math.max(1, window.innerHeight);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    buildSkyline();
    if (photoModel) rebuildShow(false);
  }

  // ---------------------------------------------------------------------------
  // 13. UI CONTROLS, STUDIO PANEL & KEYBOARD SHORTCUTS
  // ---------------------------------------------------------------------------
  function resetIdleTimer() {
    // Bottom panel stays always visible as requested
    controlsEl.classList.remove("idle");
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  }

  function openNameDialog() {
    nameInput.value = currentName;
    nameModal.classList.remove("hidden");
    nameInput.focus();
    nameInput.select();
    resetIdleTimer();
  }

  function closeNameDialog() {
    nameModal.classList.add("hidden");
    resetIdleTimer();
  }

  function toggleStudio(forceOpen) {
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : studioEl.classList.contains("hidden");
    studioEl.classList.toggle("hidden", !shouldOpen);
    btnStudio.classList.toggle("active", shouldOpen);
    if (shouldOpen && exportToastEl) exportToastEl.classList.add("hidden");
    resetIdleTimer();
  }

  function syncPlaybackButtons() {
    const btns = document.querySelectorAll("#playback-options .seg-btn");
    btns.forEach(function (b) {
      b.classList.toggle("active", b.dataset.playmode === settings.playMode);
    });
  }

  function syncSettingControls() {
    optBgRemove.checked = settings.bgRemove;
    optZoom.value = settings.zoom;
    valZoom.textContent = settings.zoom.toFixed(2) + "x";
    optPanX.value = settings.panX;
    valPanX.textContent = settings.panX + "%";
    optPanY.value = settings.panY;
    valPanY.textContent = settings.panY + "%";
    optBright.value = Math.round(settings.brightness * 100);
    valBright.textContent = Math.round(settings.brightness * 100) + "%";
    optContrast.value = Math.round(settings.contrast * 100);
    valContrast.textContent = Math.round(settings.contrast * 100) + "%";
    optDensity.value = Math.round(settings.density * 100);
    valDensity.textContent = Math.round(settings.density * 100) + "%";
    optDotSize.value = Math.round(settings.dotSize * 100);
    valDotSize.textContent = Math.round(settings.dotSize * 100) + "%";
    optSharp.value = Math.round(settings.sharpness * 100);
    valSharp.textContent = Math.round(settings.sharpness * 100) + "%";
  }

  function syncSoundSliders() {
    optMusicVol.value = Math.round(settings.musicVolume * 100);
    valMusicVol.textContent = Math.round(settings.musicVolume * 100) + "%";
    optFxVol.value = Math.round(settings.fxVolume * 100);
    valFxVol.textContent = Math.round(settings.fxVolume * 100) + "%";
    optFxBass.value = Math.round(settings.fxBass * 100);
    valFxBass.textContent = Math.round(settings.fxBass * 100) + "%";
    optFxCrackle.value = Math.round(settings.fxCrackle * 100);
    valFxCrackle.textContent = Math.round(settings.fxCrackle * 100) + "%";
    optFxWhistle.value = Math.round(settings.fxWhistle * 100);
    valFxWhistle.textContent = Math.round(settings.fxWhistle * 100) + "%";
    if (fxMasterGain && audioCtx) {
      fxMasterGain.gain.setTargetAtTime(settings.fxVolume, audioCtx.currentTime, 0.02);
    }
    if (musicGain && audioCtx) {
      musicGain.gain.setTargetAtTime(settings.musicVolume, audioCtx.currentTime, 0.02);
    }
  }

  // Studio tabs
  document.querySelectorAll(".studio-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      const target = tab.dataset.tab;
      document.querySelectorAll(".studio-tab").forEach(function (t) {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll(".tab-panel").forEach(function (panel) {
        panel.classList.toggle("active", panel.dataset.panel === target);
      });
    });
  });

  // Drone style buttons
  document.querySelectorAll("#style-options .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      settings.style = btn.dataset.style;
      document.querySelectorAll("#style-options .seg-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      rebuildShow(false);
    });
  });

  // Reveal animation buttons
  document.querySelectorAll("#reveal-options .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      settings.revealStyle = btn.dataset.reveal;
      document.querySelectorAll("#reveal-options .seg-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      if (showData) applyRevealFormation(showData, settings.revealStyle);
      settings.playMode = "loop";
      syncPlaybackButtons();
      showTime = 1.4;
    });
  });

  // Playback mode buttons
  document.querySelectorAll("#playback-options .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const mode = btn.dataset.playmode;
      if (mode === "reveal") {
        settings.playMode = "loop";
        showTime = 1.4;
      } else if (mode === "hold") {
        settings.playMode = "hold";
        showTime = 14.0;
      } else {
        settings.playMode = "loop";
      }
      syncPlaybackButtons();
    });
  });

  // Firecracker sound presets
  const FX_PRESETS = {
    classic: { vol: 0.7, bass: 1.0, crackle: 1.0, whistle: 1.0 },
    bass: { vol: 0.85, bass: 1.55, crackle: 0.6, whistle: 0.5 },
    crackle: { vol: 0.78, bass: 0.75, crackle: 1.6, whistle: 0.85 },
    whistle: { vol: 0.75, bass: 0.7, crackle: 0.8, whistle: 1.6 },
    soft: { vol: 0.42, bass: 0.65, crackle: 0.55, whistle: 0.4 },
    mute: { vol: 0.0, bass: 1.0, crackle: 1.0, whistle: 1.0 },
  };

  document.querySelectorAll("#fx-sound-presets .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const presetKey = btn.dataset.fxpreset;
      const p = FX_PRESETS[presetKey];
      if (!p) return;
      settings.fxPreset = presetKey;
      settings.fxVolume = p.vol;
      settings.fxBass = p.bass;
      settings.fxCrackle = p.crackle;
      settings.fxWhistle = p.whistle;
      document.querySelectorAll("#fx-sound-presets .seg-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      syncSoundSliders();
      if (presetKey !== "mute") {
        enableSound();
        launchRocket(false, true);
      }
    });
  });

  document.querySelectorAll("#fx-rate-options .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      settings.fxRate = btn.dataset.fxrate;
      document.querySelectorAll("#fx-rate-options .seg-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
    });
  });

  // Photo & Drone live edit bindings
  studioNameInput.addEventListener("input", function () {
    setShowName(studioNameInput.value);
  });

  optBgRemove.addEventListener("change", function () {
    settings.bgRemove = optBgRemove.checked;
    scheduleReanalyze();
  });

  optZoom.addEventListener("input", function () {
    settings.zoom = parseFloat(optZoom.value);
    valZoom.textContent = settings.zoom.toFixed(2) + "x";
    scheduleReanalyze();
  });

  optPanX.addEventListener("input", function () {
    settings.panX = parseInt(optPanX.value, 10);
    valPanX.textContent = settings.panX + "%";
    scheduleReanalyze();
  });

  optPanY.addEventListener("input", function () {
    settings.panY = parseInt(optPanY.value, 10);
    valPanY.textContent = settings.panY + "%";
    scheduleReanalyze();
  });

  optBright.addEventListener("input", function () {
    settings.brightness = parseFloat(optBright.value) / 100;
    valBright.textContent = Math.round(settings.brightness * 100) + "%";
    scheduleReanalyze();
  });

  optContrast.addEventListener("input", function () {
    settings.contrast = parseFloat(optContrast.value) / 100;
    valContrast.textContent = Math.round(settings.contrast * 100) + "%";
    scheduleReanalyze();
  });

  optDensity.addEventListener("input", function () {
    settings.density = parseFloat(optDensity.value) / 100;
    valDensity.textContent = Math.round(settings.density * 100) + "%";
    rebuildShow(false);
  });

  optDotSize.addEventListener("input", function () {
    settings.dotSize = parseFloat(optDotSize.value) / 100;
    valDotSize.textContent = Math.round(settings.dotSize * 100) + "%";
    rebuildShow(false);
  });

  optSharp.addEventListener("input", function () {
    settings.sharpness = parseFloat(optSharp.value) / 100;
    valSharp.textContent = Math.round(settings.sharpness * 100) + "%";
    rebuildShow(false);
  });

  btnResetPortrait.addEventListener("click", function () {
    settings.bgRemove = false;
    settings.zoom = 1.0;
    settings.panX = 0;
    settings.panY = 0;
    settings.brightness = 1.0;
    settings.contrast = 1.0;
    settings.density = 1.0;
    settings.dotSize = 1.0;
    settings.sharpness = 1.0;
    syncSettingControls();
    reanalyzeAndRebuild();
  });

  // Audio sliders & controls
  optMusicVol.addEventListener("input", function () {
    settings.musicVolume = parseFloat(optMusicVol.value) / 100;
    syncSoundSliders();
  });
  optFxVol.addEventListener("input", function () {
    settings.fxVolume = parseFloat(optFxVol.value) / 100;
    syncSoundSliders();
  });
  optFxBass.addEventListener("input", function () {
    settings.fxBass = parseFloat(optFxBass.value) / 100;
    syncSoundSliders();
  });
  optFxCrackle.addEventListener("input", function () {
    settings.fxCrackle = parseFloat(optFxCrackle.value) / 100;
    syncSoundSliders();
  });
  optFxWhistle.addEventListener("input", function () {
    settings.fxWhistle = parseFloat(optFxWhistle.value) / 100;
    syncSoundSliders();
  });

  btnTestBoom.addEventListener("click", function () {
    enableSound();
    launchRocket(false, true);
    setTimeout(function () {
      spawnBurst(W * 0.2 + Math.random() * W * 0.6, horizon * 0.25, false, null, true);
    }, 350);
  });

  // Main buttons
  btnPhoto.addEventListener("click", function () {
    resumeDesiredSoundOnGesture();
    fileInput.click();
  });
  btnChangePhotoPanel.addEventListener("click", function () {
    fileInput.click();
  });
  welcomeChooseBtn.addEventListener("click", function () {
    resumeDesiredSoundOnGesture();
    fileInput.click();
  });
  welcomeAudioBtn.addEventListener("click", function () {
    audioInput.click();
  });
  btnChooseAudio.addEventListener("click", function () {
    audioInput.click();
  });
  btnClearAudio.addEventListener("click", clearAudioFile);

  fileInput.addEventListener("change", function () {
    if (fileInput.files && fileInput.files[0]) {
      loadPhotoFromFile(fileInput.files[0]);
      fileInput.value = "";
    }
  });
  audioInput.addEventListener("change", function () {
    if (audioInput.files && audioInput.files[0]) {
      loadAudioFile(audioInput.files[0]);
      audioInput.value = "";
    }
  });

  btnName.addEventListener("click", function () {
    resumeDesiredSoundOnGesture();
    openNameDialog();
  });
  nameForm.addEventListener("submit", function (e) {
    e.preventDefault();
    setShowName(nameInput.value);
    closeNameDialog();
  });
  nameCancelBtn.addEventListener("click", closeNameDialog);
  nameModal.addEventListener("click", function (e) {
    if (e.target === nameModal) closeNameDialog();
  });

  btnReplay.addEventListener("click", function () {
    resumeDesiredSoundOnGesture();
    settings.playMode = "loop";
    syncPlaybackButtons();
    showTime = 0;
    resetIdleTimer();
  });

  btnRecord.addEventListener("click", function () {
    startRecording(false);
  });
  recBadge.addEventListener("click", stopRecording);
  btnRecManual.addEventListener("click", function () {
    startRecording(false);
  });
  btnRecFull.addEventListener("click", function () {
    startRecording(true);
  });

  btnStudio.addEventListener("click", function () {
    resumeDesiredSoundOnGesture();
    toggleStudio();
  });
  studioCloseBtn.addEventListener("click", function () {
    toggleStudio(false);
  });

  btnSave.addEventListener("click", function () {
    resumeDesiredSoundOnGesture();
    saveCompleteView();
    resetIdleTimer();
  });
  btnSavePngPanel.addEventListener("click", saveCompleteView);

  if (exportToastClose) {
    exportToastClose.addEventListener("click", function () {
      exportToastEl.classList.add("hidden");
    });
  }
  if (btnExportSave) {
    btnExportSave.addEventListener("click", function () {
      saveExportManually(activeToastExport || lastVideoExport);
    });
  }
  if (btnExportShare) {
    btnExportShare.addEventListener("click", function () {
      shareExportManually(activeToastExport || lastVideoExport);
    });
  }
  if (btnExportCopy) {
    btnExportCopy.addEventListener("click", function () {
      copyExportLink(activeToastExport || lastVideoExport);
    });
  }
  if (btnLastDownload) {
    btnLastDownload.addEventListener("click", function () {
      saveExportManually(lastVideoExport);
    });
  }
  if (btnLastShare) {
    btnLastShare.addEventListener("click", function () {
      shareExportManually(lastVideoExport);
    });
  }

  btnSound.addEventListener("click", function () {
    toggleSound();
    resetIdleTimer();
  });

  canvas.addEventListener("click", function () {
    resumeDesiredSoundOnGesture();
    resetIdleTimer();
    if (showData && settings.playMode === "loop") {
      showTime = 4.8;
    }
  });

  window.addEventListener("mousemove", resetIdleTimer, { passive: true });
  window.addEventListener("touchstart", resetIdleTimer, { passive: true });
  window.addEventListener("pointerdown", resumeDesiredSoundOnGesture, { passive: true });

  let dragDepth = 0;
  window.addEventListener("dragenter", function (e) {
    e.preventDefault();
    dragDepth++;
    document.body.classList.add("drag-over");
  });
  window.addEventListener("dragover", function (e) {
    e.preventDefault();
  });
  window.addEventListener("dragleave", function (e) {
    e.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) document.body.classList.remove("drag-over");
  });
  window.addEventListener("drop", function (e) {
    e.preventDefault();
    dragDepth = 0;
    document.body.classList.remove("drag-over");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      const f = e.dataTransfer.files[0];
      if (f.type.startsWith("audio/")) loadAudioFile(f);
      else loadPhotoFromFile(f);
    }
  });

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!nameModal.classList.contains("hidden")) closeNameDialog();
      else if (!studioEl.classList.contains("hidden")) toggleStudio(false);
      return;
    }
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || !nameModal.classList.contains("hidden")) return;
    const k = e.key.toLowerCase();
    if (k === "u") {
      e.preventDefault();
      fileInput.click();
    } else if (k === "n") {
      e.preventDefault();
      openNameDialog();
    } else if (k === "r") {
      e.preventDefault();
      settings.playMode = "loop";
      syncPlaybackButtons();
      showTime = 0;
    } else if (k === "v") {
      e.preventDefault();
      startRecording(false);
    } else if (k === "e") {
      e.preventDefault();
      if (showData) toggleStudio();
    } else if (k === "s") {
      e.preventDefault();
      saveCompleteView();
    } else if (k === "m") {
      e.preventDefault();
      toggleSound();
    }
  });

  window.addEventListener("resize", handleResize);

  // ---------------------------------------------------------------------------
  // 14. MAIN LOOP
  // ---------------------------------------------------------------------------
  function frame(nowMs) {
    const dt = Math.min(0.05, Math.max(0, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    if (showData) {
      totalTime += dt;
      if (settings.playMode === "hold") {
        showTime = 14.0;
      } else {
        const nextTime = (showTime + dt) % LOOP_DURATION;
        if (isRecording && recordAutoStopAtEnd && nextTime < showTime) {
          showTime = 26.95;
          renderShowFrame(ctx, showTime, totalTime, false, rockets, sparks, flashes);
          stopRecording();
        } else {
          showTime = nextTime;
        }
      }
    }

    if (isRecording) {
      recTimeEl.textContent = "REC " + formatTimer((nowMs - recordStartMs) / 1000);
    }

    const isPortraitHeld = showData ? showTime >= 6.0 && showTime <= 20.0 : false;
    stepFireworks(dt, isPortraitHeld);
    renderShowFrame(ctx, showTime, totalTime, false, rockets, sparks, flashes);
    if (isRecording && webCodecsRec) captureRecordedVideoFrame(nowMs);

    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------------------
  // 15. OFFLINE INDICATOR
  // ---------------------------------------------------------------------------
  function updateOfflineIndicator() {
    if (!offlinePill) return;
    offlinePill.classList.toggle("hidden", navigator.onLine !== false);
  }
  window.addEventListener("online", updateOfflineIndicator);
  window.addEventListener("offline", updateOfflineIndicator);

  // ---------------------------------------------------------------------------
  // 16. INIT
  // ---------------------------------------------------------------------------
  syncNameInputs();
  syncSettingControls();
  syncSoundSliders();
  updateSoundIcon();
  updateRecordingUI();
  updateOfflineIndicator();
  handleResize();

  const queryPhoto = urlParams.get("photo");
  if (queryPhoto) {
    loadPhotoFromSrc(queryPhoto);
  } else if (typeof window.PHOTO_SRC === "string" && window.PHOTO_SRC.length > 0) {
    loadPhotoFromSrc(window.PHOTO_SRC);
  } else {
    showWelcomeScreen();
  }

  requestAnimationFrame(frame);
})();
