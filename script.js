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
  float: { name: "Floaty slime", gravity: -50, bounce: 30 },
  bouncy: { name: "Bouncy slime", gravity: 10, bounce: 90 },
  heavy: { name: "Heavy slime", gravity: 75, bounce: 30 },
  wobbly: { name: "Wobbly slime", gravity: 25, bounce: 60 }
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

document.querySelectorAll(".slime-toy, #slime-blob").forEach((slime) => {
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

// The color buttons in the slime section also open a matching slime playground.
const slimePreview = document.querySelector("#slime-blob");
const previewColors = {
  blue: "classic",
  pink: "float",
  purple: "bouncy",
  green: "wobbly"
};
document.querySelectorAll(".color-choice").forEach((choice) => {
  choice.addEventListener("click", () => {
    document.querySelectorAll(".color-choice").forEach((button) => {
      button.classList.remove("selected");
      button.setAttribute("aria-pressed", "false");
    });
    choice.classList.add("selected");
    choice.setAttribute("aria-pressed", "true");
    slimePreview.className = `slime-blob slime-${choice.dataset.color}`;
    slimePreview.dataset.slime = previewColors[choice.dataset.color];
  });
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
  bubble.style.setProperty("--bubble-speed", `${4 + Math.random() * 3}s`);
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
  for (let index = 0; index < 7; index += 1) spawnBubble();
  bubbleTimer = window.setInterval(spawnBubble, 700);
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
