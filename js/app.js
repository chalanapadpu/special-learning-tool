/**
 * BrightSteps Main Application Router & Lifecycle Coordinator
 */

class AppRouter {
  constructor() {
    this.currentView = 'aac';
    this.views = ['aac', 'emotions', 'routines', 'cognition', 'sensory', 'teacher'];
  }

  init() {
    this.applyInitialSettings();
    this.bindGlobalNavigation();
    this.bindEmergencyBar();
    this.bindHeaderControls();

    // Check URL hash
    const hash = window.location.hash.replace('#', '');
    if (this.views.includes(hash)) {
      this.navigate(hash);
    } else {
      this.navigate('aac');
    }

    // Update active student in header
    const currentStudent = window.storageManager.getCurrentStudent();
    this.updateHeaderStudent(currentStudent);

    // Initial audio resume trigger on first interaction
    document.addEventListener('click', () => {
      window.audioEngine.init();
    }, { once: true });
  }

  applyInitialSettings() {
    const settings = window.storageManager.getSettings();
    document.body.className = `theme-${settings.theme || 'pastel'} font-${settings.fontSize || 'large'}`;
    if (settings.distractionFree) {
      document.body.classList.add('distraction-free');
    }
    if (settings.speechRate) {
      window.speechEngine.setRate(settings.speechRate);
    }
    if (settings.speechPitch) {
      window.speechEngine.setPitch(settings.speechPitch);
    }
    if (settings.soundFxMuted) {
      window.audioEngine.setMuted(true);
      const muteBtn = document.getElementById('header-mute-toggle-btn');
      if (muteBtn) {
        muteBtn.textContent = '🔇 Audio Off';
        muteBtn.classList.add('is-muted');
      }
    }
  }

  navigate(viewName) {
    if (!this.views.includes(viewName)) return;

    // Special check for teacher portal
    if (viewName === 'teacher') {
      window.teacherController.openPortal();
      this.setActiveNavButton(viewName);
      this.showViewContainer(viewName);
      window.location.hash = viewName;
      return;
    }

    this.currentView = viewName;
    window.location.hash = viewName;
    this.setActiveNavButton(viewName);
    this.showViewContainer(viewName);

    // Initialize or refresh view module
    if (viewName === 'aac') {
      window.aacController.init();
    } else if (viewName === 'emotions') {
      window.emotionsController.init();
    } else if (viewName === 'routines') {
      window.routinesController.init();
    } else if (viewName === 'cognition') {
      window.cognitionController.init();
    } else if (viewName === 'sensory') {
      window.sensoryController.init();
    }
  }

  setActiveNavButton(viewName) {
    document.querySelectorAll('.main-nav-btn').forEach(btn => {
      const target = btn.dataset.view;
      const isActive = target === viewName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  showViewContainer(viewName) {
    document.querySelectorAll('.view-section').forEach(sec => {
      const matches = sec.id === `view-${viewName}`;
      sec.classList.toggle('active', matches);
      sec.setAttribute('aria-hidden', matches ? 'false' : 'true');
    });

    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateHeaderStudent(student) {
    if (!student) return;
    const nameEl = document.getElementById('header-student-name');
    const avatarEl = document.getElementById('header-student-avatar');
    const starsEl = document.getElementById('header-student-stars');

    if (nameEl) nameEl.textContent = student.name;
    if (avatarEl) avatarEl.textContent = student.avatar;
    if (starsEl) starsEl.textContent = student.stars || 0;
  }

  bindGlobalNavigation() {
    document.querySelectorAll('.main-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.audioEngine.playSelect();
        const view = btn.dataset.view;
        this.navigate(view);
      });
    });

    // Quick Zen Break button in header
    const quickZenBtn = document.getElementById('header-zen-break-btn');
    if (quickZenBtn) {
      quickZenBtn.addEventListener('click', () => {
        window.audioEngine.playSelect();
        this.navigate('sensory');
      });
    }

    // Quick Contrast Toggle in header
    const contrastBtn = document.getElementById('header-contrast-toggle-btn');
    if (contrastBtn) {
      contrastBtn.addEventListener('click', () => {
        const settings = window.storageManager.getSettings();
        const newTheme = settings.theme === 'high-contrast' ? 'pastel' : 'high-contrast';
        window.storageManager.updateSettings({ theme: newTheme });
        document.body.className = `theme-${newTheme} font-${settings.fontSize}`;
        window.audioEngine.playPop();
      });
    }

    // Audio Mute Toggle
    const muteBtn = document.getElementById('header-mute-toggle-btn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        const settings = window.storageManager.getSettings();
        const isMuted = !settings.soundFxMuted;
        window.audioEngine.setMuted(isMuted);
        window.speechEngine.setMuted(isMuted);
        window.storageManager.updateSettings({ soundFxMuted: isMuted, speechMuted: isMuted });
        muteBtn.textContent = isMuted ? '🔇 Audio Off' : '🔊 Audio On';
        muteBtn.classList.toggle('is-muted', isMuted);
      });
    }

    // Hash change listener
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '');
      if (this.views.includes(hash) && hash !== this.currentView) {
        this.navigate(hash);
      }
    });
  }

  bindEmergencyBar() {
    const bar = document.getElementById('emergency-quick-bar');
    if (!bar) return;

    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.emergency-chip');
      if (!btn) return;

      const phrase = btn.dataset.phrase;
      const speech = btn.dataset.speech || phrase;

      window.aacController.speakQuick(phrase, speech);

      // Visual pulse
      btn.classList.add('chip-active');
      setTimeout(() => btn.classList.remove('chip-active'), 400);

      // If break is pressed, provide option to jump to calming room
      if (btn.dataset.phrase === 'Take a Break') {
        setTimeout(() => {
          this.navigate('sensory');
        }, 1200);
      }
    });
  }

  bindHeaderControls() {
    const studentChip = document.getElementById('header-student-chip');
    if (studentChip) {
      studentChip.addEventListener('click', () => {
        // Quick switch student dialog
        this.showStudentQuickPicker();
      });
    }
  }

  showStudentQuickPicker() {
    const students = window.storageManager.getStudents();
    const curr = window.storageManager.getCurrentStudent();

    const pickerModal = document.createElement('div');
    pickerModal.className = 'modal-backdrop visible';
    pickerModal.innerHTML = `
      <div class="modal-card">
        <h3>Select Active Learner</h3>
        <p>Choose who is using BrightSteps right now:</p>
        <div class="quick-picker-list">
          ${students.map(s => `
            <button class="quick-student-item ${s.id === curr.id ? 'active' : ''}" data-std-id="${s.id}">
              <span class="qs-avatar">${s.avatar}</span>
              <div class="qs-info">
                <strong>${s.name}</strong>
                <small>${s.classRoom} • ⭐ ${s.stars || 0}</small>
              </div>
            </button>
          `).join('')}
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="close-quick-picker-btn">Close</button>
        </div>
      </div>
    `;

    document.body.appendChild(pickerModal);

    pickerModal.querySelectorAll('.quick-student-item').forEach(b => {
      b.onclick = () => {
        window.storageManager.setCurrentStudent(b.dataset.stdId);
        window.audioEngine.playPop();
        pickerModal.remove();
      };
    });

    const closeBtn = pickerModal.querySelector('#close-quick-picker-btn');
    if (closeBtn) closeBtn.onclick = () => pickerModal.remove();
  }
}

// Global router singleton
window.appRouter = new AppRouter();

// Initialize immediately or on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.appRouter.init();
  });
} else {
  window.appRouter.init();
}
