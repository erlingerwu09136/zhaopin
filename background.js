// 智联招聘自动打招呼 - Background Service Worker

// 监听安装事件
chrome.runtime.onInstalled.addListener(() => {
  console.log('智联招聘自动打招呼插件已安装');
  
  // 设置默认存储
  chrome.storage.local.get(['keywords', 'intervalMin', 'intervalMax'], (data) => {
    if (!data.keywords) {
      chrome.storage.local.set({
        keywords: [],
        intervalMin: 3,
        intervalMax: 8
      });
    }
  });
});

// 监听来自content script的消息，转发到popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_STATS') {
    // 广播消息到所有监听者（popup）
    chrome.runtime.sendMessage(message).catch(() => {
      // popup可能未打开，忽略错误
    });
  }
  return true;
});

// 目标页面匹配
const TARGET_URL_PATTERN = '*://*.zhaopin.com/*';

// 监听标签页更新
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('zhaopin.com')) {
    console.log('检测到智联招聘页面:', tab.url);
  }
});
