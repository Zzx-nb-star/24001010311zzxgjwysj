/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 桌游图鉴列表：关键字 / 分类 / 流派 / 难度 / 排序筛选 + 分页（每页 8 条）
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;
  var zhang_pageSize = 8;
  var zhang_state = {
    keyword: '',
    categoryId: 0,
    region: '',
    difficulty: '',
    sort: 'default',
    page: 1,
    total: 0,
    loading: false
  };

  var zhang_dom = {};

  function zhang_getDom() {
    zhang_dom.grid = document.getElementById('zhangGamesGrid');
    zhang_dom.state = document.getElementById('zhangGamesState');
    zhang_dom.count = document.getElementById('zhangGamesCount');
    zhang_dom.pager = document.getElementById('zhangGamesPager');
    zhang_dom.form = document.getElementById('zhangFilterForm');
    zhang_dom.keyword = document.getElementById('zhangFilterKeyword');
    zhang_dom.category = document.getElementById('zhangFilterCategory');
    zhang_dom.region = document.getElementById('zhangFilterRegion');
    zhang_dom.difficulty = document.getElementById('zhangFilterDifficulty');
    zhang_dom.sort = document.getElementById('zhangFilterSort');
    zhang_dom.reset = document.getElementById('zhangFilterReset');
  }

  // 生成单个桌游卡片
  function zhang_createTile(zhang_game) {
    var zhang_link = document.createElement('a');
    zhang_link.className = 'zhang_game-tile';
    zhang_link.href = './zhang_games_detail.html?id=' + encodeURIComponent(zhang_game.zhang_id);
    zhang_link.innerHTML =
      '<div class="zhang_game-tile-cover">' +
      '<img src="' + zhang_common.zhang_escapeHtml(zhang_common.zhang_coverUrl(zhang_game)) + '" alt="' +
      zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '" loading="lazy" />' +
      '<span class="zhang_game-tile-badge">' +
      zhang_common.zhang_escapeHtml(zhang_game.zhang_category_name || zhang_game.zhang_region || '桌游') +
      '</span>' +
      '<span class="zhang_game-tile-views">浏览 ' + zhang_common.zhang_formatCount(zhang_game.zhang_views) + '</span>' +
      '</div>' +
      '<div class="zhang_game-tile-body">' +
      '<h3 class="zhang_game-tile-name">' + zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '</h3>' +
      '<p class="zhang_game-tile-en">' + zhang_common.zhang_escapeHtml(zhang_game.zhang_en_name || '') + '</p>' +
      '<p class="zhang_game-tile-summary">' + zhang_common.zhang_escapeHtml(zhang_game.zhang_summary || '') + '</p>' +
      '<ul class="zhang_game-tile-meta">' +
      '<li>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_players || '') + '</li>' +
      '<li>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_duration || '') + '</li>' +
      '<li>难度 ' + zhang_common.zhang_escapeHtml(zhang_game.zhang_difficulty || '') + '</li>' +
      '</ul>' +
      '<div class="zhang_game-tile-foot">' +
      '<span>收藏 ' + zhang_common.zhang_formatCount(zhang_game.zhang_favorite_count) + '</span>' +
      '<span class="zhang_game-tile-more">查看详情 →</span>' +
      '</div>' +
      '</div>';

    var zhang_img = zhang_link.querySelector('img');
    if (zhang_img) {
      zhang_img.addEventListener('error', function () {
        zhang_img.src = 'images/zhang_hero_boardgame.jpg';
      }, { once: true });
    }
    return zhang_link;
  }

  // 骨架屏
  function zhang_showSkeleton() {
    zhang_dom.grid.innerHTML = '';
    for (var zhang_i = 0; zhang_i < zhang_pageSize; zhang_i++) {
      var zhang_item = document.createElement('div');
      zhang_item.className = 'zhang_skeleton-card';
      zhang_item.innerHTML = '<div class="zhang_skeleton"></div>';
      zhang_dom.grid.appendChild(zhang_item);
    }
    zhang_dom.pager.innerHTML = '';
    if (zhang_dom.state) zhang_dom.state.hidden = true;
  }

  function zhang_showState(zhang_text) {
    if (!zhang_dom.state) return;
    zhang_dom.state.textContent = zhang_text;
    zhang_dom.state.hidden = false;
  }

  // 拼接查询参数
  function zhang_buildQuery() {
    var zhang_params = [];
    if (zhang_state.keyword) zhang_params.push('keyword=' + encodeURIComponent(zhang_state.keyword));
    if (zhang_state.categoryId) zhang_params.push('categoryId=' + encodeURIComponent(zhang_state.categoryId));
    if (zhang_state.region) zhang_params.push('region=' + encodeURIComponent(zhang_state.region));
    if (zhang_state.difficulty) zhang_params.push('difficulty=' + encodeURIComponent(zhang_state.difficulty));
    if (zhang_state.sort) zhang_params.push('sort=' + encodeURIComponent(zhang_state.sort));
    zhang_params.push('page=' + zhang_state.page);
    zhang_params.push('pageSize=' + zhang_pageSize);
    return '/api/games?' + zhang_params.join('&');
  }

  // 渲染分页
  function zhang_renderPager(zhang_total, zhang_page) {
    var zhang_pages = Math.max(1, Math.ceil(zhang_total / zhang_pageSize));
    zhang_dom.pager.innerHTML = '';
    if (zhang_total <= 0) return;

    var zhang_info = document.createElement('span');
    zhang_info.className = 'zhang_pager-info';
    zhang_info.textContent = '共 ' + zhang_total + ' 款 · 第 ' + zhang_page + ' / ' + zhang_pages + ' 页';
    zhang_dom.pager.appendChild(zhang_info);

    function zhang_addBtn(zhang_text, zhang_targetPage, zhang_disabled, zhang_active) {
      var zhang_btn = document.createElement('button');
      zhang_btn.type = 'button';
      zhang_btn.className = 'zhang_pager-btn' + (zhang_active ? ' zhang_is-active' : '');
      zhang_btn.textContent = zhang_text;
      if (zhang_disabled) {
        zhang_btn.disabled = true;
      } else {
        zhang_btn.setAttribute('data-zhang-page', zhang_targetPage);
      }
      zhang_dom.pager.appendChild(zhang_btn);
    }

    zhang_addBtn('上一页', zhang_page - 1, zhang_page <= 1, false);

    var zhang_start = Math.max(1, zhang_page - 2);
    var zhang_end = Math.min(zhang_pages, zhang_start + 4);
    zhang_start = Math.max(1, zhang_end - 4);

    if (zhang_start > 1) {
      zhang_addBtn('1', 1, false, zhang_page === 1);
      if (zhang_start > 2) {
        var zhang_dots = document.createElement('span');
        zhang_dots.className = 'zhang_pager-ellipsis';
        zhang_dots.textContent = '…';
        zhang_dom.pager.appendChild(zhang_dots);
      }
    }

    for (var zhang_i = zhang_start; zhang_i <= zhang_end; zhang_i++) {
      zhang_addBtn(String(zhang_i), zhang_i, false, zhang_i === zhang_page);
    }

    if (zhang_end < zhang_pages) {
      if (zhang_end < zhang_pages - 1) {
        var zhang_dots2 = document.createElement('span');
        zhang_dots2.className = 'zhang_pager-ellipsis';
        zhang_dots2.textContent = '…';
        zhang_dom.pager.appendChild(zhang_dots2);
      }
      zhang_addBtn(String(zhang_pages), zhang_pages, false, zhang_page === zhang_pages);
    }

    zhang_addBtn('下一页', zhang_page + 1, zhang_page >= zhang_pages, false);
  }

  // 渲染空状态
  function zhang_renderEmpty() {
    zhang_dom.grid.innerHTML =
      '<div class="zhang_empty" style="grid-column:1 / -1">' +
      '<span class="zhang_empty-icon"><i class="zhang_icon icon-qipan"></i></span>' +
      '<p class="zhang_empty-title">没有找到符合条件的桌游</p>' +
      '<p>试试减少筛选条件，或清空关键字后重新搜索。</p>' +
      '</div>';
    if (zhang_dom.state) zhang_dom.state.hidden = true;
  }

  // 加载桌游列表
  async function zhang_loadGames() {
    if (zhang_state.loading) return;
    zhang_state.loading = true;
    zhang_showSkeleton();

    try {
      var zhang_url = zhang_buildQuery();
      console.log('[zhang][games] 请求：' + zhang_url);
      var zhang_data = await zhang_common.zhang_request(zhang_url);
      var zhang_list = (zhang_data && zhang_data.list) || [];
      var zhang_total = zhang_data && typeof zhang_data.total === 'number' ? zhang_data.total : zhang_list.length;

      zhang_state.total = zhang_total;
      zhang_dom.grid.innerHTML = '';

      if (!zhang_list.length) {
        zhang_renderEmpty();
      } else {
        zhang_list.forEach(function (zhang_game) {
          zhang_dom.grid.appendChild(zhang_createTile(zhang_game));
        });
        if (zhang_dom.state) zhang_dom.state.hidden = true;
      }

      if (zhang_dom.count) {
        zhang_dom.count.textContent = '共 ' + zhang_total + ' 款';
      }
      zhang_renderPager(zhang_total, zhang_state.page);
    } catch (zhang_err) {
      console.error('[zhang][games] 加载桌游列表失败：', zhang_err);
      zhang_dom.grid.innerHTML = '';
      zhang_showState('加载失败：' + zhang_err.message);
      if (zhang_dom.count) zhang_dom.count.textContent = '共 -- 款';
    } finally {
      zhang_state.loading = false;
    }
  }

  // 绑定筛选表单
  function zhang_bindFilters() {
    zhang_dom.form.addEventListener('submit', function (zhang_event) {
      zhang_event.preventDefault();
      zhang_state.keyword = zhang_dom.keyword.value.trim();
      zhang_state.categoryId = Number(zhang_dom.category.value) || 0;
      zhang_state.region = zhang_dom.region.value;
      zhang_state.difficulty = zhang_dom.difficulty.value;
      zhang_state.sort = zhang_dom.sort.value || 'default';
      zhang_state.page = 1;
      console.log('[zhang][games] 筛选条件：', zhang_state);
      zhang_loadGames();
    });

    zhang_dom.reset.addEventListener('click', function () {
      zhang_dom.keyword.value = '';
      zhang_dom.category.value = '0';
      zhang_dom.region.value = '';
      zhang_dom.difficulty.value = '';
      zhang_dom.sort.value = 'default';
      zhang_state.keyword = '';
      zhang_state.categoryId = 0;
      zhang_state.region = '';
      zhang_state.difficulty = '';
      zhang_state.sort = 'default';
      zhang_state.page = 1;
      zhang_loadGames();
    });

    zhang_dom.pager.addEventListener('click', function (zhang_event) {
      var zhang_btn = zhang_event.target.closest('[data-zhang-page]');
      if (!zhang_btn) return;
      var zhang_targetPage = Number(zhang_btn.getAttribute('data-zhang-page'));
      if (!zhang_targetPage || zhang_targetPage === zhang_state.page) return;
      zhang_state.page = zhang_targetPage;
      zhang_loadGames();
      window.scrollTo({ top: 180, behavior: 'smooth' });
    });
  }

  // 加载分类下拉
  async function zhang_loadCategories() {
    try {
      var zhang_list = await zhang_common.zhang_request('/api/categories');
      (zhang_list || []).forEach(function (zhang_category) {
        var zhang_option = document.createElement('option');
        zhang_option.value = zhang_category.zhang_id;
        zhang_option.textContent = zhang_category.zhang_name + '（' + (zhang_category.zhang_game_count || 0) + '）';
        zhang_dom.category.appendChild(zhang_option);
      });
    } catch (zhang_err) {
      console.error('[zhang][games] 加载分类失败：', zhang_err);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_common) {
      console.error('[zhang][games] zhang_common 未加载');
      return;
    }
    zhang_getDom();
    zhang_bindFilters();
    zhang_loadCategories();
    zhang_loadGames();
  });
})();
