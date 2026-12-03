/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台用户管理：关键词搜索 + 分页 + 编辑昵称 / 角色 / 重置密码 + 删除用户
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;
  var zhang_admin = window.zhang_admin;

  var zhang_state = {
    page: 1,
    pageSize: 8,
    total: 0,
    keyword: '',
    list: [],
    editingId: 0,
    loading: false
  };

  function zhang_el(zhang_id) {
    return document.getElementById(zhang_id);
  }

  function zhang_showFormError(zhang_msg) {
    var zhang_errorEl = zhang_el('zhangAdminUserFormError');
    if (!zhang_errorEl) return;
    zhang_errorEl.textContent = zhang_msg || '';
    zhang_errorEl.classList.toggle('zhang_is-show', !!zhang_msg);
    if (zhang_msg) console.error('[zhang][admin-user] ' + zhang_msg);
  }

  function zhang_renderList() {
    var zhang_tbody = zhang_el('zhangAdminUserTable');
    var zhang_count = zhang_el('zhangAdminUserCount');
    if (!zhang_tbody) return;

    if (zhang_count) zhang_count.innerHTML = '共 <em>' + zhang_state.total + '</em> 个用户';
    zhang_tbody.innerHTML = '';

    if (!zhang_state.list.length) {
      zhang_tbody.innerHTML = '<tr><td class="zhang_admin-empty" colspan="7">没有找到符合条件的用户</td></tr>';
      return;
    }

    zhang_state.list.forEach(function (zhang_user) {
      var zhang_isAdmin = zhang_user.zhang_role === 'admin';
      var zhang_tr = document.createElement('tr');
      zhang_tr.innerHTML =
        '<td>' + zhang_user.zhang_id + '</td>' +
        '<td class="zhang_admin-cell-name">' + zhang_common.zhang_escapeHtml(zhang_user.zhang_username) + '</td>' +
        '<td>' + zhang_common.zhang_escapeHtml(zhang_user.zhang_nickname || '--') + '</td>' +
        '<td><span class="zhang_admin-badge' + (zhang_isAdmin ? ' zhang_admin-badge--admin' : '') + '">' +
        (zhang_isAdmin ? 'admin' : 'user') + '</span></td>' +
        '<td class="zhang_admin-cell-desc">' + zhang_common.zhang_escapeHtml(zhang_user.zhang_bio || '--') + '</td>' +
        '<td class="zhang_admin-cell-time">' + zhang_common.zhang_escapeHtml(zhang_common.zhang_formatDate(zhang_user.zhang_created_at)) + '</td>' +
        '<td><div class="zhang_admin-actions">' +
        '<button class="zhang_admin-link-btn" type="button" data-zhang-admin-action="edit" data-zhang-id="' +
        zhang_user.zhang_id + '">编辑</button>' +
        '<button class="zhang_admin-link-btn zhang_admin-link-btn--danger" type="button" data-zhang-admin-action="delete" data-zhang-id="' +
        zhang_user.zhang_id + '">删除</button>' +
        '</div></td>';
      zhang_tbody.appendChild(zhang_tr);
    });
  }

  function zhang_renderPager() {
    zhang_admin.zhang_renderPager(
      zhang_el('zhangAdminUserPager'),
      zhang_state.page,
      zhang_state.pageSize,
      zhang_state.total,
      function (zhang_targetPage) {
        zhang_state.page = zhang_targetPage;
        zhang_loadList();
      }
    );
  }

  async function zhang_loadList() {
    if (zhang_state.loading) return;
    zhang_state.loading = true;
    var zhang_stateEl = zhang_el('zhangAdminUserState');
    if (zhang_stateEl) {
      zhang_stateEl.textContent = '正在加载用户列表…';
      zhang_stateEl.hidden = false;
    }

    try {
      var zhang_url =
        '/api/admin/users?page=' + zhang_state.page + '&pageSize=' + zhang_state.pageSize;
      if (zhang_state.keyword) zhang_url += '&keyword=' + encodeURIComponent(zhang_state.keyword);
      console.log('[zhang][admin-user] 请求：' + zhang_url);

      var zhang_data = await zhang_admin.zhang_request(zhang_url);
      zhang_state.list = (zhang_data && zhang_data.list) || [];
      zhang_state.total = zhang_data && typeof zhang_data.total === 'number' ? zhang_data.total : zhang_state.list.length;
      console.log('[zhang][admin-user] 列表数据：', zhang_data);
      zhang_renderList();
      zhang_renderPager();
      if (zhang_stateEl) zhang_stateEl.hidden = true;
    } catch (zhang_err) {
      console.error('[zhang][admin-user] 加载用户列表失败：', zhang_err);
      if (zhang_stateEl) {
        zhang_stateEl.textContent = '用户列表加载失败：' + (zhang_err.message || '未知错误');
        zhang_stateEl.hidden = false;
      }
    } finally {
      zhang_state.loading = false;
    }
  }

  function zhang_openForm(zhang_user) {
    zhang_showFormError('');
    if (!zhang_user) return;
    zhang_state.editingId = Number(zhang_user.zhang_id);
    zhang_el('zhangAdminUserModalTitle').textContent = '编辑用户 · ' + zhang_user.zhang_username;
    zhang_el('zhangAdminUserId').value = zhang_user.zhang_id;
    zhang_el('zhangAdminUserNickname').value = zhang_user.zhang_nickname || '';
    zhang_el('zhangAdminUserRole').value = zhang_user.zhang_role === 'admin' ? 'admin' : 'user';
    zhang_el('zhangAdminUserPassword').value = '';
    zhang_admin.zhang_openModal('zhangAdminUserModal');
  }

  async function zhang_submitForm(zhang_event) {
    zhang_event.preventDefault();
    zhang_showFormError('');

    if (!zhang_state.editingId) {
      zhang_showFormError('缺少用户 ID，请刷新后重试');
      return;
    }

    var zhang_nickname = zhang_el('zhangAdminUserNickname').value.trim();
    var zhang_role = zhang_el('zhangAdminUserRole').value;
    var zhang_password = zhang_el('zhangAdminUserPassword').value;

    if (!zhang_nickname) {
      zhang_showFormError('昵称不能为空');
      return;
    }
    if (zhang_nickname.length > 30) {
      zhang_showFormError('昵称长度不能超过 30 位');
      return;
    }
    if (zhang_password && zhang_password.length < 6) {
      zhang_showFormError('新密码长度不能少于 6 位');
      return;
    }

    var zhang_payload = { nickname: zhang_nickname, role: zhang_role };
    if (zhang_password) zhang_payload.password = zhang_password;

    var zhang_submit = zhang_el('zhangAdminUserSubmit');
    if (zhang_submit) zhang_submit.disabled = true;

    try {
      await zhang_admin.zhang_request('/api/admin/users/' + zhang_state.editingId, {
        method: 'PUT',
        body: zhang_payload,
        zhangSilent: true
      });
      zhang_common.zhang_toast('用户更新成功', 'success');
      zhang_admin.zhang_closeModal('zhangAdminUserModal');
      zhang_loadList();
      zhang_admin.zhang_renderShell();
    } catch (zhang_err) {
      console.error('[zhang][admin-user] 更新用户失败：', zhang_err);
      zhang_showFormError(zhang_err.message || '更新失败，请稍后重试');
      if (!(Number(zhang_err.status) === 401 || Number(zhang_err.status) === 403)) {
        zhang_common.zhang_toast(zhang_err.message || '更新失败', 'error');
      }
    } finally {
      if (zhang_submit) zhang_submit.disabled = false;
    }
  }

  async function zhang_deleteUser(zhang_user) {
    if (!window.confirm('确定删除用户「' + (zhang_user.zhang_nickname || zhang_user.zhang_username) + '」吗？\n该用户的评论与收藏也会一并删除，操作不可恢复。')) {
      return;
    }
    try {
      await zhang_admin.zhang_request('/api/admin/users/' + zhang_user.zhang_id, { method: 'DELETE' });
      zhang_common.zhang_toast('用户删除成功', 'success');
      if (zhang_state.list.length === 1 && zhang_state.page > 1) zhang_state.page -= 1;
      zhang_loadList();
    } catch (zhang_err) {
      console.error('[zhang][admin-user] 删除用户失败：', zhang_err);
      // 后端禁止删除自己 / 最后一个管理员，错误消息已由 zhang_common 原样 toast 展示
    }
  }

  function zhang_bindEvents() {
    var zhang_form = zhang_el('zhangAdminUserSearchForm');
    if (zhang_form) {
      zhang_form.addEventListener('submit', function (zhang_event) {
        zhang_event.preventDefault();
        zhang_state.keyword = zhang_el('zhangAdminUserKeyword').value.trim();
        zhang_state.page = 1;
        zhang_loadList();
      });
    }

    var zhang_reset = zhang_el('zhangAdminUserReset');
    if (zhang_reset) {
      zhang_reset.addEventListener('click', function () {
        zhang_el('zhangAdminUserKeyword').value = '';
        zhang_state.keyword = '';
        zhang_state.page = 1;
        zhang_loadList();
      });
    }

    var zhang_tbody = zhang_el('zhangAdminUserTable');
    if (zhang_tbody) {
      zhang_tbody.addEventListener('click', function (zhang_event) {
        var zhang_btn = zhang_event.target.closest('[data-zhang-admin-action]');
        if (!zhang_btn) return;
        var zhang_id = Number(zhang_btn.getAttribute('data-zhang-id'));
        var zhang_user = zhang_state.list.filter(function (zhang_item) {
          return Number(zhang_item.zhang_id) === zhang_id;
        })[0];
        if (!zhang_user) return;
        if (zhang_btn.getAttribute('data-zhang-admin-action') === 'edit') {
          zhang_openForm(zhang_user);
        } else {
          zhang_deleteUser(zhang_user);
        }
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-zhang-admin-close="user"]'), function (zhang_btn) {
      zhang_btn.addEventListener('click', function () {
        zhang_admin.zhang_closeModal('zhangAdminUserModal');
      });
    });

    var zhang_formEl = zhang_el('zhangAdminUserForm');
    if (zhang_formEl) zhang_formEl.addEventListener('submit', zhang_submitForm);

    document.addEventListener('keydown', function (zhang_event) {
      if (zhang_event.key !== 'Escape') return;
      var zhang_modal = zhang_el('zhangAdminUserModal');
      if (zhang_modal && !zhang_modal.hidden) zhang_admin.zhang_closeModal('zhangAdminUserModal');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_admin || !zhang_admin.zhang_guard()) return;
    zhang_bindEvents();
    zhang_loadList();
  });
})();
