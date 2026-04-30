import { Game } from './game';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
if (!canvas) {
  throw new Error('无法找到 canvas 元素');
}

const game = new Game(canvas);

const levelNumElement = document.getElementById('level-num') as HTMLElement;
const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
const btnClear = document.getElementById('btn-clear') as HTMLButtonElement;
const btnNext = document.getElementById('btn-next') as HTMLButtonElement;

const winModal = document.getElementById('win-modal') as HTMLElement;
const loseModal = document.getElementById('lose-modal') as HTMLElement;
const btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
const btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;

function updateLevelDisplay(): void {
  if (levelNumElement) {
    levelNumElement.textContent = String(game.getCurrentLevelNumber());
  }
}

updateLevelDisplay();

game.onWin = () => {
  winModal.classList.add('active');
};

game.onLose = () => {
  loseModal.classList.add('active');
};

btnStart.addEventListener('click', () => {
  game.start();
  btnStart.disabled = true;
});

btnReset.addEventListener('click', () => {
  game.reset();
  btnStart.disabled = false;
  winModal.classList.remove('active');
  loseModal.classList.remove('active');
});

btnClear.addEventListener('click', () => {
  game.clearLines();
});

btnNext.addEventListener('click', () => {
  game.nextLevel();
  updateLevelDisplay();
  btnStart.disabled = false;
});

btnNextLevel.addEventListener('click', () => {
  winModal.classList.remove('active');
  game.nextLevel();
  updateLevelDisplay();
  btnStart.disabled = false;
});

btnRetry.addEventListener('click', () => {
  loseModal.classList.remove('active');
  game.reset();
  btnStart.disabled = false;
});
