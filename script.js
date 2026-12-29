
const stage = document.getElementById("giftStage");
const surprise = document.getElementById("surprise");
const panel = document.getElementById("customPanel");
const overlay = document.getElementById("overlay");

const title = document.getElementById("messageTitle");
const message = document.getElementById("messageText");
const photo = document.getElementById("giftPhoto");

let photoData = "";
let isOpen = false;

// Open Gift
function openGift() {
  if (isOpen) return;

  isOpen = true;
  stage.classList.add("open");

  setTimeout(() => {
    surprise.classList.add("show");
    createSound();
  }, 650);
}

document.getElementById("openBtn").addEventListener("click", openGift);
stage.addEventListener("click", openGift);

// Reset Gift
document.getElementById("resetBtn").addEventListener("click", () => {
  isOpen = false;
  stage.classList.remove("open");
  surprise.classList.remove("show");
});

document.getElementById("closeBtn").addEventListener("click", () => {
  surprise.classList.remove("show");
});

// Customize Panel
function openPanel() {
  panel.classList.add("show");
  overlay.classList.add("show");
}

function closePanel() {
  panel.classList.remove("show");
  overlay.classList.remove("show");
}

document.getElementById("customizeBtn")
  .addEventListener("click", openPanel);

document.getElementById("closePanel")
  .addEventListener("click", closePanel);

overlay.addEventListener("click", closePanel);

// Change Theme
document.getElementById("themeSelect")
  .addEventListener("change", (event) => {
    document.body.dataset.theme = event.target.value;
  });

// Apply Custom Message
document.getElementById("applyBtn")
  .addEventListener("click", () => {
    const newTitle = document.getElementById("titleInput").value.trim();
    const newMessage = document.getElementById("messageInput").value.trim();

    title.textContent = newTitle || "Surprise! ❤️";
    message.textContent = newMessage || "তোমার জন্য ভালোবাসা!";

    closePanel();
    alert("Gift successfully customized!");
  });

// Upload Photo
document.getElementById("photoInput")
  .addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("ছবির সাইজ ৫ MB-এর কম রাখুন।");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      photoData = reader.result;
      photo.src = photoData;
      photo.style.display = "block";
    };

    reader.readAsDataURL(file);
  });

// Sound Effect
function createSound() {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(450, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      850, audio.currentTime + 0.25
    );

    gain.gain.setValueAtTime(0.15, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001, audio.currentTime + 0.4
    );

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    oscillator.stop(audio.currentTime + 0.4);
  } catch (error) {
    console.log("Audio unavailable", error);
  }
}

// QR Code
document.getElementById("qrBtn")
  .addEventListener("click", () => {
    const container = document.getElementById("qrContainer");
    container.innerHTML = "";

    if (!window.QRCode) {
      alert("QR library load হয়নি। Internet connection পরীক্ষা করুন।");
      return;
    }

    new QRCode(container, {
      text: window.location.href,
      width: 180,
      height: 180,
      correctLevel: QRCode.CorrectLevel.H
    });
  });

// Share Website Link
document.getElementById("shareBtn")
  .addEventListener("click", async () => {
    const url = window.location.href;

    if (url.startsWith("file:")) {
      alert("আগে Website-টি GitHub Pages-এ Publish করুন।");
      return;
    }

    try {
      if (navigator.share) {
        await navigator.share({
          title: title.textContent,
          text: message.textContent,
          url: url
        });
      } else {
        await navigator.clipboard.writeText(url);
        alert("Link copied!");
      }
    } catch (error) {
      console.log("Share cancelled or unavailable.");
    }
  });
