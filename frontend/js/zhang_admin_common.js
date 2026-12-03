/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端公共脚本：登录守卫、侧边栏高亮、顶部账号信息、管理接口请求封装、分页与弹窗工具
 * 对外暴露：window.zhang_admin
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;

  function zhang_goLogin() {
    window.location.replace('./zhang_admin_login.html');
  }

  // 登录守卫：无 token 或非管理员，直接跳管理端登录页
  function zhang_guard() {
    if (!zhang_common) {
      console.error('[zhang][admin] zhang_common 未加载');
      return false;
    }
    var zhang_token = zhang_common.zhang_getToken();
    var zhang_user = zhang_common.zhang_getUser();
    if (!zhang_token || !zhang_user) {
      console.warn('[zhang][admin] 未登录，跳转管理端登录页');
      zhang_goLogin();
      return false;
    }
    if (zhang_user.zhang_role !== 'admin') {
      console.warn('[zhang][admin] 当前账号不是管理员，跳转管理端登录页');
      zhang_common.zhang_toast('该账号不是管理员', 'warn');
      zhang_goLogin();
      return false;
    }
    return true;
  }

  // 管理接口请求：401 清空登录态并回登录页，403 提示后回登录页
  async function zhang_request(zhang_url, zhang_options) {
    try {
      return await zhang_common.zhang_request(zhang_url, zhang_options);
    } catch (zhang_err) {
      var zhang_status = Number(zhang_err && zhang_err.status);
      var zhang_code = Number(zhang_err && zhang_err.code);
      if (zhang_status === 401 || zhang_code === 401) {
        zhang_common.zhang_clearAuth();
        zhang_goLogin();
      } else if (zhang_status === 403 || zhang_code === 403) {
        zhang_common.zhang_toast('当前账号没有管理员权限', 'error');
        window.setTimeout(zhang_goLogin, 800);
      }
      throw zhang_err;
    }
  }

  // 顶部账号信息与侧边栏高亮
  function zhang_renderShell() {
    var zhang_page = (document.body && document.body.getAttribute('data-zhang-admin-page')) || '';
    var zhang_links = document.querySelectorAll('[data-zhang-admin-nav]');
    Array.prototype.forEach.call(zhang_links, function (zhang_link) {
      var zhang_match = zhang_link.getAttribute('data-zhang-admin-nav') === zhang_page;
      zhang_link.classList.toggle('zhang_is-active', zhang_match);
      if (zhang_match) zhang_link.setAttribute('aria-current', 'page');
    });

    var zhang_user = zhang_common ? zhang_common.zhang_getUser() : null;
    if (!zhang_user) return;
    var zhang_name = zhang_user.zhang_nickname || zhang_user.zhang_username || '管理员';
    var zhang_avatar = document.getElementById('zhangAdminAvatar');
    var zhang_nameEl = document.getElementById('zhangAdminUserName');
    var zhang_accountEl = document.getElementById('zhangAdminUserAccount');
    if (zhang_avatar) zhang_avatar.textContent = String(zhang_name).charAt(0) || '管';
    if (zhang_nameEl) zhang_nameEl.textContent = zhang_name;
    if (zhang_accountEl) zhang_accountEl.textContent = '@' + (zhang_user.zhang_username || '');

    var zhang_logoutBtn = document.getElementById('zhangAdminLogout');
    if (zhang_logoutBtn && !zhang_logoutBtn.getAttribute('data-zhang-bound')) {
      zhang_logoutBtn.setAttribute('data-zhang-bound', '1');
      zhang_logoutBtn.addEventListener('click', function () {
        zhang_common.zhang_clearAuth();
        zhang_common.zhang_toast('已退出管理端', 'info');
        window.setTimeout(zhang_goLogin, 300);
      });
    }
  }

  // 管理端分页：page/pageSize/total + 回调
  function zhang_renderPager(zhang_container, zhang_page, zhang_pageSize, zhang_total, zhang_onChange) {
    if (!zhang_container) return;
    zhang_container.innerHTML = '';
    var zhang_pages = Math.max(1, Math.ceil(Number(zhang_total) / Number(zhang_pageSize)));
    var zhang_current = Number(zhang_page) || 1;
    if (!Number(zhang_total)) return;

    var zhang_info = document.createElement('span');
    zhang_info.className = 'zhang_pager-info';
    zhang_info.textContent = '共 ' + zhang_total + ' 条 · 第 ' + zhang_current + ' / ' + zhang_pages + ' 页';
    zhang_container.appendChild(zhang_info);

    function zhang_addBtn(zhang_text, zhang_target, zhang_disabled, zhang_active) {
      var zhang_btn = document.createElement('button');
      zhang_btn.type = 'button';
      zhang_btn.className = 'zhang_pager-btn' + (zhang_active ? ' zhang_is-active' : '');
      zhang_btn.textContent = zhang_text;
      if (zhang_disabled) {
        zhang_btn.disabled = true;
      } else {
        zhang_btn.setAttribute('data-zhang-admin-page-no', zhang_target);
      }
      zhang_container.appendChild(zhang_btn);
    }

    zhang_addBtn('上一页', zhang_current - 1, zhang_current <= 1, false);

    var zhang_start = Math.max(1, zhang_current - 2);
    var zhang_end = Math.min(zhang_pages, zhang_start + 4);
    zhang_start = Math.max(1, zhang_end - 4);

    if (zhang_start > 1) {
      zhang_addBtn('1', 1, false, zhang_current === 1);
      if (zhang_start > 2) {
        var zhang_dots = document.createElement('span');
        zhang_dots.className = 'zhang_pager-ellipsis';
        zhang_dots.textContent = '…';
        zhang_container.appendChild(zhang_dots);
      }
    }

    for (var zhang_i = zhang_start; zhang_i <= zhang_end; zhang_i++) {
      zhang_addBtn(String(zhang_i), zhang_i, false, zhang_i === zhang_current);
    }

    if (zhang_end < zhang_pages) {
      if (zhang_end < zhang_pages - 1) {
        var zhang_dots2 = document.createElement('span');
        zhang_dots2.className = 'zhang_pager-ellipsis';
        zhang_dots2.textContent = '…';
        zhang_container.appendChild(zhang_dots2);
      }
      zhang_addBtn(String(zhang_pages), zhang_pages, false, zhang_current === zhang_pages);
    }

    zhang_addBtn('下一页', zhang_current + 1, zhang_current >= zhang_pages, false);

    zhang_container.onclick = function (zhang_event) {
      var zhang_btn = zhang_event.target.closest('[data-zhang-admin-page-no]');
      if (!zhang_btn) return;
      var zhang_targetPage = Number(zhang_btn.getAttribute('data-zhang-admin-page-no'));
      if (!zhang_targetPage || zhang_targetPage === zhang_current) return;
      zhang_onChange(zhang_targetPage);
    };
  }

  function zhang_openModal(zhang_id) {
    var zhang_modal = document.getElementById(zhang_id);
    if (zhang_modal) zhang_modal.hidden = false;
  }

  function zhang_closeModal(zhang_id) {
    var zhang_modal = document.getElementById(zhang_id);
    if (zhang_modal) zhang_modal.hidden = true;
  }

  window.zhang_admin = {
    zhang_guard: zhang_guard,
    zhang_request: zhang_request,
    zhang_renderShell: zhang_renderShell,
    zhang_renderPager: zhang_renderPager,
    zhang_openModal: zhang_openModal,
    zhang_closeModal: zhang_closeModal,
    zhang_goLogin: zhang_goLogin
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (zhang_common) zhang_renderShell();
  });
})();
