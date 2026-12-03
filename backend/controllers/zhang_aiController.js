/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：AI 桌游小助手（转发 SiliconFlow 大模型接口）
 */
const zhang_systemPrompt =
  '你是“桌游小助手”，一名熟悉经典桌游的中文顾问。回答范围包括桌游推荐、规则讲解和历史趣闻。' +
  '请使用简体中文，回答简洁清晰、分点说明，不要编造不存在的游戏。';

// POST /api/ai/chat
const zhang_chat = async (zhang_req, zhang_res) => {
  const zhang_messages = zhang_req.body && zhang_req.body.messages;
  if (!Array.isArray(zhang_messages) || zhang_messages.length === 0) {
    zhang_res.status(400).json({ code: 400, msg: 'messages 不能为空', data: null });
    return;
  }

  const zhang_valid = zhang_messages.every((zhang_item) => {
    return zhang_item
      && ['user', 'assistant'].includes(zhang_item.role)
      && typeof zhang_item.content === 'string'
      && zhang_item.content.trim() !== '';
  });
  if (!zhang_valid) {
    zhang_res.status(400).json({ code: 400, msg: 'messages 格式不正确，仅支持 user / assistant 文本消息', data: null });
    return;
  }

  if (!process.env.AI_API_KEY) {
    zhang_res.status(500).json({ code: 500, msg: 'AI 服务未配置密钥，暂时无法使用', data: null });
    return;
  }

  const zhang_payloadMessages = [
    { role: 'system', content: zhang_systemPrompt },
    ...zhang_messages.map((zhang_item) => ({ role: zhang_item.role, content: zhang_item.content }))
  ];
  const zhang_baseUrl = (process.env.AI_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
  const zhang_model = process.env.AI_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

  console.log('[zhang] 发送给大模型：', JSON.stringify(zhang_payloadMessages));
  try {
    const zhang_response = await fetch(`${zhang_baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.AI_API_KEY}`
      },
      body: JSON.stringify({
        model: zhang_model,
        messages: zhang_payloadMessages,
        temperature: 0.7,
        max_tokens: 1024
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!zhang_response.ok) {
      const zhang_errorText = await zhang_response.text();
      throw new Error(`HTTP ${zhang_response.status} ${zhang_errorText}`);
    }

    const zhang_result = await zhang_response.json();
    const zhang_reply = zhang_result
      && zhang_result.choices
      && zhang_result.choices[0]
      && zhang_result.choices[0].message
      && zhang_result.choices[0].message.content;

    if (!zhang_reply) {
      throw new Error('大模型返回内容为空');
    }
    console.log('[zhang] 收到大模型：', zhang_reply);
    zhang_res.json({ code: 0, msg: 'AI 回复成功', data: { reply: zhang_reply } });
  } catch (zhang_err) {
    console.error('[zhang] AI 请求失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: 'AI 服务暂时不可用，请稍后重试', data: null });
  }
};

module.exports = { zhang_chat };
