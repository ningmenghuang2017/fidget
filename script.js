// Sound effects are made in the browser, so no extra audio files are needed.
const soundButton = document.querySelector("#sound-toggle");
let soundOn = true;
let audioContext;

function playSound(kind) {
  if (!soundOn) return;

  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  audioContext = audioContext || new AudioContext();
  if (audioContext.state === "suspended") audioContext.resume();

  const oscillator = audioContext.createOscillator();
  const volume = audioContext.createGain();
  const now = audioContext.currentTime;
  const pitches = { pop: 420, squish: 220 };
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(pitches[kind], now);
  oscillator.frequency.exponentialRampToValueAtTime(pitches[kind] / 2, now + 0.12);
  volume.gain.setValueAtTime(0.06, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  oscillator.connect(volume);
  volume.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.15);
}

soundButton.addEventListener("click", () => {
  soundOn = !soundOn;
  soundButton.setAttribute("aria-pressed", String(soundOn));
  soundButton.setAttribute("aria-label", soundOn ? "Sound on. Turn sound off." : "Sound off. Turn sound on.");
  soundButton.querySelector("span").textContent = soundOn ? "Sound on" : "Sound off";
});

// Each slime gets its own color, name, and starting physics settings.
const slimeSettings = {
  classic: { name: "Classic slime", gravity: 30, bounce: 60 },
  float: { name: "Floaty slime", gravity: -70, bounce: 20 },
  bouncy: { name: "Bouncy slime", gravity: 0, bounce: 100 },
  heavy: { name: "Heavy slime", gravity: 90, bounce: 10 },
  wobbly: { name: "Wobbly slime", gravity: 10, bounce: 75 }
};
const slimeDialog = document.querySelector("#slime-dialog");
const slimeDialogTitle = document.querySelector("#slime-dialog-title");
const stageSlime = document.querySelector("#stage-slime");
const gravityControl = document.querySelector("#gravity-control");
const bounceControl = document.querySelector("#bounce-control");
let selectedSlime = "classic";

function updateSlimeControls() {
  const gravity = Number(gravityControl.value);
  const bounce = Number(bounceControl.value);
  document.querySelector("#gravity-value").textContent = `${gravity}%`;
  document.querySelector("#bounce-value").textContent = `${bounce}%`;
  stageSlime.style.setProperty("--travel-y", `${gravity * 0.32}px`);
  stageSlime.style.setProperty("--squish-scale", String(1.15 - bounce / 250));
  stageSlime.style.setProperty("--motion-duration", `${1.2 - bounce / 150}s`);
}

function openSlimePlayground(slimeType) {
  selectedSlime = slimeSettings[slimeType] ? slimeType : "classic";
  const settings = slimeSettings[selectedSlime];
  slimeDialogTitle.textContent = settings.name;
  stageSlime.className = `stage-slime slime-${selectedSlime}`;
  gravityControl.value = String(settings.gravity);
  bounceControl.value = String(settings.bounce);
  updateSlimeControls();
  slimeDialog.showModal();
  playSound("squish");
}

document.querySelectorAll(".slime-toy").forEach((slime) => {
  slime.addEventListener("click", () => openSlimePlayground(slime.dataset.slime));
});

gravityControl.addEventListener("input", updateSlimeControls);
bounceControl.addEventListener("input", updateSlimeControls);

stageSlime.addEventListener("click", () => {
  stageSlime.classList.remove("is-squishing");
  void stageSlime.offsetWidth;
  stageSlime.classList.add("is-squishing");
  playSound("squish");
});

// Kneading stretches the dough upward, then lets it squash back down.
const doughBlob = document.querySelector("#dough-blob");
doughBlob.addEventListener("click", () => {
  doughBlob.classList.remove("kneading");
  void doughBlob.offsetWidth;
  doughBlob.classList.add("kneading");
  playSound("squish");
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

// Bubbles rise across the game area. Tapping one pops it and adds a point.
const bubbleDialog = document.querySelector("#bubble-dialog");
const bubbleField = document.querySelector("#bubble-field");
const bubbleScore = document.querySelector("#bubble-score");
let poppedBubbles = 0;
let bubbleTimer;
const bubbleColors = ["#9bd8f5", "#b9a8f0", "#f0a8c0", "#a4dec3", "#f2d080"];

function spawnBubble() {
  if (bubbleField.querySelectorAll(".bubble").length >= 18) return;

  const bubble = document.createElement("button");
  const size = 38 + Math.floor(Math.random() * 48);
  const color = bubbleColors[Math.floor(Math.random() * bubbleColors.length)];
  bubble.className = "bubble";
  bubble.type = "button";
  bubble.setAttribute("aria-label", "Pop bubble");
  bubble.style.setProperty("--bubble-size", `${size}px`);
  bubble.style.setProperty("--bubble-color", color);
  bubble.style.setProperty("--bubble-speed", `${9 + Math.random() * 6}s`);
  bubble.style.left = `${Math.random() * 88 + 3}%`;
  bubble.addEventListener("click", () => {
    poppedBubbles += 1;
    bubbleScore.textContent = String(poppedBubbles);
    bubble.remove();
    playSound("pop");
  });
  bubble.addEventListener("animationend", () => bubble.remove());
  bubbleField.append(bubble);
}

function startBubbleGame() {
  window.clearInterval(bubbleTimer);
  bubbleField.replaceChildren();
  poppedBubbles = 0;
  bubbleScore.textContent = "0";
  for (let index = 0; index < 5; index += 1) spawnBubble();
  bubbleTimer = window.setInterval(spawnBubble, 1400);
}

document.querySelector("#start-bubble-game").addEventListener("click", () => {
  bubbleDialog.showModal();
  startBubbleGame();
});
document.querySelector("#restart-bubbles").addEventListener("click", startBubbleGame);
bubbleDialog.addEventListener("close", () => {
  window.clearInterval(bubbleTimer);
  bubbleField.replaceChildren();
});
