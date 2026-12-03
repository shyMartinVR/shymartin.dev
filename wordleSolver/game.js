export class Game extends EventTarget {
  cells;

  currentRow = 0;
  currentCol = 0;

  canPush = true;
  canDelete = false;
  isOver = false;

  constructor(words, height, width) {
    super();
    this.words = words;
    this.height = height;
    this.width = width;
    this.createCells();
  }
  
  createCells() {
    this.cells = new Array(this.height);
    for (let row = 0; row < this.height; row++) {
      this.cells[row] = new Array(this.width);
      for (let col = 0; col < this.width; col++) {
        const cell = new Cell(row, col);
        this.cells[row][col] = cell;
      }
    }
  }

  pushCell(char, status = 'absent') {
    if (!this.canPush) {
      return;
    }
    const cell = this.cells[this.currentRow][this.currentCol];
    const cellAbove = this.getCellAbove();
    if (cellAbove?.status === 'correct') {
      cell.char = cellAbove.char;
      cell.status = cellAbove.status;
      cell.lock();
    } else {
      cell.char = char;
      cell.status = status;
    }
    this.currentCol++;

    if (this.currentCol >= this.width) {
      this.canPush = false;
    }
    this.canDelete = true;
  }

  deleteCell() {
    if (!this.canDelete) {
      return;
    }
    this.currentCol--;
    const cell = this.cells[this.currentRow][this.currentCol];
    cell.char = '';
    
    if (this.currentCol <= 0) {
      this.canDelete = false;
    }
    this.canPush = true;
  }

  submit() {
    if (this.isOver || this.canPush) {
      return;
    }
    const row = this.cells[this.currentRow];
    for (const cell of row) {

      cell.lock();
    }
    this.currentRow++;
    this.currentCol = 0;
    this.canDelete = false;
    if (this.currentRow < this.height) {
      this.canPush = true;
    } else {
      this.isOver = true;
    }
    this.dispatchEvent(new CustomEvent('submit', { detail: { row } }));
  }

  getCellAbove() {
    if (this.currentRow === 0) {
      return null;
    }
    return this.cells[this.currentRow - 1][this.currentCol];
  }
}

class Cell extends EventTarget {
  row;
  col;
  #char;
  #status;
  #locked = false;

  constructor(row, col, char = '', status = 'empty') {
    super();
    this.#char = char;
    this.#status = status;
    this.row = row;
    this.col = col;
  }

  lock() {
    if (this.#locked) {
      return;
    }
    this.#locked = true;
    this.dispatchEvent(new Event('lock'));
  }

  set char(value) {
    if (this.#locked) {
      return;
    }
    this.#char = value;
    if (this.#char === '') {
      this.#status = 'empty';
    }
    this.#dispatchChange();
  }

  set status(value) {
    if (this.#locked) {
      return;
    }
    if (this.#status === value || this.#char === '') {
      return;
    }

    this.#status = value;
    this.#dispatchChange();
  }

  #dispatchChange() {
    this.dispatchEvent(new CustomEvent('change', { detail: { char: this.#char, status: this.#status } }));
  }

  get char() { return this.#char; }
  get status() { return this.#status; }
  get locked() { return this.#locked; }
}
