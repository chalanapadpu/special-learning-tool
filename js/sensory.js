/**
 * BrightSteps Sensory Regulation & Calming Zen Zone
 * De-escalation tool designed for students experiencing sensory overload,
 * anxiety, or high stress. Includes Breathing Bubble, Bubble Wrap Popper,
 * Synthesized Ambient Soundscapes, and Sparkle Draw Canvas.
 */

class SensoryController {
  constructor() {
    this.currentTool = 'breathing'; // 'breathing', 'popper', 'sounds', 'sparkle'
    this.breathingState = 'idle'; // 'idle', 'running'
    this.breathingInterval = null;
    this.sparkleCanvas = null;
    this.sparkleCtx = null;
    this.particles = [];
  }

  init() {
    this.renderSubNav();
    this.renderTool();
    this.bindEvents();
  }

  renderSubNav() {
    const nav = document.getElementById('sensory-subnav');
    if (!nav) return;

    nav.innerHTML = `
      <button class="subtab-btn ${this.currentTool === 'breathing' ? 'active' : ''}" data-tool="breathing">
        🧘 Calming Breathing Bubble
      </button>
      <button class="subtab-btn ${this.currentTool === 'popper' ? 'active' : ''}" data-tool="popper">
        🫧 Bubble Wrap Popper
      </button>
      <button class="subtab-btn ${this.currentTool === 'sounds' ? 'active' : ''}" data-tool="sounds">
        🎧 Peaceful Ambient Sounds
      </button>
      <button class="subtab-btn ${this.currentTool === 'sparkle' ? 'active' : ''}" data-tool="sparkle">
        ✨ Glow Sensory Canvas
      </button>
    `;
  }

  renderTool() {
    const container = document.getElementById('sensory-content');
    if (!container) return;

    // Stop ongoing breathing when switching
    this.stopBreathing();

    if (this.currentTool === 'breathing') {
      this.renderBreathingTool(container);
    } else if (this.currentTool === 'popper') {
      this.renderPopperTool(container);
    } else if (this.currentTool === 'sounds') {
      this.renderSoundsTool(container);
    } else if (this.currentTool === 'sparkle') {
      this.renderSparkleTool(container);
    }
  }

  /* ================= 1. BREATHING BUBBLE ================= */
  renderBreathingTool(container) {
    container.innerHTML = `
      <div class="sensory-hero">
        <h2>Take Slow, Gentle Breaths</h2>
        <p>Follow the glowing bubble. Breathe in as it grows, hold softly, and breathe out as it shrinks.</p>
      </div>

      <div class="breathing-circle-wrapper">
        <div class="breathing-circle" id="breath-circle">
          <span class="breathing-text" id="breath-status-text">Ready</span>
        </div>
      </div>

      <div class="breathing-controls">
        <button class="btn btn-primary btn-large" id="start-breath-btn">
          ▶ Start Breathing Exercise
        </button>
        <button class="btn btn-secondary btn-large" id="stop-breath-btn" disabled>
          ⏸ Pause
        </button>
      </div>
    `;

    const startBtn = document.getElementById('start-breath-btn');
    const stopBtn = document.getElementById('stop-breath-btn');

    if (startBtn) startBtn.onclick = () => this.startBreathing();
    if (stopBtn) stopBtn.onclick = () => this.stopBreathing();
  }

  startBreathing() {
    this.stopBreathing();
    this.breathingState = 'running';

    const circle = document.getElementById('breath-circle');
    const statusText = document.getElementById('breath-status-text');
    const startBtn = document.getElementById('start-breath-btn');
    const stopBtn = document.getElementById('stop-breath-btn');

    if (startBtn) startBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = false;

    window.storageManager.logActivity('Practiced Calming Breathing', 'sensory', 1);

    const stepBreath = () => {
      if (this.breathingState !== 'running' || !circle) return;

      // 1. INHALE (4 seconds)
      circle.className = 'breathing-circle inhale';
      if (statusText) statusText.textContent = 'Breathe In...';
      window.speechEngine.speak('Breathe in gently...');

      setTimeout(() => {
        if (this.breathingState !== 'running' || !circle) return;
        // 2. HOLD (3 seconds)
        circle.className = 'breathing-circle hold';
        if (statusText) statusText.textContent = 'Hold Softly...';
        window.speechEngine.speak('Hold softly...');

        setTimeout(() => {
          if (this.breathingState !== 'running' || !circle) return;
          // 3. EXHALE (4 seconds)
          circle.className = 'breathing-circle exhale';
          if (statusText) statusText.textContent = 'Breathe Out...';
          window.speechEngine.speak('Breathe out... relax your shoulders...');
        }, 3000);
      }, 4000);
    };

    stepBreath();
    this.breathingInterval = setInterval(stepBreath, 11500);
  }

  stopBreathing() {
    this.breathingState = 'idle';
    if (this.breathingInterval) {
      clearInterval(this.breathingInterval);
      this.breathingInterval = null;
    }

    const circle = document.getElementById('breath-circle');
    const statusText = document.getElementById('breath-status-text');
    const startBtn = document.getElementById('start-breath-btn');
    const stopBtn = document.getElementById('stop-breath-btn');

    if (circle) circle.className = 'breathing-circle';
    if (statusText) statusText.textContent = 'Ready';
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
  }

  /* ================= 2. BUBBLE WRAP POPPER ================= */
  renderPopperTool(container) {
    const totalBubbles = 30;
    container.innerHTML = `
      <div class="sensory-hero">
        <h2>Tactile Bubble Wrap Popper</h2>
        <p>Pop the soft bubbles to relieve tension and enjoy the satisfying pops!</p>
      </div>

      <div class="bubble-grid-container" id="bubble-wrap-grid">
        ${Array.from({ length: totalBubbles }, (_, i) => `
          <button class="sensory-pop-bubble" data-index="${i}" aria-label="Pop bubble ${i + 1}">
            <span class="bubble-shine"></span>
          </button>
        `).join('')}
      </div>

      <div class="sensory-controls-bar">
        <button class="btn btn-secondary btn-large" id="reset-all-bubbles-btn">
          ✨ Refresh All Bubbles
        </button>
      </div>
    `;

    const grid = document.getElementById('bubble-wrap-grid');
    if (grid) {
      grid.onclick = (e) => {
        const bubble = e.target.closest('.sensory-pop-bubble');
        if (!bubble || bubble.classList.contains('popped')) return;

        bubble.classList.add('popped');
        window.audioEngine.playPop();

        // Check if all popped
        const remaining = grid.querySelectorAll('.sensory-pop-bubble:not(.popped)').length;
        if (remaining === 0) {
          window.audioEngine.playSuccess();
          window.storageManager.logActivity('Popped 30 Sensory Bubbles', 'sensory', 1);
          setTimeout(() => {
            grid.querySelectorAll('.sensory-pop-bubble').forEach(b => b.classList.remove('popped'));
          }, 800);
        }
      };
    }

    const resetBtn = document.getElementById('reset-all-bubbles-btn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        window.audioEngine.playPop();
        grid.querySelectorAll('.sensory-pop-bubble').forEach(b => b.classList.remove('popped'));
      };
    }
  }

  /* ================= 3. PEACEFUL SOUNDS ================= */
  renderSoundsTool(container) {
    const active = window.audioEngine.currentAmbient;

    container.innerHTML = `
      <div class="sensory-hero">
        <h2>Peaceful Ambient Synthesizer</h2>
        <p>Listen to soothing nature soundscapes to filter classroom noise and feel relaxed.</p>
      </div>

      <div class="ambient-sound-cards-grid">
        <button class="ambient-sound-card ${active === 'rain' ? 'active-playing' : ''}" data-sound="rain">
          <span class="ambient-icon">🌧️</span>
          <strong>Gentle Rain</strong>
          <span class="ambient-state">${active === 'rain' ? 'Playing Now 🔊' : 'Tap to Play'}</span>
        </button>
        <button class="ambient-sound-card ${active === 'waves' ? 'active-playing' : ''}" data-sound="waves">
          <span class="ambient-icon">🌊</span>
          <strong>Ocean Waves</strong>
          <span class="ambient-state">${active === 'waves' ? 'Playing Now 🔊' : 'Tap to Play'}</span>
        </button>
        <button class="ambient-sound-card ${active === 'chimes' ? 'active-playing' : ''}" data-sound="chimes">
          <span class="ambient-icon">🎐</span>
          <strong>Wind Chimes</strong>
          <span class="ambient-state">${active === 'chimes' ? 'Playing Now 🔊' : 'Tap to Play'}</span>
        </button>
        <button class="ambient-sound-card ${active === 'calm_drone' ? 'active-playing' : ''}" data-sound="calm_drone">
          <span class="ambient-icon">🎶</span>
          <strong>Peaceful Chords</strong>
          <span class="ambient-state">${active === 'calm_drone' ? 'Playing Now 🔊' : 'Tap to Play'}</span>
        </button>
      </div>

      <div class="ambient-footer-actions">
        <button class="btn btn-secondary btn-large" id="stop-all-ambient-btn">
          ⏹ Stop All Sounds
        </button>
      </div>
    `;

    const cards = container.querySelectorAll('.ambient-sound-card');
    cards.forEach(card => {
      card.onclick = () => {
        const soundType = card.dataset.sound;
        if (window.audioEngine.currentAmbient === soundType) {
          window.audioEngine.stopAmbient();
        } else {
          window.audioEngine.playAmbient(soundType);
          window.storageManager.logActivity(`Listened to ${soundType} ambient sounds`, 'sensory', 1);
        }
        this.renderSoundsTool(container);
      };
    });

    const stopBtn = document.getElementById('stop-all-ambient-btn');
    if (stopBtn) {
      stopBtn.onclick = () => {
        window.audioEngine.stopAmbient();
        this.renderSoundsTool(container);
      };
    }
  }

  /* ================= 4. SENSORY GLOW CANVAS ================= */
  renderSparkleTool(container) {
    container.innerHTML = `
      <div class="sensory-hero">
        <h2>Sensory Glow Canvas</h2>
        <p>Move your finger or mouse across the dark canvas to create soothing glowing trails of stardust.</p>
      </div>

      <div class="glow-canvas-container">
        <canvas id="glow-sensory-canvas" width="800" height="450"></canvas>
      </div>

      <div class="canvas-actions">
        <button class="btn btn-secondary" id="clear-canvas-btn">🧹 Clear Canvas</button>
      </div>
    `;

    const canvas = document.getElementById('glow-sensory-canvas');
    if (!canvas) return;
    this.sparkleCanvas = canvas;
    this.sparkleCtx = canvas.getContext('2d');
    this.particles = [];

    // Resize to fit responsive container
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.min(rect.width || 800, 800);
    canvas.height = 420;

    let isDrawing = false;

    const addParticle = (x, y) => {
      const colors = ['#FFEAA7', '#74B9FF', '#55EFC4', '#FD79A8', '#A29BFE', '#FF7675'];
      for (let i = 0; i < 3; i++) {
        this.particles.push({
          x: x + (Math.random() * 20 - 10),
          y: y + (Math.random() * 20 - 10),
          radius: Math.random() * 8 + 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          alpha: 1.0,
          decay: 0.015 + Math.random() * 0.01
        });
      }
      if (Math.random() < 0.2) {
        window.audioEngine.playPop();
      }
    };

    const handlePointer = (e) => {
      const bounds = canvas.getBoundingClientRect();
      const x = (e.clientX || (e.touches && e.touches[0].clientX)) - bounds.left;
      const y = (e.clientY || (e.touches && e.touches[0].clientY)) - bounds.top;
      addParticle(x, y);
    };

    canvas.onmousedown = (e) => { isDrawing = true; handlePointer(e); };
    canvas.onmousemove = (e) => { if (isDrawing) handlePointer(e); };
    window.onmouseup = () => { isDrawing = false; };

    canvas.ontouchstart = (e) => { e.preventDefault(); isDrawing = true; handlePointer(e); };
    canvas.ontouchmove = (e) => { e.preventDefault(); if (isDrawing) handlePointer(e); };
    canvas.ontouchend = () => { isDrawing = false; };

    const clearBtn = document.getElementById('clear-canvas-btn');
    if (clearBtn) {
      clearBtn.onclick = () => {
        this.particles = [];
        this.sparkleCtx.fillStyle = '#1e293b';
        this.sparkleCtx.fillRect(0, 0, canvas.width, canvas.height);
      };
    }

    // Animation loop
    const animate = () => {
      if (this.currentTool !== 'sparkle' || !this.sparkleCanvas) return;

      this.sparkleCtx.fillStyle = 'rgba(15, 23, 42, 0.15)';
      this.sparkleCtx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        this.sparkleCtx.save();
        this.sparkleCtx.globalAlpha = p.alpha;
        this.sparkleCtx.beginPath();
        this.sparkleCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        this.sparkleCtx.fillStyle = p.color;
        this.sparkleCtx.shadowColor = p.color;
        this.sparkleCtx.shadowBlur = 12;
        this.sparkleCtx.fill();
        this.sparkleCtx.restore();
      }

      requestAnimationFrame(animate);
    };

    // Initial fill
    this.sparkleCtx.fillStyle = '#0f172a';
    this.sparkleCtx.fillRect(0, 0, canvas.width, canvas.height);
    requestAnimationFrame(animate);
  }

  bindEvents() {
    if (this.isBound) return;
    this.isBound = true;

    const nav = document.getElementById('sensory-subnav');
    if (nav) {
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('.subtab-btn');
        if (!btn) return;
        this.currentTool = btn.dataset.tool;
        window.audioEngine.playSelect();
        this.renderSubNav();
        this.renderTool();
      });
    }
  }
}

// Global sensory controller
window.sensoryController = new SensoryController();
