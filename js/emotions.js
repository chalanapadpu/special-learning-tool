/**
 * BrightSteps Social-Emotional Learning (SEL) Module
 * Helps students identify, label, and regulate emotions.
 * Includes Daily Mood Check-In, Emotion Matching Game, and Coping Strategy Cards.
 */

const EMOTIONS_DATA = [
  {
    id: 'happy',
    name: 'Happy',
    emoji: '😊',
    color: '#FFEAA7',
    description: 'Feeling joyful, smiling, and energetic.',
    speechCheckIn: 'You feel happy today! That brings sunshine to our classroom!',
    coping: ['Share a smile with a friend', 'Sing a cheerful song', 'Draw a happy picture']
  },
  {
    id: 'calm',
    name: 'Calm',
    emoji: '😌',
    color: '#DFF9FB',
    description: 'Feeling peaceful, relaxed, and safe.',
    speechCheckIn: 'You feel calm and peaceful. Your body is relaxed and ready.',
    coping: ['Enjoy the quiet moment', 'Read a favorite story', 'Listen to nature sounds']
  },
  {
    id: 'sad',
    name: 'Sad',
    emoji: '😢',
    color: '#74B9FF',
    description: 'Feeling down, tears, or wanting comfort.',
    speechCheckIn: 'It is okay to feel sad. All feelings are okay. We care about you.',
    coping: ['Ask for a gentle hug', 'Talk to your teacher or friend', 'Hold a soft toy or blanket', 'Drink warm water']
  },
  {
    id: 'angry',
    name: 'Angry',
    emoji: '😠',
    color: '#FF7675',
    description: 'Feeling upset, tight fists, or frustrated.',
    speechCheckIn: 'You are feeling angry right now. That is okay. Let us help your body feel calm.',
    coping: ['Stop and rest your hands', 'Take 3 slow deep breaths', 'Drink a sip of cold water', 'Ask for a quiet break in the Zen corner']
  },
  {
    id: 'tired',
    name: 'Tired',
    emoji: '😴',
    color: '#DFE6E9',
    description: 'Low energy, heavy eyes, wanting to rest.',
    speechCheckIn: 'You are feeling sleepy or tired. Resting your body is very good.',
    coping: ['Rest your head on your desk or pillow', 'Take slow calm breaths', 'Drink water', 'Listen to peaceful chimes']
  },
  {
    id: 'excited',
    name: 'Excited',
    emoji: '🤩',
    color: '#FD79A8',
    description: 'Lots of bubbly energy and enthusiasm!',
    speechCheckIn: 'You are feeling super excited! Let us do some fun learning together!',
    coping: ['Do 5 gentle wall pushes', 'Jump 3 times safely', 'Channel your energy into a fun game']
  }
];

class EmotionsController {
  constructor() {
    this.currentSubTab = 'checkin'; // 'checkin', 'game', 'coping'
    this.targetEmotion = null;
    this.gameChoices = [];
    this.gameScore = 0;
  }

  init() {
    this.renderSubNav();
    this.renderCurrentSubTab();
    this.bindEvents();
  }

  renderSubNav() {
    const nav = document.getElementById('emotions-subnav');
    if (!nav) return;

    nav.innerHTML = `
      <button class="subtab-btn ${this.currentSubTab === 'checkin' ? 'active' : ''}" data-sub="checkin">
        📅 Daily Mood Check-In
      </button>
      <button class="subtab-btn ${this.currentSubTab === 'game' ? 'active' : ''}" data-sub="game">
        🎯 Emotion Matching Game
      </button>
      <button class="subtab-btn ${this.currentSubTab === 'coping' ? 'active' : ''}" data-sub="coping">
        🌈 Calm Down Coping Cards
      </button>
    `;
  }

  renderCurrentSubTab() {
    const container = document.getElementById('emotions-content');
    if (!container) return;

    if (this.currentSubTab === 'checkin') {
      this.renderCheckIn(container);
    } else if (this.currentSubTab === 'game') {
      this.renderGame(container);
    } else if (this.currentSubTab === 'coping') {
      this.renderCoping(container);
    }
  }

  renderCheckIn(container) {
    const student = window.storageManager.getCurrentStudent();
    container.innerHTML = `
      <div class="card-hero">
        <h2 class="section-title">How are you feeling right now, ${student.name}?</h2>
        <p class="section-subtitle">Tap the face that looks like your feeling inside. All feelings are welcome!</p>
      </div>

      <div class="emotions-checkin-grid">
        ${EMOTIONS_DATA.map(e => `
          <button class="emotion-checkin-card" data-emotion-id="${e.id}" style="--emotion-color: ${e.color}">
            <span class="emotion-big-emoji">${e.emoji}</span>
            <span class="emotion-name">${e.name}</span>
          </button>
        `).join('')}
      </div>

      <div id="checkin-response-box" class="checkin-feedback-box hidden" role="status" aria-live="polite"></div>
    `;
  }

  handleCheckInSelect(emotionId) {
    const emotion = EMOTIONS_DATA.find(e => e.id === emotionId);
    if (!emotion) return;

    window.audioEngine.playPop();
    window.speechEngine.speak(emotion.speechCheckIn);
    window.storageManager.logMood(emotion.name, emotion.emoji);

    const box = document.getElementById('checkin-response-box');
    if (box) {
      box.className = 'checkin-feedback-box visible';
      box.innerHTML = `
        <div class="feedback-inner">
          <span class="feedback-emoji">${emotion.emoji}</span>
          <div class="feedback-text">
            <h3>You chose: <strong>${emotion.name}</strong></h3>
            <p>${emotion.speechCheckIn}</p>
          </div>
          <button class="btn btn-secondary" onclick="window.speechEngine.speak('${emotion.speechCheckIn}')">
            🔊 Hear Again
          </button>
        </div>
      `;
    }
  }

  renderGame(container) {
    // Pick a random target emotion
    this.targetEmotion = EMOTIONS_DATA[Math.floor(Math.random() * EMOTIONS_DATA.length)];

    // Get choices based on settings (e.g. 2 or 3 or 4)
    const settings = window.storageManager.getSettings();
    const count = Math.min(settings.maxChoices || 3, EMOTIONS_DATA.length);

    const shuffledOthers = EMOTIONS_DATA
      .filter(e => e.id !== this.targetEmotion.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, count - 1);

    this.gameChoices = [this.targetEmotion, ...shuffledOthers].sort(() => 0.5 - Math.random());

    const promptText = `Can you find who is feeling ${this.targetEmotion.name.toUpperCase()}?`;

    container.innerHTML = `
      <div class="game-header-bar">
        <div class="game-prompt">
          <span class="game-prompt-icon">🎯</span>
          <h2 class="game-prompt-text">${promptText}</h2>
          <button class="btn-sound-small" id="repeat-prompt-btn" title="Repeat question" aria-label="Repeat question">
            🔊
          </button>
        </div>
      </div>

      <div class="emotion-game-options">
        ${this.gameChoices.map(c => `
          <button class="emotion-game-btn" data-choice-id="${c.id}" aria-label="${c.name}">
            <span class="emotion-game-emoji">${c.emoji}</span>
            <span class="emotion-game-label">${c.name}</span>
          </button>
        `).join('')}
      </div>

      <div id="game-feedback" class="game-feedback-area" role="status" aria-live="polite"></div>
    `;

    // Speak prompt with natural delay
    setTimeout(() => {
      window.speechEngine.speak(`Can you find who is feeling ${this.targetEmotion.name}?`);
    }, 200);

    const repeatBtn = document.getElementById('repeat-prompt-btn');
    if (repeatBtn) {
      repeatBtn.onclick = () => {
        window.speechEngine.speak(`Can you find who is feeling ${this.targetEmotion.name}?`);
      };
    }
  }

  handleGameChoice(choiceId) {
    const feedback = document.getElementById('game-feedback');
    const selected = EMOTIONS_DATA.find(e => e.id === choiceId);

    if (choiceId === this.targetEmotion.id) {
      // Correct!
      window.audioEngine.playSuccess();
      window.storageManager.logActivity(`Identified Emotion: ${this.targetEmotion.name}`, 'emotions', 1);

      if (feedback) {
        feedback.innerHTML = `
          <div class="feedback-card correct">
            <span class="feedback-star">⭐</span>
            <strong>Wonderful Job!</strong>
            <p>That is the ${this.targetEmotion.name} face! You earned a star!</p>
          </div>
        `;
      }

      window.speechEngine.speak(`Wonderful job! That is ${this.targetEmotion.name}! You earned a golden star!`, () => {
        setTimeout(() => {
          this.renderGame(document.getElementById('emotions-content'));
        }, 1200);
      });
    } else {
      // Gentle encouragement
      window.audioEngine.playGentleTryAgain();
      if (feedback) {
        feedback.innerHTML = `
          <div class="feedback-card try-again">
            <span>💡</span>
            <p>That is <strong>${selected ? selected.name : 'another feeling'}</strong>. Let's look for <strong>${this.targetEmotion.name}</strong>. You can do it!</p>
          </div>
        `;
      }
      window.speechEngine.speak(`That is ${selected ? selected.name : ''}. Let's look for ${this.targetEmotion.name}. You can try again!`);
    }
  }

  renderCoping(container) {
    container.innerHTML = `
      <div class="card-hero">
        <h2 class="section-title">Calm Down Coping Strategies</h2>
        <p class="section-subtitle">Touch any card to hear helpful things to do when feelings get big.</p>
      </div>

      <div class="coping-grid">
        ${EMOTIONS_DATA.filter(e => e.coping && e.coping.length > 0).map(e => `
          <div class="coping-card" style="border-top: 6px solid ${e.color}">
            <div class="coping-card-head">
              <span class="coping-emoji">${e.emoji}</span>
              <h3>When I feel ${e.name}</h3>
              <button class="btn-sound-small" onclick="window.speechEngine.speak('When I feel ${e.name}: ${e.coping.join('. ')}')">🔊</button>
            </div>
            <ul class="coping-steps">
              ${e.coping.map((step, idx) => `
                <li class="coping-step-item" onclick="window.audioEngine.playPop(); window.speechEngine.speak('${step}')">
                  <span class="step-num">${idx + 1}</span>
                  <span class="step-text">${step}</span>
                  <span class="step-listen-icon">🔊</span>
                </li>
              `).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    `;
  }

  bindEvents() {
    if (this.isBound) return;
    this.isBound = true;

    const nav = document.getElementById('emotions-subnav');
    if (nav) {
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('.subtab-btn');
        if (!btn) return;
        this.currentSubTab = btn.dataset.sub;
        window.audioEngine.playSelect();
        this.renderSubNav();
        this.renderCurrentSubTab();
      });
    }

    const container = document.getElementById('emotions-content');
    if (container) {
      container.addEventListener('click', (e) => {
        const checkInCard = e.target.closest('.emotion-checkin-card');
        if (checkInCard) {
          this.handleCheckInSelect(checkInCard.dataset.emotionId);
          return;
        }

        const gameBtn = e.target.closest('.emotion-game-btn');
        if (gameBtn) {
          this.handleGameChoice(gameBtn.dataset.choiceId);
          return;
        }
      });
    }
  }
}

// Global emotions controller
window.emotionsController = new EmotionsController();
