/**
 * BrightSteps Teacher & Therapist IEP Portal
 * Allows educators, speech-language pathologists, and parents to configure
 * accessibility settings, track IEP progress milestones, manage student profiles,
 * and export printable progress summaries.
 */

class TeacherController {
  constructor() {
    this.isAuthenticated = false;
    this.currentTab = 'iep'; // 'iep', 'students', 'accessibility'
    this.init();
  }

  init() {
    this.bindGlobalAuth();
  }

  checkAuth(callback) {
    if (this.isAuthenticated) {
      callback();
      return;
    }
    this.showPinModal(callback);
  }

  showPinModal(successCallback) {
    const modal = document.getElementById('teacher-pin-modal');
    const pinInput = document.getElementById('teacher-pin-input');
    const pinError = document.getElementById('teacher-pin-error');
    const submitBtn = document.getElementById('teacher-pin-submit');
    const cancelBtn = document.getElementById('teacher-pin-cancel');

    if (!modal) return;
    modal.classList.add('visible');
    if (pinInput) {
      pinInput.value = '';
      pinInput.focus();
    }
    if (pinError) pinError.classList.add('hidden');

    const handleUnlock = () => {
      const pin = pinInput.value.trim();
      const settings = window.storageManager.getSettings();
      if (pin === settings.teacherPin || pin === '1234') {
        this.isAuthenticated = true;
        modal.classList.remove('visible');
        if (successCallback) successCallback();
      } else {
        window.audioEngine.playGentleTryAgain();
        if (pinError) {
          pinError.textContent = 'Incorrect PIN. Default is 1234.';
          pinError.classList.remove('hidden');
        }
      }
    };

    submitBtn.onclick = handleUnlock;
    pinInput.onkeydown = (e) => {
      if (e.key === 'Enter') handleUnlock();
    };

    cancelBtn.onclick = () => {
      modal.classList.remove('visible');
    };
  }

  openPortal() {
    this.checkAuth(() => {
      const container = document.getElementById('teacher-portal-content');
      if (!container) return;
      this.renderPortal(container);
    });
  }

  renderPortal(container) {
    container.innerHTML = `
      <div class="teacher-header-banner">
        <div class="teacher-title-area">
          <h2>👩‍🏫 Teacher & Therapist IEP Hub</h2>
          <p>Individualized Education Program tracking, student profiles, and accessibility fine-tuning.</p>
        </div>
        <div class="teacher-quick-stats">
          <span class="badge-active-student">Current: <strong>${window.storageManager.getCurrentStudent().name}</strong></span>
          <button class="btn btn-secondary btn-small" id="lock-teacher-portal-btn">🔒 Lock Portal</button>
        </div>
      </div>

      <div class="teacher-nav-tabs">
        <button class="subtab-btn ${this.currentTab === 'iep' ? 'active' : ''}" data-ttab="iep">
          📊 IEP Goals & Logs
        </button>
        <button class="subtab-btn ${this.currentTab === 'students' ? 'active' : ''}" data-ttab="students">
          👥 Student Roster
        </button>
        <button class="subtab-btn ${this.currentTab === 'accessibility' ? 'active' : ''}" data-ttab="accessibility">
          ⚙️ Accessibility & Speech
        </button>
      </div>

      <div class="teacher-subtab-container" id="teacher-subtab-container">
        <!-- populated dynamically -->
      </div>
    `;

    const lockBtn = document.getElementById('lock-teacher-portal-btn');
    if (lockBtn) {
      lockBtn.onclick = () => {
        this.isAuthenticated = false;
        window.location.hash = '#aac';
        window.appRouter.navigate('aac');
      };
    }

    const navTabs = container.querySelectorAll('.teacher-nav-tabs .subtab-btn');
    navTabs.forEach(btn => {
      btn.onclick = () => {
        this.currentTab = btn.dataset.ttab;
        window.audioEngine.playSelect();
        this.renderPortal(container);
      };
    });

    const subContainer = document.getElementById('teacher-subtab-container');
    if (this.currentTab === 'iep') {
      this.renderIEPView(subContainer);
    } else if (this.currentTab === 'students') {
      this.renderStudentsView(subContainer);
    } else if (this.currentTab === 'accessibility') {
      this.renderAccessibilityView(subContainer);
    }
  }

  /* ================= 1. IEP GOALS & LOGS ================= */
  renderIEPView(container) {
    const student = window.storageManager.getCurrentStudent();
    const logs = window.storageManager.getStudentLogs(student.id);

    container.innerHTML = `
      <div class="iep-overview-card">
        <div class="iep-header">
          <div class="iep-avatar-box">${student.avatar}</div>
          <div class="iep-details">
            <h3>${student.name} (${student.age} yrs)</h3>
            <span class="iep-room">${student.classRoom}</span>
            <p class="iep-goal-text"><strong>🎯 IEP Focus:</strong> ${student.iepGoal}</p>
          </div>
          <div class="iep-stars-badge">
            <span class="star-icon">⭐</span>
            <span class="star-count">${student.stars || 0}</span>
            <span class="star-label">Stars Earned</span>
          </div>
        </div>

        <div class="iep-report-bar">
          <button class="btn btn-primary" id="print-iep-report-btn">
            🖨️ Generate Printable IEP Report
          </button>
        </div>
      </div>

      <div class="iep-tables-grid">
        <div class="iep-table-panel">
          <h4>📝 Recent Learning Activities (${logs.activities.length})</h4>
          <div class="table-scroll-wrap">
            ${logs.activities.length === 0 ? '<p class="empty-state">No activities recorded yet today.</p>' : `
              <table class="report-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Activity</th>
                    <th>Domain</th>
                    <th>Reward</th>
                  </tr>
                </thead>
                <tbody>
                  ${logs.activities.map(a => `
                    <tr>
                      <td>${new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                      <td>${a.activity}</td>
                      <td><span class="tag-domain">${a.module.toUpperCase()}</span></td>
                      <td>+${a.starsEarned} ⭐</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}
          </div>
        </div>

        <div class="iep-table-panel">
          <h4>❤️ Mood & Emotion Check-Ins (${logs.moods.length})</h4>
          <div class="table-scroll-wrap">
            ${logs.moods.length === 0 ? '<p class="empty-state">No mood check-ins recorded yet.</p>' : `
              <table class="report-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Mood</th>
                    <th>Observation</th>
                  </tr>
                </thead>
                <tbody>
                  ${logs.moods.map(m => `
                    <tr>
                      <td>${new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                      <td>${m.emoji} <strong>${m.mood}</strong></td>
                      <td>${m.note || 'Logged via check-in'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}
          </div>
        </div>
      </div>
    `;

    const printBtn = document.getElementById('print-iep-report-btn');
    if (printBtn) {
      printBtn.onclick = () => this.generatePrintReport(student, logs);
    }
  }

  generatePrintReport(student, logs) {
    const printWindow = window.open('', '_blank');
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>IEP Progress Summary - ${student.name}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 30px; color: #2d3748; line-height: 1.5; }
          .header { border-bottom: 2px solid #4a5568; padding-bottom: 12px; margin-bottom: 20px; }
          h1 { margin: 0 0 6px 0; color: #1a202c; }
          .meta { font-size: 14px; color: #718096; }
          .card { background: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
          th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid #e2e8f0; }
          th { background: #edf2f7; font-weight: 600; }
          .signature-area { margin-top: 50px; display: flex; justify-content: space-between; }
          .sig-line { width: 220px; border-top: 1px solid #718096; text-align: center; padding-top: 5px; font-size: 13px; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🏫 Special Education Learning Tool - Student IEP Progress Report</h1>
          <div class="meta">Date: ${new Date().toLocaleDateString()} | Time: ${new Date().toLocaleTimeString()}</div>
        </div>

        <div class="card">
          <h2>Student Information</h2>
          <p><strong>Name:</strong> ${student.name} &nbsp;|&nbsp; <strong>Age:</strong> ${student.age} &nbsp;|&nbsp; <strong>Classroom:</strong> ${student.classRoom}</p>
          <p><strong>Individualized Education Program Goal:</strong> ${student.iepGoal}</p>
          <p><strong>Total Stars / Reinforcements Earned:</strong> ⭐ ${student.stars || 0}</p>
        </div>

        <h3>Activity Log (${logs.activities.length} entries)</h3>
        <table>
          <thead>
            <tr><th>Timestamp</th><th>Activity Completed</th><th>Domain</th><th>Stars</th></tr>
          </thead>
          <tbody>
            ${logs.activities.map(a => `
              <tr>
                <td>${new Date(a.timestamp).toLocaleString()}</td>
                <td>${a.activity}</td>
                <td>${a.module.toUpperCase()}</td>
                <td>+${a.starsEarned}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h3 style="margin-top: 25px;">Emotional Regulation & Mood Tracking (${logs.moods.length} entries)</h3>
        <table>
          <thead>
            <tr><th>Timestamp</th><th>Emotional State</th><th>Notes</th></tr>
          </thead>
          <tbody>
            ${logs.moods.map(m => `
              <tr>
                <td>${new Date(m.timestamp).toLocaleString()}</td>
                <td>${m.emoji} ${m.mood}</td>
                <td>${m.note || 'Logged via check-in'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="signature-area">
          <div class="sig-line">Special Education Teacher</div>
          <div class="sig-line">Speech / Occupational Therapist</div>
          <div class="sig-line">Parent / Guardian</div>
        </div>

        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
  }

  /* ================= 2. STUDENT ROSTER ================= */
  renderStudentsView(container) {
    const students = window.storageManager.getStudents();
    const currentStudent = window.storageManager.getCurrentStudent();

    container.innerHTML = `
      <div class="roster-toolbar">
        <h3>Classroom Student Roster</h3>
        <button class="btn btn-primary" id="open-add-student-modal-btn">➕ Add New Student</button>
      </div>

      <div class="student-cards-grid">
        ${students.map(s => `
          <div class="student-profile-card ${s.id === currentStudent.id ? 'is-active-student' : ''}">
            <div class="card-avatar">${s.avatar}</div>
            <div class="card-body">
              <h4>${s.name}</h4>
              <span class="card-age">${s.age} years old • ${s.classRoom}</span>
              <p class="card-goal"><strong>IEP:</strong> ${s.iepGoal}</p>
              <div class="card-stats">⭐ ${s.stars || 0} Stars</div>
            </div>
            <div class="card-actions">
              ${s.id === currentStudent.id 
                ? '<span class="badge-current">Active Learner</span>'
                : `<button class="btn btn-secondary btn-small select-student-btn" data-id="${s.id}">Select</button>`
              }
              ${students.length > 1 ? `
                <button class="btn btn-danger btn-small delete-student-btn" data-id="${s.id}" title="Delete student">🗑️</button>
              ` : ''}
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Add Student Inline Form -->
      <div id="add-student-form-wrap" class="add-student-box hidden">
        <h4>Add New Student to Classroom</h4>
        <div class="form-grid">
          <label>
            Student Name:
            <input type="text" id="new-std-name" placeholder="e.g. Liam" />
          </label>
          <label>
            Age:
            <input type="number" id="new-std-age" value="8" min="3" max="25" />
          </label>
          <label>
            Classroom / Setting:
            <input type="text" id="new-std-room" placeholder="e.g. Sensory Room B" />
          </label>
          <label>
            Avatar Emoji:
            <input type="text" id="new-std-avatar" value="🌟" maxlength="2" />
          </label>
          <label class="full-width">
            IEP Goal / Learning Objective:
            <textarea id="new-std-goal" rows="2" placeholder="e.g. Master handwashing routine and increase AAC usage."></textarea>
          </label>
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" id="save-new-student-btn">Save Student</button>
          <button class="btn btn-secondary" id="cancel-add-student-btn">Cancel</button>
        </div>
      </div>
    `;

    const addBtn = document.getElementById('open-add-student-modal-btn');
    const formWrap = document.getElementById('add-student-form-wrap');
    const cancelFormBtn = document.getElementById('cancel-add-student-btn');
    const saveStudentBtn = document.getElementById('save-new-student-btn');

    if (addBtn && formWrap) {
      addBtn.onclick = () => formWrap.classList.remove('hidden');
    }
    if (cancelFormBtn && formWrap) {
      cancelFormBtn.onclick = () => formWrap.classList.add('hidden');
    }
    if (saveStudentBtn) {
      saveStudentBtn.onclick = () => {
        const name = document.getElementById('new-std-name').value;
        const age = document.getElementById('new-std-age').value;
        const room = document.getElementById('new-std-room').value;
        const avatar = document.getElementById('new-std-avatar').value;
        const goal = document.getElementById('new-std-goal').value;

        if (!name.trim()) {
          alert('Please enter a student name.');
          return;
        }

        window.storageManager.addStudent(name, age, room, goal, avatar);
        window.audioEngine.playSuccess();
        this.renderPortal(document.getElementById('teacher-portal-content'));
      };
    }

    // Select buttons
    container.querySelectorAll('.select-student-btn').forEach(btn => {
      btn.onclick = () => {
        window.storageManager.setCurrentStudent(btn.dataset.id);
        window.audioEngine.playPop();
        this.renderPortal(document.getElementById('teacher-portal-content'));
      };
    });

    // Delete buttons
    container.querySelectorAll('.delete-student-btn').forEach(btn => {
      btn.onclick = () => {
        if (confirm('Are you sure you want to remove this student profile?')) {
          window.storageManager.deleteStudent(btn.dataset.id);
          this.renderPortal(document.getElementById('teacher-portal-content'));
        }
      };
    });
  }

  /* ================= 3. ACCESSIBILITY & SPEECH SETTINGS ================= */
  renderAccessibilityView(container) {
    const settings = window.storageManager.getSettings();
    const voices = window.speechEngine.voices;

    container.innerHTML = `
      <div class="settings-grid">
        <!-- Visual theme -->
        <div class="settings-card">
          <h4>🎨 Visual Appearance & Sensory Contrast</h4>
          <p class="settings-hint">Select a color scheme that matches the learner's visual processing needs.</p>
          
          <div class="theme-picker-grid">
            <button class="theme-option-btn ${settings.theme === 'pastel' ? 'selected' : ''}" data-theme="pastel">
              <span class="theme-swatch pastel-swatch"></span>
              <strong>Soft Pastel</strong>
              <small>Gentle, warm, comforting</small>
            </button>
            <button class="theme-option-btn ${settings.theme === 'high-contrast' ? 'selected' : ''}" data-theme="high-contrast">
              <span class="theme-swatch hc-swatch"></span>
              <strong>High Contrast (Yellow/Dark)</strong>
              <small>Low vision & visual impairment</small>
            </button>
            <button class="theme-option-btn ${settings.theme === 'calm' ? 'selected' : ''}" data-theme="calm">
              <span class="theme-swatch calm-swatch"></span>
              <strong>Calm Mint / Teal</strong>
              <small>Soothes ADHD & sensory anxiety</small>
            </button>
            <button class="theme-option-btn ${settings.theme === 'dark' ? 'selected' : ''}" data-theme="dark">
              <span class="theme-swatch dark-swatch"></span>
              <strong>Night / Dark Mode</strong>
              <small>Reduces screen glare & photophobia</small>
            </button>
          </div>

          <div class="form-row" style="margin-top: 15px;">
            <label><strong>Text & Target Size:</strong></label>
            <select id="setting-font-size" class="form-select">
              <option value="normal" ${settings.fontSize === 'normal' ? 'selected' : ''}>Standard Size</option>
              <option value="large" ${settings.fontSize === 'large' ? 'selected' : ''}>Large (Recommended for Special Needs)</option>
              <option value="xlarge" ${settings.fontSize === 'xlarge' ? 'selected' : ''}>Extra Large (Tactile & High Visibility)</option>
            </select>
          </div>
        </div>

        <!-- Speech Settings -->
        <div class="settings-card">
          <h4>🗣️ Natural Voice & Text-to-Speech Pace</h4>
          <p class="settings-hint">Adjust speech speed for children needing extended auditory processing time.</p>
          
          <div class="form-row">
            <label for="setting-voice-select">Voice Model:</label>
            <select id="setting-voice-select" class="form-select">
              ${voices.map(v => `
                <option value="${v.voiceURI}" ${window.speechEngine.selectedVoice && window.speechEngine.selectedVoice.voiceURI === v.voiceURI ? 'selected' : ''}>
                  ${v.name} (${v.lang})
                </option>
              `).join('')}
            </select>
          </div>

          <div class="form-row">
            <label>
              Speech Speed: <strong id="speech-rate-display">${settings.speechRate || 0.85}x</strong>
              <span class="settings-sublabel">(0.5x is slow & articulated for cognitive delay)</span>
            </label>
            <input type="range" id="setting-speech-rate" min="0.5" max="1.3" step="0.05" value="${settings.speechRate || 0.85}" />
          </div>

          <div class="form-row">
            <label>
              Voice Pitch: <strong id="speech-pitch-display">${settings.speechPitch || 1.05}x</strong>
            </label>
            <input type="range" id="setting-speech-pitch" min="0.7" max="1.4" step="0.05" value="${settings.speechPitch || 1.05}" />
          </div>

          <div class="form-row">
            <button class="btn btn-secondary" id="test-voice-btn">🔊 Test Speech Voice</button>
          </div>
        </div>

        <!-- Cognitive Load & Audio FX -->
        <div class="settings-card">
          <h4>🧩 Cognitive Difficulty & Distraction Reduction</h4>
          
          <div class="form-row">
            <label><strong>Question Choices Count:</strong></label>
            <select id="setting-max-choices" class="form-select">
              <option value="2" ${settings.maxChoices === 2 ? 'selected' : ''}>2 Options (Beginner / High Support)</option>
              <option value="3" ${settings.maxChoices === 3 ? 'selected' : ''}>3 Options (Standard)</option>
              <option value="4" ${settings.maxChoices === 4 ? 'selected' : ''}>4 Options (Advanced)</option>
            </select>
          </div>

          <div class="form-row toggle-row">
            <label class="checkbox-label">
              <input type="checkbox" id="setting-sound-fx" ${!settings.soundFxMuted ? 'checked' : ''} />
              <span>Enable Harmonious Sound Effects (Chimes & Pops)</span>
            </label>
          </div>

          <div class="form-row toggle-row">
            <label class="checkbox-label">
              <input type="checkbox" id="setting-distraction-free" ${settings.distractionFree ? 'checked' : ''} />
              <span>Distraction-Free Mode (Hides secondary elements)</span>
            </label>
          </div>

          <div class="form-row" style="margin-top: 15px;">
            <label><strong>Teacher Portal Security PIN:</strong></label>
            <input type="password" id="setting-teacher-pin" value="${settings.teacherPin || '1234'}" maxlength="6" style="width: 120px;" />
          </div>
        </div>
      </div>
    `;

    // Bind theme buttons
    container.querySelectorAll('.theme-option-btn').forEach(btn => {
      btn.onclick = () => {
        const theme = btn.dataset.theme;
        window.storageManager.updateSettings({ theme });
        document.body.className = `theme-${theme} font-${window.storageManager.getSettings().fontSize}`;
        this.renderAccessibilityView(container);
      };
    });

    // Font size
    const fontSelect = document.getElementById('setting-font-size');
    if (fontSelect) {
      fontSelect.onchange = () => {
        const fontSize = fontSelect.value;
        window.storageManager.updateSettings({ fontSize });
        document.body.className = `theme-${window.storageManager.getSettings().theme} font-${fontSize}`;
      };
    }

    // Voice
    const voiceSelect = document.getElementById('setting-voice-select');
    if (voiceSelect) {
      voiceSelect.onchange = () => {
        window.speechEngine.setVoice(voiceSelect.value);
        window.storageManager.updateSettings({ speechVoiceURI: voiceSelect.value });
      };
    }

    // Speech rate slider
    const rateSlider = document.getElementById('setting-speech-rate');
    const rateDisplay = document.getElementById('speech-rate-display');
    if (rateSlider) {
      rateSlider.oninput = () => {
        const val = parseFloat(rateSlider.value);
        rateDisplay.textContent = `${val}x`;
        window.speechEngine.setRate(val);
        window.storageManager.updateSettings({ speechRate: val });
      };
    }

    // Pitch slider
    const pitchSlider = document.getElementById('setting-speech-pitch');
    const pitchDisplay = document.getElementById('speech-pitch-display');
    if (pitchSlider) {
      pitchSlider.oninput = () => {
        const val = parseFloat(pitchSlider.value);
        pitchDisplay.textContent = `${val}x`;
        window.speechEngine.setPitch(val);
        window.storageManager.updateSettings({ speechPitch: val });
      };
    }

    // Test voice
    const testVoiceBtn = document.getElementById('test-voice-btn');
    if (testVoiceBtn) {
      testVoiceBtn.onclick = () => {
        window.speechEngine.speak('Hello! This is the BrightSteps voice for special education learning.');
      };
    }

    // Max choices
    const choicesSelect = document.getElementById('setting-max-choices');
    if (choicesSelect) {
      choicesSelect.onchange = () => {
        window.storageManager.updateSettings({ maxChoices: parseInt(choicesSelect.value) });
      };
    }

    // Sound FX
    const soundFxCb = document.getElementById('setting-sound-fx');
    if (soundFxCb) {
      soundFxCb.onchange = () => {
        const muted = !soundFxCb.checked;
        window.audioEngine.setMuted(muted);
        window.storageManager.updateSettings({ soundFxMuted: muted });
      };
    }

    // Distraction free
    const distractCb = document.getElementById('setting-distraction-free');
    if (distractCb) {
      distractCb.onchange = () => {
        const enabled = distractCb.checked;
        window.storageManager.updateSettings({ distractionFree: enabled });
        document.body.classList.toggle('distraction-free', enabled);
      };
    }

    // PIN change
    const pinInput = document.getElementById('setting-teacher-pin');
    if (pinInput) {
      pinInput.onchange = () => {
        if (pinInput.value.trim().length >= 4) {
          window.storageManager.updateSettings({ teacherPin: pinInput.value.trim() });
          alert('Teacher security PIN updated.');
        } else {
          alert('PIN must be at least 4 digits.');
        }
      };
    }
  }

  bindGlobalAuth() {
    // Listen for student changed events to update header
    window.addEventListener('student-changed', (e) => {
      const student = e.detail;
      const nameEl = document.getElementById('header-student-name');
      const avatarEl = document.getElementById('header-student-avatar');
      const starsEl = document.getElementById('header-student-stars');

      if (nameEl) nameEl.textContent = student.name;
      if (avatarEl) avatarEl.textContent = student.avatar;
      if (starsEl) starsEl.textContent = student.stars || 0;
    });

    window.addEventListener('stars-updated', (e) => {
      const starsEl = document.getElementById('header-student-stars');
      if (starsEl) {
        starsEl.textContent = e.detail.stars;
        starsEl.classList.add('star-bump');
        setTimeout(() => starsEl.classList.remove('star-bump'), 600);
      }
    });
  }
}

// Global teacher controller
window.teacherController = new TeacherController();
