function triggerEmergencySOS() {
  const sosModal = document.getElementById('sosModal');
  const sosLat = document.getElementById('sosLat');
  const sosLon = document.getElementById('sosLon');
  const sosMapLink = document.getElementById('sosMapLink');
  const sosStatusText = document.getElementById('sosStatusText');

  if (sosModal) sosModal.classList.remove('hidden');

  speakText("Emergency SOS alert triggered! Tracking coordinates.");
  
  if (typeof appendLog === 'function') {
    appendLog("EMERGENCY SOS MODE ACTIVATED!", "err");
  }

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude.toFixed(5);
      const lon = position.coords.longitude.toFixed(5);
      const mapUrl = `https://maps.google.com/?q=${lat},${lon}`;

      if (sosLat) sosLat.innerText = lat;
      if (sosLon) sosLon.innerText = lon;
      if (sosMapLink) {
        sosMapLink.href = mapUrl;
        sosMapLink.innerText = "Open Google Maps Location";
      }
      if (sosStatusText) sosStatusText.innerText = "GPS Beacon Locked! Emergency Location Saved.";

      speakText(`Location coordinates extracted. Latitude ${lat}, Longitude ${lon}.`);
      if (typeof appendLog === 'function') {
        appendLog(`GPS Beacon Linked: ${mapUrl}`, "err");
      }
    }, (err) => {
      if (sosStatusText) sosStatusText.innerText = "GPS Error: Please allow Location Permission.";
      if (typeof appendLog === 'function') {
        appendLog("GPS Access Denied/Failed.", "err");
      }
    });
  }
}

function closeSOSModal() {
  const sosModal = document.getElementById('sosModal');
  if (sosModal) sosModal.classList.add('hidden');
  speakText("Emergency alert dismissed.");
}