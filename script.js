// Magical Gift Box 3D — Cloudinary image upload + shareable gift links
const $ = id => document.getElementById(id);

const CLOUD_NAME = "dmhqcdr6p";
const UPLOAD_PRESET = "gift_upload";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const stage = $("giftStage");
const surprise = $("surprise");
const panel = $("customPanel");
const overlay = $("overlay");
const title = $("messageTitle");
const message = $("messageText");
const photo = $("giftPhoto");
const uploadStatus = $("uploadStatus");

let photoData = "";
let isOpen = false;
let isUploading = false;

const defaultData = {
  to: "",
  title: "Surprise! ❤️",
  message: "তোমার জীবন আনন্দে ভরে উঠুক!",
  theme: "royal-gold",
  photo: ""
};

let giftData = { ...defaultData };

const allowedThemes = [
  "royal-gold", "midnight-neon", "rose-gold",
  "emerald", "arctic", "sunset"
];

function setUploadStatus(text, state = "") {
  uploadStatus.textContent = text;
  uploadStatus.dataset.state = state;
}

function setGiftPhoto(url) {
  photoData = url || "";
  giftData.photo = photoData;

  if (photoData) {
    photo.src = photoData;
    photo.style.display = "block";
    $("photoPreview").src = photoData;
    $("photoPreview").style.display = "block";
  } else {
    photo.removeAttribute("src");
    photo.style.display = "none";
    $("photoPreview").removeAttribute("src");
    $("photoPreview").style.display = "none";
  }
}

function applyGift(data) {
  giftData = { ...giftData, ...data };

  title.textContent = giftData.title;
  message.textContent = giftData.message;
  $("recipientGreeting").textContent =
    giftData.to ? `প্রিয় ${giftData.to}, তোমার জন্য ❤️` : "";

  document.body.dataset.theme = allowedThemes.includes(giftData.theme)
    ? giftData.theme
    : "royal-gold";

  $("themeSelect").value = document.body.dataset.theme;
  $("recipientInput").value = giftData.to;
  $("titleInput").value = giftData.title;
  $("messageInput").value = giftData.message;

  setGiftPhoto(giftData.photo || "");
}

// Load gift details from a shared URL.
function loadSharedGift() {
  const params = new URLSearchParams(location.search);
  const hasGiftData = ["to", "title", "message", "theme", "photo"]
    .some(key => params.has(key));

  if (!hasGiftData) {
    applyGift(defaultData);
    return;
  }

  const theme = params.get("theme") || defaultData.theme;
  applyGift({
    to: params.get("to") || "",
    title: params.get("title") || defaultData.title,
    message: params.get("message") || defaultData.message,
    theme: allowedThemes.includes(theme) ? theme : defaultData.theme,
    photo: params.get("photo") || ""
  });
}

loadSharedGift();

// Open / close gift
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

// Theme preview
$("themeSelect").addEventListener("change", event => {
  document.body.dataset.theme = event.target.value;
  giftData.theme = event.target.value;
});

// Upload selected image to Cloudinary
$("photoInput").addEventListener("change", async event => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image file.");
    event.target.value = "";
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    alert("ছবির সাইজ ৫ MB-এর কম রাখুন।");
    event.target.value = "";
    return;
  }

  if (isUploading) return;

  isUploading = true;
  $("applyBtn").disabled = true;
  $("shareBtn").disabled = true;
  $("shortLinkBtn").disabled = true;
  $("whatsappBtn").disabled = true;
  $("qrBtn").disabled = true;
  setUploadStatus("ছবি Cloudinary-তে Upload হচ্ছে…", "loading");

  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
    const response = await fetch(endpoint, {
      method: "POST",
      body: formData
    });

    const result = await response.json();

    if (!response.ok || !result.secure_url) {
      const reason = result.error && result.error.message
        ? result.error.message
        : "Upload failed. Cloudinary preset settings পরীক্ষা করুন।";
      throw new Error(reason);
    }

    setGiftPhoto(result.secure_url);
    setUploadStatus("ছবি সফলভাবে Upload হয়েছে! এখন Gift Link Share করতে পারো।", "success");
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    setUploadStatus(`Upload হয়নি: ${error.message}`, "error");
    alert(`ছবি Upload করা যায়নি।\n${error.message}`);
  } finally {
    isUploading = false;
    $("applyBtn").disabled = false;
    $("shareBtn").disabled = false;
    $("shortLinkBtn").disabled = false;
    $("whatsappBtn").disabled = false;
    $("qrBtn").disabled = false;
    event.target.value = "";
  }
});

// Apply custom text and theme. Uploaded image URL remains attached.
$("applyBtn").addEventListener("click", () => {
  if (isUploading) {
    alert("ছবি Upload শেষ হওয়া পর্যন্ত অপেক্ষা করুন।");
    return;
  }

  applyGift({
    to: $("recipientInput").value.trim(),
    title: $("titleInput").value.trim() || defaultData.title,
    message: $("messageInput").value.trim() || defaultData.message,
    theme: $("themeSelect").value,
    photo: photoData
  });

  closePanel();
  alert("Gift successfully customized! ❤️");
});

// Build URL with all gift data, including the Cloudinary image URL.
function createGiftLink() {
  const params = new URLSearchParams();
  params.set("to", giftData.to || "");
  params.set("title", giftData.title || defaultData.title);
  params.set("message", giftData.message || defaultData.message);
  params.set("theme", giftData.theme || defaultData.theme);
  if (photoData) params.set("photo", photoData);

  return `${location.origin}${location.pathname}?${params.toString()}`;
}

async function shareGift() {
  if (isUploading) {
    alert("ছবি Upload শেষ হওয়া পর্যন্ত অপেক্ষা করুন।");
    return;
  }

  const url = createGiftLink();

  try {
    if (navigator.share) {
      await navigator.share({
        title: giftData.title,
        text: giftData.message,
        url
      });
    } else if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
      alert("Gift Link Copied! ❤️");
    } else {
      window.prompt("তোমার Gift Link কপি করো:", url);
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      window.prompt("তোমার Gift Link কপি করো:", url);
    }
  }
}

$("shareBtn").addEventListener("click", shareGift);


// Create a short link using TinyURL's public URL-shortening endpoint.
$("shortLinkBtn").addEventListener("click", async () => {
  if (isUploading) {
    alert("ছবি Upload শেষ হওয়া পর্যন্ত অপেক্ষা করুন।");
    return;
  }

  const button = $("shortLinkBtn");
  const status = $("shortLinkStatus");
  const resultBox = $("shortLinkResult");
  button.disabled = true;
  button.textContent = "⏳ তৈরি হচ্ছে...";
  status.textContent = "Short Link তৈরি হচ্ছে…";
  status.dataset.state = "loading";
  resultBox.hidden = true;

  try {
    const longUrl = createGiftLink();
    const api = "https://tinyurl.com/api-create.php?url=" + encodeURIComponent(longUrl);
    const response = await fetch(api);
    if (!response.ok) throw new Error("Short link service response error");

    const shortUrl = (await response.text()).trim();
    if (!/^https:\/\/tinyurl\.com\/[A-Za-z0-9]+$/.test(shortUrl)) {
      throw new Error("Short link তৈরি হয়নি। আবার চেষ্টা করুন।");
    }

    $("shortLinkInput").value = shortUrl;
    resultBox.hidden = false;
    status.textContent = "Short Link তৈরি হয়েছে! অন্য ফোনে খুলে পরীক্ষা করো।";
    status.dataset.state = "success";
  } catch (error) {
    console.error("Short link error:", error);
    status.textContent = "স্বয়ংক্রিয়ভাবে Short Link তৈরি হয়নি। Internet/CORS সমস্যা হতে পারে।";
    status.dataset.state = "error";
    // Manual fallback: open TinyURL's site with the long link ready to shorten.
    window.open(
      "https://tinyurl.com/app?url=" + encodeURIComponent(createGiftLink()),
      "_blank",
      "noopener,noreferrer"
    );
  } finally {
    button.disabled = false;
    button.textContent = "✨ Create Short Link";
  }
});

$("copyShortLinkBtn").addEventListener("click", async () => {
  const shortUrl = $("shortLinkInput").value;
  try {
    await navigator.clipboard.writeText(shortUrl);
    $("shortLinkStatus").textContent = "Short Link কপি হয়েছে! ❤️";
    $("shortLinkStatus").dataset.state = "success";
  } catch (error) {
    window.prompt("Short Link কপি করো:", shortUrl);
  }
});

// WhatsApp share
$("whatsappBtn").addEventListener("click", () => {
  if (isUploading) {
    alert("ছবি Upload শেষ হওয়া পর্যন্ত অপেক্ষা করুন।");
    return;
  }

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
  if (isUploading) {
    alert("ছবি Upload শেষ হওয়া পর্যন্ত অপেক্ষা করুন।");
    return;
  }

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

// Small opening sound
function createSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = new AudioContextClass();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(450, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(850, audio.currentTime + 0.25);
    gain.gain.setValueAtTime(0.15, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.4);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.4);

    setTimeout(() => audio.close(), 600);
  } catch (error) {
    console.log("Audio unavailable", error);
  }
}
