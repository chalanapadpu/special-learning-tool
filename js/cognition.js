/**
 * BrightSteps Foundational Cognition Module
 * Interactive games for Color Sorting, Shape Discrimination, and Sensory Counting.
 * Designed with large touch targets, high contrast, zero negative feedback, and voice rewards.
 */

const COLOR_ITEMS = [
  { name: 'Red Apple', color: 'red', emoji: '🍎', colorName: 'Red' },
  { name: 'Blue Whale', color: 'blue', emoji: '🐳', colorName: 'Blue' },
  { name: 'Green Frog', color: 'green', emoji: '🐸', colorName: 'Green' },
  { name: 'Yellow Banana', color: 'yellow', emoji: '🍌', colorName: 'Yellow' },
  { name: 'Red Strawberry', color: 'red', emoji: '🍓', colorName: 'Red' },
  { name: 'Blue Butterfly', color: 'blue', emoji: '🦋', colorName: 'Blue' },
  { name: 'Green Leaf', color: 'green', emoji: '🍃', colorName: 'Green' },
  { name: 'Yellow Sun', color: 'yellow', emoji: '☀️', colorName: 'Yellow' }
];

const SHAPES_DATA = [
  { id: 'circle', name: 'Circle', icon: '🔴', desc: 'Round like a ball with no corners' },
  { id: 'square', name: 'Square', icon: '🟦', desc: '4 equal sides and 4 corners' },
  { id: 'triangle', name: 'Triangle', icon: '🔺', desc: '3 sides and 3 sharp points' },
  { id: 'star', name: 'Star', icon: '⭐', desc: '5 shining points' }
];

class CognitionController {
  constructor() {
    this.currentActivity = 'colors'; // 'colors', 'shapes', 'counting'
    
    // Color sort state
    this.currentColorIndex = 0;
    this.colorQueue = [];
    this.colorScore = 0;

    // Shape state
    this.targetShape = null;

    // Counting state
    this.targetCount = 5;
    this.countedItems = 0;
  }

  init() {
    this.renderSubNav();
    this.renderActivity();
    this.bindEvents();
  }

  renderSubNav() {
    const nav = document.getElementById('cognition-subnav');
    if (!nav) return;

    nav.innerHTML = `
      <button class="subtab-btn ${this.currentActivity === 'colors' ? 'active' : ''}" data-act="colors">
        🎨 Color Sorting
      </button>
      <button class="subtab-btn ${this.currentActivity === 'shapes' ? 'active' : ''}" data-act="shapes">
        🔺 Shape Matcher
      </button>
      <button class="subtab-btn ${this.currentActivity === 'counting' ? 'active' : ''}" data-act="counting">
        🔢 Tap & Count
      </button>
    `;
  }

  renderActivity() {
    const container = document.getElementById('cognition-content');
    if (!container) return;

    if (this.currentActivity === 'colors') {
      this.initColorGame(container);
    } else if (this.currentActivity === 'shapes') {
      this.initShapeGame(container);
    } else if (this.currentActivity === 'counting') {
      this.initCountingGame(container);
    }
  }

  /* ================= COLOR SORTING ================= */
  initColorGame(container) {
    this.colorQueue = [...COLOR_ITEMS].sort(() => 0.5 - Math.random()).slice(0, 6);
    this.currentColorIndex = 0;
    this.colorScore = 0;
    this.renderColorStep(container);
  }

  renderColorStep(container) {
    if (this.currentColorIndex >= this.colorQueue.length) {
      // Completed!
      window.audioEngine.playSuccess();
      window.storageManager.logActivity(`Color Sorting Mastered: 6/6 items`, 'cognition', 2);
      container.innerHTML = `
        <div class="activity-celebrate-box">
          <span class="celebrate-emoji">🎉 🌟 🎨</span>
          <h2>Color Master!</h2>
          <p>You sorted all the colorful items into the right boxes!</p>
          <button class="btn btn-primary btn-large" id="play-color-again-btn">🔄 Play Again</button>
        </div>
      `;
      window.speechEngine.speak('Awesome! You sorted all colors correctly! You earned two stars!');
      const againBtn = document.getElementById('play-color-again-btn');
      if (againBtn) againBtn.onclick = () => this.initColorGame(container);
      return;
    }

    const currentItem = this.colorQueue[this.currentColorIndex];

    container.innerHTML = `
      <div class="cognition-instruction-bar">
        <span class="instruction-icon">🎨</span>
        <h2>Which colored box does the <strong>${currentItem.name}</strong> belong in?</h2>
        <button class="btn-sound-small" id="color-repeat-btn" title="Hear question">🔊</button>
      </div>

      <div class="color-item-stage">
        <div class="color-item-card pulse-gentle">
          <span class="item-emoji">${currentItem.emoji}</span>
          <span class="item-name">${currentItem.name}</span>
        </div>
      </div>

      <div class="color-bins-container">
        <button class="color-bin-btn bin-red" data-color="red" aria-label="Red Box">
          <span class="bin-label">RED BOX</span>
        </button>
        <button class="color-bin-btn bin-blue" data-color="blue" aria-label="Blue Box">
          <span class="bin-label">BLUE BOX</span>
        </button>
        <button class="color-bin-btn bin-green" data-color="green" aria-label="Green Box">
          <span class="bin-label">GREEN BOX</span>
        </button>
        <button class="color-bin-btn bin-yellow" data-color="yellow" aria-label="Yellow Box">
          <span class="bin-label">YELLOW BOX</span>
        </button>
      </div>

      <div class="activity-progress-indicator">
        Item ${this.currentColorIndex + 1} of ${this.colorQueue.length}
      </div>
    `;

    setTimeout(() => {
      window.speechEngine.speak(`Put the ${currentItem.name} into the matching colored box!`);
    }, 200);

    const repeatBtn = document.getElementById('color-repeat-btn');
    if (repeatBtn) {
      repeatBtn.onclick = () => {
        window.speechEngine.speak(`Which box does the ${currentItem.name} belong in?`);
      };
    }

    const bins = container.querySelectorAll('.color-bin-btn');
    bins.forEach(btn => {
      btn.onclick = () => {
        const chosenColor = btn.dataset.color;
        if (chosenColor === currentItem.color) {
          window.audioEngine.playPop();
          btn.classList.add('bin-correct');
          window.speechEngine.speak(`Yes! ${currentItem.name} is ${currentItem.colorName}!`, () => {
            this.currentColorIndex++;
            this.renderColorStep(container);
          });
        } else {
          window.audioEngine.playGentleTryAgain();
          btn.classList.add('bin-wobble');
          setTimeout(() => btn.classList.remove('bin-wobble'), 500);
          window.speechEngine.speak(`That is ${chosenColor}. Try finding the ${currentItem.colorName} box!`);
        }
      };
    });
  }

  /* ================= SHAPE MATCHING ================= */
  initShapeGame(container) {
    this.targetShape = SHAPES_DATA[Math.floor(Math.random() * SHAPES_DATA.length)];
    const shuffledChoices = [...SHAPES_DATA].sort(() => 0.5 - Math.random());

    container.innerHTML = `
      <div class="cognition-instruction-bar">
        <span class="instruction-icon">🔺</span>
        <h2>Can you touch the <strong>${this.targetShape.name.toUpperCase()}</strong>?</h2>
        <button class="btn-sound-small" id="shape-repeat-btn" title="Repeat question">🔊</button>
      </div>

      <div class="shape-prompt-hint">
        <p>${this.targetShape.desc}</p>
      </div>

      <div class="shapes-choices-grid">
        ${shuffledChoices.map(s => `
          <button class="shape-choice-card" data-shape-id="${s.id}" aria-label="${s.name}">
            <span class="shape-choice-icon">${s.icon}</span>
            <span class="shape-choice-label">${s.name}</span>
          </button>
        `).join('')}
      </div>

      <div id="shape-feedback-area"></div>
    `;

    setTimeout(() => {
      window.speechEngine.speak(`Can you find the ${this.targetShape.name}?`);
    }, 200);

    const repeatBtn = document.getElementById('shape-repeat-btn');
    if (repeatBtn) {
      repeatBtn.onclick = () => {
        window.speechEngine.speak(`Can you find the ${this.targetShape.name}?`);
      };
    }

    const cards = container.querySelectorAll('.shape-choice-card');
    cards.forEach(card => {
      card.onclick = () => {
        const id = card.dataset.shapeId;
        const selected = SHAPES_DATA.find(s => s.id === id);

        if (id === this.targetShape.id) {
          window.audioEngine.playSuccess();
          window.storageManager.logActivity(`Found Shape: ${this.targetShape.name}`, 'cognition', 1);
          card.classList.add('shape-correct');
          window.speechEngine.speak(`Great job! That is a ${this.targetShape.name}!`, () => {
            setTimeout(() => this.initShapeGame(container), 1000);
          });
        } else {
          window.audioEngine.playGentleTryAgain();
          card.classList.add('shape-wobble');
          setTimeout(() => card.classList.remove('shape-wobble'), 500);
          window.speechEngine.speak(`That is a ${selected ? selected.name : 'shape'}. Let's find the ${this.targetShape.name}!`);
        }
      };
    });
  }

  /* ================= SENSORY COUNTING ================= */
  initCountingGame(container) {
    this.targetCount = 5;
    this.countedItems = 0;

    container.innerHTML = `
      <div class="cognition-instruction-bar">
        <span class="instruction-icon">🎈</span>
        <h2>Pop each balloon to count to <strong>${this.targetCount}</strong>!</h2>
        <div class="count-target-selector">
          <button class="btn btn-secondary ${this.targetCount === 5 ? 'btn-active' : ''}" id="count-5-btn">Count to 5</button>
          <button class="btn btn-secondary ${this.targetCount === 10 ? 'btn-active' : ''}" id="count-10-btn">Count to 10</button>
        </div>
      </div>

      <div class="counting-stage" id="counting-balloons-area">
        ${Array.from({ length: this.targetCount }, (_, i) => `
          <button class="balloon-count-btn" data-index="${i + 1}" aria-label="Balloon ${i + 1}">
            <span class="balloon-graphic">🎈</span>
            <span class="balloon-num">${i + 1}</span>
          </button>
        `).join('')}
      </div>

      <div class="counter-display-badge">
        Popped: <strong id="counter-popped-val">0</strong> / <strong>${this.targetCount}</strong>
      </div>
    `;

    setTimeout(() => {
      window.speechEngine.speak(`Tap and pop each balloon to count!`);
    }, 200);

    const btn5 = document.getElementById('count-5-btn');
    const btn10 = document.getElementById('count-10-btn');
    if (btn5) {
      btn5.onclick = () => {
        this.targetCount = 5;
        this.initCountingGame(container);
      };
    }
    if (btn10) {
      btn10.onclick = () => {
        this.targetCount = 10;
        this.initCountingGame(container);
      };
    }

    const balloons = container.querySelectorAll('.balloon-count-btn');
    balloons.forEach(b => {
      b.onclick = () => {
        if (b.classList.contains('popped')) return;

        b.classList.add('popped');
        this.countedItems++;
        window.audioEngine.playPop();

        const countNum = this.countedItems;
        const countDisplay = document.getElementById('counter-popped-val');
        if (countDisplay) countDisplay.textContent = countNum;

        window.speechEngine.speak(`${countNum}!`);

        if (this.countedItems === this.targetCount) {
          setTimeout(() => {
            window.audioEngine.playSuccess();
            window.storageManager.logActivity(`Counted to ${this.targetCount} Balloons`, 'cognition', 2);
            window.speechEngine.speak(`Hooray! You popped and counted all ${this.targetCount} balloons! You are wonderful!`, () => {
              setTimeout(() => this.initCountingGame(container), 1500);
            });
          }, 600);
        }
      };
    });
  }

  bindEvents() {
    if (this.isBound) return;
    this.isBound = true;

    const nav = document.getElementById('cognition-subnav');
    if (nav) {
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('.subtab-btn');
        if (!btn) return;
        this.currentActivity = btn.dataset.act;
        window.audioEngine.playSelect();
        this.renderSubNav();
        this.renderActivity();
      });
    }
  }
}

// Global cognition controller
window.cognitionController = new CognitionController();
