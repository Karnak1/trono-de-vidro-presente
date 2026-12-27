const gift = document.querySelector(".gift");
const reveal = document.querySelector(".reveal");
const message = document.querySelector(".love-message");
const replay = document.querySelector(".replay");
const audio = document.querySelector("#background-music");
const musicToggle = document.querySelector(".music-toggle");
const muteToggle = document.querySelector(".music-mute");
const audioStatus = document.querySelector(".audio-status");
const declaration = "Eu te amo mais que ontem e menos que amanhã, e sempre te amarei de estação em estação até o fim da minha vida.\n\nFeliz aniversário, única pragmática que manda em mim.";
let typingTimer;
let hasOpened = false;
let giftIsOpen = false;

function typeDeclaration() {
  window.clearInterval(typingTimer);
  message.textContent = "";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    message.textContent = declaration;
    return;
  }

  let position = 0;
  typingTimer = window.setInterval(() => {
    message.textContent += declaration[position];
    position += 1;
    if (position >= declaration.length) window.clearInterval(typingTimer);
  }, 39);
}

function syncMusicButton() {
  const playing = !audio.paused;
  musicToggle.setAttribute("aria-pressed", String(playing));
  musicToggle.setAttribute("aria-label", playing ? "Pausar música" : "Reproduzir música");
  musicToggle.querySelector(".music-label").textContent = playing ? "Pausar" : "Música";
}

function startMusic() {
  audio.volume = 0.38;
  const playback = audio.play();
  if (playback) {
    playback.then(() => {
      audioStatus.textContent = "";
      syncMusicButton();
    }).catch(() => {
      audioStatus.textContent = "Adicione static/audio/perfect.mp3 para ouvir a música.";
      syncMusicButton();
    });
  }
}

function openGift() {
  if (giftIsOpen) return;
  giftIsOpen = true;
  gift.classList.add("is-open");
  gift.setAttribute("aria-label", "Caixa de presente aberta");
  reveal.setAttribute("aria-hidden", "false");
  replay.hidden = true;
  window.setTimeout(() => {
    reveal.classList.add("is-visible");
    typeDeclaration();
  }, 460);
  window.setTimeout(() => {
    replay.hidden = false;
  }, 1100);
  if (!hasOpened) {
    hasOpened = true;
    startMusic();
  }
}

gift.addEventListener("click", openGift);

replay.addEventListener("click", () => {
  window.clearInterval(typingTimer);
  reveal.classList.remove("is-visible");
  reveal.setAttribute("aria-hidden", "true");
  giftIsOpen = false;
  gift.classList.remove("is-open");
  gift.setAttribute("aria-label", "Abrir a caixa de presente");
  replay.hidden = true;
  window.setTimeout(openGift, 140);
});

musicToggle.addEventListener("click", () => {
  if (audio.paused) startMusic();
  else audio.pause();
});

muteToggle.addEventListener("click", () => {
  audio.muted = !audio.muted;
  muteToggle.setAttribute("aria-pressed", String(audio.muted));
  muteToggle.setAttribute("aria-label", audio.muted ? "Ativar som da música" : "Silenciar música");
});

audio.addEventListener("play", syncMusicButton);
audio.addEventListener("pause", syncMusicButton);
audio.addEventListener("error", () => {
  audioStatus.textContent = "Adicione static/audio/perfect.mp3 para ouvir a música.";
  syncMusicButton();
});

const particles = document.querySelector(".particles");
for (let index = 0; index < 24; index += 1) {
  const particle = document.createElement("span");
  particle.className = "particle";
  particle.style.left = `${Math.random() * 100}%`;
  particle.style.setProperty("--duration", `${12 + Math.random() * 16}s`);
  particle.style.setProperty("--delay", `${-Math.random() * 24}s`);
  particle.style.setProperty("--drift", `${Math.round(Math.random() * 100 - 50)}px`);
  particles.append(particle);
}
