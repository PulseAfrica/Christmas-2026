
const canvas = document.getElementById("christmasCanvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

const status = document.getElementById("status");

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const soundBtn = document.getElementById("soundBtn");
const recordBtn = document.getElementById("recordBtn");
const downloadLink = document.getElementById("downloadLink");

let running = true;
let elapsed = 0;
let lastTime = 0;
let animationId;

let audioContext;
let masterGain;
let audioDestination;
let soundEnabled = false;

let recording = false;
let recorder;
let chunks = [];

const duration = 25;

// Génération des étoiles
const stars = Array.from({ length: 140 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H * 0.75,
  radius: Math.random() * 3 + 1,
  phase: Math.random() * Math.PI * 2
}));

// Génération des flocons
const snowflakes = Array.from({ length: 180 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  radius: Math.random() * 4 + 1,
  speed: Math.random() * 2 + 1,
  drift: Math.random() * 1.5
}));

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function drawBackground(t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);

  sky.addColorStop(0, "#050817");
  sky.addColorStop(0.55, "#101b34");
  sky.addColorStop(1, "#1a2030");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Lune
  ctx.save();
  ctx.shadowColor = "#fff2cc";
  ctx.shadowBlur = 60;

  ctx.fillStyle = "#fff1cf";
  ctx.beginPath();
  ctx.arc(810, 360, 85, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Étoiles scintillantes
  stars.forEach(star => {
    const opacity =
      0.3 + Math.abs(Math.sin(t * 1.5 + star.phase)) * 0.7;

    ctx.fillStyle = `rgba(255,245,215,${opacity})`;

    ctx.beginPath();
    ctx.arc(
      star.x,
      star.y,
      star.radius,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });

  // Montagnes enneigées
  ctx.fillStyle = "#101a2a";
  ctx.beginPath();
  ctx.moveTo(0, 1150);
  ctx.lineTo(250, 850);
  ctx.lineTo(500, 1160);
  ctx.lineTo(780, 890);
  ctx.lineTo(1080, 1170);
  ctx.lineTo(1080, H);
  ctx.lineTo(0, H);
  ctx.fill();

  // Sol
  ctx.fillStyle = "#d9e4ed";
  ctx.beginPath();
  ctx.moveTo(0, 1450);
  ctx.quadraticCurveTo(500, 1370, 1080, 1460);
  ctx.lineTo(1080, H);
  ctx.lineTo(0, H);
  ctx.fill();
}

function drawTree(t) {
  const cx = 540;
  const base = 1510;
  const scale = easeOut(Math.min(t / 3, 1));

  ctx.save();
  ctx.translate(cx, base);
  ctx.scale(scale, scale);

  // Tronc
  ctx.fillStyle = "#684329";
  ctx.fillRect(-42, -100, 84, 150);

  const levels = [
    { y: -760, width: 160 },
    { y: -580, width: 240 },
    { y: -380, width: 320 },
    { y: -160, width: 400 }
  ];

  // Branches
  levels.forEach(level => {
    ctx.fillStyle = "#0b493b";
    ctx.strokeStyle = "#17634d";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.moveTo(0, level.y - 180);
    ctx.lineTo(-level.width, level.y + 130);
    ctx.lineTo(level.width, level.y + 130);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();
  });

  // Lumières du sapin
  for (let i = 0; i < 65; i++) {
    const y = -720 + i * 9;
    const width = (y + 760) * 0.58;
    const x = Math.sin(i * 1.8) * width * 0.8;

    const glow = Math.sin(t * 4 + i) > 0;

    ctx.save();
    ctx.shadowBlur = glow ? 25 : 8;
    ctx.shadowColor = i % 2 ? "#ffdc83" : "#70e5ff";

    ctx.fillStyle = i % 2 ? "#ffd66d" : "#80dcff";

    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Boules décoratives
  const ornaments = [
    [-100, -500], [110, -480],
    [-180, -300], [180, -270],
    [-260, -100], [240, -130],
    [0, -650], [-70, -180]
  ];

  ornaments.forEach((p, i) => {
    ctx.fillStyle = i % 2 ? "#c92e38" : "#e8c36f";
    ctx.beginPath();
    ctx.arc(p[0], p[1], 17, 0, Math.PI * 2);
    ctx.fill();
  });

  // Étoile au sommet
  ctx.save();
  ctx.translate(0, -800);
  ctx.rotate(t * 0.15);
  ctx.shadowColor = "#ffe8a1";
  ctx.shadowBlur = 45;
  ctx.fillStyle = "#ffe9a9";

  ctx.beginPath();

  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 24 : 60;
    const angle = i * Math.PI / 5 - Math.PI / 2;

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawGifts(t) {
  const gifts = [
    { x: 230, y: 1510, w: 170, h: 130, c: "#b51f35" },
    { x: 670, y: 1480, w: 190, h: 160, c: "#d4aa54" },
    { x: 430, y: 1550, w: 140, h: 110, c: "#245b50" }
  ];

  gifts.forEach((gift, i) => {
    const bounce = Math.sin(t * 2 + i) * 4;

    ctx.save();
    ctx.translate(0, bounce);

    ctx.fillStyle = gift.c;
    ctx.fillRect(gift.x, gift.y, gift.w, gift.h);

    ctx.fillStyle = "#f1d48b";
    ctx.fillRect(
      gift.x + gift.w / 2 - 10,
      gift.y,
      20,
      gift.h
    );

    ctx.fillRect(
      gift.x,
      gift.y + 25,
      gift.w,
      13
    );

    ctx.strokeStyle = "#f1d48b";
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.ellipse(
      gift.x + gift.w / 2 - 18,
      gift.y - 8,
      20, 14, -0.5, 0, Math.PI * 2
    );
    ctx.ellipse(
      gift.x + gift.w / 2 + 18,
      gift.y - 8,
      20, 14, 0.5, 0, Math.PI * 2
    );
    ctx.stroke();

    ctx.restore();
  });
}

function drawSnow(t) {
  snowflakes.forEach(flake => {
    flake.y += flake.speed;
    flake.x += Math.sin(t + flake.y * 0.01) * flake.drift;

    if (flake.y > H) {
      flake.y = -10;
      flake.x = Math.random() * W;
    }

    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.beginPath();
    ctx.arc(
      flake.x,
      flake.y,
      flake.radius,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });
}

// Petite animation de traîneau
function drawSanta(t) {
  if (t < 8) return;

  const progress = Math.min((t - 8) / 10, 1);
  const x = -200 + progress * 1450;
  const y = 540 + Math.sin(t * 2) * 25;

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = "#d8d8d8";
  ctx.beginPath();
  ctx.ellipse(-100, -35, 75, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#c92836";
  ctx.fillRect(-80, -15, 125, 30);

  ctx.fillStyle = "#f5d48b";
  ctx.fillRect(-90, 12, 150, 7);

  ctx.restore();
}

function draw(t) {
  ctx.clearRect(0, 0, W, H);

  drawBackground(t);
  drawTree(t);
  drawGifts(t);
  drawSanta(t);
  drawSnow(t);

  // Flash cinématique au début
  if (t < 1) {
    ctx.fillStyle = `rgba(255,245,220,${(1 - t) * 0.3})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// Animation principale
function animate(timestamp) {
  if (!running) return;

  if (!lastTime) lastTime = timestamp;

  const delta = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  elapsed += delta;

  draw(elapsed);

  if (elapsed >= duration && recording) {
    stopRecording();
  }

  animationId = requestAnimationFrame(animate);
}

// Lecture et pause
playBtn.addEventListener("click", () => {
  if (running) return;

  running = true;
  lastTime = 0;
  animationId = requestAnimationFrame(animate);

  status.textContent = "Le film est en lecture 🎬";
});

pauseBtn.addEventListener("click", () => {
  running = false;
  cancelAnimationFrame(animationId);
  status.textContent = "Film en pause";
});

// Musique originale créée avec Web Audio
async function enableSound() {
  if (soundEnabled) return;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    status.textContent = "Audio non disponible";
    return;
  }

  audioContext = new AudioContextClass();
  await audioContext.resume();

  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.12;

  audioDestination = audioContext.createMediaStreamDestination();

  masterGain.connect(audioContext.destination);
  masterGain.connect(audioDestination);

  soundEnabled = true;
  soundBtn.textContent = "♫ Son activé";

  const notes = [
    [523.25, 0],
    [659.25, 0.5],
    [783.99, 1],
    [659.25, 1.5],
    [698.46, 2],
    [783.99, 2.5],
    [880, 3],
    [783.99, 3.5]
  ];

  function playMelody() {
    if (!soundEnabled) return;

    const now = audioContext.currentTime;

    notes.forEach(([frequency, delay]) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(
        0.35, now + delay + 0.03
      );
      gain.gain.exponentialRampToValueAtTime(
        0.001, now + delay + 0.45
      );

      oscillator.connect(gain);
      gain.connect(masterGain);

      oscillator.start(now + delay);
      oscillator.stop(now + delay + 0.5);
    });
  }

  playMelody();

  window.melodyInterval = setInterval(playMelody, 4000);
}

soundBtn.addEventListener("click", enableSound);

// Enregistrement de la vidéo
function getSupportedMimeType() {
  const types = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm"
  ];

  return types.find(type =>
    MediaRecorder.isTypeSupported(type)
  );
}

recordBtn.addEventListener("click", async () => {
  if (!canvas.captureStream || !window.MediaRecorder) {
    status.textContent =
      "Enregistrement non compatible avec ce navigateur.";
    return;
  }

  if (recording) return;

  if (audioContext && audioContext.state === "suspended") {
    await audioContext.resume();
  }

  if (elapsed >= duration) {
    elapsed = 0;
  }

  if (!running) {
    running = true;
    lastTime = 0;
    animationId = requestAnimationFrame(animate);
  }

  const videoStream = canvas.captureStream(30);

  if (audioDestination) {
    audioDestination.stream.getAudioTracks().forEach(track => {
      videoStream.addTrack(track);
    });
  }

  const mimeType = getSupportedMimeType();

  if (!mimeType) {
    status.textContent = "Format vidéo non supporté.";
    return;
  }

  chunks = [];

  recorder = new MediaRecorder(videoStream, {
    mimeType: mimeType
  });

  recorder.ondataavailable = event => {
    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.onstop = () => {
    const blob = new Blob(chunks, {
      type: mimeType
    });

    const url = URL.createObjectURL(blob);

    downloadLink.href = url;
    downloadLink.download = "Merry-Christmas-2026.webm";
    downloadLink.hidden = false;

    status.textContent = "Vidéo terminée ! 🎄";

    recordBtn.textContent = "● Enregistrer à nouveau";
    recordBtn.disabled = false;
    recording = false;

    videoStream.getTracks().forEach(track => track.stop());
  };

  recording = true;

  recordBtn.disabled = true;
  recordBtn.textContent = "Enregistrement...";
  downloadLink.hidden = true;

  recorder.start();

  status.textContent = "Enregistrement du film... 🎬";
});

function stopRecording() {
  if (recording && recorder && recorder.state === "recording") {
    recorder.stop();
  }
}

// Démarrage initial
draw(0);
animationId = requestAnimationFrame(animate);
