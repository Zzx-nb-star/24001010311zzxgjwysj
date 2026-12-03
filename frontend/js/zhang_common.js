/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 全站公共脚本：请求封装、Toast、登录态存储、导航初始化、返回顶部、工具函数
 * 对外暴露：window.zhang_common
 */
(function () {
  'use strict';

  var zhang_tokenKey = 'zhang_token';
  var zhang_userKey = 'zhang_user';

  // 封面兜底：zhang_cover 为空时按 id 回退到本地 images/ 对应封面
  var zhang_fallbackCovers = {
    1: 'images/zhang_game_xiangqi.jpg',
    2: 'images/zhang_game_go.jpg',
    3: 'images/zhang_game_gomoku.jpg',
    4: 'images/zhang_game_mahjong.jpg',
    5: 'images/zhang_game_chess.jpg',
    6: 'images/zhang_game_uno.jpg',
    7: 'images/zhang_game_monopoly.jpg',
    8: 'images/zhang_game_werewolf.jpg'
  };

  // 读取登录 token
  function zhang_getToken() {
    try {
      return window.localStorage.getItem(zhang_tokenKey) || '';
    } catch (zhang_err) {
      console.error('[zhang] 读取本地 token 失败：', zhang_err);
      return '';
    }
  }

  // 读取当前用户
  function zhang_getUser() {
    try {
      var zhang_raw = window.localStorage.getItem(zhang_userKey);
      return zhang_raw ? JSON.parse(zhang_raw) : null;
    } catch (zhang_err) {
      console.error('[zhang] 读取本地用户信息失败：', zhang_err);
      return null;
    }
  }

  // 保存 token 与用户信息
  function zhang_setToken(zhang_token, zhang_user) {
    try {
      if (zhang_token) {
        window.localStorage.setItem(zhang_tokenKey, zhang_token);
      }
      if (zhang_user) {
        window.localStorage.setItem(zhang_userKey, JSON.stringify(zhang_user));
      }
    } catch (zhang_err) {
      console.error('[zhang] 保存登录状态失败：', zhang_err);
    }
  }

  // 清除登录状态
  function zhang_clearAuth() {
    try {
      window.localStorage.removeItem(zhang_tokenKey);
      window.localStorage.removeItem(zhang_userKey);
    } catch (zhang_err) {
      console.error('[zhang] 清除登录状态失败：', zhang_err);
    }
  }

  // HTML 转义
  function zhang_escapeHtml(zhang_value) {
    if (zhang_value === null || zhang_value === undefined) return '';
    return String(zhang_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 时间格式化：yyyy-mm-dd hh:mm
  function zhang_formatDate(zhang_value) {
    if (!zhang_value) return '';
    var zhang_date = new Date(zhang_value);
    if (isNaN(zhang_date.getTime())) return String(zhang_value);
    var zhang_pad = function (zhang_num) {
      return zhang_num < 10 ? '0' + zhang_num : '' + zhang_num;
    };
    return (
      zhang_date.getFullYear() +
      '-' +
      zhang_pad(zhang_date.getMonth() + 1) +
      '-' +
      zhang_pad(zhang_date.getDate()) +
      ' ' +
      zhang_pad(zhang_date.getHours()) +
      ':' +
      zhang_pad(zhang_date.getMinutes())
    );
  }

  // 封面地址：空值按 id 回退到本地封面
  function zhang_coverUrl(zhang_game) {
    if (!zhang_game) return 'images/zhang_hero_boardgame.jpg';
    var zhang_cover = typeof zhang_game === 'string' ? zhang_game : zhang_game.zhang_cover;
    zhang_cover = String(zhang_cover || '').trim();
    if (zhang_cover) return zhang_cover;
    var zhang_id = Number(zhang_game && zhang_game.zhang_id) || 0;
    return zhang_fallbackCovers[zhang_id] || 'images/zhang_hero_boardgame.jpg';
  }

  // 数字简写：1.2k / 1.2w
  function zhang_formatCount(zhang_num) {
    var zhang_value = Number(zhang_num) || 0;
    if (zhang_value >= 10000) return (zhang_value / 10000).toFixed(1) + 'w';
    if (zhang_value >= 1000) return (zhang_value / 1000).toFixed(1) + 'k';
    return String(zhang_value);
  }

  // Toast 提示
  function zhang_toast(zhang_msg, zhang_type) {
    var zhang_wrap = document.getElementById('zhangToastWrap');
    if (!zhang_wrap) {
      zhang_wrap = document.createElement('div');
      zhang_wrap.id = 'zhangToastWrap';
      zhang_wrap.className = 'zhang_toast-wrap';
      document.body.appendChild(zhang_wrap);
    }
    var zhang_item = document.createElement('div');
    zhang_item.className = 'zhang_toast zhang_toast--' + (zhang_type || 'info');
    var zhang_text = document.createElement('span');
    zhang_text.textContent = zhang_msg || '';
    zhang_item.appendChild(zhang_text);
    zhang_wrap.appendChild(zhang_item);
    console.log('[zhang] Toast(' + (zhang_type || 'info') + ')：' + (zhang_msg || ''));

    window.setTimeout(function () {
      zhang_item.classList.add('zhang_is-leaving');
      window.setTimeout(function () {
        if (zhang_item.parentNode) zhang_item.parentNode.removeChild(zhang_item);
      }, 260);
    }, 2800);
  }

  // 统一请求封装：自动带 token、解析 {code,msg,data}、错误 toast + 控制台输出
  async function zhang_request(zhang_url, zhang_options) {
    var zhang_opts = Object.assign({}, zhang_options || {});
    var zhang_headers = Object.assign({ 'Content-Type': 'application/json' }, zhang_opts.headers || {});
    var zhang_token = zhang_getToken();
    if (zhang_token) zhang_headers.Authorization = 'Bearer ' + zhang_token;
    zhang_opts.headers = zhang_headers;

    if (
      zhang_opts.body &&
      typeof zhang_opts.body === 'object' &&
      !(typeof FormData !== 'undefined' && zhang_opts.body instanceof FormData)
    ) {
      zhang_opts.body = JSON.stringify(zhang_opts.body);
    }

    var zhang_response;
    try {
      zhang_response = await fetch(zhang_url, zhang_opts);
    } catch (zhang_err) {
      console.error('[zhang] 网络请求失败：', zhang_url, zhang_err);
      if (!zhang_opts.zhangSilent) zhang_toast('网络异常，请确认服务已启动', 'error');
      throw zhang_err;
    }

    var zhang_json = null;
    try {
      zhang_json = await zhang_response.json();
    } catch (zhang_err) {
      console.error('[zhang] 响应解析失败：', zhang_url, zhang_err);
      if (!zhang_opts.zhangSilent) zhang_toast('服务器响应格式异常', 'error');
      throw zhang_err;
    }

    console.log(
      '[zhang] ' + (zhang_opts.method || 'GET') + ' ' + zhang_url + ' 返回：',
      zhang_json
    );

    if (!zhang_response.ok || zhang_json.code !== 0) {
      var zhang_msg = zhang_json.msg || '请求失败（HTTP ' + zhang_response.status + '）';
      console.error('[zhang] 接口错误：', zhang_url, zhang_response.status, zhang_json);
      if (!zhang_opts.zhangSilent) zhang_toast(zhang_msg, 'error');
      var zhang_error = new Error(zhang_msg);
      zhang_error.code = zhang_json.code;
      zhang_error.status = zhang_response.status;
      zhang_error.data = zhang_json.data;
      throw zhang_error;
    }

    return zhang_json.data;
  }

  // 导航初始化：当前页高亮 + 渲染登录状态
  function zhang_navInit() {
    var zhang_page = (document.body && document.body.getAttribute('data-zhang-page')) || '';
    var zhang_links = document.querySelectorAll('.zhang_nav-menu a[data-zhang-nav]');
    Array.prototype.forEach.call(zhang_links, function (zhang_link) {
      var zhang_match = zhang_link.getAttribute('data-zhang-nav') === zhang_page;
      zhang_link.classList.toggle('zhang_is-active', zhang_match);
      if (zhang_match) zhang_link.setAttribute('aria-current', 'page');
    });

    var zhang_authBox = document.getElementById('zhangNavAuth');
    if (!zhang_authBox) return;

    var zhang_token = zhang_getToken();
    var zhang_user = zhang_getUser();
    if (zhang_token && zhang_user) {
      var zhang_name = zhang_user.zhang_nickname || zhang_user.zhang_username || '玩家';
      var zhang_initial = String(zhang_name).charAt(0) || '玩';
      var zhang_roleTag =
        zhang_user.zhang_role === 'admin' ? '<span class="zhang_nav-role">管理员</span>' : '';
      zhang_authBox.innerHTML =
        '<a class="zhang_nav-user" href="./zhang_profile.html" title="进入个人中心">' +
        '<span class="zhang_nav-avatar">' +
        zhang_escapeHtml(zhang_initial) +
        '</span>' +
        '<span class="zhang_nav-name">' +
        zhang_escapeHtml(zhang_name) +
        '</span>' +
        zhang_roleTag +
        '</a>' +
        '<button class="zhang_btn zhang_btn-sm zhang_btn-ghost" type="button" id="zhangNavLogout">退出</button>';

      var zhang_logoutBtn = document.getElementById('zhangNavLogout');
      if (zhang_logoutBtn) {
        zhang_logoutBtn.addEventListener('click', function () {
          zhang_clearAuth();
          zhang_toast('已退出登录', 'info');
          window.setTimeout(function () {
            window.location.reload();
          }, 400);
        });
      }
    } else {
      zhang_authBox.innerHTML =
        '<a class="zhang_btn zhang_btn-sm zhang_btn-ghost" href="./zhang_login.html">登录</a>' +
        '<a class="zhang_btn zhang_btn-sm zhang_btn-primary" href="./zhang_register.html">注册</a>';
    }
  }

  // 返回顶部按钮
  function zhang_backToTop() {
    var zhang_btn = document.getElementById('zhangBackTop');
    if (!zhang_btn) {
      zhang_btn = document.createElement('button');
      zhang_btn.id = 'zhangBackTop';
      zhang_btn.className = 'zhang_backtop';
      zhang_btn.type = 'button';
      zhang_btn.setAttribute('title', '返回顶部');
      zhang_btn.innerHTML = '↑';
      document.body.appendChild(zhang_btn);
    }

    zhang_btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    var zhang_update = function () {
      zhang_btn.classList.toggle('zhang_is-show', window.pageYOffset > 360);
    };
    window.addEventListener('scroll', zhang_update, { passive: true });
    zhang_update();
  }

  window.zhang_common = {
    zhang_request: zhang_request,
    zhang_toast: zhang_toast,
    zhang_getToken: zhang_getToken,
    zhang_setToken: zhang_setToken,
    zhang_getUser: zhang_getUser,
    zhang_clearAuth: zhang_clearAuth,
    zhang_navInit: zhang_navInit,
    zhang_backToTop: zhang_backToTop,
    zhang_escapeHtml: zhang_escapeHtml,
    zhang_formatDate: zhang_formatDate,
    zhang_formatCount: zhang_formatCount,
    zhang_coverUrl: zhang_coverUrl
  };

  document.addEventListener('DOMContentLoaded', function () {
    zhang_navInit();
    zhang_backToTop();
  });
})();
