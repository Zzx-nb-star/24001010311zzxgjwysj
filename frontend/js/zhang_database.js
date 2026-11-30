/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接页：提交表单调用 /api/db/test，成功与失败均有提示，结果输出到控制台
 */
(function () {
  'use strict';

  const zhang_form = document.getElementById('zhangDbForm');
  const zhang_userInput = document.getElementById('zhangDbUser');
  const zhang_passwordInput = document.getElementById('zhangDbPassword');
  const zhang_submitBtn = document.getElementById('zhangDbSubmit');
  const zhang_submitText = document.getElementById('zhangDbSubmitText');
  const zhang_result = document.getElementById('zhangDbResult');

  // 展示提示信息
  function zhang_showResult(zhang_text, zhang_isSuccess) {
    zhang_result.hidden = false;
    zhang_result.textContent = zhang_text;
    zhang_result.className = 'zhang_result ' + (zhang_isSuccess ? 'zhang_result-success' : 'zhang_result-error');
  }

  // 切换按钮加载状态
  function zhang_setLoading(zhang_loading) {
    zhang_submitBtn.disabled = zhang_loading;
    zhang_submitText.textContent = zhang_loading ? '连接中…' : '连接数据库';
  }

  // 提交连接测试
  async function zhang_handleSubmit(zhang_event) {
    zhang_event.preventDefault();

    const zhang_user = zhang_userInput.value.trim();
    const zhang_password = zhang_passwordInput.value;

    if (!zhang_user) {
      zhang_showResult('请输入用户名', false);
      zhang_userInput.focus();
      return;
    }

    zhang_setLoading(true);
    zhang_showResult('正在连接数据库…', true);

    try {
      const zhang_response = await fetch('/api/db/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zhang_user: zhang_user, zhang_password: zhang_password })
      });
      const zhang_json = await zhang_response.json();
      console.log('[zhang] POST /api/db/test 返回数据：', zhang_json);

      if (zhang_json.code === 0) {
        const zhang_data = zhang_json.data || {};
        zhang_showResult(
          '✓ ' + zhang_json.msg +
            '\n主机：' + zhang_data.zhang_host +
            '\n数据库：' + zhang_data.zhang_database +
            '\n版本：' + zhang_data.zhang_version +
            '\n用户：' + zhang_data.zhang_user,
          true
        );
      } else {
        zhang_showResult('✗ ' + zhang_json.msg, false);
      }
    } catch (zhang_err) {
      console.error('[zhang] 数据库连接请求失败：', zhang_err);
      zhang_showResult('✗ 请求失败：' + zhang_err.message, false);
    } finally {
      zhang_setLoading(false);
    }
  }

  zhang_form.addEventListener('submit', zhang_handleSubmit);
})();
