export class GameRenderer {
  game;
  element;

  constructor(game) {
    this.game = game;

    this.element = document.createElement('table');
    const tbody = document.createElement('tbody');
    this.element.appendChild(tbody);
    for (let i = 0; i < game.height; i++) {
      const row = tbody.insertRow();
      for (let j = 0; j < game.width; j++) {
        const cell = new CellRenderer(game.cells[i][j]);
        row.appendChild(cell.element);
      }
    }
  }

  handleKey(key) {
    if (key.length === 1 && /[a-zA-Z]/.test(key)) {
      this.game.pushCell(key.toLowerCase());
    } else if (key === 'Backspace') {
      this.game.deleteCell();
    } else if (key === 'Enter') {
      this.game.submit();
    }
  }
}

class CellRenderer {
  element;
  cell;

  constructor(cell) {
    this.cell = cell;
    this.element = document.createElement('td');
    this.element.className = cell.status;
    this.element.addEventListener('mousedown', this.advanceStatus.bind(this));

    cell.addEventListener('change', this.render.bind(this));
    cell.addEventListener('lock', () => {
      cell.removeEventListener('change', this.render.bind(this));
      this.element.removeEventListener('mousedown', this.advanceStatus.bind(this));
      this.element.classList.add('locked');
    }, { once: true });
}

  advanceStatus(event) {
    event.preventDefault();
    const states = ['absent', 'present', 'correct'];
    const currentIndex = states.indexOf(this.cell.status);
    this.cell.status = states[(currentIndex + 1) % states.length];
  }

  render() {    
    this.element.textContent = this.cell.char;
    this.element.className = this.cell.status;
  }
}