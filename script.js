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
const ringCollection = document.querySelector(".rings");
const detailArt = document.querySelector(".detail-art");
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
let threeRingStage = null;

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
    threeRingStage?.playEntrance();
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
  threeRingStage?.showDetail(card.dataset.season);
}

function closeRingDetails() {
  if (typeof ringDialog.close === "function") ringDialog.close();
  else ringDialog.removeAttribute("open");
  threeRingStage?.showCollection();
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
  threeRingStage?.resetEntrance();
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

function createThreeRing(THREE, season) {
  const palettes = {
    spring: { metal: 0xc98d78, highlight: 0xffe2c6, accent: 0x6f8354, stone: 0xef92aa },
    summer: { metal: 0xd7a13d, highlight: 0xffe69b, accent: 0xedb34b, stone: 0xf3a830 },
    autumn: { metal: 0xa8794a, highlight: 0xe9c98b, accent: 0xb34c37, stone: 0xa92e47 },
    winter: { metal: 0xb9cbd3, highlight: 0xf3ffff, accent: 0x8bcbd9, stone: 0x368bd8 }
  };
  const palette = palettes[season];
  const group = new THREE.Group();
  const gold = new THREE.MeshPhysicalMaterial({
    color: palette.metal,
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.13
  });
  const brightMetal = new THREE.MeshPhysicalMaterial({
    color: palette.highlight,
    metalness: 0.98,
    roughness: 0.16,
    clearcoat: 1
  });
  const accent = new THREE.MeshPhysicalMaterial({
    color: palette.accent,
    metalness: 0.55,
    roughness: 0.28,
    clearcoat: 0.8
  });
  const gemMaterial = new THREE.MeshPhysicalMaterial({
    color: palette.stone,
    metalness: 0.08,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    transmission: 0.08,
    thickness: 0.6,
    flatShading: true
  });
  const beadGeometry = new THREE.SphereGeometry(1.5, 10, 8);

  function addMesh(geometry, material, x, y, z, scaleX, scaleY, scaleZ) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (scaleX !== undefined) mesh.scale.set(scaleX, scaleY, scaleZ);
    group.add(mesh);
    return mesh;
  }

  const band = new THREE.Mesh(new THREE.TorusGeometry(37, 6.4, 18, 112), gold);
  band.castShadow = true;
  band.receiveShadow = true;
  group.add(band);

  const edgeGeometry = new THREE.TorusGeometry(37, 1.15, 8, 112);
  addMesh(edgeGeometry, brightMetal, 0, 0, 5.2);
  addMesh(edgeGeometry, gold, 0, 0, -5.2);

  const engravingGeometry = new THREE.SphereGeometry(1, 8, 6);
  for (let index = 0; index < 20; index += 1) {
    const angle = (index / 20) * Math.PI * 2;
    const bead = new THREE.Mesh(engravingGeometry, index % 2 === 0 ? brightMetal : gold);
    bead.position.set(Math.cos(angle) * 37, Math.sin(angle) * 37, 5.1);
    bead.scale.set(1.7, 1.7, 0.8);
    group.add(bead);
  }

  const setting = new THREE.Mesh(new THREE.CylinderGeometry(11, 14, 5, 10), gold);
  setting.position.set(0, 45, 5);
  group.add(setting);

  const stone = new THREE.Mesh(new THREE.OctahedronGeometry(10.5, 0), gemMaterial);
  stone.position.set(0, 55, 8);
  stone.scale.set(0.92, 1.22, 0.78);
  stone.rotation.y = Math.PI / 8;
  group.add(stone);

  const prongGeometry = new THREE.SphereGeometry(1.7, 10, 8);
  for (const x of [-9, 9]) {
    for (const y of [49, 62]) addMesh(prongGeometry, brightMetal, x, y, 14);
  }

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(8, 8, 0, 19);
  leafShape.quadraticCurveTo(-8, 8, 0, 0);
  leafShape.closePath();
  const leafGeometry = new THREE.ShapeGeometry(leafShape, 8);

  if (season === "spring") {
    for (const side of [-1, 1]) {
      const flowerX = side * 48;
      const flowerY = 16;
      for (let petal = 0; petal < 5; petal += 1) {
        const angle = (petal / 5) * Math.PI * 2;
        const blossom = addMesh(
          beadGeometry,
          gemMaterial,
          flowerX + Math.cos(angle) * 4,
          flowerY + Math.sin(angle) * 4,
          8,
          2.8,
          4,
          1.5
        );
        blossom.rotation.z = angle;
      }
      addMesh(beadGeometry, brightMetal, flowerX, flowerY, 10, 1.9, 1.9, 1.4);
      for (const leafSide of [-1, 1]) {
        const leaf = addMesh(
          leafGeometry,
          accent,
          side * 40,
          3 + leafSide * 7,
          7,
          0.55,
          0.7,
          0.7
        );
        leaf.rotation.z = side * (0.65 + leafSide * 0.3);
      }
    }
  }

  if (season === "summer") {
    const rayGeometry = new THREE.ConeGeometry(1.8, 8, 5);
    for (let index = 0; index < 10; index += 1) {
      const angle = (index / 10) * Math.PI * 2;
      const ray = addMesh(
        rayGeometry,
        brightMetal,
        Math.cos(angle) * 16,
        53 + Math.sin(angle) * 16,
        3
      );
      ray.rotation.z = -angle + Math.PI / 2;
    }
    for (const side of [-1, 1]) {
      const flame = addMesh(
        new THREE.ConeGeometry(3.2, 13, 5),
        accent,
        side * 50,
        16,
        7
      );
      flame.rotation.z = side * -0.5;
    }
  }

  if (season === "autumn") {
    for (const side of [-1, 1]) {
      for (let leafIndex = 0; leafIndex < 2; leafIndex += 1) {
        const leaf = addMesh(
          leafGeometry,
          accent,
          side * (43 + leafIndex * 5),
          7 + leafIndex * 11,
          8,
          0.8,
          0.8,
          0.8
        );
        leaf.rotation.z = side * (0.7 + leafIndex * 0.55);
        addMesh(
          new THREE.CylinderGeometry(0.45, 0.6, 12, 5),
          brightMetal,
          side * (43 + leafIndex * 5),
          11 + leafIndex * 11,
          9
        ).rotation.z = side * 0.2;
      }
    }
  }

  if (season === "winter") {
    const snowMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xb9edf5,
      metalness: 0.75,
      roughness: 0.16,
      clearcoat: 1
    });
    for (const side of [-1, 1]) {
      const snowflake = new THREE.Group();
      snowflake.position.set(side * 50, 15, 9);
      for (let arm = 0; arm < 3; arm += 1) {
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.3, 14, 1.3), snowMaterial);
        shaft.rotation.z = (arm / 3) * Math.PI;
        snowflake.add(shaft);
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(2.5, 0), brightMetal);
        crystal.position.set(0, 9, 0);
        crystal.scale.set(0.7, 1.4, 0.7);
        crystal.rotation.z = shaft.rotation.z;
        snowflake.add(crystal);
      }
      group.add(snowflake);
    }
  }

  group.rotation.set(0.92, -0.16, 0);
  group.userData.baseRotationY = group.rotation.y;
  group.userData.stone = stone;
  group.userData.materials = [gold, brightMetal, accent, gemMaterial];
  return group;
}

async function initializeThreeRings() {
  if (!("WebGLRenderingContext" in window)) return;

  let canvas = null;
  try {
    const THREE = await import("./static/js/three.module.js");
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    const environmentCanvas = document.createElement("canvas");
    environmentCanvas.width = 512;
    environmentCanvas.height = 256;
    const environmentContext = environmentCanvas.getContext("2d");
    if (!environmentContext) throw new Error("Não foi possível preparar a iluminação refletida das joias.");

    const skyGradient = environmentContext.createLinearGradient(0, 0, 0, 256);
    skyGradient.addColorStop(0, "#526b83");
    skyGradient.addColorStop(0.45, "#d5d9d4");
    skyGradient.addColorStop(0.64, "#b78a5b");
    skyGradient.addColorStop(1, "#17232d");
    environmentContext.fillStyle = skyGradient;
    environmentContext.fillRect(0, 0, 512, 256);
    for (const [x, width, tint] of [
      [46, 34, "#fff4d8"],
      [141, 18, "#fcfcff"],
      [251, 48, "#ffdfaa"],
      [366, 20, "#eff8ff"],
      [454, 32, "#f5dba5"]
    ]) {
      const reflection = environmentContext.createLinearGradient(x, 0, x + width, 0);
      reflection.addColorStop(0, "transparent");
      reflection.addColorStop(0.5, tint);
      reflection.addColorStop(1, "transparent");
      environmentContext.fillStyle = reflection;
      environmentContext.fillRect(x, 0, width, 256);
    }
    const environmentMap = new THREE.CanvasTexture(environmentCanvas);
    environmentMap.mapping = THREE.EquirectangularReflectionMapping;
    environmentMap.colorSpace = THREE.SRGBColorSpace;
    scene.environment = environmentMap;
    scene.environmentIntensity = 0.75;

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
    camera.position.set(0, 0, 500);
    scene.add(new THREE.HemisphereLight(0xc8d7e3, 0x32271f, 2.2));

    const warmLight = new THREE.DirectionalLight(0xffe2ae, 3.2);
    warmLight.position.set(-80, 110, 170);
    scene.add(warmLight);

    const coolLight = new THREE.DirectionalLight(0x9bd6f3, 2.4);
    coolLight.position.set(100, 30, 120);
    scene.add(coolLight);

    const jewelLight = new THREE.PointLight(0xffdfae, 85, 270, 2);
    jewelLight.position.set(-10, 70, 90);
    scene.add(jewelLight);

    const ringGroups = new Map();
    for (const season of Object.keys(seasons)) {
      const group = createThreeRing(THREE, season);
      scene.add(group);
      ringGroups.set(season, group);
    }

    canvas = renderer.domElement;
    canvas.className = "three-rings-canvas";
    ringCollection.prepend(canvas);
    ringCollection.classList.add("has-3d");
    ringDialog.classList.add("has-3d-ring");

    let host = ringCollection;
    let selectedSeason = null;
    let entranceStartedAt = null;
    let frameId = 0;
    let lastFrameAt = 0;

    function resizeAndPosition() {
      const hostRect = host.getBoundingClientRect();
      if (hostRect.width < 1 || hostRect.height < 1) return;

      renderer.setSize(hostRect.width, hostRect.height, false);
      camera.left = -hostRect.width / 2;
      camera.right = hostRect.width / 2;
      camera.top = hostRect.height / 2;
      camera.bottom = -hostRect.height / 2;
      camera.updateProjectionMatrix();

      if (selectedSeason) {
        const detailScale = Math.min(2.65, hostRect.width / 100, hostRect.height / 84);
        for (const [season, group] of ringGroups) {
          group.visible = season === selectedSeason;
          if (season !== selectedSeason) continue;
          group.position.set(0, 0, 0);
          group.scale.setScalar(detailScale);
        }
        return;
      }

      const hostTop = hostRect.top;
      for (const [season, group] of ringGroups) {
        group.visible = true;
        const card = ringCollection.querySelector(`[data-season="${season}"] .ring-art`);
        if (!card) continue;
        const rect = card.getBoundingClientRect();
        group.position.set(
          rect.left + rect.width / 2 - hostRect.left - hostRect.width / 2,
          hostRect.height / 2 - (rect.top + rect.height / 2 - hostTop),
          0
        );
        group.userData.baseX = group.position.x;
        group.userData.baseY = group.position.y;
        group.userData.baseScale = Math.min(1.5, Math.max(1.12, rect.width / 105));
        group.scale.setScalar(group.userData.baseScale);
      }
    }

    function renderFrame(time) {
      frameId = 0;
      if (document.visibilityState === "hidden" || (!reveal.classList.contains("is-visible") && !ringDialog.open)) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (time - lastFrameAt >= 1000 / 30) {
        if (entranceStartedAt !== null && !selectedSeason) {
          const elapsed = (time - entranceStartedAt) / 1000;
          [...ringGroups.entries()].forEach(([season, group], index) => {
            const progress = reducedMotion ? 1 : Math.min(1, Math.max(0, (elapsed - index * 0.22) / 0.82));
            const eased = 1 - Math.pow(1 - progress, 3);
            group.scale.setScalar(group.userData.baseScale * eased);
            group.position.y = group.userData.baseY + (1 - eased) * 62;
            group.rotation.y = group.userData.baseRotationY + (reducedMotion ? 0 : (1 - eased) * 0.9);
          });
        } else if (selectedSeason) {
          const selected = ringGroups.get(selectedSeason);
          if (selected) selected.rotation.y = selected.userData.baseRotationY + (reducedMotion ? 0 : Math.sin(time * 0.00065) * 0.16);
        } else {
          for (const group of ringGroups.values()) {
            group.rotation.y = group.userData.baseRotationY + (reducedMotion ? 0 : Math.sin(time * 0.0005) * 0.07);
          }
        }

        for (const group of ringGroups.values()) {
          if (group.userData.stone) group.userData.stone.rotation.y = reducedMotion ? 0 : Math.sin(time * 0.00055) * 0.15;
        }

        renderer.render(scene, camera);
        lastFrameAt = time;
      }

      if (reducedMotion) return;
      frameId = window.requestAnimationFrame(renderFrame);
    }

    function startRendering() {
      if (!frameId) frameId = window.requestAnimationFrame(renderFrame);
    }

    function stopRendering() {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    }

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(resizeAndPosition);
      resizeObserver.observe(ringCollection);
      resizeObserver.observe(detailArt);
      ringCollection.querySelectorAll(".ring-art").forEach((art) => resizeObserver.observe(art));
    }
    window.addEventListener("resize", resizeAndPosition);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") stopRendering();
      else if (reveal.classList.contains("is-visible") || ringDialog.open) startRendering();
    });

    threeRingStage = {
      playEntrance() {
        selectedSeason = null;
        entranceStartedAt = performance.now();
        for (const group of ringGroups.values()) {
          group.visible = true;
          group.scale.setScalar(0.01);
        }
        resizeAndPosition();
        startRendering();
      },
      resetEntrance() {
        entranceStartedAt = null;
        selectedSeason = null;
        for (const group of ringGroups.values()) group.scale.setScalar(1.2);
        resizeAndPosition();
      },
      showDetail(season) {
        if (!ringGroups.has(season)) return;
        selectedSeason = season;
        entranceStartedAt = null;
        host = detailArt;
        detailArt.append(canvas);
        resizeAndPosition();
        startRendering();
      },
      showCollection() {
        selectedSeason = null;
        host = ringCollection;
        ringCollection.prepend(canvas);
        resizeAndPosition();
        startRendering();
      }
    };

    resizeAndPosition();
    if (reveal.classList.contains("is-visible")) threeRingStage.playEntrance();
    else if (ringDialog.open && lastFocusedRing) threeRingStage.showDetail(lastFocusedRing.dataset.season);
  } catch (error) {
    if (canvas) canvas.remove();
    ringCollection.classList.remove("has-3d");
    ringDialog.classList.remove("has-3d-ring");
    console.error("Three.js não pôde iniciar; mantendo as alianças ilustradas em SVG.", error);
  }
}

initializeThreeRings();
