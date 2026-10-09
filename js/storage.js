/**
 * BrightSteps Storage Manager
 * Handles local persistence of student profiles, IEP achievements, mood logs,
 * and teacher/accessibility settings.
 */

const STORAGE_KEY = 'brightsteps_data_v1';

class StorageManager {
  constructor() {
    this.data = this.loadInitialData();
  }

  getDefaultData() {
    return {
      currentStudentId: 'std_1',
      students: [
        {
          id: 'std_1',
          name: 'Maya',
          age: 8,
          avatar: '👧',
          classRoom: 'Room 3 - Sensory Focus',
          iepGoal: 'Express daily needs with AAC board & complete 4-step morning routine.',
          stars: 14,
          createdAt: new Date().toISOString()
        },
        {
          id: 'std_2',
          name: 'Leo',
          age: 10,
          avatar: '👦',
          classRoom: 'Room 2 - Life Skills',
          iepGoal: 'Identify basic emotions and sort objects by 4 primary colors.',
          stars: 20,
          createdAt: new Date().toISOString()
        },
        {
          id: 'std_3',
          name: 'Sammy',
          age: 7,
          avatar: '🧒',
          classRoom: 'Room 1 - Early Intervention',
          iepGoal: 'Use calming breathing guide when feeling overwhelmed; count 1 to 5.',
          stars: 9,
          createdAt: new Date().toISOString()
        }
      ],
      settings: {
        theme: 'pastel', // pastel, high-contrast, calm, dark
        fontSize: 'large', // normal, large, xlarge
        speechRate: 0.85,
        speechPitch: 1.05,
        speechVoiceURI: '',
        soundFxMuted: false,
        speechMuted: false,
        teacherPin: '1234',
        distractionFree: false,
        maxChoices: 3 // 2, 3, or 4
      },
      moodLogs: [
        {
          id: 'm1',
          studentId: 'std_1',
          mood: 'Happy',
          emoji: '😊',
          timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
          note: 'Smiled during morning music circle'
        },
        {
          id: 'm2',
          studentId: 'std_2',
          mood: 'Calm',
          emoji: '😌',
          timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
          note: 'Completed bubble breathing exercise'
        }
      ],
      activityLogs: [
        {
          id: 'act_1',
          studentId: 'std_1',
          activity: 'Routine Sequencer: Washing Hands',
          module: 'routines',
          starsEarned: 2,
          timestamp: new Date(Date.now() - 3600000 * 3).toISOString()
        },
        {
          id: 'act_2',
          studentId: 'std_2',
          activity: 'Color Sorting: 4 of 4 Matched',
          module: 'cognition',
          starsEarned: 3,
          timestamp: new Date(Date.now() - 3600000 * 1).toISOString()
        }
      ]
    };
  }

  loadInitialData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...this.getDefaultData(),
          ...parsed,
          settings: { ...this.getDefaultData().settings, ...(parsed.settings || {}) }
        };
      }
    } catch (e) {
      console.warn('Error reading from localStorage, using default data:', e);
    }
    const def = this.getDefaultData();
    this.saveData(def);
    return def;
  }

  saveData(data = this.data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving to localStorage:', e);
    }
  }

  getStudents() {
    return this.data.students || [];
  }

  getCurrentStudent() {
    const student = this.data.students.find(s => s.id === this.data.currentStudentId);
    return student || this.data.students[0];
  }

  setCurrentStudent(id) {
    if (this.data.students.some(s => s.id === id)) {
      this.data.currentStudentId = id;
      this.saveData();
      window.dispatchEvent(new CustomEvent('student-changed', { detail: this.getCurrentStudent() }));
    }
  }

  addStudent(name, age, classRoom, iepGoal, avatar = '🌟') {
    const newStudent = {
      id: 'std_' + Date.now(),
      name: name.trim(),
      age: parseInt(age) || 8,
      avatar: avatar || '🌟',
      classRoom: classRoom || 'General SEN Class',
      iepGoal: iepGoal || 'Support daily communication and learning milestones.',
      stars: 0,
      createdAt: new Date().toISOString()
    };
    this.data.students.push(newStudent);
    this.saveData();
    return newStudent;
  }

  updateStudent(studentId, updates) {
    const idx = this.data.students.findIndex(s => s.id === studentId);
    if (idx !== -1) {
      this.data.students[idx] = { ...this.data.students[idx], ...updates };
      this.saveData();
      window.dispatchEvent(new CustomEvent('student-changed', { detail: this.getCurrentStudent() }));
    }
  }

  deleteStudent(studentId) {
    if (this.data.students.length <= 1) {
      return false; // keep at least 1 student
    }
    this.data.students = this.data.students.filter(s => s.id !== studentId);
    if (this.data.currentStudentId === studentId) {
      this.data.currentStudentId = this.data.students[0].id;
    }
    this.saveData();
    return true;
  }

  addStar(amount = 1) {
    const curr = this.getCurrentStudent();
    if (curr) {
      curr.stars = (curr.stars || 0) + amount;
      this.saveData();
      window.dispatchEvent(new CustomEvent('stars-updated', { detail: { stars: curr.stars, added: amount } }));
    }
  }

  logMood(mood, emoji, note = '') {
    const log = {
      id: 'm_' + Date.now(),
      studentId: this.data.currentStudentId,
      mood,
      emoji,
      timestamp: new Date().toISOString(),
      note
    };
    this.data.moodLogs.unshift(log);
    // keep last 50
    if (this.data.moodLogs.length > 50) this.data.moodLogs.pop();
    this.saveData();
    window.dispatchEvent(new CustomEvent('mood-logged', { detail: log }));
  }

  logActivity(activity, moduleName, starsEarned = 1) {
    const log = {
      id: 'act_' + Date.now(),
      studentId: this.data.currentStudentId,
      activity,
      module: moduleName,
      starsEarned,
      timestamp: new Date().toISOString()
    };
    this.data.activityLogs.unshift(log);
    if (this.data.activityLogs.length > 100) this.data.activityLogs.pop();
    this.addStar(starsEarned);
    this.saveData();
  }

  getStudentLogs(studentId) {
    return {
      moods: this.data.moodLogs.filter(m => m.studentId === studentId),
      activities: this.data.activityLogs.filter(a => a.studentId === studentId)
    };
  }

  getSettings() {
    return this.data.settings;
  }

  updateSettings(newSettings) {
    this.data.settings = { ...this.data.settings, ...newSettings };
    this.saveData();
    window.dispatchEvent(new CustomEvent('settings-changed', { detail: this.data.settings }));
  }
}

// Global storage manager
window.storageManager = new StorageManager();
