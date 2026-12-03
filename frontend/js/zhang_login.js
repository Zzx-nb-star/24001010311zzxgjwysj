/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户登录：前端校验、调用 POST /api/auth/login、保存登录态并按角色 / redirect 跳转
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;

  function zhang_getEl(zhang_id) {
    return document.getElementById(zhang_id);
  }

  function zhang_showError(zhang_msg) {
    var zhang_errorEl = zhang_getEl('zhangLoginError');
    if (!zhang_errorEl) return;
    zhang_errorEl.textContent = zhang_msg || '';
    zhang_errorEl.classList.toggle('zhang_is-show', !!zhang_msg);
    if (zhang_msg) console.error('[zhang][login] ' + zhang_msg);
  }

  // 只允许站内相对页面，避免开放重定向
  function zhang_safeRedirect(zhang_raw) {
    var zhang_value = String(zhang_raw || '').trim();
    if (!zhang_value) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(zhang_value)) return '';
    if (zhang_value.indexOf('//') !== -1 || zhang_value.indexOf('\\') !== -1) return '';
    if (!/^[A-Za-z0-9_\-./?=&%#]+$/.test(zhang_value)) return '';
    if (zhang_value.indexOf('login.html') !== -1) return '';
    return zhang_value;
  }

  function zhang_getRedirect() {
    try {
      return zhang_safeRedirect(new URLSearchParams(window.location.search).get('redirect'));
    } catch (zhang_err) {
      console.error('[zhang][login] 解析 redirect 失败：', zhang_err);
      return '';
    }
  }

  function zhang_validate(zhang_username, zhang_password) {
    if (!zhang_username) return '请输入用户名';
    if (zhang_username.length < 3 || zhang_username.length > 20) return '用户名长度需为 3-20 位';
    if (!zhang_password) return '请输入密码';
    if (zhang_password.length < 6) return '密码长度不能少于 6 位';
    return '';
  }

  async function zhang_submitLogin(zhang_event) {
    zhang_event.preventDefault();
    zhang_showError('');

    var zhang_username = zhang_getEl('zhangLoginUsername').value.trim();
    var zhang_password = zhang_getEl('zhangLoginPassword').value;
    var zhang_error = zhang_validate(zhang_username, zhang_password);
    if (zhang_error) {
      zhang_showError(zhang_error);
      return;
    }

    var zhang_submit = zhang_getEl('zhangLoginSubmit');
    if (zhang_submit) zhang_submit.disabled = true;

    try {
      var zhang_data = await zhang_common.zhang_request('/api/auth/login', {
        method: 'POST',
        body: { username: zhang_username, password: zhang_password },
        zhangSilent: true
      });

      if (!zhang_data || !zhang_data.token || !zhang_data.user) {
        throw new Error('登录响应缺少 token 或用户信息');
      }

      zhang_common.zhang_setToken(zhang_data.token, zhang_data.user);
      console.log('[zhang][login] 登录成功：', zhang_data.user);
      zhang_common.zhang_toast('登录成功，欢迎回来', 'success');

      var zhang_redirect = zhang_getRedirect();
      if (!zhang_redirect) {
        zhang_redirect =
          zhang_data.user.zhang_role === 'admin' ? './zhang_admin_index.html' : './zhang_profile.html';
      }
      console.log('[zhang][login] 跳转目标：' + zhang_redirect);
      window.setTimeout(function () {
        window.location.replace(zhang_redirect);
      }, 320);
    } catch (zhang_err) {
      console.error('[zhang][login] 登录失败：', zhang_err);
      zhang_showError(zhang_err.message || '登录失败，请稍后重试');
    } finally {
      if (zhang_submit) zhang_submit.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_common) {
      console.error('[zhang][login] zhang_common 未加载');
      return;
    }
    var zhang_form = zhang_getEl('zhangLoginForm');
    if (zhang_form) zhang_form.addEventListener('submit', zhang_submitLogin);
  });
})();
