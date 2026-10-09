/**
 * BrightSteps AAC Communication Board
 * Follows the modified Fitzgerald Key standard for visual AAC communication.
 * Allows non-verbal and minimally verbal students to build phrases and express needs.
 */

const AAC_CATEGORIES = {
  all: 'All Words',
  needs: 'Basic Needs',
  feelings: 'Feelings',
  actions: 'Actions',
  objects: 'Things & Food',
  social: 'Social Words'
};

const AAC_CARDS = [
  // Basic Needs & Emergency (High priority)
  { id: 'need_help', text: 'Help', category: 'needs', color: 'color-need', icon: '🆘', speech: 'I need help please.' },
  { id: 'need_bathroom', text: 'Bathroom', category: 'needs', color: 'color-need', icon: '🚽', speech: 'I need to use the bathroom.' },
  { id: 'need_water', text: 'Water', category: 'needs', color: 'color-need', icon: '💧', speech: 'I want water to drink.' },
  { id: 'need_food', text: 'Hungry / Food', category: 'needs', color: 'color-need', icon: '🥪', speech: 'I am hungry. I want food.' },
  { id: 'need_break', text: 'Take a Break', category: 'needs', color: 'color-need', icon: '🧘', speech: 'I need a quiet break please.' },
  { id: 'need_tired', text: 'Tired', category: 'needs', color: 'color-feeling', icon: '😴', speech: 'I am feeling tired.' },
  { id: 'need_hurt', text: 'Hurt / Sick', category: 'needs', color: 'color-need', icon: '🩹', speech: 'I feel sick or hurt.' },

  // Pronouns / People (Yellow)
  { id: 'pro_i', text: 'I / Me', category: 'social', color: 'color-pronoun', icon: '🙋', speech: 'I' },
  { id: 'pro_you', text: 'You', category: 'social', color: 'color-pronoun', icon: '👉', speech: 'You' },
  { id: 'pro_teacher', text: 'Teacher', category: 'social', color: 'color-pronoun', icon: '👩‍🏫', speech: 'Teacher' },
  { id: 'pro_friend', text: 'Friend', category: 'social', color: 'color-pronoun', icon: '🤝', speech: 'Friend' },

  // Actions (Green)
  { id: 'act_want', text: 'Want', category: 'actions', color: 'color-verb', icon: '🤲', speech: 'want' },
  { id: 'act_play', text: 'Play', category: 'actions', color: 'color-verb', icon: '🎲', speech: 'play' },
  { id: 'act_stop', text: 'Stop', category: 'actions', color: 'color-verb', icon: '🛑', speech: 'stop' },
  { id: 'act_go', text: 'Go', category: 'actions', color: 'color-verb', icon: '🏃', speech: 'go' },
  { id: 'act_listen', text: 'Listen', category: 'actions', color: 'color-verb', icon: '👂', speech: 'listen' },
  { id: 'act_read', text: 'Read / Book', category: 'actions', color: 'color-verb', icon: '📖', speech: 'read' },
  { id: 'act_draw', text: 'Draw / Color', category: 'actions', color: 'color-verb', icon: '🎨', speech: 'draw' },

  // Objects & Food (Orange)
  { id: 'obj_toy', text: 'Toy', category: 'objects', color: 'color-noun', icon: '🧸', speech: 'toy' },
  { id: 'obj_tablet', text: 'Tablet / iPad', category: 'objects', color: 'color-noun', icon: '📱', speech: 'tablet' },
  { id: 'obj_music', text: 'Music', category: 'objects', color: 'color-noun', icon: '🎵', speech: 'music' },
  { id: 'obj_ball', text: 'Ball', category: 'objects', color: 'color-noun', icon: '⚽', speech: 'ball' },
  { id: 'obj_snack', text: 'Snack', category: 'objects', color: 'color-noun', icon: '🍎', speech: 'snack' },
  { id: 'obj_pencil', text: 'Pencil', category: 'objects', color: 'color-noun', icon: '✏️', speech: 'pencil' },

  // Feelings (Blue)
  { id: 'feel_happy', text: 'Happy', category: 'feelings', color: 'color-feeling', icon: '😊', speech: 'happy' },
  { id: 'feel_sad', text: 'Sad', category: 'feelings', color: 'color-feeling', icon: '😢', speech: 'sad' },
  { id: 'feel_calm', text: 'Calm', category: 'feelings', color: 'color-feeling', icon: '😌', speech: 'calm' },
  { id: 'feel_angry', text: 'Angry / Upset', category: 'feelings', color: 'color-feeling', icon: '😠', speech: 'angry' },
  { id: 'feel_scared', text: 'Scared', category: 'feelings', color: 'color-feeling', icon: '😨', speech: 'scared' },

  // Social (Pink)
  { id: 'soc_yes', text: 'Yes', category: 'social', color: 'color-social', icon: '✅', speech: 'Yes' },
  { id: 'soc_no', text: 'No', category: 'social', color: 'color-social', icon: '❌', speech: 'No' },
  { id: 'soc_please', text: 'Please', category: 'social', color: 'color-social', icon: '🙏', speech: 'Please' },
  { id: 'soc_thankyou', text: 'Thank You', category: 'social', color: 'color-social', icon: '💖', speech: 'Thank you' },
  { id: 'soc_hello', text: 'Hello', category: 'social', color: 'color-social', icon: '👋', speech: 'Hello' },
  { id: 'soc_more', text: 'More', category: 'social', color: 'color-verb', icon: '➕', speech: 'More please' },
  { id: 'soc_done', text: 'All Done', category: 'social', color: 'color-social', icon: '🏁', speech: 'All done!' }
];

class AACController {
  constructor() {
    this.sentence = [];
    this.activeCategory = 'all';
  }

  init() {
    this.renderCategoryTabs();
    this.renderCards();
    this.renderSentenceStrip();
    this.bindEvents();
  }

  renderCategoryTabs() {
    const nav = document.getElementById('aac-category-nav');
    if (!nav) return;

    nav.innerHTML = Object.entries(AAC_CATEGORIES).map(([key, label]) => `
      <button class="aac-tab-btn ${this.activeCategory === key ? 'active' : ''}" 
              data-category="${key}" 
              role="tab" 
              aria-selected="${this.activeCategory === key}">
        ${label}
      </button>
    `).join('');
  }

  renderCards() {
    const grid = document.getElementById('aac-card-grid');
    if (!grid) return;

    const filtered = this.activeCategory === 'all' 
      ? AAC_CARDS 
      : AAC_CARDS.filter(c => c.category === this.activeCategory);

    grid.innerHTML = filtered.map(card => `
      <button class="aac-card ${card.color}" 
              data-id="${card.id}" 
              aria-label="${card.text}">
        <span class="aac-card-icon" aria-hidden="true">${card.icon}</span>
        <span class="aac-card-text">${card.text}</span>
      </button>
    `).join('');
  }

  renderSentenceStrip() {
    const strip = document.getElementById('aac-sentence-items');
    const speakBtn = document.getElementById('aac-speak-sentence-btn');
    const clearBtn = document.getElementById('aac-clear-btn');
    if (!strip) return;

    if (this.sentence.length === 0) {
      strip.innerHTML = `<span class="aac-strip-empty">Tap cards below to build your sentence...</span>`;
      if (speakBtn) speakBtn.disabled = true;
      if (clearBtn) clearBtn.disabled = true;
      return;
    }

    if (speakBtn) speakBtn.disabled = false;
    if (clearBtn) clearBtn.disabled = false;

    strip.innerHTML = this.sentence.map((item, index) => `
      <div class="aac-strip-item ${item.color}" data-idx="${index}">
        <span>${item.icon}</span>
        <strong>${item.text}</strong>
        <button class="aac-strip-item-remove" data-remove-idx="${index}" title="Remove word" aria-label="Remove ${item.text}">✕</button>
      </div>
    `).join('');
  }

  bindEvents() {
    if (this.isBound) return;
    this.isBound = true;

    const nav = document.getElementById('aac-category-nav');
    if (nav) {
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('.aac-tab-btn');
        if (!btn) return;
        this.activeCategory = btn.dataset.category;
        window.audioEngine.playSelect();
        this.renderCategoryTabs();
        this.renderCards();
      });
    }

    const grid = document.getElementById('aac-card-grid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.aac-card');
        if (!btn) return;
        const cardId = btn.dataset.id;
        const card = AAC_CARDS.find(c => c.id === cardId);
        if (!card) return;

        window.audioEngine.playPop();
        window.speechEngine.speak(card.speech);

        // Add to sentence strip
        this.sentence.push(card);
        this.renderSentenceStrip();

        // Visual feedback
        btn.classList.add('aac-card-pressed');
        setTimeout(() => btn.classList.remove('aac-card-pressed'), 300);
      });
    }

    const strip = document.getElementById('aac-sentence-items');
    if (strip) {
      strip.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.aac-strip-item-remove');
        if (removeBtn) {
          const idx = parseInt(removeBtn.dataset.removeIdx);
          this.sentence.splice(idx, 1);
          window.audioEngine.playPop();
          this.renderSentenceStrip();
        }
      });
    }

    const speakBtn = document.getElementById('aac-speak-sentence-btn');
    if (speakBtn) {
      speakBtn.addEventListener('click', () => {
        if (this.sentence.length === 0) return;
        const phrase = this.sentence.map(c => c.text).join(' ');
        window.speechEngine.speak(phrase, () => {
          window.audioEngine.playSuccess();
        });
        window.storageManager.logActivity(`AAC Communicated: "${phrase}"`, 'aac', 1);
      });
    }

    const clearBtn = document.getElementById('aac-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.sentence = [];
        window.audioEngine.playPop();
        this.renderSentenceStrip();
      });
    }
  }

  // Speak quick emergency phrases from the top bar
  speakQuick(text, voiceText) {
    window.audioEngine.playPop();
    window.speechEngine.speak(voiceText || text);
    window.storageManager.logActivity(`Quick AAC: ${text}`, 'aac', 1);
  }
}

// Global AAC controller
window.aacController = new AACController();
