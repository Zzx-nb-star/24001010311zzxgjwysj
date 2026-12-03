/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台桌游管理：关键词搜索 + 每页 8 条分页 + 新增 / 编辑 / 删除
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
    games: [],
    categories: [],
    editingId: 0,
    loading: false
  };

  var zhang_coverOptions = [
    { zhang_value: 'images/zhang_game_xiangqi.jpg', zhang_label: '中国象棋封面' },
    { zhang_value: 'images/zhang_game_go.jpg', zhang_label: '围棋封面' },
    { zhang_value: 'images/zhang_game_gomoku.jpg', zhang_label: '五子棋封面' },
    { zhang_value: 'images/zhang_game_mahjong.jpg', zhang_label: '麻将封面' },
    { zhang_value: 'images/zhang_game_chess.jpg', zhang_label: '国际象棋封面' },
    { zhang_value: 'images/zhang_game_uno.jpg', zhang_label: 'UNO 封面' },
    { zhang_value: 'images/zhang_game_monopoly.jpg', zhang_label: '大富翁封面' },
    { zhang_value: 'images/zhang_game_werewolf.jpg', zhang_label: '狼人杀封面' }
  ];

  function zhang_el(zhang_id) {
    return document.getElementById(zhang_id);
  }

  function zhang_showFormError(zhang_msg) {
    var zhang_errorEl = zhang_el('zhangAdminGameFormError');
    if (!zhang_errorEl) return;
    zhang_errorEl.textContent = zhang_msg || '';
    zhang_errorEl.classList.toggle('zhang_is-show', !!zhang_msg);
    if (zhang_msg) console.error('[zhang][admin-boardgame] ' + zhang_msg);
  }

  function zhang_fillCategoryOptions(zhang_selected) {
    var zhang_select = zhang_el('zhangAdminGameCategory');
    if (!zhang_select) return;
    zhang_select.innerHTML = '<option value="">请选择分类</option>';
    zhang_state.categories.forEach(function (zhang_category) {
      var zhang_option = document.createElement('option');
      zhang_option.value = zhang_category.zhang_id;
      zhang_option.textContent = zhang_category.zhang_name;
      zhang_select.appendChild(zhang_option);
    });
    if (zhang_selected !== undefined && zhang_selected !== null && zhang_selected !== '') {
      zhang_select.value = String(zhang_selected);
    }
  }

  function zhang_fillCoverOptions(zhang_selected) {
    var zhang_select = zhang_el('zhangAdminGameCover');
    if (!zhang_select) return;
    zhang_select.innerHTML = '<option value="">不使用封面（回退默认）</option>';
    zhang_coverOptions.forEach(function (zhang_cover) {
      var zhang_option = document.createElement('option');
      zhang_option.value = zhang_cover.zhang_value;
      zhang_option.textContent = zhang_cover.zhang_label;
      zhang_select.appendChild(zhang_option);
    });
    if (zhang_selected) {
      var zhang_exists = zhang_coverOptions.some(function (zhang_cover) {
        return zhang_cover.zhang_value === zhang_selected;
      });
      if (!zhang_exists) {
        var zhang_extra = document.createElement('option');
        zhang_extra.value = zhang_selected;
        zhang_extra.textContent = '当前封面：' + zhang_selected;
        zhang_select.appendChild(zhang_extra);
      }
      zhang_select.value = zhang_selected;
    }
  }

  function zhang_difficultyClass(zhang_difficulty) {
    if (zhang_difficulty === '低') return 'zhang_admin-badge zhang_admin-badge--low';
    if (zhang_difficulty === '高') return 'zhang_admin-badge zhang_admin-badge--high';
    return 'zhang_admin-badge';
  }

  function zhang_renderGames() {
    var zhang_tbody = zhang_el('zhangAdminGameTable');
    var zhang_count = zhang_el('zhangAdminGameCount');
    if (!zhang_tbody) return;

    if (zhang_count) zhang_count.innerHTML = '共 <em>' + zhang_state.total + '</em> 条桌游';
    zhang_tbody.innerHTML = '';

    if (!zhang_state.games.length) {
      zhang_tbody.innerHTML = '<tr><td class="zhang_admin-empty" colspan="10">没有找到符合条件的桌游</td></tr>';
      return;
    }

    zhang_state.games.forEach(function (zhang_game) {
      var zhang_tr = document.createElement('tr');
      zhang_tr.innerHTML =
        '<td>' + zhang_game.zhang_id + '</td>' +
        '<td><img class="zhang_admin-thumb" src="' +
        zhang_common.zhang_escapeHtml(zhang_common.zhang_coverUrl(zhang_game)) +
        '" alt="' + zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '" /></td>' +
        '<td class="zhang_admin-cell-name">' + zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '</td>' +
        '<td>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_category_name || '未分类') + '</td>' +
        '<td>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_region || '--') + '</td>' +
        '<td>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_players || '--') + '</td>' +
        '<td>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_duration || '--') + '</td>' +
        '<td><span class="' + zhang_difficultyClass(zhang_game.zhang_difficulty) + '">' +
        zhang_common.zhang_escapeHtml(zhang_game.zhang_difficulty || '--') + '</span></td>' +
        '<td>' + zhang_common.zhang_formatCount(zhang_game.zhang_views) + '</td>' +
        '<td><div class="zhang_admin-actions">' +
        '<button class="zhang_admin-link-btn" type="button" data-zhang-admin-action="edit" data-zhang-id="' +
        zhang_game.zhang_id + '">编辑</button>' +
        '<button class="zhang_admin-link-btn zhang_admin-link-btn--danger" type="button" data-zhang-admin-action="delete" data-zhang-id="' +
        zhang_game.zhang_id + '">删除</button>' +
        '</div></td>';

      var zhang_img = zhang_tr.querySelector('img');
      if (zhang_img) {
        zhang_img.addEventListener('error', function () {
          zhang_img.src = 'images/zhang_hero_boardgame.jpg';
        }, { once: true });
      }
      zhang_tbody.appendChild(zhang_tr);
    });
  }

  function zhang_renderPager() {
    zhang_admin.zhang_renderPager(
      zhang_el('zhangAdminGamePager'),
      zhang_state.page,
      zhang_state.pageSize,
      zhang_state.total,
      function (zhang_targetPage) {
        zhang_state.page = zhang_targetPage;
        zhang_loadGames();
      }
    );
  }

  async function zhang_loadGames() {
    if (zhang_state.loading) return;
    zhang_state.loading = true;
    var zhang_stateEl = zhang_el('zhangAdminGameState');
    if (zhang_stateEl) {
      zhang_stateEl.textContent = '正在加载桌游列表…';
      zhang_stateEl.hidden = false;
    }

    try {
      var zhang_url =
        '/api/admin/games?page=' + zhang_state.page + '&pageSize=' + zhang_state.pageSize;
      if (zhang_state.keyword) zhang_url += '&keyword=' + encodeURIComponent(zhang_state.keyword);
      console.log('[zhang][admin-boardgame] 请求：' + zhang_url);

      var zhang_data = await zhang_admin.zhang_request(zhang_url);
      zhang_state.games = (zhang_data && zhang_data.list) || [];
      zhang_state.total = zhang_data && typeof zhang_data.total === 'number' ? zhang_data.total : zhang_state.games.length;
      console.log('[zhang][admin-boardgame] 列表数据：', zhang_data);
      zhang_renderGames();
      zhang_renderPager();
      if (zhang_stateEl) zhang_stateEl.hidden = true;
    } catch (zhang_err) {
      console.error('[zhang][admin-boardgame] 加载桌游列表失败：', zhang_err);
      if (zhang_stateEl) {
        zhang_stateEl.textContent = '桌游列表加载失败：' + (zhang_err.message || '未知错误');
        zhang_stateEl.hidden = false;
      }
    } finally {
      zhang_state.loading = false;
    }
  }

  async function zhang_loadCategories() {
    try {
      var zhang_list = await zhang_common.zhang_request('/api/categories', { zhangSilent: true });
      zhang_state.categories = Array.isArray(zhang_list) ? zhang_list : [];
      console.log('[zhang][admin-boardgame] 分类下拉数据：', zhang_state.categories);
      zhang_fillCategoryOptions();
    } catch (zhang_err) {
      console.error('[zhang][admin-boardgame] 加载分类下拉失败：', zhang_err);
      zhang_common.zhang_toast('分类下拉加载失败', 'error');
    }
  }

  function zhang_resetForm() {
    var zhang_ids = [
      ['zhangAdminGameName', ''],
      ['zhangAdminGameEnName', ''],
      ['zhangAdminGamePlayers', ''],
      ['zhangAdminGameDuration', ''],
      ['zhangAdminGameYear', ''],
      ['zhangAdminGameSummary', ''],
      ['zhangAdminGameRules', ''],
      ['zhangAdminGameHistory', '']
    ];
    zhang_ids.forEach(function (zhang_pair) {
      var zhang_input = zhang_el(zhang_pair[0]);
      if (zhang_input) zhang_input.value = zhang_pair[1];
    });
    var zhang_region = zhang_el('zhangAdminGameRegion');
    if (zhang_region) zhang_region.value = '中国';
    var zhang_difficulty = zhang_el('zhangAdminGameDifficulty');
    if (zhang_difficulty) zhang_difficulty.value = '中等';
    zhang_fillCategoryOptions('');
    zhang_fillCoverOptions('images/zhang_game_xiangqi.jpg');
  }

  function zhang_openForm(zhang_game) {
    zhang_showFormError('');
    if (zhang_game) {
      zhang_state.editingId = Number(zhang_game.zhang_id);
      document.getElementById('zhangAdminGameModalTitle').textContent = '编辑桌游 · ' + zhang_game.zhang_name;
      zhang_el('zhangAdminGameId').value = zhang_game.zhang_id;
      zhang_el('zhangAdminGameName').value = zhang_game.zhang_name || '';
      zhang_el('zhangAdminGameEnName').value = zhang_game.zhang_en_name || '';
      zhang_el('zhangAdminGameRegion').value = zhang_game.zhang_region === '世界' ? '世界' : '中国';
      zhang_el('zhangAdminGamePlayers').value = zhang_game.zhang_players || '';
      zhang_el('zhangAdminGameDuration').value = zhang_game.zhang_duration || '';
      zhang_el('zhangAdminGameDifficulty').value = ['低', '中等', '高'].indexOf(zhang_game.zhang_difficulty) !== -1
        ? zhang_game.zhang_difficulty
        : '中等';
      zhang_el('zhangAdminGameYear').value = zhang_game.zhang_year || '';
      zhang_el('zhangAdminGameSummary').value = zhang_game.zhang_summary || '';
      zhang_el('zhangAdminGameRules').value = zhang_game.zhang_rules || '';
      zhang_el('zhangAdminGameHistory').value = zhang_game.zhang_history || '';
      zhang_fillCategoryOptions(zhang_game.zhang_category_id);
      zhang_fillCoverOptions(zhang_game.zhang_cover || '');
    } else {
      zhang_state.editingId = 0;
      document.getElementById('zhangAdminGameModalTitle').textContent = '新增桌游';
      zhang_el('zhangAdminGameId').value = '';
      zhang_resetForm();
    }
    zhang_admin.zhang_openModal('zhangAdminGameModal');
  }

  function zhang_readForm() {
    return {
      name: zhang_el('zhangAdminGameName').value.trim(),
      en_name: zhang_el('zhangAdminGameEnName').value.trim(),
      region: zhang_el('zhangAdminGameRegion').value,
      players: zhang_el('zhangAdminGamePlayers').value.trim(),
      duration: zhang_el('zhangAdminGameDuration').value.trim(),
      difficulty: zhang_el('zhangAdminGameDifficulty').value,
      year: zhang_el('zhangAdminGameYear').value.trim(),
      summary: zhang_el('zhangAdminGameSummary').value.trim(),
      rules: zhang_el('zhangAdminGameRules').value.trim(),
      history: zhang_el('zhangAdminGameHistory').value.trim(),
      category_id: Number(zhang_el('zhangAdminGameCategory').value),
      cover: zhang_el('zhangAdminGameCover').value
    };
  }

  function zhang_validateForm(zhang_game) {
    if (!zhang_game.name) return '桌游名称不能为空';
    if (!zhang_game.region) return '请选择流派';
    if (!zhang_game.players) return '建议人数不能为空';
    if (!zhang_game.duration) return '单局时长不能为空';
    if (!zhang_game.difficulty) return '请选择难度';
    if (!zhang_game.category_id) return '请选择玩法分类';
    if (!zhang_game.summary) return '一句话简介不能为空';
    if (!zhang_game.rules) return '玩法规则不能为空';
    if (!zhang_game.history) return '历史与趣闻不能为空';
    return '';
  }

  async function zhang_submitForm(zhang_event) {
    zhang_event.preventDefault();
    zhang_showFormError('');

    var zhang_game = zhang_readForm();
    var zhang_error = zhang_validateForm(zhang_game);
    if (zhang_error) {
      zhang_showFormError(zhang_error);
      return;
    }

    var zhang_submit = zhang_el('zhangAdminGameSubmit');
    if (zhang_submit) zhang_submit.disabled = true;

    try {
      if (zhang_state.editingId) {
        await zhang_admin.zhang_request('/api/admin/games/' + zhang_state.editingId, {
          method: 'PUT',
          body: zhang_game,
          zhangSilent: true
        });
        zhang_common.zhang_toast('桌游更新成功', 'success');
      } else {
        await zhang_admin.zhang_request('/api/admin/games', {
          method: 'POST',
          body: zhang_game,
          zhangSilent: true
        });
        zhang_common.zhang_toast('桌游创建成功', 'success');
      }
      zhang_admin.zhang_closeModal('zhangAdminGameModal');
      zhang_loadGames();
    } catch (zhang_err) {
      console.error('[zhang][admin-boardgame] 保存桌游失败：', zhang_err);
      zhang_showFormError(zhang_err.message || '保存失败，请稍后重试');
      if (!(Number(zhang_err.status) === 401 || Number(zhang_err.status) === 403)) {
        zhang_common.zhang_toast(zhang_err.message || '保存失败', 'error');
      }
    } finally {
      if (zhang_submit) zhang_submit.disabled = false;
    }
  }

  async function zhang_deleteGame(zhang_game) {
    if (!window.confirm('确定删除桌游《' + zhang_game.zhang_name + '》吗？\n该桌游的评论与收藏也会一并删除，操作不可恢复。')) {
      return;
    }
    try {
      await zhang_admin.zhang_request('/api/admin/games/' + zhang_game.zhang_id, {
        method: 'DELETE',
        zhangSilent: true
      });
      zhang_common.zhang_toast('桌游删除成功', 'success');
      if (zhang_state.games.length === 1 && zhang_state.page > 1) zhang_state.page -= 1;
      zhang_loadGames();
    } catch (zhang_err) {
      console.error('[zhang][admin-boardgame] 删除桌游失败：', zhang_err);
      zhang_common.zhang_toast(zhang_err.message || '删除失败', 'error');
    }
  }

  function zhang_bindEvents() {
    var zhang_form = zhang_el('zhangAdminGameSearchForm');
    if (zhang_form) {
      zhang_form.addEventListener('submit', function (zhang_event) {
        zhang_event.preventDefault();
        zhang_state.keyword = zhang_el('zhangAdminGameKeyword').value.trim();
        zhang_state.page = 1;
        console.log('[zhang][admin-boardgame] 搜索关键字：' + zhang_state.keyword);
        zhang_loadGames();
      });
    }

    var zhang_reset = zhang_el('zhangAdminGameReset');
    if (zhang_reset) {
      zhang_reset.addEventListener('click', function () {
        zhang_el('zhangAdminGameKeyword').value = '';
        zhang_state.keyword = '';
        zhang_state.page = 1;
        zhang_loadGames();
      });
    }

    var zhang_add = zhang_el('zhangAdminGameAdd');
    if (zhang_add) zhang_add.addEventListener('click', function () { zhang_openForm(null); });

    var zhang_tbody = zhang_el('zhangAdminGameTable');
    if (zhang_tbody) {
      zhang_tbody.addEventListener('click', function (zhang_event) {
        var zhang_btn = zhang_event.target.closest('[data-zhang-admin-action]');
        if (!zhang_btn) return;
        var zhang_id = Number(zhang_btn.getAttribute('data-zhang-id'));
        var zhang_game = zhang_state.games.filter(function (zhang_item) {
          return Number(zhang_item.zhang_id) === zhang_id;
        })[0];
        if (!zhang_game) return;
        if (zhang_btn.getAttribute('data-zhang-admin-action') === 'edit') {
          zhang_openForm(zhang_game);
        } else {
          zhang_deleteGame(zhang_game);
        }
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-zhang-admin-close="game"]'), function (zhang_btn) {
      zhang_btn.addEventListener('click', function () {
        zhang_admin.zhang_closeModal('zhangAdminGameModal');
      });
    });

    var zhang_formEl = zhang_el('zhangAdminGameForm');
    if (zhang_formEl) zhang_formEl.addEventListener('submit', zhang_submitForm);

    document.addEventListener('keydown', function (zhang_event) {
      if (zhang_event.key !== 'Escape') return;
      var zhang_modal = zhang_el('zhangAdminGameModal');
      if (zhang_modal && !zhang_modal.hidden) zhang_admin.zhang_closeModal('zhangAdminGameModal');
    });
  }

  document.addEventListener('DOMContentLoaded', async function () {
    if (!zhang_admin || !zhang_admin.zhang_guard()) return;
    zhang_bindEvents();
    zhang_fillCoverOptions('images/zhang_game_xiangqi.jpg');
    await zhang_loadCategories();
    zhang_loadGames();
  });
})();
