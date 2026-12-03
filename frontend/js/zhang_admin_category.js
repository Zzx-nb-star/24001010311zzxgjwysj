/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台分类管理：关键词搜索 + 分页 + 新增 / 编辑 / 删除（分类下有桌游时原样提示后端错误）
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
    var zhang_errorEl = zhang_el('zhangAdminCategoryFormError');
    if (!zhang_errorEl) return;
    zhang_errorEl.textContent = zhang_msg || '';
    zhang_errorEl.classList.toggle('zhang_is-show', !!zhang_msg);
    if (zhang_msg) console.error('[zhang][admin-category] ' + zhang_msg);
  }

  function zhang_renderList() {
    var zhang_tbody = zhang_el('zhangAdminCategoryTable');
    var zhang_count = zhang_el('zhangAdminCategoryCount');
    if (!zhang_tbody) return;

    if (zhang_count) zhang_count.innerHTML = '共 <em>' + zhang_state.total + '</em> 个分类';
    zhang_tbody.innerHTML = '';

    if (!zhang_state.list.length) {
      zhang_tbody.innerHTML = '<tr><td class="zhang_admin-empty" colspan="7">没有找到符合条件的分类</td></tr>';
      return;
    }

    zhang_state.list.forEach(function (zhang_category) {
      var zhang_tr = document.createElement('tr');
      zhang_tr.innerHTML =
        '<td>' + zhang_category.zhang_id + '</td>' +
        '<td class="zhang_admin-cell-name">' + zhang_common.zhang_escapeHtml(zhang_category.zhang_name) + '</td>' +
        '<td>' + zhang_common.zhang_escapeHtml(zhang_category.zhang_en_name || '--') + '</td>' +
        '<td class="zhang_admin-cell-desc">' + zhang_common.zhang_escapeHtml(zhang_category.zhang_desc || '--') + '</td>' +
        '<td>' + zhang_common.zhang_escapeHtml(zhang_category.zhang_sort) + '</td>' +
        '<td><span class="zhang_admin-badge">' + (zhang_category.zhang_game_count || 0) + ' 款</span></td>' +
        '<td><div class="zhang_admin-actions">' +
        '<button class="zhang_admin-link-btn" type="button" data-zhang-admin-action="edit" data-zhang-id="' +
        zhang_category.zhang_id + '">编辑</button>' +
        '<button class="zhang_admin-link-btn zhang_admin-link-btn--danger" type="button" data-zhang-admin-action="delete" data-zhang-id="' +
        zhang_category.zhang_id + '">删除</button>' +
        '</div></td>';
      zhang_tbody.appendChild(zhang_tr);
    });
  }

  function zhang_renderPager() {
    zhang_admin.zhang_renderPager(
      zhang_el('zhangAdminCategoryPager'),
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
    var zhang_stateEl = zhang_el('zhangAdminCategoryState');
    if (zhang_stateEl) {
      zhang_stateEl.textContent = '正在加载分类列表…';
      zhang_stateEl.hidden = false;
    }

    try {
      var zhang_url =
        '/api/admin/categories?page=' + zhang_state.page + '&pageSize=' + zhang_state.pageSize;
      if (zhang_state.keyword) zhang_url += '&keyword=' + encodeURIComponent(zhang_state.keyword);
      console.log('[zhang][admin-category] 请求：' + zhang_url);

      var zhang_data = await zhang_admin.zhang_request(zhang_url);
      zhang_state.list = (zhang_data && zhang_data.list) || [];
      zhang_state.total = zhang_data && typeof zhang_data.total === 'number' ? zhang_data.total : zhang_state.list.length;
      console.log('[zhang][admin-category] 列表数据：', zhang_data);
      zhang_renderList();
      zhang_renderPager();
      if (zhang_stateEl) zhang_stateEl.hidden = true;
    } catch (zhang_err) {
      console.error('[zhang][admin-category] 加载分类列表失败：', zhang_err);
      if (zhang_stateEl) {
        zhang_stateEl.textContent = '分类列表加载失败：' + (zhang_err.message || '未知错误');
        zhang_stateEl.hidden = false;
      }
    } finally {
      zhang_state.loading = false;
    }
  }

  function zhang_openForm(zhang_category) {
    zhang_showFormError('');
    if (zhang_category) {
      zhang_state.editingId = Number(zhang_category.zhang_id);
      zhang_el('zhangAdminCategoryModalTitle').textContent = '编辑分类 · ' + zhang_category.zhang_name;
      zhang_el('zhangAdminCategoryId').value = zhang_category.zhang_id;
      zhang_el('zhangAdminCategoryName').value = zhang_category.zhang_name || '';
      zhang_el('zhangAdminCategoryEnName').value = zhang_category.zhang_en_name || '';
      zhang_el('zhangAdminCategoryDesc').value = zhang_category.zhang_desc || '';
      zhang_el('zhangAdminCategorySort').value =
        zhang_category.zhang_sort === null || zhang_category.zhang_sort === undefined ? 0 : zhang_category.zhang_sort;
    } else {
      zhang_state.editingId = 0;
      zhang_el('zhangAdminCategoryModalTitle').textContent = '新增分类';
      zhang_el('zhangAdminCategoryId').value = '';
      zhang_el('zhangAdminCategoryName').value = '';
      zhang_el('zhangAdminCategoryEnName').value = '';
      zhang_el('zhangAdminCategoryDesc').value = '';
      zhang_el('zhangAdminCategorySort').value = 0;
    }
    zhang_admin.zhang_openModal('zhangAdminCategoryModal');
  }

  async function zhang_submitForm(zhang_event) {
    zhang_event.preventDefault();
    zhang_showFormError('');

    var zhang_name = zhang_el('zhangAdminCategoryName').value.trim();
    var zhang_enName = zhang_el('zhangAdminCategoryEnName').value.trim();
    var zhang_desc = zhang_el('zhangAdminCategoryDesc').value.trim();
    var zhang_sort = parseInt(zhang_el('zhangAdminCategorySort').value, 10);
    if (!Number.isInteger(zhang_sort) || zhang_sort < 0) zhang_sort = 0;

    if (!zhang_name) {
      zhang_showFormError('分类名称不能为空');
      return;
    }

    var zhang_payload = { name: zhang_name, en_name: zhang_enName, desc: zhang_desc, sort: zhang_sort };
    var zhang_submit = zhang_el('zhangAdminCategorySubmit');
    if (zhang_submit) zhang_submit.disabled = true;

    try {
      if (zhang_state.editingId) {
        await zhang_admin.zhang_request('/api/admin/categories/' + zhang_state.editingId, {
          method: 'PUT',
          body: zhang_payload,
          zhangSilent: true
        });
        zhang_common.zhang_toast('分类更新成功', 'success');
      } else {
        await zhang_admin.zhang_request('/api/admin/categories', {
          method: 'POST',
          body: zhang_payload,
          zhangSilent: true
        });
        zhang_common.zhang_toast('分类创建成功', 'success');
        zhang_state.page = 1;
      }
      zhang_admin.zhang_closeModal('zhangAdminCategoryModal');
      zhang_loadList();
    } catch (zhang_err) {
      console.error('[zhang][admin-category] 保存分类失败：', zhang_err);
      zhang_showFormError(zhang_err.message || '保存失败，请稍后重试');
      zhang_common.zhang_toast(zhang_err.message || '保存失败', 'error');
    } finally {
      if (zhang_submit) zhang_submit.disabled = false;
    }
  }

  async function zhang_deleteCategory(zhang_category) {
    if (!window.confirm('确定删除分类「' + zhang_category.zhang_name + '」吗？\n分类下若仍有桌游将无法删除。')) {
      return;
    }
    try {
      await zhang_admin.zhang_request('/api/admin/categories/' + zhang_category.zhang_id, {
        method: 'DELETE'
      });
      zhang_common.zhang_toast('分类删除成功', 'success');
      if (zhang_state.list.length === 1 && zhang_state.page > 1) zhang_state.page -= 1;
      zhang_loadList();
    } catch (zhang_err) {
      console.error('[zhang][admin-category] 删除分类失败：', zhang_err);
      // 后端有桌游时返回 400，错误消息已由 zhang_common 原样 toast 展示
    }
  }

  function zhang_bindEvents() {
    var zhang_form = zhang_el('zhangAdminCategorySearchForm');
    if (zhang_form) {
      zhang_form.addEventListener('submit', function (zhang_event) {
        zhang_event.preventDefault();
        zhang_state.keyword = zhang_el('zhangAdminCategoryKeyword').value.trim();
        zhang_state.page = 1;
        zhang_loadList();
      });
    }

    var zhang_reset = zhang_el('zhangAdminCategoryReset');
    if (zhang_reset) {
      zhang_reset.addEventListener('click', function () {
        zhang_el('zhangAdminCategoryKeyword').value = '';
        zhang_state.keyword = '';
        zhang_state.page = 1;
        zhang_loadList();
      });
    }

    var zhang_add = zhang_el('zhangAdminCategoryAdd');
    if (zhang_add) zhang_add.addEventListener('click', function () { zhang_openForm(null); });

    var zhang_tbody = zhang_el('zhangAdminCategoryTable');
    if (zhang_tbody) {
      zhang_tbody.addEventListener('click', function (zhang_event) {
        var zhang_btn = zhang_event.target.closest('[data-zhang-admin-action]');
        if (!zhang_btn) return;
        var zhang_id = Number(zhang_btn.getAttribute('data-zhang-id'));
        var zhang_category = zhang_state.list.filter(function (zhang_item) {
          return Number(zhang_item.zhang_id) === zhang_id;
        })[0];
        if (!zhang_category) return;
        if (zhang_btn.getAttribute('data-zhang-admin-action') === 'edit') {
          zhang_openForm(zhang_category);
        } else {
          zhang_deleteCategory(zhang_category);
        }
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-zhang-admin-close="category"]'), function (zhang_btn) {
      zhang_btn.addEventListener('click', function () {
        zhang_admin.zhang_closeModal('zhangAdminCategoryModal');
      });
    });

    var zhang_formEl = zhang_el('zhangAdminCategoryForm');
    if (zhang_formEl) zhang_formEl.addEventListener('submit', zhang_submitForm);

    document.addEventListener('keydown', function (zhang_event) {
      if (zhang_event.key !== 'Escape') return;
      var zhang_modal = zhang_el('zhangAdminCategoryModal');
      if (zhang_modal && !zhang_modal.hidden) zhang_admin.zhang_closeModal('zhangAdminCategoryModal');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_admin || !zhang_admin.zhang_guard()) return;
    zhang_bindEvents();
    zhang_loadList();
  });
})();
