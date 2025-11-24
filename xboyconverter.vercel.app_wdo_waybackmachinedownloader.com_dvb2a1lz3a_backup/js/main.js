// Footer text animation - smooth glitch/typing effect with changing letters
function initFooterAnimation() {
  const footer = document.getElementById('footerText');
  const originalText = 'By X B O Y';
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  let textArray = originalText.split('');
  let charStates = textArray.map(() => ({
    original: '',
    current: '',
    isGlitching: false,
    glitchCount: 0,
    lastChange: 0
  }));
  
  // Initialize original characters
  textArray.forEach((char, index) => {
    charStates[index].original = char;
    charStates[index].current = char;
  });
  
  function getRandomChar() {
    return chars[Math.floor(Math.random() * chars.length)];
  }
  
  function updateText() {
    const now = Date.now();
    
    textArray.forEach((originalChar, index) => {
      const state = charStates[index];
      
      // Skip spaces
      if (originalChar === ' ') {
        return;
      }
      
      // Random chance to start glitching (faster trigger)
      if (!state.isGlitching && Math.random() < 0.025 && now - state.lastChange > 2000) {
        state.isGlitching = true;
        state.glitchCount = 0;
        state.lastChange = now;
      }
      
      // If glitching, change character smoothly (faster)
      if (state.isGlitching) {
        state.glitchCount++;
        
        // Change character every iteration for faster effect
        state.current = getRandomChar();
        
        // Stop glitching after fewer iterations for faster return
        if (state.glitchCount > 8) {
          state.isGlitching = false;
          state.current = state.original;
          state.glitchCount = 0;
          state.lastChange = now;
        }
      } else {
        // Ensure we show original when not glitching
        if (state.current !== state.original) {
          state.current = state.original;
        }
      }
    });
    
    // Always update footer text for smooth effect
    const displayText = textArray.map((char, index) => {
      if (char === ' ') return ' ';
      return charStates[index].current;
    }).join('');
    footer.textContent = displayText;
  }
  
  // Smooth animation with faster interval
  setInterval(updateText, 60); // Update every 60ms untuk efek yang lebih cepat dan smooth
}

// Initialize footer animation when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFooterAnimation);
} else {
  initFooterAnimation();
}

// Toast Notification System
function showToast(message, type = 'info', duration = 3000) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  // Icons based on type
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  };
  
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;
  
  toastContainer.appendChild(toast);
  
  // Auto remove after duration
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 300);
  }, duration);
  
  return toast;
}

const converterMethod = document.getElementById("converterMethod");
const aobInput = document.getElementById("aobInput");
const codeInput = document.getElementById("codeInput");
const output = document.getElementById("output");
const byteCount = document.getElementById("byteCount");
const statInfo = document.getElementById("statInfo");
const modeSelect = document.getElementById("mode");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");
const historyBtn = document.getElementById("historyBtn");
const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const foldBtn = document.getElementById("foldBtn");
const toastContainer = document.getElementById("toastContainer");
const fileInput = document.getElementById("fileInput");
const fileUploadArea = document.getElementById("fileUploadArea");
const codeInputHighlight = document.getElementById("codeInputHighlight");
const codeInputCode = document.getElementById("codeInputCode");
const outputCode = document.getElementById("outputCode");
const batchFileList = document.getElementById("batchFileList");
const batchResultsPanel = document.getElementById("batchResultsPanel");
const batchResultsList = document.getElementById("batchResultsList");
const closeBatchResults = document.getElementById("closeBatchResults");
const downloadAllBatch = document.getElementById("downloadAllBatch");
const clearBatchResults = document.getElementById("clearBatchResults");

// Batch files storage
let batchFiles = [];
let batchResults = [];

// Syntax Highlighting Functions
function getLanguageClass(mode, method) {
  if (method === 'aob') return 'language-text';
  
  const modeMap = {
    'cs2cpp': 'language-cpp',
    'cpp2cs': 'language-csharp',
    'cs2py': 'language-python',
    'cpp2py': 'language-python',
    'py2cs': 'language-csharp',
    'py2cpp': 'language-cpp',
    'auto': 'language-csharp'
  };
  return modeMap[mode] || 'language-csharp';
}

function highlightCode(textarea, highlightElement, codeElement, languageClass) {
  if (!textarea || !highlightElement || !codeElement) return;
  
  const text = textarea.value;
  
  // Update language class
  codeElement.className = languageClass;
  codeElement.textContent = text;
  
  // Highlight with Prism
  if (typeof Prism !== 'undefined') {
    Prism.highlightElement(codeElement);
  }
}

function updateSyntaxHighlighting() {
  const method = converterMethod.value;
  const mode = modeSelect.value;
  
  if (method === 'code' && codeInput && codeInput.style.display !== 'none') {
    const languageClass = getLanguageClass(mode, 'code');
    highlightCode(codeInput, codeInputHighlight, codeInputCode, languageClass);
  }
  
  // Update output highlighting
  if (output && outputCode) {
    // Get text from code element or output element
    let outputText = outputCode.textContent || outputCode.innerText || '';
    if (!outputText || outputText === '...') {
      outputText = output.textContent || output.innerText || '';
    }
    if (outputText && outputText !== '...') {
      const outputLanguageClass = getLanguageClass(mode, method);
      outputCode.className = outputLanguageClass;
      outputCode.textContent = outputText;
      if (typeof Prism !== 'undefined') {
        Prism.highlightElement(outputCode);
      }
    }
  }
}

// Helper function to update output with syntax highlighting (global for code.js)
window.setOutputText = function(text) {
  if (output) {
    output.textContent = text;
  }
  if (outputCode) {
    outputCode.textContent = text;
    const method = converterMethod ? converterMethod.value : 'code';
    const mode = modeSelect ? modeSelect.value : 'auto';
    const outputLanguageClass = getLanguageClass(mode, method);
    outputCode.className = outputLanguageClass;
    if (typeof Prism !== 'undefined' && text && text !== '...') {
      Prism.highlightElement(outputCode);
    }
  }
};

// Code Folding Functionality
let isOutputCollapsed = false;

if (foldBtn) {
  foldBtn.addEventListener('click', () => {
    isOutputCollapsed = !isOutputCollapsed;
    
    if (isOutputCollapsed) {
      output.classList.add('collapsed');
      foldBtn.classList.add('collapsed');
      foldBtn.title = 'Expand Output';
    } else {
      output.classList.remove('collapsed');
      foldBtn.classList.remove('collapsed');
      foldBtn.title = 'Collapse Output';
    }
  });
}
const dragDropZone = document.getElementById("dragDropZone");
const uploadBtn = document.getElementById("uploadBtn");

// File Upload & Drag & Drop Functions
function detectFileType(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const typeMap = {
    'cs': 'csharp',
    'cpp': 'cpp',
    'cxx': 'cpp',
    'c': 'cpp',
    'h': 'cpp',
    'hpp': 'cpp',
    'hxx': 'cpp',
    'py': 'python',
    'txt': 'text'
  };
  return typeMap[ext] || 'text';
}

function autoSetMode(fileType) {
  if (fileType === 'csharp') {
    modeSelect.value = 'cs2cpp';
  } else if (fileType === 'cpp') {
    modeSelect.value = 'cpp2cs';
  } else if (fileType === 'python') {
    modeSelect.value = 'py2cs';
  }
}

async function handleFile(file) {
  if (!file) return;
  
  const fileType = detectFileType(file.name);
  const maxSize = 5 * 1024 * 1024; // 5MB limit
  
  if (file.size > maxSize) {
    showToast('File size exceeds 5MB limit. Please select a smaller file.', 'error');
    return;
  }
  
  const reader = new FileReader();
  
  reader.onload = (e) => {
    const content = e.target.result;
    
    // Determine if it's code or AOB based on content
    const isCode = content.includes('class ') || content.includes('function ') || 
                   content.includes('#include') || content.includes('namespace') ||
                   content.includes('def ') || content.includes('using ');
    
    if (isCode || fileType !== 'text') {
      // Switch to code converter
      converterMethod.value = 'code';
      converterMethod.dispatchEvent(new Event('change'));
      codeInput.value = content;
      updateSyntaxHighlighting(); // Update highlighting
      autoSetMode(fileType);
      
      showToast(`File loaded: ${file.name}`, 'success');
      
      // Trigger conversion
      setTimeout(() => {
        if (typeof window.convertCode === 'function') {
          window.convertCode();
        }
      }, 100);
    } else {
      // Switch to AOB converter
      converterMethod.value = 'aob';
      converterMethod.dispatchEvent(new Event('change'));
      aobInput.value = content.trim();
      showToast(`File loaded: ${file.name}`, 'success');
      convert();
    }
  };
  
  reader.onerror = async () => {
    showToast('Failed to read file. Please try again.', 'error');
  };
  
  reader.readAsText(file);
}

// Batch File Processing
function handleBatchFiles(files) {
  batchFiles = [];
  const maxSize = 5 * 1024 * 1024; // 5MB limit per file
  
  // Filter valid files
  const validFiles = Array.from(files).filter(file => {
    if (file.size > maxSize) {
      showToast(`${file.name} exceeds 5MB limit. Skipped.`, 'warning');
      return false;
    }
    return true;
  });
  
  if (validFiles.length === 0) {
    showToast('No valid files to process.', 'error');
    return;
  }
  
  batchFiles = validFiles;
  updateBatchFileList();
  showToast(`${validFiles.length} file(s) selected for batch conversion`, 'info');
  
  // Switch to code converter for batch
  converterMethod.value = 'code';
  converterMethod.dispatchEvent(new Event('change'));
  
  // Process all files
  processBatchFiles();
}

function updateBatchFileList() {
  if (!batchFileList) return;
  
  if (batchFiles.length === 0) {
    batchFileList.style.display = 'none';
    return;
  }
  
  batchFileList.style.display = 'block';
  batchFileList.innerHTML = batchFiles.map((file, index) => `
    <div class="batch-file-item">
      <span class="batch-file-name">${file.name}</span>
      <span class="batch-file-size">${(file.size / 1024).toFixed(2)} KB</span>
      <button class="batch-file-remove" onclick="removeBatchFile(${index})">Remove</button>
    </div>
  `).join('');
}

function removeBatchFile(index) {
  batchFiles.splice(index, 1);
  updateBatchFileList();
  if (batchFiles.length === 0) {
    batchFileList.style.display = 'none';
  }
}

// Make removeBatchFile accessible globally
window.removeBatchFile = removeBatchFile;

async function processBatchFiles() {
  if (batchFiles.length === 0) return;
  
  batchResults = [];
  showLoading();
  showToast(`Processing ${batchFiles.length} file(s)...`, 'info');
  
  // Switch to code converter
  converterMethod.value = 'code';
  converterMethod.dispatchEvent(new Event('change'));
  
  for (let i = 0; i < batchFiles.length; i++) {
    const file = batchFiles[i];
    await processBatchFile(file, i);
  }
  
  hideLoading();
  showBatchResults();
  showToast(`Batch conversion completed! ${batchResults.length} file(s) converted.`, 'success');
}

async function processBatchFile(file, index) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    const fileType = detectFileType(file.name);
    
    reader.onload = (e) => {
      const content = e.target.result;
      const mode = modeSelect.value;
      
      // Auto-set mode based on file type
      if (mode === 'auto') {
        autoSetMode(fileType);
      }
      
      // Determine conversion mode
      let convertedContent = '';
      const currentMode = modeSelect.value;
      
      // Set input for conversion
      codeInput.value = content;
      updateSyntaxHighlighting();
      
      // Perform conversion based on mode
      if (typeof window.convertCode === 'function') {
        const originalOutput = output.textContent;
        window.convertCode();
        
        // Wait a bit for conversion to complete
        setTimeout(() => {
          convertedContent = output.textContent || output.innerText || '';
          if (convertedContent === '...' || convertedContent === '') {
            convertedContent = content; // Fallback to original
          }
          
          batchResults.push({
            fileName: file.name,
            originalContent: content,
            convertedContent: convertedContent,
            mode: currentMode,
            fileType: fileType,
            index: index
          });
          
          resolve();
        }, 200);
      } else {
        batchResults.push({
          fileName: file.name,
          originalContent: content,
          convertedContent: content,
          mode: currentMode,
          fileType: fileType,
          index: index,
          error: 'Conversion function not available'
        });
        resolve();
      }
    };
    
    reader.onerror = () => {
      batchResults.push({
        fileName: file.name,
        originalContent: '',
        convertedContent: '',
        mode: modeSelect.value,
        fileType: fileType,
        index: index,
        error: 'Failed to read file'
      });
      resolve();
    };
    
    reader.readAsText(file);
  });
}

function showBatchResults() {
  if (!batchResultsPanel || !batchResultsList) return;
  
  if (batchResults.length === 0) {
    showToast('No results to display', 'warning');
    return;
  }
  
  batchResultsPanel.style.display = 'flex';
  
  batchResultsList.innerHTML = batchResults.map((result, index) => {
    const languageClass = getLanguageClass(result.mode, 'code');
    const hasError = result.error;
    
    return `
      <div class="batch-result-item">
        <div class="batch-result-item-header">
          <span class="batch-result-item-name">${result.fileName}</span>
          <div class="batch-result-item-actions">
            <button class="batch-result-item-btn" onclick="downloadBatchResult(${index})">Download</button>
            <button class="batch-result-item-btn" onclick="copyBatchResult(${index})">Copy</button>
            ${hasError ? '<span style="color: #ff5252;">Error</span>' : ''}
          </div>
        </div>
        <div class="batch-result-item-output">
          <pre><code class="${languageClass}">${hasError ? result.error : escapeHtml(result.convertedContent)}</code></pre>
        </div>
      </div>
    `;
  }).join('');
  
  // Highlight syntax for all code blocks
  if (typeof Prism !== 'undefined') {
    batchResultsList.querySelectorAll('code').forEach(code => {
      Prism.highlightElement(code);
    });
  }
  
  // Scroll to results
  batchResultsPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function downloadBatchResult(index) {
  const result = batchResults[index];
  if (!result) return;
  
  const fileType = detectFileType(result.fileName);
  let extension = '.txt';
  if (result.mode.includes('py')) extension = '.py';
  else if (result.mode.includes('cs')) extension = '.cs';
  else if (result.mode.includes('cpp')) extension = '.cpp';
  
  const baseName = result.fileName.split('.')[0];
  const filename = `${baseName}_converted${extension}`;
  
  downloadText(result.convertedContent, filename);
  showToast(`Downloaded: ${filename}`, 'success');
}

function copyBatchResult(index) {
  const result = batchResults[index];
  if (!result) return;
  
  navigator.clipboard.writeText(result.convertedContent).then(() => {
    showToast(`Copied: ${result.fileName}`, 'success');
  }).catch(() => {
    showToast('Failed to copy to clipboard', 'error');
  });
}

// Make functions accessible globally
window.downloadBatchResult = downloadBatchResult;
window.copyBatchResult = copyBatchResult;

// Drag & Drop handlers
dragDropZone.addEventListener('click', () => {
  fileInput.click();
});

uploadBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  fileInput.click();
});

fileInput.addEventListener('change', (e) => {
  const files = Array.from(e.target.files);
  if (files.length > 0) {
    if (files.length === 1) {
      // Single file - use existing handler
      handleFile(files[0]);
    } else {
      // Multiple files - batch processing
      handleBatchFiles(files);
    }
  }
  // Reset input
  e.target.value = '';
});

// Drag & Drop events
dragDropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.stopPropagation();
  dragDropZone.classList.add('dragover');
});

dragDropZone.addEventListener('dragleave', (e) => {
  e.preventDefault();
  e.stopPropagation();
  dragDropZone.classList.remove('dragover');
});

dragDropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  e.stopPropagation();
  dragDropZone.classList.remove('dragover');
  
  const files = Array.from(e.dataTransfer.files);
  if (files.length > 0) {
    if (files.length === 1) {
      // Single file - use existing handler
      handleFile(files[0]);
    } else {
      // Multiple files - batch processing
      handleBatchFiles(files);
    }
  }
});

// Prevent default drag behaviors on window
window.addEventListener('dragover', (e) => {
  e.preventDefault();
});

window.addEventListener('drop', (e) => {
  e.preventDefault();
});

// Switch between AOB and Code converter
converterMethod.addEventListener("change", () => {
  const method = converterMethod.value;
  
  if (method === "code") {
    // Code Converter Mode
    aobInput.style.display = "none";
    codeInput.style.display = "block";
    fileUploadArea.style.display = "block";
    byteCount.style.display = "none";
    codeInput.value = "";
    setOutputText("...");
    
    // Update mode options for code converter
    modeSelect.innerHTML = `
      <option value="auto">Auto Detect</option>
      <option value="cs2cpp">C# ➝ C++</option>
      <option value="cpp2cs">C++ ➝ C#</option>
      <option value="cs2py">C# ➝ Python</option>
      <option value="cpp2py">C++ ➝ Python</option>
      <option value="py2cs">Python ➝ C#</option>
      <option value="py2cpp">Python ➝ C++</option>
    `;
  } else {
    // AOB Converter Mode
    aobInput.style.display = "block";
    codeInput.style.display = "none";
    fileUploadArea.style.display = "none";
    byteCount.style.display = "block";
    statInfo.style.display = "none";
    aobInput.value = "";
    setOutputText("...");
    byteCount.textContent = "BYTE COUNT: 0";
    
    // Update mode options for AOB converter
    modeSelect.innerHTML = `
      <option value="auto">Auto Detect</option>
      <option value="cs2cpp">C# ➝ C++</option>
      <option value="cpp2cs">C++ ➝ C#</option>
      <option value="cs2py">C# ➝ Python</option>
      <option value="cpp2py">C++ ➝ Python</option>
      <option value="py2cs">Python ➝ C#</option>
      <option value="py2cpp">Python ➝ C++</option>
    `;
  }
});

function convert() {
  const text = aobInput.value.trim();
  const mode = modeSelect.value;



  if (!text) {
    setOutputText("...");
    byteCount.textContent = "BYTE COUNT: 0";
    return;
  }



  let parts;
  let result = [];
  let count = 0;
  let direction = mode;



  // Auto detect
  if (mode === "auto") {
    if (text.startsWith("b\"") || text.startsWith("b'")) {
      direction = "py2cs"; // python byte string
    } else if (text.includes("0x")) {
      direction = "cpp2cs"; // contains hex prefix
    } else {
      direction = "cs2cpp"; // default plain hex
    }
  }



  // --- C++ ➝ C# ---
  if (direction === "cpp2cs") {
    parts = text.split(/,\s*/);
    for (let part of parts) {
      if (/^0x[0-9A-Fa-f]{2}$/.test(part)) {
        result.push(part.substring(2).toUpperCase());
        count++;
      }
    }
    setOutputText(result.join(" "));
  }



  // --- C# ➝ C++ ---
  else if (direction === "cs2cpp") {
    parts = text.split(/\s+/);
    for (let part of parts) {
      if (/^[A-Fa-f0-9]{2}$/.test(part)) {
        result.push("0x" + part.toUpperCase());
        count++;
      }
    }
    setOutputText(result.join(", "));
  }



  // --- C# ➝ Python ---
  else if (direction === "cs2py") {
    parts = text.split(/\s+/);
    for (let part of parts) {
      if (/^[A-Fa-f0-9]{2}$/.test(part)) {
        result.push("\\x" + part.toUpperCase());
        count++;
      }
    }
    setOutputText('b"' + result.join("") + '"');
  }



  // --- C++ ➝ Python ---
  else if (direction === "cpp2py") {
    parts = text.split(/,\s*/);
    for (let part of parts) {
      if (/^0x[0-9A-Fa-f]{2}$/.test(part)) {
        result.push("\\x" + part.substring(2).toUpperCase());
        count++;
      }
    }
    setOutputText('b"' + result.join("") + '"');
  }



  // --- Python ➝ C# ---
  else if (direction === "py2cs") {
    parts = text.replace(/^b["']|["']$/g, "").split(/\\x/).filter(Boolean);
    for (let part of parts) {
      if (/^[A-Fa-f0-9]{2}$/.test(part)) {
        result.push(part.toUpperCase());
        count++;
      }
    }
    setOutputText(result.join(" "));
  }



  // --- Python ➝ C++ ---
  else if (direction === "py2cpp") {
    parts = text.replace(/^b["']|["']$/g, "").split(/\\x/).filter(Boolean);
    for (let part of parts) {
      if (/^[A-Fa-f0-9]{2}$/.test(part)) {
        result.push("0x" + part.toUpperCase());
        count++;
      }
    }
    setOutputText(result.join(", "));
  }



  byteCount.textContent = `BYTE COUNT: ${count}`;
}

// Auto convert on input and mode change
aobInput.addEventListener("input", () => {
  if (converterMethod.value === "aob") {
    convert();
  }
});

codeInput.addEventListener("input", () => {
  if (converterMethod.value === "code") {
    updateSyntaxHighlighting(); // Update highlighting as user types
    if (typeof window.convertCode === 'function') {
      window.convertCode();
    }
  }
});

modeSelect.addEventListener("change", () => {
  updateSyntaxHighlighting(); // Update highlighting when mode changes
  if (converterMethod.value === "aob") {
    convert();
  } else {
    if (typeof window.convertCode === 'function') {
      window.convertCode();
    }
  }
});

// Copy button will be handled later with enhanced features

// Load saved settings
function loadSettings() {
  const savedMethod = settingsManager.get('converterMethod');
  const savedMode = settingsManager.get('mode');
  
  if (savedMethod) {
    converterMethod.value = savedMethod;
    converterMethod.dispatchEvent(new Event('change'));
  }
  if (savedMode) {
    modeSelect.value = savedMode;
  }
}

// Save settings on change
converterMethod.addEventListener("change", () => {
  settingsManager.set('converterMethod', converterMethod.value);
});

modeSelect.addEventListener("change", () => {
  settingsManager.set('mode', modeSelect.value);
});

// Update statistics
function updateStats(text) {
  const stats = calculateStats(text);
  if (stats.chars > 0) {
    statInfo.textContent = `Chars: ${stats.chars} | Lines: ${stats.lines} | Words: ${stats.words}`;
    statInfo.style.display = 'block';
  } else {
    statInfo.style.display = 'none';
  }
}

// Show loading indicator
function showLoading() {
  loadingIndicator.style.display = 'flex';
}

function hideLoading() {
  loadingIndicator.style.display = 'none';
}

// Store original convert before wrapping
const originalConvertFunc = convert;

// Wrap original convert function with auto-expand and toast
convert = function() {
  const result = originalConvertFunc();
  if (output.textContent && output.textContent !== '...') {
    // Auto-expand if collapsed
    if (isOutputCollapsed && foldBtn) {
      output.classList.remove('collapsed');
      foldBtn.classList.remove('collapsed');
      isOutputCollapsed = false;
    }
    updateSyntaxHighlighting(); // Update output highlighting
    updateStats(output.textContent);
    // Save to history
    const input = converterMethod.value === 'aob' ? aobInput.value : codeInput.value;
    if (input && input.trim()) {
      historyManager.add(input, output.textContent, modeSelect.value, converterMethod.value);
    }
    setTimeout(() => scrollToOutput(), 100);
  }
  return result;
};

// Wrap convertCode function after code.js loads
function wrapConvertCode() {
  const originalConvertCodeFunc = window.convertCode;
  window.convertCode = function() {
    showLoading();
    setTimeout(() => {
      originalConvertCodeFunc();
      hideLoading();
      if (output.textContent && output.textContent !== '...') {
        // Auto-expand if collapsed
        if (isOutputCollapsed) {
          output.classList.remove('collapsed');
          foldBtn.classList.remove('collapsed');
          isOutputCollapsed = false;
        }
        updateSyntaxHighlighting(); // Update output highlighting
        updateStats(output.textContent);
        // Save to history
        const input = codeInput.value;
        if (input && input.trim()) {
          historyManager.add(input, output.textContent, modeSelect.value, converterMethod.value);
        }
        scrollToOutput();
      }
    }, 200); // Increased timeout for syntax highlighting
  };
}

// Wrap after DOM loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', wrapConvertCode);
} else {
  setTimeout(wrapConvertCode, 100);
}

// Auto-scroll to output
function scrollToOutput() {
  output.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Custom Modal Function
function showCustomModal(title, message) {
  return new Promise((resolve) => {
    const modal = document.getElementById('customModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const confirmBtn = document.getElementById('modalConfirmBtn');
    const cancelBtn = document.getElementById('modalCancelBtn');
    
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modal.style.display = 'flex';
    
    const cleanup = () => {
      modal.style.display = 'none';
      confirmBtn.onclick = null;
      cancelBtn.onclick = null;
    };
    
    confirmBtn.onclick = () => {
      cleanup();
      resolve(true);
    };
    
    cancelBtn.onclick = () => {
      cleanup();
      resolve(false);
    };
    
    // Close on overlay click
    modal.querySelector('.modal-overlay').onclick = () => {
      cleanup();
      resolve(false);
    };
  });
}

// Download functionality with better filename
downloadBtn.addEventListener("click", () => {
  const text = output.textContent;
  if (!text || text === '...') {
    showToast('No content to download!', 'error');
    return;
  }
  
  const method = converterMethod.value;
  const mode = modeSelect.value;
  
  // Better filename format
  let filename;
  if (method === 'code') {
    // Determine extension based on output
    let extension = '.txt';
    if (mode.includes('py')) extension = '.py';
    else if (mode.includes('cs')) extension = '.cs';
    else if (mode.includes('cpp')) extension = '.cpp';
    
    filename = `XboyConvertCode${extension}`;
  } else {
    // AOB converter
    filename = `XboyConvertAOB.txt`;
  }
  
  downloadText(text, filename);
  showToast(`File downloaded: ${filename}`, 'success');
});

// Clear all functionality with custom modal
clearBtn.addEventListener("click", async () => {
  const confirmed = await showCustomModal('Clear All', 'Are you sure you want to clear all input and output?');
  if (confirmed) {
    aobInput.value = '';
    codeInput.value = '';
    output.textContent = '...';
    byteCount.textContent = 'BYTE COUNT: 0';
    statInfo.textContent = '';
    statInfo.style.display = 'none';
    // Auto-expand output after clear
    if (isOutputCollapsed) {
      output.classList.remove('collapsed');
      foldBtn.classList.remove('collapsed');
      isOutputCollapsed = false;
    }
    showToast('All cleared successfully', 'success');
  }
});

// History functionality
function renderHistory() {
  const history = historyManager.getAll();
  historyList.innerHTML = '';
  
  if (history.length === 0) {
    historyList.innerHTML = '<div style="color: #ffffff; text-align: center; padding: 20px;">No history yet</div>';
    return;
  }
  
  history.forEach(item => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div class="history-item-title">${item.mode} (${item.method}) - ${item.timestamp}</div>
      <div class="history-item-content">${item.output}</div>
    `;
    div.addEventListener('click', () => {
      output.textContent = item.output;
      modeSelect.value = item.mode;
      converterMethod.value = item.method;
      converterMethod.dispatchEvent(new Event('change'));
      updateStats(item.output);
      scrollToOutput();
    });
    historyList.appendChild(div);
  });
}

historyBtn.addEventListener("click", () => {
  renderHistory();
  historyPanel.style.display = historyPanel.style.display === 'none' ? 'block' : 'none';
});

clearHistoryBtn.addEventListener("click", async () => {
  const confirmed = await showCustomModal('Clear History', 'Are you sure you want to clear all conversion history?');
  if (confirmed) {
    historyManager.clear();
    renderHistory();
    showToast('History cleared successfully', 'success');
  }
});

// Save to history on successful conversion
const originalUpdateOutput = (text) => {
  if (text && text !== '...') {
    const input = converterMethod.value === 'aob' ? aobInput.value : codeInput.value;
    if (input) {
      historyManager.add(input, text, modeSelect.value, converterMethod.value);
    }
  }
};

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl+C or Cmd+C to copy
  if ((e.ctrlKey || e.metaKey) && e.key === 'c' && !e.target.matches('input, textarea')) {
    e.preventDefault();
    copyBtn.click();
  }
  
  // Ctrl+S or Cmd+S to download
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    downloadBtn.click();
  }
  
  // Escape to close history or modal
  if (e.key === 'Escape') {
    if (historyPanel.style.display === 'block') {
      historyPanel.style.display = 'none';
    }
    const modal = document.getElementById('customModal');
    if (modal && modal.style.display !== 'none' && modal.style.display !== '') {
      modal.style.display = 'none';
      // Cleanup event listeners
      const confirmBtn = document.getElementById('modalConfirmBtn');
      const cancelBtn = document.getElementById('modalCancelBtn');
      if (confirmBtn) confirmBtn.onclick = null;
      if (cancelBtn) cancelBtn.onclick = null;
    }
  }
});

// Enhanced copy functionality
copyBtn.addEventListener("click", async () => {
  const textToCopy = output.textContent;
  
  if (!textToCopy || textToCopy === "..." || textToCopy === "Converted Code Will Go Here") {
    return;
  }
  
    // History is already saved in convert function
  
  try {
    await navigator.clipboard.writeText(textToCopy);
    
    // Visual feedback
    const originalText = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    copyBtn.classList.add("copied");
    showToast('Copied to clipboard!', 'success');
    
    setTimeout(() => {
      copyBtn.textContent = originalText;
      copyBtn.classList.remove("copied");
    }, 2000);
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = textToCopy;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      const originalText = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      copyBtn.classList.add("copied");
      showToast('Copied to clipboard!', 'success');
      setTimeout(() => {
        copyBtn.textContent = originalText;
        copyBtn.classList.remove("copied");
      }, 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      showToast('Failed to copy to clipboard', 'error');
    }
    document.body.removeChild(textArea);
  }
});

// Input validation
function validateInput(text, method) {
  if (!text || !text.trim()) {
    return { valid: false, error: 'Input is empty' };
  }
  
  if (method === 'aob') {
    // Basic AOB validation
    const hasHex = /[0-9A-Fa-f]{2}/.test(text) || /0x[0-9A-Fa-f]{2}/.test(text);
    if (!hasHex && !text.includes('??')) {
      return { valid: false, error: 'Invalid AOB format' };
    }
  }
  
  return { valid: true };
}

// Enhanced input handlers with validation
aobInput.addEventListener("input", () => {
  if (converterMethod.value === "aob") {
    const validation = validateInput(aobInput.value, 'aob');
    if (validation.valid) {
      convert();
    }
  }
});

// Update syntax highlighting when converter method changes
converterMethod.addEventListener("change", () => {
  updateSyntaxHighlighting();
  const method = converterMethod.value;
  if (method === "code") {
    codeInput.style.display = "block";
    codeInputHighlight.style.display = codeInput.value ? "block" : "none";
    aobInput.style.display = "none";
    fileUploadArea.style.display = "block";
  } else {
    codeInput.style.display = "none";
    codeInputHighlight.style.display = "none";
    aobInput.style.display = "block";
    fileUploadArea.style.display = "none";
  }
  updateSyntaxHighlighting();
});

// Batch Results Panel Event Listeners
if (closeBatchResults) {
  closeBatchResults.addEventListener('click', () => {
    if (batchResultsPanel) {
      batchResultsPanel.style.display = 'none';
    }
  });
}

if (downloadAllBatch) {
  downloadAllBatch.addEventListener('click', () => {
    if (batchResults.length === 0) {
      showToast('No results to download', 'warning');
      return;
    }
    
    batchResults.forEach((result, index) => {
      setTimeout(() => {
        downloadBatchResult(index);
      }, index * 100); // Stagger downloads
    });
    
    showToast(`Downloading ${batchResults.length} file(s)...`, 'info');
  });
}

if (clearBatchResults) {
  clearBatchResults.addEventListener('click', async () => {
    const confirmed = await showCustomModal('Clear Batch Results', 'Are you sure you want to clear all batch conversion results?');
    if (confirmed) {
      batchResults = [];
      batchFiles = [];
      if (batchResultsPanel) {
        batchResultsPanel.style.display = 'none';
      }
      if (batchFileList) {
        batchFileList.style.display = 'none';
        batchFileList.innerHTML = '';
      }
      showToast('Batch results cleared', 'success');
    }
  });
}

// Initialize syntax highlighting visibility
function initSyntaxHighlighting() {
  if (codeInput && codeInputHighlight) {
    // Show/hide highlighting based on converter method
    const method = converterMethod.value;
    if (method === 'code') {
      codeInputHighlight.style.display = codeInput.value ? 'block' : 'none';
    } else {
      codeInputHighlight.style.display = 'none';
    }
    
    // Update highlighting on input
    codeInput.addEventListener('input', () => {
      if (converterMethod.value === 'code') {
        updateSyntaxHighlighting();
        codeInputHighlight.style.display = codeInput.value ? 'block' : 'none';
      }
    });
    
    // Update on scroll to keep alignment
    codeInput.addEventListener('scroll', () => {
      if (codeInputHighlight.style.display !== 'none') {
        codeInputHighlight.scrollTop = codeInput.scrollTop;
        codeInputHighlight.scrollLeft = codeInput.scrollLeft;
      }
    });
  }
}

// Load settings on page load
loadSettings();

// Initialize syntax highlighting
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initSyntaxHighlighting();
    updateSyntaxHighlighting();
  });
} else {
  setTimeout(() => {
    initSyntaxHighlighting();
    updateSyntaxHighlighting();
  }, 100);
}

// Initial conversion
convert();
