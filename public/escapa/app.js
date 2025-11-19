// === REFERENCIAS DOM ===
const player = document.getElementById('player');
const doc = document.getElementById('doc');
const gameArea = document.getElementById('game-area');
const backgroundMusic = document.getElementById('background-music');
const difficultySelector = document.getElementById('difficulty-selector');
const startOverlay = document.getElementById('start-overlay');
const startBtn = document.getElementById('start-btn');
const musicToggle = document.getElementById('music-toggle');
const musicVolume = document.getElementById('music-volume');

// === ESTADO ===
let playerPosition = { x: 100, y: 100 };
let docPosition = { x: 300, y: 300 };
let musicStarted = false;
let gameStarted = false;

const ENEMY_PROFILES = {
  'facil':  { name: 'Nightwing', speed: 0.5,  imageClass: 'nightwing', musicFile: 'nightwing_theme.mp3' },
  'normal': { name: 'Batman',    speed: 1,  imageClass: 'batman',    musicFile: 'batman_theme.mp3' },
  'dificil':{ name: 'Red Hood',  speed: 2,  imageClass: 'redhood',   musicFile: 'redhood_theme.mp3' }
};

let currentDifficulty = 'normal';
const playerSpeed = 40;

// === FUNCIONES ===
function startMusic() {
  if (!musicStarted) {
    backgroundMusic.volume = Number(musicVolume?.value ?? 0.5);
    backgroundMusic.play().catch(err => {
      console.log('No se pudo reproducir automáticamente:', err);
    });
    musicStarted = true;
  } else {
    if (musicToggle?.checked) {
      backgroundMusic.play().catch(()=>{});
    }
  }
}

function applyDifficulty(difficultyKey) {
  const profile = ENEMY_PROFILES[difficultyKey];
  if (!profile) return;

  currentDifficulty = difficultyKey;

  // Imagen
  doc.className = 'character ' + profile.imageClass;

  // Música (solo si ya inició el juego, para evitar autoplay)
  const wasPlaying = !backgroundMusic.paused;
  backgroundMusic.pause();
  backgroundMusic.src = profile.musicFile;
  backgroundMusic.load();
  if (wasPlaying && musicToggle?.checked) {
    backgroundMusic.play().catch(()=>{});
  }
}

function movedoc() {
  const docSpeed = ENEMY_PROFILES[currentDifficulty].speed;

  if (docPosition.x < playerPosition.x) docPosition.x += docSpeed;
  else if (docPosition.x > playerPosition.x) docPosition.x -= docSpeed;

  if (docPosition.y < playerPosition.y) docPosition.y += docSpeed;
  else if (docPosition.y > playerPosition.y) docPosition.y -= docSpeed;

  updatePositions();
  checkCollision();
}

function updatePositions() {
  player.style.transform = `translate(${playerPosition.x}px, ${playerPosition.y}px)`;
  doc.style.transform = `translate(${docPosition.x}px, ${docPosition.y}px)`;
}

function checkCollision() {
  if (
    Math.abs(playerPosition.x - docPosition.x) < 50 &&
    Math.abs(playerPosition.y - docPosition.y) < 50
  ) {
    alert('¡mamaste!');
    resetGame();
  }
}

// ✅ Reinicio interno sin multiplicar velocidad
function resetGame() {
  // Pausamos el bucle momentáneamente
  const wasRunning = gameStarted;
  gameStarted = false;

  // Restablecer posiciones
  playerPosition = { x: 100, y: 100 };
  docPosition = { x: 300, y: 300 };
  updatePositions();

  // Mantener dificultad actual (NO volver a llamar applyDifficulty aquí para evitar efectos colaterales)
  // Música: si estaba sonando y el toggle está activo, reiniciamos al inicio
  if (musicToggle?.checked && !backgroundMusic.paused) {
    backgroundMusic.currentTime = 0;
    backgroundMusic.play().catch(() => {});
  }

  // Reanudar el bucle una vez estabilizado el reset
  if (wasRunning) {
    setTimeout(() => {
      gameStarted = true;
      requestAnimationFrame(gameLoop);
    }, 100);
  }
}

function gameLoop() {
  if (!gameStarted) return;
  movedoc();
  requestAnimationFrame(gameLoop);
}

// === EVENTOS ===
window.addEventListener('keydown', (event) => {
  if (!gameStarted) return; // hasta que inicie
  switch (event.key) {
    case 'ArrowUp':
      playerPosition.y = Math.max(0, playerPosition.y - playerSpeed);
      break;
    case 'ArrowDown':
      playerPosition.y = Math.min(gameArea.clientHeight - 50, playerPosition.y + playerSpeed);
      break;
    case 'ArrowLeft':
      playerPosition.x = Math.max(0, playerPosition.x - playerSpeed);
      break;
    case 'ArrowRight':
      playerPosition.x = Math.min(gameArea.clientWidth - 50, playerPosition.x + playerSpeed);
      break;
  }
  updatePositions();
});

// Cambio de dificultad
difficultySelector.addEventListener('change', (e) => {
  applyDifficulty(e.target.value);
});

// Toggle música
musicToggle.addEventListener('change', (e) => {
  if (e.target.checked) {
    if (gameStarted) startMusic();
  } else {
    backgroundMusic.pause();
  }
});

// Volumen música
musicVolume.addEventListener('input', (e) => {
  backgroundMusic.volume = Number(e.target.value);
});

// Iniciar con clic (overlay o botón)
function startGame() {
  if (gameStarted) return;
  gameStarted = true;
  startOverlay.style.display = 'none';
  applyDifficulty(currentDifficulty);
  updatePositions();
  if (musicToggle?.checked) startMusic();
  requestAnimationFrame(gameLoop);
}

startOverlay.addEventListener('click', startGame);
startOverlay.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    startGame();
  }
});
startBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  startGame();
});

// DOM listo
document.addEventListener('DOMContentLoaded', () => {
  applyDifficulty(currentDifficulty);
  updatePositions();
});
