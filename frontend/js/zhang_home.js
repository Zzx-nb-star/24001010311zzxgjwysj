/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 首页逻辑：Banner 轮播（5 秒自动 + 圆点 + 箭头）、数据概览、分类 Tab、热门推荐
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;
  var zhang_state = {
    slides: [],
    dots: [],
    index: 0,
    timer: null,
    categories: [],
    hotList: [],
    currentCategory: 0
  };

  function zhang_q(zhang_selector) {
    return document.querySelector(zhang_selector);
  }

  /* ==================== Banner 轮播 ==================== */
  function zhang_initHero() {
    zhang_state.slides = Array.prototype.slice.call(document.querySelectorAll('.zhang_hero-slide'));
    zhang_state.dots = Array.prototype.slice.call(document.querySelectorAll('.zhang_hero-dot'));
    if (!zhang_state.slides.length) return;

    var zhang_prev = document.getElementById('zhangHeroPrev');
    var zhang_next = document.getElementById('zhangHeroNext');
    var zhang_dotsBox = document.getElementById('zhangHeroDots');

    if (zhang_prev) {
      zhang_prev.addEventListener('click', function () {
        zhang_goSlide(zhang_state.index - 1);
        zhang_restartTimer();
      });
    }
    if (zhang_next) {
      zhang_next.addEventListener('click', function () {
        zhang_goSlide(zhang_state.index + 1);
        zhang_restartTimer();
      });
    }
    if (zhang_dotsBox) {
      zhang_dotsBox.addEventListener('click', function (zhang_event) {
        var zhang_btn = zhang_event.target.closest('[data-zhang-slide]');
        if (!zhang_btn) return;
        zhang_goSlide(Number(zhang_btn.getAttribute('data-zhang-slide')));
        zhang_restartTimer();
      });
    }

    var zhang_hero = document.getElementById('zhangHomeHero');
    if (zhang_hero) {
      zhang_hero.addEventListener('mouseenter', function () {
        if (zhang_state.timer) {
          window.clearInterval(zhang_state.timer);
          zhang_state.timer = null;
        }
      });
      zhang_hero.addEventListener('mouseleave', zhang_restartTimer);
    }

    zhang_restartTimer();
  }

  function zhang_goSlide(zhang_nextIndex) {
    var zhang_total = zhang_state.slides.length;
    zhang_state.index = (zhang_nextIndex + zhang_total) % zhang_total;

    zhang_state.slides.forEach(function (zhang_slide, zhang_i) {
      zhang_slide.classList.toggle('zhang_is-active', zhang_i === zhang_state.index);
    });
    zhang_state.dots.forEach(function (zhang_dot, zhang_i) {
      zhang_dot.classList.toggle('zhang_is-active', zhang_i === zhang_state.index);
    });

    var zhang_counter = document.getElementById('zhangHeroCounter');
    if (zhang_counter) {
      var zhang_pad = function (zhang_num) {
        return zhang_num < 10 ? '0' + zhang_num : '' + zhang_num;
      };
      zhang_counter.textContent = zhang_pad(zhang_state.index + 1) + ' / ' + zhang_pad(zhang_total);
    }
  }

  function zhang_restartTimer() {
    if (zhang_state.slides.length < 2) return;
    if (zhang_state.timer) window.clearInterval(zhang_state.timer);
    zhang_state.timer = window.setInterval(function () {
      zhang_goSlide(zhang_state.index + 1);
    }, 5000);
  }

  /* ==================== 卡片 ==================== */
  function zhang_createTile(zhang_game, zhang_mini) {
    var zhang_commonRef = zhang_common;
    var zhang_link = document.createElement('a');
    zhang_link.className = 'zhang_game-tile' + (zhang_mini ? ' zhang_game-tile--mini' : '');
    zhang_link.href = './zhang_games_detail.html?id=' + encodeURIComponent(zhang_game.zhang_id);
    zhang_link.innerHTML =
      '<div class="zhang_game-tile-cover">' +
      '<img src="' +
      zhang_commonRef.zhang_escapeHtml(zhang_commonRef.zhang_coverUrl(zhang_game)) +
      '" alt="' +
      zhang_commonRef.zhang_escapeHtml(zhang_game.zhang_name) +
      '" loading="lazy" />' +
      '<span class="zhang_game-tile-badge">' +
      zhang_commonRef.zhang_escapeHtml(zhang_game.zhang_category_name || zhang_game.zhang_region || '桌游') +
      '</span>' +
      '<span class="zhang_game-tile-views">浏览 ' +
      zhang_commonRef.zhang_formatCount(zhang_game.zhang_views) +
      '</span>' +
      '</div>' +
      '<div class="zhang_game-tile-body">' +
      '<h3 class="zhang_game-tile-name">' +
      zhang_commonRef.zhang_escapeHtml(zhang_game.zhang_name) +
      '</h3>' +
      '<p class="zhang_game-tile-en">' +
      zhang_commonRef.zhang_escapeHtml(zhang_game.zhang_en_name || '') +
      '</p>' +
      '<p class="zhang_game-tile-summary">' +
      zhang_commonRef.zhang_escapeHtml(zhang_game.zhang_summary || '') +
      '</p>' +
      '<ul class="zhang_game-tile-meta">' +
      '<li>' + zhang_commonRef.zhang_escapeHtml(zhang_game.zhang_players || '') + '</li>' +
      '<li>' + zhang_commonRef.zhang_escapeHtml(zhang_game.zhang_duration || '') + '</li>' +
      '<li>难度 ' + zhang_commonRef.zhang_escapeHtml(zhang_game.zhang_difficulty || '') + '</li>' +
      '</ul>' +
      '<div class="zhang_game-tile-foot">' +
      '<span>收藏 ' + zhang_commonRef.zhang_formatCount(zhang_game.zhang_favorite_count) + '</span>' +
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

  function zhang_renderGrid(zhang_list) {
    var zhang_grid = document.getElementById('zhangHomeGrid');
    var zhang_stateEl = document.getElementById('zhangHomeState');
    if (!zhang_grid) return;

    zhang_grid.innerHTML = '';
    if (!zhang_list.length) {
      zhang_grid.innerHTML =
        '<div class="zhang_empty" style="grid-column:1 / -1">' +
        '<span class="zhang_empty-icon"><i class="zhang_icon icon-qipan"></i></span>' +
        '<p class="zhang_empty-title">该分类暂无桌游</p>' +
        '<p>换个分类看看，或前往完整图鉴浏览全部桌游。</p>' +
        '</div>';
      if (zhang_stateEl) zhang_stateEl.hidden = true;
      return;
    }

    zhang_list.forEach(function (zhang_game) {
      zhang_grid.appendChild(zhang_createTile(zhang_game, false));
    });
    if (zhang_stateEl) zhang_stateEl.hidden = true;
  }

  function zhang_showSkeleton() {
    var zhang_grid = document.getElementById('zhangHomeGrid');
    if (!zhang_grid) return;
    zhang_grid.innerHTML = '';
    for (var zhang_i = 0; zhang_i < 4; zhang_i++) {
      var zhang_item = document.createElement('div');
      zhang_item.className = 'zhang_skeleton-card';
      zhang_item.innerHTML = '<div class="zhang_skeleton"></div>';
      zhang_grid.appendChild(zhang_item);
    }
  }

  function zhang_renderState(zhang_text) {
    var zhang_stateEl = document.getElementById('zhangHomeState');
    if (!zhang_stateEl) return;
    zhang_stateEl.textContent = zhang_text;
    zhang_stateEl.hidden = false;
  }

  /* ==================== 数据概览 ==================== */
  function zhang_countUp(zhang_el, zhang_target) {
    if (!zhang_el) return;
    var zhang_start = null;
    var zhang_duration = 900;

    function zhang_step(zhang_time) {
      if (!zhang_start) zhang_start = zhang_time;
      var zhang_progress = Math.min(1, (zhang_time - zhang_start) / zhang_duration);
      var zhang_eased = 1 - Math.pow(1 - zhang_progress, 3);
      zhang_el.textContent = Math.round(zhang_target * zhang_eased);
      if (zhang_progress < 1) window.requestAnimationFrame(zhang_step);
    }
    window.requestAnimationFrame(zhang_step);

    // 兜底：即使动画帧被浏览器节流，也在动画时长后落到最终值
    window.setTimeout(function () {
      zhang_el.textContent = zhang_target;
    }, zhang_duration + 200);
  }

  function zhang_renderStats(zhang_games, zhang_categories) {
    var zhang_regions = {};
    var zhang_views = 0;
    zhang_games.forEach(function (zhang_game) {
      if (zhang_game.zhang_region) zhang_regions[zhang_game.zhang_region] = true;
      zhang_views += Number(zhang_game.zhang_views) || 0;
    });

    zhang_countUp(document.getElementById('zhangStatGames'), zhang_games.length);
    zhang_countUp(document.getElementById('zhangStatCategories'), zhang_categories.length);
    zhang_countUp(document.getElementById('zhangStatRegions'), Object.keys(zhang_regions).length);
    zhang_countUp(document.getElementById('zhangStatViews'), zhang_views);

    console.log('[zhang][home] 数据概览：桌游 ' + zhang_games.length +
      ' 款，分类 ' + zhang_categories.length +
      ' 个，流派 ' + Object.keys(zhang_regions).length +
      ' 个，总浏览量 ' + zhang_views);
  }

  /* ==================== 分类 Tab ==================== */
  function zhang_renderTabs(zhang_categories, zhang_total) {
    var zhang_tabs = document.getElementById('zhangCategoryTabs');
    if (!zhang_tabs) return;

    zhang_tabs.innerHTML =
      '<button class="zhang_tab zhang_is-active" type="button" data-zhang-category="0">' +
      '全部<span class="zhang_tab-count">' + zhang_total + '</span></button>';

    zhang_categories.forEach(function (zhang_category) {
      var zhang_btn = document.createElement('button');
      zhang_btn.className = 'zhang_tab';
      zhang_btn.type = 'button';
      zhang_btn.setAttribute('data-zhang-category', zhang_category.zhang_id);
      zhang_btn.innerHTML =
        zhang_common.zhang_escapeHtml(zhang_category.zhang_name) +
        '<span class="zhang_tab-count">' + (zhang_category.zhang_game_count || 0) + '</span>';
      zhang_tabs.appendChild(zhang_btn);
    });

    zhang_tabs.addEventListener('click', function (zhang_event) {
      var zhang_btn = zhang_event.target.closest('[data-zhang-category]');
      if (!zhang_btn) return;
      var zhang_categoryId = Number(zhang_btn.getAttribute('data-zhang-category'));
      if (zhang_categoryId === zhang_state.currentCategory) return;

      Array.prototype.forEach.call(zhang_tabs.querySelectorAll('.zhang_tab'), function (zhang_tab) {
        zhang_tab.classList.toggle('zhang_is-active', zhang_tab === zhang_btn);
      });
      zhang_state.currentCategory = zhang_categoryId;
      zhang_loadCategory(zhang_categoryId, zhang_btn.textContent.trim());
    });
  }

  async function zhang_loadCategory(zhang_categoryId, zhang_label) {
    var zhang_title = document.getElementById('zhangHomeSectionTitle');
    var zhang_category = zhang_state.categories.find(function (zhang_item) {
      return zhang_item.zhang_id === zhang_categoryId;
    });
    if (zhang_title) {
      zhang_title.textContent = zhang_categoryId ? zhang_category.zhang_name + ' · 精选' : '热门推荐';
    }

    zhang_showSkeleton();
    try {
      if (zhang_categoryId === 0) {
        zhang_renderGrid(zhang_state.hotList);
        return;
      }
      var zhang_data = await zhang_common.zhang_request(
        '/api/games?categoryId=' + encodeURIComponent(zhang_categoryId) + '&sort=hot&pageSize=8'
      );
      zhang_renderGrid((zhang_data && zhang_data.list) || []);
    } catch (zhang_err) {
      console.error('[zhang][home] 加载分类桌游失败：', zhang_err);
      zhang_renderState('加载失败：' + zhang_err.message);
    }
  }

  /* ==================== 初始化 ==================== */
  async function zhang_loadData() {
    zhang_showSkeleton();
    try {
      var zhang_results = await Promise.all([
        zhang_common.zhang_request('/api/games?pageSize=30'),
        zhang_common.zhang_request('/api/categories'),
        zhang_common.zhang_request('/api/games?sort=hot&pageSize=8')
      ]);

      var zhang_all = zhang_results[0] || { list: [], total: 0 };
      var zhang_categories = zhang_results[1] || [];
      var zhang_hot = zhang_results[2] || { list: [] };

      zhang_state.categories = zhang_categories;
      zhang_state.hotList = zhang_hot.list || [];

      zhang_renderStats(zhang_all.list || [], zhang_categories);
      zhang_renderTabs(zhang_categories, zhang_all.total || (zhang_all.list || []).length);
      zhang_renderGrid(zhang_state.hotList);
    } catch (zhang_err) {
      console.error('[zhang][home] 首页数据加载失败：', zhang_err);
      zhang_renderState('加载失败：' + zhang_err.message);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_common) {
      console.error('[zhang][home] zhang_common 未加载');
      return;
    }
    zhang_initHero();
    zhang_loadData();
  });
})();
