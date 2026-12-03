/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 「桌游小助手」AI 悬浮对话：自动注入 DOM，调用 POST /api/ai/chat，消息最多保留 10 条
 */
(function () {
  'use strict';

  var zhang_messages = [];
  var zhang_sending = false;
  var zhang_maxMessages = 10;
  var zhang_panel = null;
  var zhang_msgsBox = null;
  var zhang_input = null;
  var zhang_sendBtn = null;
  var zhang_typingNode = null;

  // 仅保留最近 10 条消息
  function zhang_trimMessages() {
    if (zhang_messages.length > zhang_maxMessages) {
      zhang_messages = zhang_messages.slice(zhang_messages.length - zhang_maxMessages);
    }
  }

  // 追加一条气泡
  function zhang_appendMessage(zhang_role, zhang_text) {
    var zhang_node = document.createElement('div');
    zhang_node.className = 'zhang_ai-msg zhang_ai-msg--' + zhang_role;
    zhang_node.textContent = zhang_text;
    zhang_msgsBox.appendChild(zhang_node);
    zhang_msgsBox.scrollTop = zhang_msgsBox.scrollHeight;
    return zhang_node;
  }

  // 展示“正在输入”
  function zhang_showTyping() {
    zhang_removeTyping();
    zhang_typingNode = document.createElement('div');
    zhang_typingNode.className = 'zhang_ai-msg zhang_ai-msg--assistant';
    zhang_typingNode.innerHTML =
      '<span class="zhang_ai-typing">' +
      '<span class="zhang_ai-dot"></span>' +
      '<span class="zhang_ai-dot"></span>' +
      '<span class="zhang_ai-dot"></span>' +
      '</span>';
    zhang_msgsBox.appendChild(zhang_typingNode);
    zhang_msgsBox.scrollTop = zhang_msgsBox.scrollHeight;
  }

  function zhang_removeTyping() {
    if (zhang_typingNode && zhang_typingNode.parentNode) {
      zhang_typingNode.parentNode.removeChild(zhang_typingNode);
    }
    zhang_typingNode = null;
  }

  function zhang_setOpen(zhang_open) {
    zhang_panel.classList.toggle('zhang_is-open', zhang_open);
    if (zhang_open) {
      window.setTimeout(function () {
        if (zhang_input) zhang_input.focus();
      }, 200);
    }
  }

  // 调用接口获取回复
  async function zhang_fetchReply() {
    var zhang_common = window.zhang_common;
    if (zhang_common && typeof zhang_common.zhang_request === 'function') {
      var zhang_data = await zhang_common.zhang_request('/api/ai/chat', {
        method: 'POST',
        body: { messages: zhang_messages },
        zhangSilent: true
      });
      return (zhang_data && zhang_data.reply) || '';
    }

    var zhang_response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: zhang_messages })
    });
    var zhang_json = await zhang_response.json();
    console.log('[zhang][ai] POST /api/ai/chat 返回：', zhang_json);
    if (!zhang_response.ok || zhang_json.code !== 0) {
      throw new Error(zhang_json.msg || 'AI 服务暂时不可用');
    }
    return (zhang_json.data && zhang_json.data.reply) || '';
  }

  // 发送消息
  async function zhang_send() {
    if (!zhang_input || zhang_sending) return;
    var zhang_text = zhang_input.value.trim();
    if (!zhang_text) return;

    zhang_sending = true;
    zhang_sendBtn.disabled = true;
    zhang_input.value = '';
    zhang_input.style.height = '42px';

    zhang_messages.push({ role: 'user', content: zhang_text });
    zhang_trimMessages();
    zhang_appendMessage('user', zhang_text);
    console.log('[zhang][ai] 发送消息：', zhang_messages);
    zhang_showTyping();

    try {
      var zhang_reply = await zhang_fetchReply();
      if (!zhang_reply) throw new Error('AI 未返回内容');
      zhang_removeTyping();
      zhang_messages.push({ role: 'assistant', content: zhang_reply });
      zhang_trimMessages();
      zhang_appendMessage('assistant', zhang_reply);
      console.log('[zhang][ai] 收到回复：', zhang_reply);
    } catch (zhang_err) {
      zhang_removeTyping();
      console.error('[zhang][ai] 对话失败：', zhang_err);
      zhang_appendMessage('error', '抱歉，桌游小助手暂时无法回答，请稍后再试。');
    } finally {
      zhang_sending = false;
      zhang_sendBtn.disabled = false;
      zhang_input.focus();
    }
  }

  // 构建悬浮按钮与面板
  function zhang_buildAi() {
    if (document.getElementById('zhangAiLauncher')) return;

    var zhang_launcher = document.createElement('button');
    zhang_launcher.id = 'zhangAiLauncher';
    zhang_launcher.type = 'button';
    zhang_launcher.className = 'zhang_ai-launcher';
    zhang_launcher.setAttribute('title', '桌游小助手');
    zhang_launcher.innerHTML = '<i class="zhang_icon icon-zhuoyou1"></i>';

    zhang_panel = document.createElement('div');
    zhang_panel.id = 'zhangAiPanel';
    zhang_panel.className = 'zhang_ai-panel';
    zhang_panel.innerHTML =
      '<div class="zhang_ai-head">' +
      '<span class="zhang_ai-head-icon"><i class="zhang_icon icon-zhuoyou1"></i></span>' +
      '<div class="zhang_ai-head-text"><strong>桌游小助手</strong><span>推荐 · 规则 · 人数搭配</span></div>' +
      '<button class="zhang_ai-close" type="button" title="收起面板">×</button>' +
      '</div>' +
      '<div class="zhang_ai-msgs" id="zhangAiMsgs"></div>' +
      '<form class="zhang_ai-form" id="zhangAiForm">' +
      '<textarea class="zhang_ai-input" id="zhangAiInput" rows="1" placeholder="问问桌游小助手，例如：推荐一款 4 人桌游"></textarea>' +
      '<button class="zhang_ai-send" type="submit">发送</button>' +
      '</form>' +
      '<div class="zhang_ai-tip">内容由 AI 生成，仅供参考</div>';

    document.body.appendChild(zhang_launcher);
    document.body.appendChild(zhang_panel);

    zhang_msgsBox = document.getElementById('zhangAiMsgs');
    zhang_input = document.getElementById('zhangAiInput');
    zhang_sendBtn = zhang_panel.querySelector('.zhang_ai-send');

    zhang_appendMessage(
      'assistant',
      '你好，我是桌游小助手。可以问我某款桌游的规则、适合人数，或者让我按人数、时长推荐游戏。'
    );

    zhang_launcher.addEventListener('click', function () {
      zhang_setOpen(!zhang_panel.classList.contains('zhang_is-open'));
    });

    zhang_panel.querySelector('.zhang_ai-close').addEventListener('click', function () {
      zhang_setOpen(false);
    });

    document.getElementById('zhangAiForm').addEventListener('submit', function (zhang_event) {
      zhang_event.preventDefault();
      zhang_send();
    });

    zhang_input.addEventListener('keydown', function (zhang_event) {
      if (zhang_event.key === 'Enter' && !zhang_event.shiftKey) {
        zhang_event.preventDefault();
        zhang_send();
      }
    });

    zhang_input.addEventListener('input', function () {
      zhang_input.style.height = '42px';
      zhang_input.style.height = Math.min(zhang_input.scrollHeight, 90) + 'px';
    });
  }

  document.addEventListener('DOMContentLoaded', zhang_buildAi);
})();
