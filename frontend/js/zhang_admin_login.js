/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端登录：POST /api/auth/login，校验 zhang_role === 'admin'，非管理员清除登录态并提示
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;

  function zhang_el(zhang_id) {
    return document.getElementById(zhang_id);
  }

  function zhang_showError(zhang_msg) {
    var zhang_errorEl = zhang_el('zhangAdminLoginError');
    if (!zhang_errorEl) return;
    zhang_errorEl.textContent = zhang_msg || '';
    zhang_errorEl.classList.toggle('zhang_is-show', !!zhang_msg);
    if (zhang_msg) console.error('[zhang][admin-login] ' + zhang_msg);
  }

  async function zhang_submitLogin(zhang_event) {
    zhang_event.preventDefault();
    zhang_showError('');

    var zhang_username = zhang_el('zhangAdminLoginUsername').value.trim();
    var zhang_password = zhang_el('zhangAdminLoginPassword').value;
    if (!zhang_username) {
      zhang_showError('请输入管理员账号');
      return;
    }
    if (!zhang_password) {
      zhang_showError('请输入管理员密码');
      return;
    }

    var zhang_submit = zhang_el('zhangAdminLoginSubmit');
    if (zhang_submit) zhang_submit.disabled = true;

    try {
      var zhang_data = await zhang_common.zhang_request('/api/auth/login', {
        method: 'POST',
        body: { username: zhang_username, password: zhang_password },
        zhangSilent: true
      });

      if (!zhang_data || !zhang_data.user) {
        throw new Error('登录响应缺少用户信息');
      }
      console.log('[zhang][admin-login] 登录返回用户：', zhang_data.user);

      if (zhang_data.user.zhang_role !== 'admin') {
        zhang_common.zhang_clearAuth();
        zhang_showError('该账号不是管理员，请使用管理员账号登录');
        zhang_common.zhang_toast('该账号不是管理员', 'error');
        return;
      }

      zhang_common.zhang_setToken(zhang_data.token, zhang_data.user);
      zhang_common.zhang_toast('管理端登录成功', 'success');
      window.setTimeout(function () {
        window.location.replace('./zhang_admin_index.html');
      }, 320);
    } catch (zhang_err) {
      console.error('[zhang][admin-login] 登录失败：', zhang_err);
      zhang_showError(zhang_err.message || '登录失败，请稍后重试');
    } finally {
      if (zhang_submit) zhang_submit.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_common) {
      console.error('[zhang][admin-login] zhang_common 未加载');
      return;
    }

    // 已是管理员则直接进入后台首页
    var zhang_user = zhang_common.zhang_getUser();
    if (zhang_common.zhang_getToken() && zhang_user && zhang_user.zhang_role === 'admin') {
      window.location.replace('./zhang_admin_index.html');
      return;
    }

    var zhang_form = zhang_el('zhangAdminLoginForm');
    if (zhang_form) zhang_form.addEventListener('submit', zhang_submitLogin);
  });
})();
