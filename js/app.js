// ==========================================
// STATE MANAGEMENT
// ==========================================

const state = {
    // Timer state
    currentSession: 'work', // 'work', 'shortBreak', 'longBreak'
    timeRemaining: 0, // in seconds
    isRunning: false,
    isPaused: false,
    timerInterval: null,
    
    // Session tracking
    completedSessions: 0,
    
    // Configuration
    config: {
        workDuration: 25, // minutes
        shortBreakDuration: 5,
        longBreakDuration: 15,
        sessionsUntilLongBreak: 4
    }
};

// ==========================================
// DOM ELEMENTS
// ==========================================

const elements = {
    // Display
    timeDisplay: document.getElementById('timeDisplay'),
    sessionCount: document.getElementById('sessionCount'),
    
    // Controls
    startBtn: document.getElementById('startBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    resetBtn: document.getElementById('resetBtn'),
    
    // Session buttons
    sessionButtons: document.querySelectorAll('.session-btn'),
    
    // Theme
    themeToggle: document.getElementById('themeToggle'),
    themeIcon: document.querySelector('.theme-icon'),
    
    // Settings
    settingsBtn: document.getElementById('settingsBtn'),
    settingsModal: document.getElementById('settingsModal'),
    closeModal: document.getElementById('closeModal'),
    saveSettings: document.getElementById('saveSettings'),
    cancelSettings: document.getElementById('cancelSettings'),
    
    // Settings inputs
    workDurationInput: document.getElementById('workDuration'),
    shortBreakInput: document.getElementById('shortBreakDuration'),
    longBreakInput: document.getElementById('longBreakDuration'),
    sessionsInput: document.getElementById('sessionsUntilLongBreak'),
    
    // Pie chart
    pieProgress: document.querySelector('.pie-progress'),
    container: document.querySelector('.container')
};

// ==========================================
// AUDIO NOTIFICATION
// ==========================================

class BuzzerSound {
    constructor() {
        this.audioContext = null;
    }
    
    // Initialize Audio Context (requires user interaction)
    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }
    
    // Play buzzer sound
    play() {
        this.init();
        
        const duration = 0.5; // seconds
        const frequency1 = 800; // Hz
        const frequency2 = 600; // Hz
        
        // Create oscillator for first beep
        const oscillator1 = this.audioContext.createOscillator();
        const gainNode1 = this.audioContext.createGain();
        
        oscillator1.connect(gainNode1);
        gainNode1.connect(this.audioContext.destination);
        
        oscillator1.frequency.value = frequency1;
        oscillator1.type = 'square';
        
        gainNode1.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode1.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator1.start(this.audioContext.currentTime);
        oscillator1.stop(this.audioContext.currentTime + duration);
        
        // Create oscillator for second beep
        const oscillator2 = this.audioContext.createOscillator();
        const gainNode2 = this.audioContext.createGain();
        
        oscillator2.connect(gainNode2);
        gainNode2.connect(this.audioContext.destination);
        
        oscillator2.frequency.value = frequency2;
        oscillator2.type = 'square';
        
        const delay = duration + 0.1;
        gainNode2.gain.setValueAtTime(0, this.audioContext.currentTime + delay);
        gainNode2.gain.setValueAtTime(0.3, this.audioContext.currentTime + delay);
        gainNode2.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + delay + duration);
        
        oscillator2.start(this.audioContext.currentTime + delay);
        oscillator2.stop(this.audioContext.currentTime + delay + duration);
    }
}

const buzzer = new BuzzerSound();

// ==========================================
// TIMER FUNCTIONS
// ==========================================

function getSessionDuration(sessionType) {
    const durations = {
        work: state.config.workDuration,
        shortBreak: state.config.shortBreakDuration,
        longBreak: state.config.longBreakDuration
    };
    return durations[sessionType] * 60; // Convert to seconds
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay() {
    elements.timeDisplay.textContent = formatTime(state.timeRemaining);
    elements.sessionCount.textContent = (state.completedSessions % state.config.sessionsUntilLongBreak) + 1;
    updatePieChart();
}

function updatePieChart() {
    const totalDuration = getSessionDuration(state.currentSession);
    const progress = state.timeRemaining / totalDuration;
    const circumference = 2 * Math.PI * 90; // radius = 90
    const offset = circumference * (1 - progress);
    
    elements.pieProgress.style.strokeDashoffset = offset;
}

function startTimer() {
    if (state.isRunning) return;
    
    buzzer.init(); // Initialize audio on user interaction
    
    state.isRunning = true;
    state.isPaused = false;
    
    updateButtonStates();
    
    state.timerInterval = setInterval(() => {
        if (state.timeRemaining > 0) {
            state.timeRemaining--;
            updateDisplay();
        } else {
            completeSession();
        }
    }, 1000);
}

function pauseTimer() {
    if (!state.isRunning) return;
    
    state.isRunning = false;
    state.isPaused = true;
    
    clearInterval(state.timerInterval);
    updateButtonStates();
}

function resetTimer() {
    state.isRunning = false;
    state.isPaused = false;
    
    clearInterval(state.timerInterval);
    
    state.timeRemaining = getSessionDuration(state.currentSession);
    updateDisplay();
    updateButtonStates();
}

function completeSession() {
    clearInterval(state.timerInterval);
    state.isRunning = false;
    
    // Play notification sound
    buzzer.play();
    
    // Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Pomodoro Timer', {
            body: `${state.currentSession === 'work' ? 'Work session' : 'Break'} completed!`,
            icon: '🎯'
        });
    }
    
    // Update session count
    if (state.currentSession === 'work') {
        state.completedSessions++;
    }
    
    // Auto-switch to next session
    autoSwitchSession();
}

function autoSwitchSession() {
    if (state.currentSession === 'work') {
        // Check if it's time for a long break
        if (state.completedSessions % state.config.sessionsUntilLongBreak === 0) {
            switchSession('longBreak');
        } else {
            switchSession('shortBreak');
        }
    } else {
        // After any break, go back to work
        switchSession('work');
    }
    
    updateButtonStates();
}

function switchSession(sessionType) {
    state.currentSession = sessionType;
    state.timeRemaining = getSessionDuration(sessionType);
    state.isRunning = false;
    state.isPaused = false;
    
    clearInterval(state.timerInterval);
    
    // Update UI
    updateSessionButtons();
    updateDisplay();
    updateButtonStates();
    updateContainerAttribute();
}

function updateSessionButtons() {
    elements.sessionButtons.forEach(btn => {
        const btnSession = btn.getAttribute('data-session');
        if (btnSession === state.currentSession) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function updateContainerAttribute() {
    elements.container.setAttribute('data-session', state.currentSession);
}

function updateButtonStates() {
    if (state.isRunning) {
        elements.startBtn.disabled = true;
        elements.pauseBtn.disabled = false;
        elements.startBtn.textContent = 'Running...';
    } else if (state.isPaused) {
        elements.startBtn.disabled = false;
        elements.pauseBtn.disabled = true;
        elements.startBtn.textContent = 'Resume';
    } else {
        elements.startBtn.disabled = false;
        elements.pauseBtn.disabled = true;
        elements.startBtn.textContent = 'Start';
    }
}

// ==========================================
// THEME MANAGEMENT
// ==========================================

function loadTheme() {
    const savedTheme = localStorage.getItem('pomodoroTheme') || 'dark';
    applyTheme(savedTheme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    elements.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem('pomodoroTheme', theme);
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(newTheme);
}

// ==========================================
// SETTINGS MANAGEMENT
// ==========================================

function loadSettings() {
    const savedSettings = localStorage.getItem('pomodoroSettings');
    
    if (savedSettings) {
        try {
            const settings = JSON.parse(savedSettings);
            state.config = { ...state.config, ...settings };
        } catch (e) {
            console.error('Failed to load settings:', e);
        }
    }
    
    // Update input fields
    elements.workDurationInput.value = state.config.workDuration;
    elements.shortBreakInput.value = state.config.shortBreakDuration;
    elements.longBreakInput.value = state.config.longBreakDuration;
    elements.sessionsInput.value = state.config.sessionsUntilLongBreak;
}

function saveSettings() {
    const newConfig = {
        workDuration: parseInt(elements.workDurationInput.value),
        shortBreakDuration: parseInt(elements.shortBreakInput.value),
        longBreakDuration: parseInt(elements.longBreakInput.value),
        sessionsUntilLongBreak: parseInt(elements.sessionsInput.value)
    };
    
    // Validate inputs
    if (newConfig.workDuration < 1 || newConfig.workDuration > 60 ||
        newConfig.shortBreakDuration < 1 || newConfig.shortBreakDuration > 30 ||
        newConfig.longBreakDuration < 1 || newConfig.longBreakDuration > 60 ||
        newConfig.sessionsUntilLongBreak < 2 || newConfig.sessionsUntilLongBreak > 10) {
        alert('Please enter valid values within the allowed ranges.');
        return;
    }
    
    state.config = newConfig;
    localStorage.setItem('pomodoroSettings', JSON.stringify(newConfig));
    
    // Reset timer with new duration
    resetTimer();
    
    closeSettingsModal();
}

function openSettingsModal() {
    // Update inputs with current values
    elements.workDurationInput.value = state.config.workDuration;
    elements.shortBreakInput.value = state.config.shortBreakDuration;
    elements.longBreakInput.value = state.config.longBreakDuration;
    elements.sessionsInput.value = state.config.sessionsUntilLongBreak;
    
    elements.settingsModal.classList.add('active');
    elements.settingsModal.setAttribute('aria-hidden', 'false');
    
    // Pause timer if running
    if (state.isRunning) {
        pauseTimer();
    }
}

function closeSettingsModal() {
    elements.settingsModal.classList.remove('active');
    elements.settingsModal.setAttribute('aria-hidden', 'true');
}

// ==========================================
// EVENT LISTENERS
// ==========================================

// Control buttons
elements.startBtn.addEventListener('click', startTimer);
elements.pauseBtn.addEventListener('click', pauseTimer);
elements.resetBtn.addEventListener('click', resetTimer);

// Session buttons
elements.sessionButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        if (!state.isRunning) {
            const sessionType = btn.getAttribute('data-session');
            switchSession(sessionType);
        }
    });
});

// Theme toggle
elements.themeToggle.addEventListener('click', toggleTheme);

// Settings
elements.settingsBtn.addEventListener('click', openSettingsModal);
elements.closeModal.addEventListener('click', closeSettingsModal);
elements.cancelSettings.addEventListener('click', closeSettingsModal);
elements.saveSettings.addEventListener('click', saveSettings);

// Close modal on outside click
elements.settingsModal.addEventListener('click', (e) => {
    if (e.target === elements.settingsModal) {
        closeSettingsModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Space bar to start/pause
    if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        if (state.isRunning) {
            pauseTimer();
        } else {
            startTimer();
        }
    }
    
    // Escape to close modal
    if (e.code === 'Escape' && elements.settingsModal.classList.contains('active')) {
        closeSettingsModal();
    }
    
    // R to reset
    if (e.code === 'KeyR' && !state.isRunning && e.target.tagName !== 'INPUT') {
        resetTimer();
    }
});

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// ==========================================
// INITIALIZATION
// ==========================================

function init() {
    loadTheme();
    loadSettings();
    
    // Initialize timer
    state.timeRemaining = getSessionDuration(state.currentSession);
    updateDisplay();
    updateButtonStates();
    updateSessionButtons();
    updateContainerAttribute();
    
    console.log('Pomodoro Timer initialized! 🎯');
    console.log('Keyboard shortcuts:');
    console.log('  - Space: Start/Pause');
    console.log('  - R: Reset');
    console.log('  - Esc: Close modal');
}

// Start the app
init();
