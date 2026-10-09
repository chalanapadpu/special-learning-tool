/**
 * BrightSteps Activities of Daily Living (ADL) Routine Sequencer
 * Teaches sequential thinking, independence, and daily life hygiene skills
 * through tactile visual cards and voice narration.
 */

const ROUTINES_DATA = [
  {
    id: 'wash_hands',
    title: 'Washing Hands',
    icon: '🧼',
    description: 'Learn the 5 steps to clean and germ-free hands.',
    steps: [
      { order: 1, title: 'Wet Hands', icon: '💧', text: 'Turn on water and wet both hands.' },
      { order: 2, title: 'Apply Soap', icon: '🧼', text: 'Put soap on hands and make soapy bubbles.' },
      { order: 3, title: 'Scrub 20 Seconds', icon: '🤲', text: 'Rub palms, between fingers, and back of hands.' },
      { order: 4, title: 'Rinse with Water', icon: '🚿', text: 'Rinse all the bubbles away under clean water.' },
      { order: 5, title: 'Dry Hands', icon: '🧻', text: 'Dry hands completely with a clean towel.' }
    ]
  },
  {
    id: 'brush_teeth',
    title: 'Brushing Teeth',
    icon: '🪥',
    description: 'Keep your teeth sparkling clean and healthy.',
    steps: [
      { order: 1, title: 'Get Toothbrush', icon: '🪥', text: 'Pick up toothbrush and toothpaste.' },
      { order: 2, title: 'Squeeze Paste', icon: '🧴', text: 'Put a pea-sized amount of toothpaste on brush.' },
      { order: 3, title: 'Brush Gently', icon: '😁', text: 'Brush round and round on top, bottom, and front.' },
      { order: 4, title: 'Rinse & Spit', icon: '🚰', text: 'Rinse mouth with water and spit in the sink.' },
      { order: 5, title: 'Clean Smile', icon: '✨', text: 'Wash brush and admire your sparkling clean smile!' }
    ]
  },
  {
    id: 'get_dressed',
    title: 'Getting Dressed',
    icon: '👕',
    description: 'Practice putting on clothes step-by-step.',
    steps: [
      { order: 1, title: 'Put on Shirt', icon: '👕', text: 'Pull shirt over head and put arms through sleeves.' },
      { order: 2, title: 'Put on Pants', icon: '👖', text: 'Step one foot at a time into pants and pull up.' },
      { order: 3, title: 'Put on Socks', icon: '🧦', text: 'Slide clean socks over toes and heels.' },
      { order: 4, title: 'Put on Shoes', icon: '👟', text: 'Put on shoes and velcro or tie them tight.' },
      { order: 5, title: 'Grab Backpack', icon: '🎒', text: 'Pick up your school bag. You are ready to go!' }
    ]
  },
  {
    id: 'eat_snack',
    title: 'Snack / Lunch Time',
    icon: '🥪',
    description: 'Calm and clean mealtime routine.',
    steps: [
      { order: 1, title: 'Wash Hands', icon: '🧼', text: 'Always wash hands before touching food.' },
      { order: 2, title: 'Sit at Table', icon: '🪑', text: 'Sit down calmly at your chair and table.' },
      { order: 3, title: 'Eat Calmly', icon: '🥪', text: 'Take small bites and chew with mouth closed.' },
      { order: 4, title: 'Drink Water', icon: '🥛', text: 'Take sips of water to stay refreshed.' },
      { order: 5, title: 'Clean Up', icon: '🗑️', text: 'Throw trash in bin and place plate in the sink.' }
    ]
  }
];

class RoutinesController {
  constructor() {
    this.selectedRoutine = ROUTINES_DATA[0];
    this.currentStepIndex = 0; // step being placed
    this.placedSteps = [];
    this.shuffledSteps = [];
    this.mode = 'learn'; // 'learn' (guided walkthrough) or 'puzzle' (sequencing game)
  }

  init() {
    this.renderRoutineSelector();
    this.startRoutine(this.selectedRoutine.id);
    this.bindEvents();
  }

  renderRoutineSelector() {
    const list = document.getElementById('routine-tab-list');
    if (!list) return;

    list.innerHTML = ROUTINES_DATA.map(r => `
      <button class="routine-picker-btn ${this.selectedRoutine.id === r.id ? 'active' : ''}" data-routine-id="${r.id}">
        <span class="picker-icon">${r.icon}</span>
        <span class="picker-title">${r.title}</span>
      </button>
    `).join('');
  }

  startRoutine(routineId) {
    const routine = ROUTINES_DATA.find(r => r.id === routineId);
    if (!routine) return;

    this.selectedRoutine = routine;
    this.placedSteps = [];
    this.shuffledSteps = [...routine.steps].sort(() => 0.5 - Math.random());
    this.currentStepIndex = 0;

    this.renderRoutineSelector();
    this.renderView();
  }

  renderView() {
    const container = document.getElementById('routine-interactive-area');
    if (!container) return;

    const totalSteps = this.selectedRoutine.steps.length;
    const isCompleted = this.placedSteps.length === totalSteps;

    container.innerHTML = `
      <div class="routine-header-banner">
        <div class="routine-banner-info">
          <h2>${this.selectedRoutine.icon} ${this.selectedRoutine.title}</h2>
          <p>${this.selectedRoutine.description}</p>
        </div>
        <div class="routine-mode-switch">
          <button class="btn btn-secondary ${this.mode === 'learn' ? 'btn-active' : ''}" id="mode-learn-btn">
            📖 Step Walkthrough
          </button>
          <button class="btn btn-secondary ${this.mode === 'puzzle' ? 'btn-active' : ''}" id="mode-puzzle-btn">
            🧩 Step Puzzle
          </button>
        </div>
      </div>

      ${this.mode === 'learn' ? this.renderLearnModeHtml() : this.renderPuzzleModeHtml(isCompleted)}
    `;

    this.bindViewControls();
  }

  renderLearnModeHtml() {
    return `
      <div class="routine-steps-timeline">
        ${this.selectedRoutine.steps.map((st, i) => `
          <div class="routine-step-row" onclick="window.audioEngine.playPop(); window.speechEngine.speak('Step ${st.order}: ${st.text}')">
            <div class="routine-step-badge">${st.order}</div>
            <div class="routine-step-icon">${st.icon}</div>
            <div class="routine-step-content">
              <h3>${st.title}</h3>
              <p>${st.text}</p>
            </div>
            <button class="btn-sound-small" title="Listen to step" aria-label="Listen to step ${st.order}">🔊</button>
          </div>
        `).join('')}
      </div>
      <div class="routine-action-footer">
        <button class="btn btn-primary btn-large" id="play-all-steps-btn">
          🔊 Read All Steps
        </button>
        <button class="btn btn-accent btn-large" id="try-puzzle-btn">
          🧩 Test Your Memory! (Puzzle Mode)
        </button>
      </div>
    `;
  }

  renderPuzzleModeHtml(isCompleted) {
    if (isCompleted) {
      return `
        <div class="routine-complete-celebration">
          <div class="celebration-trophy">🏆 ⭐ ⭐</div>
          <h2>Outstanding Work!</h2>
          <p>You put all ${this.selectedRoutine.steps.length} steps of <strong>${this.selectedRoutine.title}</strong> in the right order!</p>
          <div class="celebration-actions">
            <button class="btn btn-primary btn-large" id="reset-puzzle-btn">🔄 Practice Again</button>
          </div>
        </div>
      `;
    }

    const nextOrderNeeded = this.placedSteps.length + 1;

    return `
      <div class="puzzle-instructions">
        <span class="prompt-bulb">💡</span>
        <p>What is <strong>Step ${nextOrderNeeded}</strong>? Tap the correct card below to place it into the timeline!</p>
      </div>

      <div class="puzzle-timeline-slots">
        ${this.selectedRoutine.steps.map((st, i) => {
          const placed = this.placedSteps[i];
          if (placed) {
            return `
              <div class="slot-box placed">
                <span class="slot-num">${i + 1}</span>
                <span class="slot-icon">${placed.icon}</span>
                <span class="slot-name">${placed.title}</span>
              </div>
            `;
          } else if (i === this.placedSteps.length) {
            return `
              <div class="slot-box active-target">
                <span class="slot-num">${i + 1}</span>
                <span class="slot-hint">Place Step ${i + 1} Here</span>
              </div>
            `;
          } else {
            return `
              <div class="slot-box locked">
                <span class="slot-num">${i + 1}</span>
                <span class="slot-hint">Waiting</span>
              </div>
            `;
          }
        }).join('')}
      </div>

      <h3 class="puzzle-choices-title">Pick the next step:</h3>
      <div class="puzzle-choices-grid">
        ${this.shuffledSteps.filter(s => !this.placedSteps.some(p => p.order === s.order)).map(s => `
          <button class="puzzle-card-choice" data-order="${s.order}" aria-label="${s.title}">
            <span class="puzzle-card-icon">${s.icon}</span>
            <strong class="puzzle-card-title">${s.title}</strong>
            <span class="puzzle-card-desc">${s.text}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  handlePuzzleChoice(order) {
    const nextNeeded = this.placedSteps.length + 1;
    const stepObj = this.selectedRoutine.steps.find(s => s.order === order);

    if (order === nextNeeded) {
      // Correct step placed!
      window.audioEngine.playPop();
      this.placedSteps.push(stepObj);
      window.speechEngine.speak(`Yes! Step ${nextNeeded}: ${stepObj.text}`);

      if (this.placedSteps.length === this.selectedRoutine.steps.length) {
        // Routine completed!
        setTimeout(() => {
          window.audioEngine.playSuccess();
          window.speechEngine.speak(`Hooray! You completed the ${this.selectedRoutine.title} routine! You are an independent superstar!`);
          window.storageManager.logActivity(`Completed Routine: ${this.selectedRoutine.title}`, 'routines', 2);
          this.renderView();
        }, 800);
      } else {
        this.renderView();
      }
    } else {
      // Gentle encouragement
      window.audioEngine.playGentleTryAgain();
      window.speechEngine.speak(`That is step ${order}. Let's look for step ${nextNeeded}. Try another card!`);
    }
  }

  bindEvents() {
    if (this.isBound) return;
    this.isBound = true;

    const list = document.getElementById('routine-tab-list');
    if (list) {
      list.addEventListener('click', (e) => {
        const btn = e.target.closest('.routine-picker-btn');
        if (!btn) return;
        window.audioEngine.playSelect();
        this.startRoutine(btn.dataset.routineId);
      });
    }
  }

  bindViewControls() {
    const learnBtn = document.getElementById('mode-learn-btn');
    const puzzleBtn = document.getElementById('mode-puzzle-btn');
    const tryPuzzleBtn = document.getElementById('try-puzzle-btn');
    const resetPuzzleBtn = document.getElementById('reset-puzzle-btn');
    const playAllBtn = document.getElementById('play-all-steps-btn');

    if (learnBtn) {
      learnBtn.onclick = () => {
        this.mode = 'learn';
        window.audioEngine.playSelect();
        this.renderView();
      };
    }
    if (puzzleBtn) {
      puzzleBtn.onclick = () => {
        this.mode = 'puzzle';
        this.placedSteps = [];
        this.shuffledSteps = [...this.selectedRoutine.steps].sort(() => 0.5 - Math.random());
        window.audioEngine.playSelect();
        this.renderView();
        window.speechEngine.speak(`What is step 1 for ${this.selectedRoutine.title}?`);
      };
    }
    if (tryPuzzleBtn) {
      tryPuzzleBtn.onclick = () => {
        this.mode = 'puzzle';
        this.placedSteps = [];
        this.shuffledSteps = [...this.selectedRoutine.steps].sort(() => 0.5 - Math.random());
        this.renderView();
        window.speechEngine.speak(`What is step 1 for ${this.selectedRoutine.title}?`);
      };
    }
    if (resetPuzzleBtn) {
      resetPuzzleBtn.onclick = () => {
        this.placedSteps = [];
        this.shuffledSteps = [...this.selectedRoutine.steps].sort(() => 0.5 - Math.random());
        window.audioEngine.playSelect();
        this.renderView();
        window.speechEngine.speak(`What is step 1?`);
      };
    }
    if (playAllBtn) {
      playAllBtn.onclick = () => {
        const fullScript = this.selectedRoutine.steps.map(s => `Step ${s.order}: ${s.text}`).join('. ');
        window.speechEngine.speak(fullScript);
      };
    }

    // Puzzle choices click
    const choicesGrid = document.querySelector('.puzzle-choices-grid');
    if (choicesGrid) {
      choicesGrid.onclick = (e) => {
        const btn = e.target.closest('.puzzle-card-choice');
        if (!btn) return;
        const order = parseInt(btn.dataset.order);
        this.handlePuzzleChoice(order);
      };
    }
  }
}

// Global routines controller
window.routinesController = new RoutinesController();
