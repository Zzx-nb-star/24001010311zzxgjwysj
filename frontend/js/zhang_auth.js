/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录状态工具：token 与 user 存 localStorage（zhang_token / zhang_user）
 * 对外暴露：window.zhang_auth
 */
(function () {
  'use strict';

  function zhang_getCommon() {
    return window.zhang_common || {};
  }

  // 是否已登录
  function zhang_isLogin() {
    var zhang_common = zhang_getCommon();
    return !!(zhang_common.zhang_getToken && zhang_common.zhang_getToken());
  }

  // 是否管理员
  function zhang_isAdmin() {
    var zhang_common = zhang_getCommon();
    var zhang_user = zhang_common.zhang_getUser ? zhang_common.zhang_getUser() : null;
    return !!(zhang_user && zhang_user.zhang_role === 'admin');
  }

  // 需要登录：未登录时提示并跳转登录页
  function zhang_requireLogin(zhang_redirect) {
    if (zhang_isLogin()) return true;
    var zhang_common = zhang_getCommon();
    var zhang_target = zhang_redirect || window.location.pathname + window.location.search;
    if (zhang_common.zhang_toast) {
      zhang_common.zhang_toast('请先登录后再继续操作', 'warn');
    }
    window.setTimeout(function () {
      window.location.href = './zhang_login.html?redirect=' + encodeURIComponent(zhang_target);
    }, 700);
    return false;
  }

  // 退出登录
  function zhang_logout() {
    var zhang_common = zhang_getCommon();
    if (zhang_common.zhang_clearAuth) zhang_common.zhang_clearAuth();
    if (zhang_common.zhang_toast) zhang_common.zhang_toast('已退出登录', 'info');
    window.setTimeout(function () {
      window.location.href = './index.html';
    }, 300);
  }

  window.zhang_auth = {
    zhang_isLogin: zhang_isLogin,
    zhang_isAdmin: zhang_isAdmin,
    zhang_requireLogin: zhang_requireLogin,
    zhang_logout: zhang_logout
  };
})();
