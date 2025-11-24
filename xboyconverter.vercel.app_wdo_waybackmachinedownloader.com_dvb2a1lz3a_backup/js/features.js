// Additional Features Module

// History Management
class HistoryManager {
  constructor(maxItems = 10) {
    this.maxItems = maxItems;
    this.history = this.loadHistory();
  }

  loadHistory() {
    try {
      const stored = localStorage.getItem('conversionHistory');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  saveHistory() {
    try {
      localStorage.setItem('conversionHistory', JSON.stringify(this.history));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  }

  add(input, output, mode, method) {
    const item = {
      id: Date.now(),
      input: input.substring(0, 100),
      output: output.substring(0, 100),
      mode: mode,
      method: method,
      timestamp: new Date().toLocaleString()
    };
    
    this.history.unshift(item);
    if (this.history.length > this.maxItems) {
      this.history = this.history.slice(0, this.maxItems);
    }
    this.saveHistory();
  }

  clear() {
    this.history = [];
    this.saveHistory();
  }

  getAll() {
    return this.history;
  }
}

// Settings Manager
class SettingsManager {
  constructor() {
    this.settings = this.loadSettings();
  }

  loadSettings() {
    try {
      const stored = localStorage.getItem('converterSettings');
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      return {};
    }
  }

  saveSettings() {
    try {
      localStorage.setItem('converterSettings', JSON.stringify(this.settings));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  }

  get(key) {
    return this.settings[key];
  }

  set(key, value) {
    this.settings[key] = value;
    this.saveSettings();
  }
}

// Statistics Calculator
function calculateStats(text) {
  if (!text || text === '...') {
    return { chars: 0, lines: 0, words: 0 };
  }
  
  const chars = text.length;
  const lines = text.split('\n').length;
  const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
  
  return { chars, lines, words };
}

// Download Handler
function downloadText(text, filename) {
  if (!text || text === '...') {
    return; // Error handling is done in main.js
  }

  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `converted_${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Export instances
const historyManager = new HistoryManager();
const settingsManager = new SettingsManager();

