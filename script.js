const gift = document.querySelector(".gift");
const reveal = document.querySelector(".reveal");
const message = document.querySelector(".love-message");
const replay = document.querySelector(".replay");
const audio = document.querySelector("#background-music");
const musicToggle = document.querySelector(".music-toggle");
const muteToggle = document.querySelector(".music-mute");
const volumeSlider = document.querySelector(".volume-slider");
const audioStatus = document.querySelector(".audio-status");
const ringDialog = document.querySelector(".ring-dialog");
const declaration = "Eu te amo mais que ontem e menos que amanhã, e sempre te amarei de estação em estação até o fim da minha vida.\n\nFeliz aniversário, única pragmática que manda em mim.";

const seasons = {
  spring: {
    name: "Aliança do Renascimento",
    label: "Primavera",
    poem: "Mesmo depois do mais longo inverno, meu coração sempre encontra o caminho de volta a você.",
    craft: "Ouro rosé trabalhado em ramos e pequenas flores. No centro, uma turmalina rosa talhada em pétalas recebe a primeira luz da manhã."
  },
  summer: {
    name: "Aliança da Eternidade",
    label: "Verão",
    poem: "Que o nosso amor brilhe, cálido e indomável, por todos os dias que ainda virão.",
    craft: "Ouro amarelo polido guarda raios de sol gravados à mão. Um citrino cor de âmbar arde no centro como o último pôr do sol do verão."
  },
  autumn: {
    name: "Aliança das Memórias",
    label: "Outono",
    poem: "Cada instante contigo é uma folha dourada que o tempo não pode levar.",
    craft: "Ouro champanhe envelhecido envolve folhas de cobre esculpidas. Uma granada profunda reúne todas as cores das histórias que vivemos."
  },
  winter: {
    name: "Aliança da Eternidade",
    label: "Inverno",
    poem: "Mesmo sob o céu mais frio, é nos teus braços que encontro meu lugar mais quente.",
    craft: "Prata branca entalhada em flocos de neve e estrelas. Uma safira azul, clara como gelo sob a lua, guarda o silêncio das noites eternas."
  }
};

let typingTimer;
let hasOpened = false;
let giftIsOpen = false;
let lastFocusedRing = null;

audio.volume = Number(volumeSlider.value);

function typeDeclaration() {
  window.clearInterval(typingTimer);
  message.textContent = "";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    message.textContent = declaration;
    return;
  }

  let position = 0;
  typingTimer = window.setInterval(() => {
    message.textContent += declaration[position];
    position += 1;
    if (position >= declaration.length) window.clearInterval(typingTimer);
  }, 38);
}

function syncMusicButton() {
  const playing = !audio.paused;
  musicToggle.setAttribute("aria-pressed", String(playing));
  musicToggle.setAttribute("aria-label", playing ? "Pausar música" : "Reproduzir música");
  musicToggle.querySelector(".music-label").textContent = playing ? "Pausar" : "Música";
  muteToggle.setAttribute("aria-pressed", String(audio.muted));
  muteToggle.setAttribute("aria-label", audio.muted ? "Ativar som da música" : "Silenciar música");
  volumeSlider.value = audio.volume.toFixed(2);
}

function startMusic() {
  const playback = audio.play();
  if (playback) {
    playback.then(() => {
      audioStatus.textContent = "";
      syncMusicButton();
    }).catch(() => {
      audioStatus.textContent = "Não foi possível iniciar a música. Use o controle para tentar novamente.";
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

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealDelay = reducedMotion ? 0 : 1850;
  window.setTimeout(() => {
    reveal.classList.add("is-visible");
    typeDeclaration();
  }, revealDelay);
  window.setTimeout(() => {
    replay.hidden = false;
  }, revealDelay + (reducedMotion ? 50 : 2100));

  if (!hasOpened) {
    hasOpened = true;
    startMusic();
  }
}

function showRingDetails(card) {
  const season = seasons[card.dataset.season];
  if (!season) return;

  lastFocusedRing = card;
  ringDialog.querySelector(".detail-season").textContent = season.label;
  ringDialog.querySelector(".detail-title").textContent = season.name;
  ringDialog.querySelector(".detail-poem").textContent = season.poem;
  ringDialog.querySelector(".detail-craft").textContent = season.craft;
  ringDialog.querySelector(".detail-ring-use").setAttribute("href", `#ring-${card.dataset.season}`);

  if (typeof ringDialog.showModal === "function") ringDialog.showModal();
  else ringDialog.setAttribute("open", "");
}

function closeRingDetails() {
  if (typeof ringDialog.close === "function") ringDialog.close();
  else ringDialog.removeAttribute("open");
  if (lastFocusedRing) lastFocusedRing.focus();
}

gift.addEventListener("click", openGift);

document.querySelectorAll(".ring-card").forEach((card) => {
  card.addEventListener("click", () => showRingDetails(card));
});

document.querySelector(".detail-close").addEventListener("click", closeRingDetails);
document.querySelector(".detail-back").addEventListener("click", closeRingDetails);
ringDialog.addEventListener("click", (event) => {
  if (event.target === ringDialog) closeRingDetails();
});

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
  syncMusicButton();
});

volumeSlider.addEventListener("input", () => {
  audio.volume = Number(volumeSlider.value);
  if (audio.volume > 0) audio.muted = false;
  syncMusicButton();
});

audio.addEventListener("play", syncMusicButton);
audio.addEventListener("pause", syncMusicButton);
audio.addEventListener("volumechange", syncMusicButton);
audio.addEventListener("error", () => {
  audioStatus.textContent = "Não foi possível carregar static/audio/perfect.mp3.";
  syncMusicButton();
});

const particles = document.querySelector(".particles");
for (let index = 0; index < 24; index += 1) {
  const particle = document.createElement("span");
  particle.className = "particle";
  particle.style.left = `${Math.random() * 100}%`;
  particle.style.setProperty("--duration", `${13 + Math.random() * 17}s`);
  particle.style.setProperty("--delay", `${-Math.random() * 26}s`);
  particle.style.setProperty("--drift", `${Math.round(Math.random() * 100 - 50)}px`);
  particles.append(particle);
}
