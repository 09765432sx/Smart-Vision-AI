let isSpeaking = false;
let recognition = null;
let currentLanguage = 'en-US'; // Default Language: English

// Dictionary for English to Hindi Translation
const HINDI_TRANSLATIONS = {
  person: 'व्यक्ति',
  chair: 'कुर्सी',
  'cell phone': 'मोबाइल फोन',
  laptop: 'लैपटॉप',
  bottle: 'बोतल',
  cup: 'कप',
  tv: 'टीवी',
  remote: 'रिमोट',
  book: 'किताब',
  ahead: 'सामने है',
  'on your left': 'बाईं ओर है',
  'on your right': 'दाईं ओर है'
};

/**
 * Language Switcher (English <-> Hindi)
 */
function toggleLanguage(targetLang = null) {
  const btn = document.getElementById('btnLang');
  
  if (targetLang) {
    currentLanguage = targetLang;
  } else {
    currentLanguage = (currentLanguage === 'en-US') ? 'hi-IN' : 'en-US';
  }

  if (currentLanguage === 'hi-IN') {
    if (btn) btn.innerText = "🌐 LANG: HIN";
    speakText("हिंदी भाषा मोड एक्टिवेट हो गया है।");
  } else {
    if (btn) btn.innerText = "🌐 LANG: ENG";
    speakText("English language mode activated.");
  }
}

/**
 * Text-to-Speech Engine
 */
function speakText(text) {
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  utterance.lang = currentLanguage;

  utterance.onstart = () => { isSpeaking = true; };
  utterance.onend = () => { isSpeaking = false; };
  utterance.onerror = () => { isSpeaking = false; };

  window.speechSynthesis.speak(utterance);
  
  if (typeof appendLog === 'function') {
    appendLog(`Audio [${currentLanguage}]: "${text}"`, 'speech');
  }
}

/**
 * Speech Recognition System for Hands-Free Voice Commands
 */
function setupVoiceCommands(callbacks) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.warn("Speech Recognition API not supported in this browser.");
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      transcript += event.results[i][0].transcript;
    }

    const command = transcript.trim().toLowerCase();
    const liveDisplay = document.getElementById('liveVoiceText');
    if (liveDisplay && command) {
      liveDisplay.innerText = `"${command}"`;
    }

    if (event.results[event.results.length - 1].isFinal) {
      if (typeof appendLog === 'function') {
        appendLog(`Voice Command Detected: "${command}"`, 'sys');
      }

      // 1. Language Toggle Commands
      if (command.includes("hindi") || command.includes("hindu") || command.includes("inde") || command.includes("hindi mode")) {
        toggleLanguage('hi-IN');
      } 
      else if (command.includes("english") || command.includes("inglis") || command.includes("angrezi") || command.includes("english mode")) {
        toggleLanguage('en-US');
      }
      // 2. OCR Currency & Text Reading Trigger
      else if (command.includes("read note") || command.includes("read text") || command.includes("note padho") || command.includes("text padho") || command.includes("note")) {
        if (typeof captureAndReadText === 'function') {
          captureAndReadText();
        }
      }
      // 3. Navigation Controls
      else if (command.includes("start camera") || command.includes("start") || command.includes("detect")) {
        callbacks.onStart();
      } 
      else if (command.includes("stop camera") || command.includes("stop")) {
        callbacks.onStop();
      } 
      else if (command.includes("emergency") || command.includes("help") || command.includes("sos")) {
        callbacks.onSOS();
      } 
      else if (command.includes("home") || command.includes("back") || command.includes("exit")) {
        callbacks.onHome();
      }
    }
  };

  recognition.onend = () => {
    if (recognition) {
      try { recognition.start(); } catch (e) {}
    }
  };

  try {
    recognition.start();
  } catch (e) {
    console.error(e);
  }
}