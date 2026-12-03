export class Solver extends EventTarget {
  game;
  words;
  rules = [];

  constructor(game) {
    super();
    this.game = game;
    this.words = structuredClone(game.words);
    game.addEventListener('submit', this.addResult.bind(this));    
  }

  addResult(event) {
    this.rules = [];
    const row = event.detail.row;

    for(let i = 0; i < row.length; i++) {
      const cell = row[i];
      const { char, status } = cell;

      if (status === 'correct') {
        this.correct(i, char);
      } else if (status === 'present') {
        this.incorrect(i, char);
        const charCount = this.countNonAbsent(row, char);
        this.atLeast(char, charCount);
      } else if (status === 'absent') {
        this.incorrect(i, char);
        const charCount = this.countNonAbsent(row, char);
        this.atMost(char, charCount);
      }
    }
    this.processRules();
    this.dispatchEvent(new Event('update'));
  }

  countNonAbsent(row, char) {
    return row.filter(cell => cell.char === char && cell.status !== 'absent').length;
  }

  processRules() {
    this.words = this.words.filter((word) => this.rules.every((rule) => rule(word)));
  }

  correct(index, char) {
    this.rules.push(
      (word) => word[index] === char
    );
  }

  incorrect(index, char) {
    this.rules.push(
      (word) => word[index] !== char
    );
  }

  atMost(char, count) {
    this.rules.push(
      count === 0 ?
      (word) => !word.includes(char) :
      (word) => word.split('').filter(c => c === char).length <= count
    );
  }

  atLeast(char, count) {
    this.rules.push(
      count === 1 ?
      (word) => word.includes(char) :
      (word) => word.split('').filter(c => c === char).length >= count
    );
  }
}
