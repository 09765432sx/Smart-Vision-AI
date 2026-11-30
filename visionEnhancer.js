// Low-Light & Brightness Sensor Engine

let lastLightCheck = 0;

function analyzeFrameBrightness(videoElement, canvasContext) {
  const now = Date.now();
  if (now - lastLightCheck < 5000) return; // Check every 5 seconds

  if (!videoElement || videoElement.readyState !== 4) return;

  const width = 100;
  const height = 100;
  
  // Offscreen canvas for fast pixel brightness check
  const offCanvas = document.createElement('canvas');
  offCanvas.width = width;
  offCanvas.height = height;
  const offCtx = offCanvas.getContext('2d');

  offCtx.drawImage(videoElement, 0, 0, width, height);
  const frameData = offCtx.getImageData(0, 0, width, height).data;

  let colorSum = 0;
  for (let i = 0; i < frameData.length; i += 4) {
    const r = frameData[i];
    const g = frameData[i + 1];
    const b = frameData[i + 2];
    colorSum += Math.floor((r + g + b) / 3);
  }

  const brightness = Math.floor(colorSum / (width * height));
  const lightTextEl = document.getElementById('lightLevelText');

  if (brightness < 45) { // Low-light condition threshold
    if (lightTextEl) {
      lightTextEl.innerText = "DARK / LOW LIGHT";
      lightTextEl.style.color = "#ef4444";
    }
    speakText("Warning: Low light environment detected. Please turn on lights.");
    if (typeof appendLog === 'function') {
      appendLog("LIGHT SENSOR: Dark/Low-light warning triggered.", "err");
    }
  } else {
    if (lightTextEl) {
      lightTextEl.innerText = "NORMAL LIGHTING";
      lightTextEl.style.color = "#10b981";
    }
  }

  lastLightCheck = now;
}