
const $ = id => document.getElementById(id);

const stage = $("giftStage");
const surprise = $("surprise");
const panel = $("customPanel");
const overlay = $("overlay");

const title = $("messageTitle");
const message = $("messageText");
const photo = $("giftPhoto");

let photoData = "";
let isOpen = false;

const defaultData = {
  to: "",
  title: "Surprise! ❤️",
  message: "তোমার জীবন আনন্দে ভরে উঠুক!",
  theme: "royal-gold"
};

let giftData = { ...defaultData };

function applyGift(data) {
  giftData = { ...giftData, ...data };

  title.textContent = giftData.title;
  message.textContent = giftData.message;

  $("recipientGreeting").textContent =
    giftData.to ? `প্রিয় ${giftData.to}, তোমার জন্য ❤️` : "";

  document.body.dataset.theme = giftData.theme;
  $("themeSelect").value = giftData.theme;

  $("recipientInput").value = giftData.to;
  $("titleInput").value = giftData.title;
  $("messageInput").value = giftData.message;
}

// Load shared gift from URL
function loadSharedGift() {
  const params = new URLSearchParams(location.search);

  if (
    params.has("to") ||
    params.has("title") ||
    params.has("message") ||
    params.has("theme")
  ) {
    applyGift({
      to: params.get("to") || "",
      title: params.get("title") || defaultData.title,
      message: params.get("message") || defaultData.message,
      theme: [
        "royal-gold",
        "midnight-neon",
        "rose-gold",
        "emerald",
        "arctic",
        "sunset"
      ].includes(params.get("theme"))
        ? params.get("theme")
        : "royal-gold"
    });
  } else {
    applyGift(defaultData);
  }
}

loadSharedGift();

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

$("openBtn").addEventListener("click", openGift);
stage.addEventListener("click", openGift);

// Reset
$("resetBtn").addEventListener("click", () => {
  isOpen = false;
  stage.classList.remove("open");
  surprise.classList.remove("show");
});

$("closeBtn").addEventListener("click", () => {
  surprise.classList.remove("show");
});

// Customize panel
function openPanel() {
  panel.classList.add("show");
  overlay.classList.add("show");
}

function closePanel() {
  panel.classList.remove("show");
  overlay.classList.remove("show");
}

$("customizeBtn").addEventListener("click", openPanel);
$("closePanel").addEventListener("click", closePanel);
overlay.addEventListener("click", closePanel);

// Theme
$("themeSelect").addEventListener("change", e => {
  document.body.dataset.theme = e.target.value;
  giftData.theme = e.target.value;
});

// Apply changes
$("applyBtn").addEventListener("click", () => {
  applyGift({
    to: $("recipientInput").value.trim(),
    title: $("titleInput").value.trim() || defaultData.title,
    message: $("messageInput").value.trim() || defaultData.message,
    theme: $("themeSelect").value
  });

  closePanel();
  alert("Gift successfully customized! ❤️");
});

// Upload photo
$("photoInput").addEventListener("change", event => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("ছবির সাইজ ৫ MB-এর কম রাখুন।");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    photoData = reader.result;
    photo.src = photoData;
    $("photoPreview").src = photoData;
    $("photoPreview").style.display = "block";
    photo.style.display = "block";
  };

  reader.readAsDataURL(file);
});

// Create personalized URL
function createGiftLink() {
  const params = new URLSearchParams();

  params.set("to", giftData.to);
  params.set("title", giftData.title);
  params.set("message", giftData.message);
  params.set("theme", giftData.theme);

  return location.origin + location.pathname + "?" + params.toString();
}

// Share link
$("shareBtn").addEventListener("click", async () => {
  const url = createGiftLink();

  try {
    if (navigator.share) {
      await navigator.share({
        title: giftData.title,
        text: giftData.message,
        url
      });
    } else {
      await navigator.clipboard.writeText(url);
      alert("Gift Link Copied! ❤️");
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      prompt("Copy your Gift Link:", url);
    }
  }
});

// WhatsApp share
$("whatsappBtn").addEventListener("click", () => {
  const url = createGiftLink();

  const text = `${giftData.title}\n${giftData.message}\n\n🎁 তোমার জন্য একটি বিশেষ উপহার:\n${url}`;

  window.open(
    "https://wa.me/?text=" + encodeURIComponent(text),
    "_blank",
    "noopener,noreferrer"
  );
});

// QR Code
$("qrBtn").addEventListener("click", () => {
  const container = $("qrContainer");
  container.innerHTML = "";

  if (!window.QRCode) {
    alert("QR library load হয়নি। Internet পরীক্ষা করুন।");
    return;
  }

  new QRCode(container, {
    text: createGiftLink(),
    width: 180,
    height: 180,
    correctLevel: QRCode.CorrectLevel.H
  });
});

// Sound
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

    setTimeout(() => audio.close(), 600);
  } catch (error) {
    console.log("Audio unavailable", error);
  }
}
