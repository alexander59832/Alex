const setupView = document.querySelector('#setup-view');
const gameView = document.querySelector('#game-view');
const modeButtons = [...document.querySelectorAll('.segment')];
const levelButtons = [...document.querySelectorAll('.level-option')];
const themeButtons = [...document.querySelectorAll('.theme-option')];
const playerTwoField = document.querySelector('.second-name');
const playerOneInput = document.querySelector('#player-one');
const playerTwoInput = document.querySelector('#player-two');
const themeCaption = document.querySelector('#theme-caption');
const cardGrid = document.querySelector('#card-grid');
const scoreboard = document.querySelector('#scoreboard');
const movesLabel = document.querySelector('#moves-label');
const pairsLabel = document.querySelector('#pairs-label');
const gameTitle = document.querySelector('#game-title');
const gameSubtitle = document.querySelector('#game-subtitle');
const gameHint = document.querySelector('#game-hint');
const celebration = document.querySelector('#celebration');
const celebrationMessage = document.querySelector('#celebration-message');
const winModal = document.querySelector('#win-modal');
const winSummary = document.querySelector('#win-summary');
const liveRegion = document.querySelector('#live-region');

const themes = {
  lilac: { name: 'Lila soñador', className: 'theme-lilac-active' },
  coral: { name: 'Coral alegre', className: 'theme-coral-active' },
  mint: { name: 'Menta fresca', className: 'theme-mint-active' },
  night: { name: 'Noche estrellada', className: 'theme-night-active' }
};
const objects = [
  { icon: '🍓', name: 'fresa' }, { icon: '🍋', name: 'limón' },
  { icon: '🍉', name: 'sandía' }, { icon: '🍍', name: 'piña' },
  { icon: '🦋', name: 'mariposa' }, { icon: '🐸', name: 'rana' },
  { icon: '🐙', name: 'pulpo' }, { icon: '🐝', name: 'abeja' },
  { icon: '🌈', name: 'arcoíris' }, { icon: '🌻', name: 'girasol' },
  { icon: '⭐', name: 'estrella' }, { icon: '🌙', name: 'luna' },
  { icon: '🎈', name: 'globo' }, { icon: '🎸', name: 'guitarra' },
  { icon: '🚀', name: 'cohete' }, { icon: '🧸', name: 'osito' }
];

let mode = 'solo';
let level = 1;
let selectedTheme = 'lilac';
let players = [];
let cards = [];
let firstCard = null;
let locked = false;
let moves = 0;
let matchedPairs = 0;
let currentPlayer = 0;
let startedAt = 0;
let timerInterval = null;
let celebrationTimeout = null;

modeButtons.forEach(button => button.addEventListener('click', () => {
  mode = button.dataset.mode;
  modeButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  playerTwoField.classList.toggle('hidden', mode !== 'duo');
}));

levelButtons.forEach(button => button.addEventListener('click', () => {
  level = Number(button.dataset.level);
  levelButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
}));

themeButtons.forEach(button => button.addEventListener('click', () => setTheme(button.dataset.theme)));

document.querySelector('#start-button').addEventListener('click', startGame);
document.querySelector('#restart-button').addEventListener('click', startGame);
document.querySelector('#back-button').addEventListener('click', showSetup);
document.querySelector('#play-again').addEventListener('click', () => {
  winModal.hidden = true;
  startGame();
});
document.querySelector('#change-settings').addEventListener('click', () => {
  winModal.hidden = true;
  showSetup();
});

function setTheme(theme) {
  selectedTheme = themes[theme] ? theme : 'lilac';
  themeButtons.forEach(button => {
    const active = button.dataset.theme === selectedTheme;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  themeCaption.textContent = themes[selectedTheme].name;
  document.body.classList.remove(...Object.values(themes).map(item => item.className));
  document.body.classList.add(themes[selectedTheme].className);
}

function startGame() {
  clearInterval(timerInterval);
  clearTimeout(celebrationTimeout);
  celebration.classList.remove('show');
  winModal.hidden = true;
  const playerOne = playerOneInput.value.trim() || 'Jugador 1';
  const playerTwo = playerTwoInput.value.trim() || 'Jugador 2';
  players = [{ name: playerOne, score: 0, seconds: 0 }];
  if (mode === 'duo') players.push({ name: playerTwo, score: 0, seconds: 0 });
  currentPlayer = 0;
  moves = 0;
  matchedPairs = 0;
  firstCard = null;
  locked = false;
  startedAt = Date.now();
  const pairCount = 8 + (level - 1) * 4;
  cards = shuffle(objects.slice(0, pairCount).flatMap((object, index) => [
    { id: `${index}-a`, icon: object.icon, name: object.name, pair: index, matched: false, flipped: false },
    { id: `${index}-b`, icon: object.icon, name: object.name, pair: index, matched: false, flipped: false }
  ]));

  gameTitle.textContent = mode === 'solo' ? '¡A encontrar parejas!' : '¡A jugar en equipo!';
  gameSubtitle.textContent = `Nivel ${level} · ${pairCount} parejas`;
  gameHint.textContent = mode === 'solo'
    ? 'Voltea dos tarjetas y encuentra las que combinan.'
    : `Turno de ${players[currentPlayer].name}. ¡Encuentra una pareja!`;
  cardGrid.style.setProperty('--columns', level === 1 ? '4' : level === 2 ? '6' : '8');
  cardGrid.setAttribute('aria-label', `Tablero de memorama con ${pairCount * 2} tarjetas`);
  renderCards();
  renderStats();
  setupView.classList.remove('active');
  setupView.hidden = true;
  gameView.hidden = false;
  gameView.classList.add('active');
  timerInterval = window.setInterval(updateTimes, 1000);
  liveRegion.textContent = `Partida iniciada. Nivel ${level}, ${pairCount} parejas. ${players[currentPlayer].name} comienza.`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showSetup() {
  clearInterval(timerInterval);
  gameView.classList.remove('active');
  gameView.hidden = true;
  setupView.hidden = false;
  setupView.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
  }
  return items;
}

function renderCards() {
  cardGrid.innerHTML = '';
  cards.forEach(card => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'memory-card';
    button.dataset.id = card.id;
    button.setAttribute('aria-label', `Tarjeta boca abajo, ${card.id}`);
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = `<span class="card-inner"><span class="card-face card-back" aria-hidden="true"></span><span class="card-face card-front" aria-hidden="true">${card.icon}</span></span>`;
    button.addEventListener('click', () => flipCard(card.id));
    cardGrid.append(button);
  });
}

function flipCard(id) {
  if (locked) return;
  const card = cards.find(item => item.id === id);
  if (!card || card.flipped || card.matched) return;
  card.flipped = true;
  updateCardElement(card);
  if (!firstCard) {
    firstCard = card;
    return;
  }

  moves += 1;
  const secondCard = card;
  const isMatch = firstCard.pair === secondCard.pair;
  if (isMatch) {
    firstCard.matched = true;
    secondCard.matched = true;
    players[currentPlayer].score += 1;
    matchedPairs += 1;
    updateCardElement(firstCard);
    updateCardElement(secondCard);
    const matchedName = firstCard.name;
    firstCard = null;
    renderStats();
    gameHint.textContent = mode === 'duo'
      ? `¡${players[currentPlayer].name} encontró ${matchedName}! Sigue jugando.`
      : `¡Encontraste ${matchedName}! Sigue buscando.`;
    celebrationMessage.textContent = '¡Pareja encontrada!';
    showCelebration();
    liveRegion.textContent = `¡Pareja de ${matchedName} encontrada! ${matchedPairs} de ${cards.length / 2}.`;
    if (matchedPairs === cards.length / 2) finishGame();
  } else {
    locked = true;
    renderStats();
    const previousPlayer = currentPlayer;
    window.setTimeout(() => {
      firstCard.flipped = false;
      secondCard.flipped = false;
      updateCardElement(firstCard);
      updateCardElement(secondCard);
      firstCard = null;
      if (mode === 'duo') {
        currentPlayer = (currentPlayer + 1) % players.length;
        gameHint.textContent = `No coinciden. Turno de ${players[currentPlayer].name}.`;
        liveRegion.textContent = `No coinciden. Ahora juega ${players[currentPlayer].name}.`;
      } else {
        gameHint.textContent = 'No coinciden. ¡Inténtalo de nuevo!';
        liveRegion.textContent = 'No coinciden. Inténtalo de nuevo.';
      }
      locked = false;
      renderStats();
    }, 850);
  }
}

function updateCardElement(card) {
  const element = cardGrid.querySelector(`[data-id="${card.id}"]`);
  if (!element) return;
  element.classList.toggle('flipped', card.flipped || card.matched);
  element.classList.toggle('matched', card.matched);
  element.disabled = card.matched;
  element.setAttribute('aria-pressed', String(card.flipped || card.matched));
  element.setAttribute('aria-label', card.matched
    ? `Pareja encontrada: ${card.name}`
    : card.flipped ? `Tarjeta: ${card.name}` : 'Tarjeta boca abajo');
}

function renderStats() {
  movesLabel.innerHTML = `Movimientos <strong>${moves}</strong>`;
  pairsLabel.innerHTML = `Parejas <strong>${matchedPairs} / ${cards.length / 2}</strong>`;
  scoreboard.innerHTML = players.map((player, index) => `
    <div class="player-stat ${index === currentPlayer ? 'current' : ''}" aria-label="${escapeHTML(player.name)}, ${player.score} parejas, ${formatTime(player.seconds)}">
      <span class="player-avatar" aria-hidden="true">${index === 0 ? '🌼' : '🌞'}</span>
      <span class="player-details"><span class="player-name">${escapeHTML(player.name)}${index === currentPlayer && mode === 'duo' ? ' · juega' : ''}</span><span class="player-score">${player.score} ${player.score === 1 ? 'pareja' : 'parejas'}</span></span>
      <span class="player-time">${formatTime(player.seconds)}</span>
    </div>`).join('');
}

function updateTimes() {
  if (document.hidden || !players.length || winModal.hidden === false) return;
  players[currentPlayer].seconds += 1;
  renderStats();
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function showCelebration() {
  celebration.classList.remove('show');
  void celebration.offsetWidth;
  celebration.classList.add('show');
  clearTimeout(celebrationTimeout);
  celebrationTimeout = window.setTimeout(() => celebration.classList.remove('show'), 1000);
}

function finishGame() {
  clearInterval(timerInterval);
  gameHint.textContent = '¡Todas las parejas están completas!';
  const summary = mode === 'duo'
    ? [...players].sort((a, b) => b.score - a.score).map(player => `${escapeHTML(player.name)}: ${player.score} parejas · ${formatTime(player.seconds)}`).join('<br>')
    : `Terminaste en ${formatTime(players[0].seconds)} con ${moves} movimientos.`;
  winSummary.innerHTML = summary;
  if (mode === 'duo') {
    const [first, second] = players;
    const winner = first.score === second.score ? '¡Empate increíble!' : `¡${escapeHTML(first.score > second.score ? first.name : second.name)} gana la partida!`;
    document.querySelector('#win-title').textContent = winner;
  } else {
    document.querySelector('#win-title').textContent = '¡Lo lograste!';
  }
  window.setTimeout(() => { winModal.hidden = false; }, 650);
  liveRegion.textContent = '¡Partida completada!';
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

setTheme('lilac');
