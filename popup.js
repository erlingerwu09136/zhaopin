// DOM elements
const keywordsInput = document.getElementById('keywords');
const saveBtn = document.getElementById('saveBtn');
const intervalMinInput = document.getElementById('intervalMin');
const intervalMaxInput = document.getElementById('intervalMax');
const statusEl = document.getElementById('status');
const countEl = document.getElementById('count');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');

// Load saved data on popup open
document.addEventListener('DOMContentLoaded', async () => {
  const data = await chrome.storage.local.get(['keywords', 'intervalMin', 'intervalMax']);
  
  if (data.keywords) {
    keywordsInput.value = data.keywords.join(', ');
  }
  if (data.intervalMin) {
    intervalMinInput.value = data.intervalMin;
  }
  if (data.intervalMax) {
    intervalMaxInput.value = data.intervalMax;
  }

  // Check if automation is running
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url && tab.url.includes('zhaopin.com')) {
    chrome.tabs.sendMessage(tab.id, { type: 'GET_STATUS' }, (response) => {
      if (chrome.runtime.lastError) {
        // Content script not ready
        return;
      }
      if (response) {
        updateUI(response.isRunning, response.count);
      }
    });
  }
});

// Save keywords
saveBtn.addEventListener('click', async () => {
  const keywordsText = keywordsInput.value.trim();
  if (!keywordsText) {
    alert('请输入至少一个关键词');
    return;
  }

  const keywords = keywordsText.split(/[,，]/).map(k => k.trim()).filter(k => k);
  const intervalMin = parseInt(intervalMinInput.value) || 3;
  const intervalMax = parseInt(intervalMaxInput.value) || 8;

  await chrome.storage.local.set({
    keywords,
    intervalMin,
    intervalMax
  });

  saveBtn.textContent = '已保存 ✓';
  setTimeout(() => {
    saveBtn.textContent = '保存关键词';
  }, 1500);
});

// Start automation
startBtn.addEventListener('click', async () => {
  const keywordsText = keywordsInput.value.trim();
  if (!keywordsText) {
    alert('请先输入并保存关键词');
    return;
  }

  const keywords = keywordsText.split(/[,，]/).map(k => k.trim()).filter(k => k);
  const intervalMin = parseInt(intervalMinInput.value) || 3;
  const intervalMax = parseInt(intervalMaxInput.value) || 8;

  // Save before starting
  await chrome.storage.local.set({ keywords, intervalMin, intervalMax });

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.includes('zhaopin.com')) {
    alert('请先打开智联招聘招聘端页面');
    return;
  }

  chrome.tabs.sendMessage(tab.id, {
    type: 'START',
    keywords,
    intervalMin,
    intervalMax
  });

  updateUI(true, 0);
});

// Stop automation
stopBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    chrome.tabs.sendMessage(tab.id, { type: 'STOP' });
  }
  updateUI(false, parseInt(countEl.textContent) || 0);
});

// Listen for stats updates from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_STATS') {
    countEl.textContent = message.count;
    if (message.status === 'done') {
      updateUI(false, message.count);
      statusEl.textContent = '已完成';
      statusEl.className = 'status status-done';
    } else if (message.status === 'stopped') {
      updateUI(false, message.count);
    }
  }
});

// Update UI state
function updateUI(isRunning, count) {
  if (isRunning) {
    statusEl.textContent = '运行中...';
    statusEl.className = 'status status-running';
    startBtn.disabled = true;
    stopBtn.disabled = false;
  } else {
    statusEl.textContent = '待命中';
    statusEl.className = 'status status-idle';
    startBtn.disabled = false;
    stopBtn.disabled = true;
  }
  countEl.textContent = count || 0;
}
