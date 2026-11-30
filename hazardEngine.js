// hazardEngine.js - Collision Alert & Haptic Feedback Engine

function checkCollisionHazard(closestDistance, label) {
  // If object is closer than 0.8 meters
  if (closestDistance < 0.8) {
    // 1. Haptic Vibration Alert (If supported on mobile)
    if ("vibrate" in navigator) {
      navigator.vibrate([300, 150, 300]);
    }

    // 2. Play Audio Alert
    if (typeof currentLanguage !== 'undefined' && currentLanguage === 'hi-IN') {
      speakText(`सावधान! ${label} बहुत पास है, दूरी ${closestDistance} मीटर।`);
    } else {
      speakText(`Warning! ${label} is too close at ${closestDistance} meters!`);
    }

    // 3. UI Alert Visuals
    const cameraCard = document.getElementById('cameraCard');
    if (cameraCard) {
      cameraCard.style.border = '3px solid #ef4444';
      setTimeout(() => {
        cameraCard.style.border = '1px solid var(--border-dim)';
      }, 1500);
    }
  }
}