/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 搜索页：热门搜索词、搜索历史（localStorage: zhang_search_history）、前端加权排序
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;
  var zhang_historyKey = 'zhang_search_history';
  var zhang_hotWords = ['象棋', '围棋', '推理', '卡牌', '双人对弈', '五子棋', '狼人', '大富翁'];
  var zhang_loading = false;
  var zhang_dom = {};

  function zhang_getDom() {
    zhang_dom.form = document.getElementById('zhangSearchForm');
    zhang_dom.input = document.getElementById('zhangSearchInput');
    zhang_dom.hot = document.getElementById('zhangHotWords');
    zhang_dom.historyBox = document.getElementById('zhangSearchHistoryBox');
    zhang_dom.history = document.getElementById('zhangSearchHistory');
    zhang_dom.historyClear = document.getElementById('zhangSearchHistoryClear');
    zhang_dom.resultHead = document.getElementById('zhangSearchResultHead');
    zhang_dom.keyword = document.getElementById('zhangSearchKeyword');
    zhang_dom.resultCount = document.getElementById('zhangSearchResultCount');
    zhang_dom.state = document.getElementById('zhangSearchState');
    zhang_dom.grid = document.getElementById('zhangSearchGrid');
    zhang_dom.recommend = document.getElementById('zhangSearchRecommend');
    zhang_dom.recommendGrid = document.getElementById('zhangSearchRecommendGrid');
  }

  /* ==================== 搜索历史 ==================== */
  function zhang_readHistory() {
    try {
      var zhang_raw = window.localStorage.getItem(zhang_historyKey);
      var zhang_list = zhang_raw ? JSON.parse(zhang_raw) : [];
      return Array.isArray(zhang_list) ? zhang_list : [];
    } catch (zhang_err) {
      console.error('[zhang][search] 读取搜索历史失败：', zhang_err);
      return [];
    }
  }

  function zhang_writeHistory(zhang_list) {
    try {
      window.localStorage.setItem(zhang_historyKey, JSON.stringify(zhang_list));
    } catch (zhang_err) {
      console.error('[zhang][search] 保存搜索历史失败：', zhang_err);
    }
  }

  function zhang_saveHistory(zhang_keyword) {
    var zhang_list = zhang_readHistory().filter(function (zhang_item) {
      return zhang_item !== zhang_keyword;
    });
    zhang_list.unshift(zhang_keyword);
    zhang_list = zhang_list.slice(0, 10);
    zhang_writeHistory(zhang_list);
    zhang_renderHistory();
  }

  function zhang_renderHistory() {
    var zhang_list = zhang_readHistory();
    zhang_dom.history.innerHTML = '';

    if (!zhang_list.length) {
      zhang_dom.historyBox.hidden = true;
      return;
    }
    zhang_dom.historyBox.hidden = false;
    zhang_list.forEach(function (zhang_word) {
      var zhang_btn = document.createElement('button');
      zhang_btn.type = 'button';
      zhang_btn.className = 'zhang_chip zhang_chip--history';
      zhang_btn.setAttribute('data-zhang-word', zhang_word);
      zhang_btn.textContent = zhang_word;
      zhang_dom.history.appendChild(zhang_btn);
    });
  }

  /* ==================== 卡片 ==================== */
  function zhang_createTile(zhang_game, zhang_mini) {
    var zhang_link = document.createElement('a');
    zhang_link.className = 'zhang_game-tile' + (zhang_mini ? ' zhang_game-tile--mini' : '');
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

  /* ==================== 前端加权排序 ==================== */
  function zhang_score(zhang_game, zhang_keyword) {
    var zhang_k = zhang_keyword.toLowerCase();
    var zhang_name = String(zhang_game.zhang_name || '').toLowerCase();
    var zhang_en = String(zhang_game.zhang_en_name || '').toLowerCase();
    var zhang_summary = String(zhang_game.zhang_summary || '').toLowerCase();
    var zhang_rules = String(zhang_game.zhang_rules || '').toLowerCase();
    var zhang_history = String(zhang_game.zhang_history || '').toLowerCase();

    if (zhang_name === zhang_k) return 100;
    if (zhang_name.indexOf(zhang_k) !== -1) return 40;
    if (zhang_en.indexOf(zhang_k) !== -1) return 25;
    if (zhang_summary.indexOf(zhang_k) !== -1) return 12;
    if (zhang_rules.indexOf(zhang_k) !== -1 || zhang_history.indexOf(zhang_k) !== -1) return 5;
    return 0;
  }

  function zhang_rank(zhang_list, zhang_keyword) {
    var zhang_ranked = zhang_list.map(function (zhang_game) {
      return { zhang_game: zhang_game, zhang_score: zhang_score(zhang_game, zhang_keyword) };
    });

    zhang_ranked.sort(function (zhang_a, zhang_b) {
      if (zhang_b.zhang_score !== zhang_a.zhang_score) return zhang_b.zhang_score - zhang_a.zhang_score;
      var zhang_viewsA = Number(zhang_a.zhang_game.zhang_views) || 0;
      var zhang_viewsB = Number(zhang_b.zhang_game.zhang_views) || 0;
      if (zhang_viewsB !== zhang_viewsA) return zhang_viewsB - zhang_viewsA;
      return Number(zhang_a.zhang_game.zhang_id) - Number(zhang_b.zhang_game.zhang_id);
    });

    console.log('[zhang][search] 加权排序结果：', zhang_ranked.map(function (zhang_item) {
      return zhang_item.zhang_game.zhang_name + '（' + zhang_item.zhang_score + ' 分）';
    }));
    return zhang_ranked.map(function (zhang_item) {
      return zhang_item.zhang_game;
    });
  }

  /* ==================== 搜索 ==================== */
  async function zhang_loadRecommend() {
    try {
      var zhang_data = await zhang_common.zhang_request('/api/games?sort=hot&pageSize=3');
      var zhang_list = (zhang_data && zhang_data.list) || [];
      if (!zhang_list.length) return;
      zhang_dom.recommend.hidden = false;
      zhang_dom.recommendGrid.innerHTML = '';
      zhang_list.forEach(function (zhang_game) {
        zhang_dom.recommendGrid.appendChild(zhang_createTile(zhang_game, true));
      });
    } catch (zhang_err) {
      console.error('[zhang][search] 加载推荐失败：', zhang_err);
    }
  }

  async function zhang_search(zhang_keyword) {
    zhang_keyword = String(zhang_keyword || '').trim();
    if (!zhang_keyword) {
      zhang_common.zhang_toast('请输入搜索关键词', 'warn');
      if (zhang_dom.input) zhang_dom.input.focus();
      return;
    }
    if (zhang_loading) return;

    zhang_loading = true;
    zhang_dom.input.value = zhang_keyword;
    zhang_saveHistory(zhang_keyword);

    zhang_dom.resultHead.hidden = false;
    zhang_dom.keyword.textContent = zhang_keyword;
    zhang_dom.resultCount.textContent = '检索中…';
    zhang_dom.recommend.hidden = true;
    zhang_dom.grid.innerHTML = '';
    zhang_dom.state.hidden = false;
    zhang_dom.state.textContent = '正在检索桌游…';

    try {
      var zhang_data = await zhang_common.zhang_request(
        '/api/games?keyword=' + encodeURIComponent(zhang_keyword) + '&pageSize=30'
      );
      var zhang_list = (zhang_data && zhang_data.list) || [];
      var zhang_ranked = zhang_rank(zhang_list, zhang_keyword);

      zhang_dom.grid.innerHTML = '';
      zhang_dom.resultCount.textContent = '共 ' + zhang_ranked.length + ' 款';

      if (!zhang_ranked.length) {
        zhang_dom.state.hidden = true;
        zhang_dom.grid.innerHTML =
          '<div class="zhang_empty" style="grid-column:1 / -1">' +
          '<span class="zhang_empty-icon"><i class="zhang_icon icon-qipan"></i></span>' +
          '<p class="zhang_empty-title">没有找到与「' + zhang_common.zhang_escapeHtml(zhang_keyword) + '」相关的桌游</p>' +
          '<p>换个关键词试试，比如“象棋”“推理”“卡牌”，也可以看看下面的热门推荐。</p>' +
          '</div>';
        zhang_loadRecommend();
        return;
      }

      zhang_dom.state.hidden = true;
      zhang_ranked.forEach(function (zhang_game) {
        zhang_dom.grid.appendChild(zhang_createTile(zhang_game, false));
      });
    } catch (zhang_err) {
      console.error('[zhang][search] 搜索失败：', zhang_err);
      zhang_dom.state.textContent = '搜索失败：' + zhang_err.message;
      zhang_dom.state.hidden = false;
    } finally {
      zhang_loading = false;
    }
  }

  /* ==================== 初始化 ==================== */
  function zhang_renderHotWords() {
    zhang_dom.hot.innerHTML = '';
    zhang_hotWords.forEach(function (zhang_word) {
      var zhang_btn = document.createElement('button');
      zhang_btn.type = 'button';
      zhang_btn.className = 'zhang_chip';
      zhang_btn.setAttribute('data-zhang-word', zhang_word);
      zhang_btn.textContent = zhang_word;
      zhang_dom.hot.appendChild(zhang_btn);
    });
  }

  function zhang_bindEvents() {
    zhang_dom.form.addEventListener('submit', function (zhang_event) {
      zhang_event.preventDefault();
      zhang_search(zhang_dom.input.value);
    });

    zhang_dom.hot.addEventListener('click', function (zhang_event) {
      var zhang_btn = zhang_event.target.closest('[data-zhang-word]');
      if (!zhang_btn) return;
      zhang_search(zhang_btn.getAttribute('data-zhang-word'));
    });

    zhang_dom.history.addEventListener('click', function (zhang_event) {
      var zhang_btn = zhang_event.target.closest('[data-zhang-word]');
      if (!zhang_btn) return;
      zhang_search(zhang_btn.getAttribute('data-zhang-word'));
    });

    zhang_dom.historyClear.addEventListener('click', function () {
      zhang_writeHistory([]);
      zhang_renderHistory();
      zhang_common.zhang_toast('搜索历史已清空', 'info');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_common) {
      console.error('[zhang][search] zhang_common 未加载');
      return;
    }
    zhang_getDom();
    zhang_renderHotWords();
    zhang_renderHistory();
    zhang_bindEvents();

    var zhang_urlKeyword = new URLSearchParams(window.location.search).get('keyword');
    if (zhang_urlKeyword) {
      zhang_search(zhang_urlKeyword);
    } else if (zhang_dom.input) {
      zhang_dom.input.focus();
    }
  });
})();
