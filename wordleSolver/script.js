import { Game } from "./game.js";
import { GameRenderer } from "./renderer.js";
import { Solver } from "./solver.js";

const autoFillSelect = document.getElementById('autoFill');
const resetButton = document.getElementById('reset');
const main = document.querySelector('main');
const possibleWordsDiv = document.querySelector('#possibleWords');

const words = await fetch('words.txt').then((res) => res.text()).then((text) => text.split('\n'));

resetButton.addEventListener('click', () => {
  startGame();
  resetButton.blur();
});


let game;
let renderer;
let solver;

startGame();
function startGame() {
  game = new Game(words, 6, 5);
  
  renderer?.element.remove();
  renderer = new GameRenderer(game);
  main.prepend(renderer.element);

  solver = new Solver(game);
  solver.addEventListener('update', (event) => {
    possibleWordsDiv.textContent = solver.words.join(', ');

    if (autoFillSelect.value === 'off') {
      return;
    }
    const index = autoFillSelect.value === 'first' ? 0 : Math.floor(Math.random() * solver.words.length);
    const word = solver.words[index];
    if (word) {
      for (const char of word) {
        game.pushCell(char);
      }
    }
  });
  solver.dispatchEvent(new Event('update'));
}

document.addEventListener('keydown', (event) => renderer?.handleKey(event.key));


if (navigator.userAgent.includes('Mobile')) {
  const guessForm = document.getElementById('guessForm');
  guessForm.hidden = false;
  guessForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(guessForm);
    const value = fd.get('guess').toLowerCase();
    for (const char of value) {
      game.pushCell(char);
    }
    guessForm.reset();
    game.submit();
  });
}