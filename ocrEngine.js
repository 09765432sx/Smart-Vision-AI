// ocrEngine.js - Optical Character Recognition for Notes & Documents

let isProcessingOCR = false;

async function captureAndReadText() {
  const videoElement = document.getElementById('webcam');
  
  if (!videoElement || videoElement.readyState !== 4) {
    speakText("Camera is not active for text reading.");
    return;
  }

  if (isProcessingOCR) {
    speakText("Already reading text, please wait.");
    return;
  }

  isProcessingOCR = true;
  speakText(currentLanguage === 'hi-IN' ? "नोट या टेक्स्ट पढ़ा जा रहा है, कृपया कैमरा स्थिर रखें।" : "Processing note or text, please hold camera steady.");
  
  if (typeof appendLog === 'function') {
    appendLog("OCR SCANNER: Snapshot captured, running text analysis...", "sys");
  }

  // Temporary canvas to capture snapshot frame
  const ocrCanvas = document.createElement('canvas');
  ocrCanvas.width = videoElement.videoWidth;
  ocrCanvas.height = videoElement.videoHeight;
  const ocrCtx = ocrCanvas.getContext('2d');
  ocrCtx.drawImage(videoElement, 0, 0, ocrCanvas.width, ocrCanvas.height);

  try {
    // Run Tesseract OCR on snapshot
    const result = await Tesseract.recognize(ocrCanvas, 'eng', {
      logger: m => console.log(m)
    });

    const detectedText = result.data.text.trim();
    if (typeof appendLog === 'function') {
      appendLog(`OCR RAW TEXT: "${detectedText}"`, "speech");
    }

    parseCurrencyAndText(detectedText);
  } catch (err) {
    console.error(err);
    speakText(currentLanguage === 'hi-IN' ? "टेक्स्ट पढ़ने में त्रुटि हुई।" : "Error reading text.");
    if (typeof appendLog === 'function') {
      appendLog("OCR ERROR: " + err.message, "err");
    }
  } finally {
    isProcessingOCR = false;
  }
}

// Smart Parser to Detect Currency Notes and Prescription Labels
function parseCurrencyAndText(rawText) {
  const cleanText = rawText.toUpperCase();

  // Indian Currency Detection Logic
  if (cleanText.includes("2000") || cleanText.includes("TWO THOUSAND")) {
    speakText(currentLanguage === 'hi-IN' ? "यह 2000 रुपये का नोट है।" : "This is a 2000 Rupees Note.");
  } else if (cleanText.includes("500") || cleanText.includes("FIVE HUNDRED")) {
    speakText(currentLanguage === 'hi-IN' ? "यह 500 रुपये का नोट है।" : "This is a 500 Rupees Note.");
  } else if (cleanText.includes("200") || cleanText.includes("TWO HUNDRED")) {
    speakText(currentLanguage === 'hi-IN' ? "यह 200 रुपये का नोट है।" : "This is a 200 Rupees Note.");
  } else if (cleanText.includes("100") || cleanText.includes("ONE HUNDRED")) {
    speakText(currentLanguage === 'hi-IN' ? "यह 100 रुपये का नोट है।" : "This is a 100 Rupees Note.");
  } else if (cleanText.includes("50") || cleanText.includes("FIFTY")) {
    speakText(currentLanguage === 'hi-IN' ? "यह 50 रुपये का नोट है।" : "This is a 50 Rupees Note.");
  } else if (cleanText.includes("20") || cleanText.includes("TWENTY")) {
    speakText(currentLanguage === 'hi-IN' ? "यह 20 रुपये का नोट है।" : "This is a 20 Rupees Note.");
  } else if (cleanText.includes("10") || cleanText.includes("TEN")) {
    speakText(currentLanguage === 'hi-IN' ? "यह 10 रुपये का नोट है।" : "This is a 10 Rupees Note.");
  } else if (rawText.length > 3) {
    // Read general text / Medicine board
    speakText((currentLanguage === 'hi-IN' ? "पढ़ा गया टेक्स्ट है: " : "Detected text: ") + rawText);
  } else {
    speakText(currentLanguage === 'hi-IN' ? "कोई साफ़ नोट या टेक्स्ट नहीं दिखाई दिया।" : "No clear note or text detected. Try moving closer.");
  }
}