# 👁️ Smart Vision AI — Assistive Computer Vision Platform

**Smart Vision AI** is a browser-based, client-side assistive computer vision web application designed to help visually impaired individuals navigate their surroundings independently with real-time spatial audio guidance and zero cloud dependency.

---

## 🚀 Key Features

* **Real-Time Multi-Object Detection:** Identifies everyday objects in real time directly in the browser using TensorFlow.js (COCO-SSD / YOLO-family architectures).
* **Spatial Distance & Direction:** Uses monocular focal geometry to estimate object proximity and directional zones (**Left**, **Ahead**, **Right**).
* **Currency & Document OCR:** Uses Tesseract.js to scan and audibly read Indian currency notes (₹10–₹500) and printed medicine/package labels via voice commands.
* **Bilingual Voice Guidance (Hindi & English):** Hands-free voice commands and a non-blocking audio queue powered by the Web Speech API to prevent overlapping alerts.
* **Collision Hazard & Haptic Alerts:** Triggers high-priority audio warnings and mobile vibration feedback when an obstacle comes too close.
* **Ambient Light Sensor:** Analyzes camera frame brightness to alert users in low-light or dark environments.
* **Emergency SOS & GPS Beacon:** Voice-activated SOS mode that fetches live GPS coordinates using the Geolocation API and generates a shareable Google Maps link.

---

## 🏗️ Modular 8-File Architecture

```text
Smart-Vision-AI/
├── index.html          # Studio HUD Dashboard & Modals
├── style.css           # Cyberpunk Glassmorphism Dark Theme
├── app.js              # Core Inference Loop & Spatial Triangulation
├── speechEngine.js     # Bilingual Speech Queue & Voice Recognition
├── ocrEngine.js        # Tesseract.js Currency & Text Reader
├── hazardEngine.js     # Proximity Warning & Mobile Haptic Feedback
├── visionEnhancer.js   # Ambient Light & Low-Brightness Sensor
└── sosEngine.js        # Emergency Beacon & Live GPS Tracker
