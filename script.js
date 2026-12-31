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
  message: "May your life be filled with happiness!",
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
    giftData.to ? `Dear ${giftData.to}, this is for you ❤️` : "";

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
  if (params.has("g")) {
    try {
      let b = params.get("g").replace(/-/g, "+").replace(/_/g, "/");
      while (b.length % 4) b += "=";
      const d = JSON.parse(decodeURIComponent(escape(atob(b))));
      applyGift({
        to: d.t || "",
        title: d.ti || defaultData.title,
        message: d.m || defaultData.message,
        theme: allowedThemes.includes(d.th) ? d.th : defaultData.theme,
        photo: d.p ? (d.p.startsWith("http") ? d.p : "https://res.cloudinary.com/" + CLOUD_NAME + "/image/upload/" + d.p) : ""
      });
      return;
    } catch (e) {}
  }
  const hasGiftData = ["to", "title", "message", "theme", "photo"].some(k => params.has(k));
  if (!hasGiftData) { applyGift(defaultData); return; }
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

  // Reveal the card, then animate a copy of the uploaded photo out of the box.
  setTimeout(() => {
    surprise.classList.add("show");
    createSound();
    setTimeout(animatePhotoFromBox, 120);
  }, 650);
}

// Animate the uploaded photo from the gift box into its place on the surprise card.
function animatePhotoFromBox() {
  if (!photoData || !photo || !photo.complete || !photo.naturalWidth) return;

  const stageRect = stage.getBoundingClientRect();
  const targetRect = photo.getBoundingClientRect();
  if (!targetRect.width || !targetRect.height) return;

  const flyingPhoto = document.createElement("img");
  flyingPhoto.src = photoData;
  flyingPhoto.alt = "";
  flyingPhoto.className = "flying-gift-photo";
  document.body.appendChild(flyingPhoto);

  const startWidth = Math.min(115, stageRect.width * 0.48);
  const startHeight = startWidth * (photo.naturalHeight / photo.naturalWidth);
  const startLeft = stageRect.left + (stageRect.width - startWidth) / 2;
  const startTop = stageRect.top + stageRect.height * 0.40;

  flyingPhoto.style.left = `${startLeft}px`;
  flyingPhoto.style.top = `${startTop}px`;
  flyingPhoto.style.width = `${startWidth}px`;
  flyingPhoto.style.height = `${startHeight}px`;

  const endLeft = targetRect.left;
  const endTop = targetRect.top;
  const endWidth = targetRect.width;
  const endHeight = targetRect.height;

  photo.classList.add("photo-arrival-hidden");

  const animation = flyingPhoto.animate([
    {
      left: `${startLeft}px`,
      top: `${startTop}px`,
      width: `${startWidth}px`,
      height: `${startHeight}px`,
      opacity: 0.2,
      transform: "translateY(35px) scale(.45) rotate(-8deg)"
    },
    {
      left: `${startLeft}px`,
      top: `${startTop - 85}px`,
      width: `${startWidth * 1.18}px`,
      height: `${startHeight * 1.18}px`,
      opacity: 1,
      transform: "translateY(0) scale(1.08) rotate(4deg)",
      offset: 0.55
    },
    {
      left: `${endLeft}px`,
      top: `${endTop}px`,
      width: `${endWidth}px`,
      height: `${endHeight}px`,
      opacity: 1,
      transform: "translateY(0) scale(1) rotate(0deg)"
    }
  ], {
    duration: 1500,
    easing: "cubic-bezier(.2,.8,.2,1)",
    fill: "forwards"
  });

  animation.onfinish = () => {
    flyingPhoto.remove();
    photo.classList.remove("photo-arrival-hidden");
    photo.classList.add("photo-arrived");
  };
}

$("openBtn").addEventListener("click", openGift);
stage.addEventListener("click", openGift);

$("resetBtn").addEventListener("click", () => {
  isOpen = false;
  stage.classList.remove("open");
  surprise.classList.remove("show");
  photo.classList.remove("photo-arrival-hidden", "photo-arrived");
  document.querySelectorAll(".flying-gift-photo").forEach(item => item.remove());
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
    alert("Please keep the photo size under 5 MB.");
    event.target.value = "";
    return;
  }

  if (isUploading) return;

  isUploading = true;
  $("applyBtn").disabled = true;
  $("shareBtn").disabled = true;
  $("whatsappBtn").disabled = true;
  $("qrBtn").disabled = true;
  setUploadStatus("Uploading photo to Cloudinary...", "loading");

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
        : "Upload failed. Please check Cloudinary preset settings.";
      throw new Error(reason);
    }

    setGiftPhoto(result.secure_url);
    setUploadStatus("Photo uploaded successfully! Now you can share the gift link.", "success");
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    setUploadStatus(`Upload failed: ${error.message}`, "error");
    alert(`Photo could not be uploaded.\n${error.message}`);
  } finally {
    isUploading = false;
    $("applyBtn").disabled = false;
    $("shareBtn").disabled = false;
    $("whatsappBtn").disabled = false;
    $("qrBtn").disabled = false;
    event.target.value = "";
  }
});

// Apply custom text and theme. Uploaded image URL remains attached.
$("applyBtn").addEventListener("click", () => {
  if (isUploading) {
    alert("Please wait until the photo upload finishes.");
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
    alert("Please wait until the photo upload finishes.");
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
      window.prompt("Copy your gift link:", url);
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      window.prompt("Copy your gift link:", url);
    }
  }
}

$("shareBtn").addEventListener("click", shareGift);

// WhatsApp share
$("whatsappBtn").addEventListener("click", () => {
  if (isUploading) {
    alert("Please wait until the photo upload finishes.");
    return;
  }

  const url = createGiftLink();
  const text = `${giftData.title}\n${giftData.message}\n\n🎁 A special gift for you:\n${url}`;
  window.open(
    "https://wa.me/?text=" + encodeURIComponent(text),
    "_blank",
    "noopener,noreferrer"
  );
});

// QR Code
$("qrBtn").addEventListener("click", () => {
  if (isUploading) {
    alert("Please wait until the photo upload finishes.");
    return;
  }

  const container = $("qrContainer");
  container.replaceChildren();

  if (!window.QRCode) {
    alert("QR library did not load. Please check your internet.");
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

// Google Analytics event tracking
function trackEvent(name) {
  if (typeof gtag === "function") {
    gtag("event", name);
  }
}
$("openBtn").addEventListener("click", () => trackEvent("open_gift"));
stage.addEventListener("click", () => trackEvent("open_gift"));
$("shareBtn").addEventListener("click", () => trackEvent("share_gift"));
$("whatsappBtn").addEventListener("click", () => trackEvent("whatsapp_share"));
$("qrBtn").addEventListener("click", () => trackEvent("create_qr"));
$("customizeBtn").addEventListener("click", () => trackEvent("customize_open"));
$("applyBtn").addEventListener("click", () => trackEvent("apply_customization"));
