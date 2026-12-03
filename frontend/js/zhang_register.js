/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户注册：前端校验、POST /api/auth/register、自动保存登录态并进入个人中心
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;

  function zhang_getEl(zhang_id) {
    return document.getElementById(zhang_id);
  }

  function zhang_showError(zhang_msg) {
    var zhang_errorEl = zhang_getEl('zhangRegisterError');
    if (!zhang_errorEl) return;
    zhang_errorEl.textContent = zhang_msg || '';
    zhang_errorEl.classList.toggle('zhang_is-show', !!zhang_msg);
    if (zhang_msg) console.error('[zhang][register] ' + zhang_msg);
  }

  function zhang_validate(zhang_username, zhang_nickname, zhang_password, zhang_confirm) {
    if (!zhang_username) return '请输入用户名';
    if (zhang_username.length < 3 || zhang_username.length > 20) return '用户名长度需为 3-20 位';
    if (!zhang_nickname) return '请输入昵称';
    if (zhang_nickname.length > 30) return '昵称长度不能超过 30 位';
    if (!zhang_password) return '请输入密码';
    if (zhang_password.length < 6) return '密码长度不能少于 6 位';
    if (zhang_password !== zhang_confirm) return '两次输入的密码不一致';
    return '';
  }

  async function zhang_submitRegister(zhang_event) {
    zhang_event.preventDefault();
    zhang_showError('');

    var zhang_username = zhang_getEl('zhangRegisterUsername').value.trim();
    var zhang_nickname = zhang_getEl('zhangRegisterNickname').value.trim();
    var zhang_password = zhang_getEl('zhangRegisterPassword').value;
    var zhang_confirm = zhang_getEl('zhangRegisterConfirm').value;

    var zhang_error = zhang_validate(zhang_username, zhang_nickname, zhang_password, zhang_confirm);
    if (zhang_error) {
      zhang_showError(zhang_error);
      return;
    }

    var zhang_submit = zhang_getEl('zhangRegisterSubmit');
    if (zhang_submit) zhang_submit.disabled = true;

    try {
      var zhang_data = await zhang_common.zhang_request('/api/auth/register', {
        method: 'POST',
        body: { username: zhang_username, password: zhang_password, nickname: zhang_nickname },
        zhangSilent: true
      });

      if (!zhang_data || !zhang_data.token || !zhang_data.user) {
        throw new Error('注册响应缺少 token 或用户信息');
      }

      zhang_common.zhang_setToken(zhang_data.token, zhang_data.user);
      console.log('[zhang][register] 注册并登录成功：', zhang_data.user);
      zhang_common.zhang_toast('注册成功，正在进入个人中心', 'success');
      window.setTimeout(function () {
        window.location.replace('./zhang_profile.html');
      }, 420);
    } catch (zhang_err) {
      console.error('[zhang][register] 注册失败：', zhang_err);
      if (Number(zhang_err.code) === 409 || Number(zhang_err.status) === 409) {
        zhang_showError('用户名已存在，请更换一个用户名后重试');
        zhang_common.zhang_toast('用户名已存在，请更换后重试', 'warn');
      } else {
        zhang_showError(zhang_err.message || '注册失败，请稍后重试');
      }
    } finally {
      if (zhang_submit) zhang_submit.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_common) {
      console.error('[zhang][register] zhang_common 未加载');
      return;
    }
    var zhang_form = zhang_getEl('zhangRegisterForm');
    if (zhang_form) zhang_form.addEventListener('submit', zhang_submitRegister);
  });
})();
