const video = document.getElementById('webcam');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const feedPill = document.getElementById('feedPill');
const cameraCard = document.getElementById('cameraCard');
const consoleBox = document.getElementById('consoleBox');

const objectCount = document.getElementById('objectCount');
const closestTarget = document.getElementById('closestTarget');
const inferenceTime = document.getElementById('inferenceTime');

let model = null;
let isDetecting = false;
let lastSpokenTime = 0;
const AUDIO_INTERVAL = 2600;

const REAL_HEIGHTS = {
  person: 1.7, chair: 0.9, 'cell phone': 0.15, laptop: 0.25,
  bottle: 0.25, cup: 0.12, tv: 0.6, remote: 0.18, book: 0.22, default: 0.5
};
const FOCAL_LENGTH = 520;

function appendLog(msg, type = 'sys') {
  if (!consoleBox) return;
  const p = document.createElement('p');
  p.className = `log-line ${type}`;
  p.innerText = `> ${msg}`;
  consoleBox.prepend(p);
}

function openStudioView() {
  document.getElementById('heroSection').classList.add('hidden');
  document.getElementById('studioSection').classList.remove('hidden');
  speakText("Studio activated. Say start camera or click start camera.");
  appendLog("Studio HUD Workspace Active.", "sys");
}

function openHomeView() {
  stopCamera();
  document.getElementById('studioSection').classList.add('hidden');
  document.getElementById('heroSection').classList.remove('hidden');
  appendLog("Returned to Home Screen.", "sys");
}

async function initEngine() {
  try {
    model = await cocoSsd.load();
    statusDot.className = 'dot green';
    statusText.innerText = 'AI Model: Ready';
    appendLog("TensorFlow.js COCO-SSD Model Loaded.", "sys");

    setupVoiceCommands({
      onStart: () => { openStudioView(); startCamera(); },
      onStop: () => { stopCamera(); },
      onSOS: () => { triggerEmergencySOS(); },
      onHome: () => { openHomeView(); }
    });
  } catch (err) {
    statusText.innerText = 'AI Model Error';
    appendLog("Model Load Failure: " + err.message, "err");
  }
}

async function startCamera() {
  if (!model) { alert("AI Model is loading. Please wait..."); return; }
  if (isDetecting) return;

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: 640, height: 480 }
    });

    video.srcObject = stream;
    video.onloadedmetadata = () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      isDetecting = true;

      feedPill.innerText = "STREAM LIVE";
      feedPill.className = "feed-pill active";
      cameraCard.classList.add('active');

      appendLog("Camera Hardware Stream Active.", "sys");
      speakText("Camera activated.");
      renderFrame();
    };
  } catch (err) {
    appendLog("Camera Permission Error: " + err.message, "err");
    speakText("Camera access denied.");
  }
}

function stopCamera() {
  if (!isDetecting) return;
  isDetecting = false;

  if (video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  feedPill.innerText = "STREAM OFFLINE";
  feedPill.className = "feed-pill";
  cameraCard.classList.remove('active');

  objectCount.innerText = "0";
  closestTarget.innerText = "None";
  inferenceTime.innerText = "0 ms";

  appendLog("Camera Stream Terminated.", "sys");
  speakText("Camera stopped.");
}

async function renderFrame() {
  if (!isDetecting) return;

  // Run Ambient Light Check
  if (typeof analyzeFrameBrightness === 'function') {
    analyzeFrameBrightness(video, ctx);
  }

  const startTime = performance.now();
  const predictions = await model.detect(video, 10, 0.35);
  const endTime = performance.now();

  inferenceTime.innerText = `${Math.round(endTime - startTime)} ms`;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let activeDetections = [];

  predictions.forEach(pred => {
    const [x, y, width, height] = pred.bbox;
    const label = pred.class;

    const centerX = x + width / 2;
    let position = "ahead";
    if (centerX < canvas.width * 0.33) {
      position = "on your left";
    } else if (centerX > canvas.width * 0.66) {
      position = "on your right";
    }

    const realH = REAL_HEIGHTS[label] || REAL_HEIGHTS.default;
    let distance = (realH * FOCAL_LENGTH) / height;
    distance = Math.max(0.3, Math.min(distance, 5.0)).toFixed(1);

    // Bounding Box Drawing
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);

    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 14px Segoe UI';
    ctx.fillText(`${label} (${distance}m)`, x, y > 15 ? y - 6 : 15);

    activeDetections.push({ label, position, distance: parseFloat(distance) });
  });

  objectCount.innerText = activeDetections.length;

  if (activeDetections.length > 0) {
    activeDetections.sort((a, b) => a.distance - b.distance);
    closestTarget.innerText = `${activeDetections[0].label} (${activeDetections[0].distance}m)`;

    const now = Date.now();
    if (now - lastSpokenTime > AUDIO_INTERVAL) {
      let speechParts = [];

      activeDetections.slice(0, 3).forEach(item => {
        if (currentLanguage === 'hi-IN') {
          const hindiLabel = HINDI_TRANSLATIONS[item.label] || item.label;
          const hindiPos = HINDI_TRANSLATIONS[item.position] || item.position;
          speechParts.push(`${hindiLabel} ${item.distance} मीटर ${hindiPos}`);
        } else {
          speechParts.push(`${item.label} ${item.distance} meters ${item.position}`);
        }
      });
      
      speakText(speechParts.join(", "));
      lastSpokenTime = now;
    }
  } else {
    closestTarget.innerText = "None";
  }

  requestAnimationFrame(renderFrame);
}

window.addEventListener('DOMContentLoaded', initEngine);