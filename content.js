// 智联招聘自动打招呼 - Content Script (简化版)
(function() {
  'use strict';

  console.log('[自动打招呼] 内容脚本已加载');

  // 配置
  const CARD_SELECTOR = '.recommend-item.recommend-resume-item';
  
  // 状态
  let isRunning = false;
  let greetCount = 0;
  let keywords = [];
  let intervalMin = 3;
  let intervalMax = 8;
  let processedCards = new Set();

  // 随机延迟
  function randomDelay() {
    return (Math.floor(Math.random() * (intervalMax - intervalMin + 1)) + intervalMin) * 1000;
  }

  // 等待
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 获取候选人卡片
  function getCards() {
    return Array.from(document.querySelectorAll(CARD_SELECTOR));
  }

  // 获取卡片文本
  function getCardText(card) {
    return card.textContent || '';
  }

  // 检查关键词匹配
  function matchesKeywords(text) {
    if (!keywords.length) return false;
    const lower = text.toLowerCase();
    return keywords.some(k => lower.includes(k.toLowerCase()));
  }

  // 查找打招呼按钮
  function findGreetButton(card) {
    const buttons = card.querySelectorAll('button');
    for (const btn of buttons) {
      const text = btn.textContent.trim();
      if (text === '打招呼' && !btn.disabled && !btn.classList.contains('is-disabled')) {
        return btn;
      }
    }
    return null;
  }

  // 发送统计到popup
  function sendStats(status) {
    try {
      chrome.runtime.sendMessage({
        type: 'UPDATE_STATS',
        count: greetCount,
        status: status
      });
    } catch (e) {
      console.log('[自动打招呼] 发送统计失败:', e);
    }
  }

  // 处理单个卡片
  async function processCard(card) {
    const cardId = card.innerText.substring(0, 100);
    if (processedCards.has(cardId)) return false;
    processedCards.add(cardId);

    const text = getCardText(card);
    
    if (!matchesKeywords(text)) {
      return false;
    }

    console.log('[自动打招呼] ✓ 匹配关键词');

    const btn = findGreetButton(card);
    if (!btn) {
      console.log('[自动打招呼] ✗ 未找到按钮');
      return false;
    }

    btn.click();
    greetCount++;
    console.log(`[自动打招呼] ✓ 已打招呼: ${greetCount}人`);
    sendStats('running');

    await sleep(randomDelay());
    return true;
  }

  // 滚动加载更多
  async function scrollAndWait() {
    console.log('[自动打招呼] 滚动加载更多...');
    const prevCount = getCards().length;
    
    for (let i = 0; i < 3; i++) {
      window.scrollTo(0, document.body.scrollHeight);
      await sleep(1000);
    }
    await sleep(2000);
    
    const newCount = getCards().length;
    console.log(`[自动打招呼] 卡片: ${prevCount} → ${newCount}`);
    return newCount > prevCount;
  }

  // 主运行循环
  async function run() {
    console.log('[自动打招呼] ========== 开始 ==========');
    console.log('[自动打招呼] 关键词:', keywords);
    processedCards.clear();

    while (isRunning) {
      const cards = getCards();
      console.log(`[自动打招呼] 扫描 ${cards.length} 个卡片`);

      for (const card of cards) {
        if (!isRunning) break;
        await processCard(card);
      }

      if (!isRunning) break;

      const hasMore = await scrollAndWait();
      if (!hasMore) {
        console.log('[自动打招呼] 没有更多候选人');
        break;
      }
    }

    isRunning = false;
    sendStats('done');
    console.log(`[自动打招呼] ========== 完成，共 ${greetCount} 人 ==========`);
  }

  // 停止
  function stop() {
    isRunning = false;
    sendStats('stopped');
    console.log('[自动打招呼] 已停止');
  }

  // 消息监听
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    console.log('[自动打招呼] 收到消息:', msg.type);
    
    if (msg.type === 'START') {
      if (isRunning) {
        sendResponse({ error: '已在运行' });
        return true;
      }
      keywords = msg.keywords || [];
      intervalMin = msg.intervalMin || 3;
      intervalMax = msg.intervalMax || 8;
      greetCount = 0;
      isRunning = true;
      console.log('[自动打招呼] 启动，关键词:', keywords);
      sendStats('running');
      run();
      sendResponse({ success: true });
    } else if (msg.type === 'STOP') {
      stop();
      sendResponse({ success: true });
    } else if (msg.type === 'GET_STATUS') {
      sendResponse({ isRunning, count: greetCount });
    }
    return true;
  });

  console.log('[自动打招呼] 就绪，等待指令...');
})();
