// Sounds are made in the browser, so the website does not need audio files.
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
  const pitches = { pop: 420, squish: 220, spin: 520, click: 680 };
  oscillator.type = kind === "click" ? "square" : "sine";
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

// Restart a little animation every time a toy is pressed.
function animate(element) {
  element.classList.remove("playing");
  void element.offsetWidth;
  element.classList.add("playing");
}

document.querySelectorAll(".toy").forEach((toy) => {
  toy.addEventListener("click", () => {
    if (toy.classList.contains("toy-switch")) {
      toy.setAttribute("aria-pressed", String(toy.getAttribute("aria-pressed") !== "true"));
    }
    animate(toy);
    playSound(toy.dataset.sound);
  });
});

// Color buttons change the slime; pressing the slime makes it squish.
const slime = document.querySelector("#slime-blob");
document.querySelectorAll(".color-choice").forEach((choice) => {
  choice.addEventListener("click", () => {
    document.querySelectorAll(".color-choice").forEach((button) => {
      button.classList.remove("selected");
      button.setAttribute("aria-pressed", "false");
    });
    choice.classList.add("selected");
    choice.setAttribute("aria-pressed", "true");
    slime.className = `slime-blob slime-${choice.dataset.color}`;
    playSound("pop");
  });
});
slime.addEventListener("click", () => {
  animate(slime);
  playSound("squish");
});

// Show a different happy thought each time the surprise button is pressed.
const thoughts = [
  "You make the world a little brighter just by being you.",
  "A tiny break can make a big difference.",
  "You are full of wonderful ideas.",
  "There is always room for a little more joy.",
  "You deserve a moment to relax and play."
];
let thoughtIndex = 0;
document.querySelector("#thought-button").addEventListener("click", () => {
  thoughtIndex = (thoughtIndex + 1) % thoughts.length;
  document.querySelector("#happy-thought").textContent = thoughts[thoughtIndex];
  playSound("pop");
});
