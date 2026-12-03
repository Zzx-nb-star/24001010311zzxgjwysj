/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 桌游详情页：详情渲染、收藏切换、评论发布/删除、相关推荐
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;
  var zhang_state = {
    gameId: 0,
    game: null,
    favorited: false,
    comments: []
  };

  function zhang_getId() {
    return Number(new URLSearchParams(window.location.search).get('id'));
  }

  function zhang_setText(zhang_id, zhang_text) {
    var zhang_el = document.getElementById(zhang_id);
    if (zhang_el) zhang_el.textContent = zhang_text === undefined || zhang_text === null || zhang_text === '' ? '暂无' : zhang_text;
  }

  function zhang_showState(zhang_text) {
    var zhang_stateEl = document.getElementById('zhangDetailState');
    if (!zhang_stateEl) return;
    zhang_stateEl.textContent = zhang_text;
    zhang_stateEl.hidden = false;
    var zhang_page = document.getElementById('zhangDetailPage');
    if (zhang_page) zhang_page.hidden = true;
  }

  /* ==================== 详情渲染 ==================== */
  function zhang_renderDetail(zhang_game) {
    zhang_state.game = zhang_game;
    document.title = zhang_game.zhang_name + ' · 经典桌游介绍';

    var zhang_crumb = document.getElementById('zhangDetailCrumb');
    if (zhang_crumb) zhang_crumb.textContent = zhang_game.zhang_name;

    var zhang_cover = document.getElementById('zhangDetailCover');
    if (zhang_cover) {
      zhang_cover.src = zhang_common.zhang_coverUrl(zhang_game);
      zhang_cover.alt = zhang_game.zhang_name + ' 封面';
      zhang_cover.addEventListener('error', function () {
        zhang_cover.src = 'images/zhang_hero_boardgame.jpg';
      }, { once: true });
    }

    zhang_setText('zhangDetailCategory', zhang_game.zhang_category_name);
    zhang_setText('zhangDetailRegion', zhang_game.zhang_region);
    zhang_setText('zhangDetailYear', zhang_game.zhang_year);
    zhang_setText('zhangDetailName', zhang_game.zhang_name);
    zhang_setText('zhangDetailEn', zhang_game.zhang_en_name);
    zhang_setText('zhangDetailSummary', zhang_game.zhang_summary);
    zhang_setText('zhangDetailMetaCategory', zhang_game.zhang_category_name);
    zhang_setText('zhangDetailMetaRegion', zhang_game.zhang_region);
    zhang_setText('zhangDetailMetaPlayers', zhang_game.zhang_players);
    zhang_setText('zhangDetailMetaDuration', zhang_game.zhang_duration);
    zhang_setText('zhangDetailMetaDifficulty', zhang_game.zhang_difficulty);
    zhang_setText('zhangDetailMetaYear', zhang_game.zhang_year);
    zhang_setText('zhangDetailRules', zhang_game.zhang_rules);
    zhang_setText('zhangDetailHistory', zhang_game.zhang_history);
    zhang_setText('zhangDetailViews', zhang_common.zhang_formatCount(zhang_game.zhang_views));
    zhang_setText('zhangDetailFavCount', String(zhang_game.zhang_favorite_count || 0));

    var zhang_page = document.getElementById('zhangDetailPage');
    var zhang_stateEl = document.getElementById('zhangDetailState');
    if (zhang_stateEl) zhang_stateEl.hidden = true;
    if (zhang_page) zhang_page.hidden = false;
  }

  /* ==================== 收藏 ==================== */
  function zhang_updateFavoriteBtn() {
    var zhang_btn = document.getElementById('zhangFavoriteBtn');
    var zhang_text = document.getElementById('zhangFavoriteText');
    if (!zhang_btn || !zhang_text) return;
    zhang_btn.classList.toggle('zhang_is-favorited', zhang_state.favorited);
    zhang_text.textContent = zhang_state.favorited ? '已收藏' : '收藏';
  }

  async function zhang_checkFavorite() {
    if (!zhang_common.zhang_getToken()) {
      zhang_state.favorited = false;
      zhang_updateFavoriteBtn();
      return;
    }
    try {
      var zhang_list = await zhang_common.zhang_request('/api/favorites', { zhangSilent: true });
      zhang_state.favorited = Array.isArray(zhang_list) && zhang_list.some(function (zhang_item) {
        return Number(zhang_item.zhang_id) === zhang_state.gameId;
      });
      zhang_updateFavoriteBtn();
    } catch (zhang_err) {
      console.error('[zhang][detail] 查询收藏状态失败：', zhang_err);
    }
  }

  async function zhang_toggleFavorite() {
    if (!zhang_common.zhang_getToken()) {
      if (window.zhang_auth && window.zhang_auth.zhang_requireLogin) {
        window.zhang_auth.zhang_requireLogin(window.location.pathname + window.location.search);
      } else {
        zhang_common.zhang_toast('请先登录后再收藏', 'warn');
      }
      return;
    }

    var zhang_btn = document.getElementById('zhangFavoriteBtn');
    if (zhang_btn) zhang_btn.disabled = true;
    try {
      if (zhang_state.favorited) {
        await zhang_common.zhang_request('/api/favorites/' + zhang_state.gameId, { method: 'DELETE' });
        zhang_state.favorited = false;
        zhang_state.game.zhang_favorite_count = Math.max(0, (zhang_state.game.zhang_favorite_count || 0) - 1);
        zhang_common.zhang_toast('已取消收藏', 'info');
      } else {
        await zhang_common.zhang_request('/api/favorites/' + zhang_state.gameId, { method: 'POST' });
        zhang_state.favorited = true;
        zhang_state.game.zhang_favorite_count = (zhang_state.game.zhang_favorite_count || 0) + 1;
        zhang_common.zhang_toast('收藏成功', 'success');
      }
      zhang_setText('zhangDetailFavCount', String(zhang_state.game.zhang_favorite_count));
      zhang_updateFavoriteBtn();
    } catch (zhang_err) {
      console.error('[zhang][detail] 收藏操作失败：', zhang_err);
    } finally {
      if (zhang_btn) zhang_btn.disabled = false;
    }
  }

  /* ==================== 评论 ==================== */
  function zhang_canDelete(zhang_comment) {
    var zhang_user = zhang_common.zhang_getUser();
    if (!zhang_user) return false;
    return zhang_comment.zhang_username === zhang_user.zhang_username || zhang_user.zhang_role === 'admin';
  }

  function zhang_renderComments() {
    var zhang_list = document.getElementById('zhangCommentList');
    var zhang_count = document.getElementById('zhangCommentCount');
    if (!zhang_list) return;

    if (zhang_count) zhang_count.textContent = '共 ' + zhang_state.comments.length + ' 条';
    zhang_list.innerHTML = '';

    if (!zhang_state.comments.length) {
      zhang_list.innerHTML =
        '<li class="zhang_comment-empty">还没有玩家评论，登录后来说说你的第一手体验吧。</li>';
      return;
    }

    zhang_state.comments.forEach(function (zhang_comment) {
      var zhang_li = document.createElement('li');
      zhang_li.className = 'zhang_comment-item';

      var zhang_name = zhang_comment.zhang_nickname || zhang_comment.zhang_username || '匿名玩家';
      var zhang_initial = String(zhang_name).charAt(0) || '玩';

      zhang_li.innerHTML =
        '<div class="zhang_comment-avatar">' + zhang_common.zhang_escapeHtml(zhang_initial) + '</div>' +
        '<div class="zhang_comment-body">' +
        '<div class="zhang_comment-head">' +
        '<span class="zhang_comment-name">' + zhang_common.zhang_escapeHtml(zhang_name) + '</span>' +
        '<span class="zhang_comment-time">' + zhang_common.zhang_escapeHtml(zhang_common.zhang_formatDate(zhang_comment.zhang_created_at)) + '</span>' +
        (zhang_canDelete(zhang_comment)
          ? '<button class="zhang_comment-delete" type="button" data-zhang-comment-id="' + zhang_comment.zhang_id + '">删除</button>'
          : '') +
        '</div>' +
        '<p class="zhang_comment-text">' + zhang_common.zhang_escapeHtml(zhang_comment.zhang_content) + '</p>' +
        '</div>';

      zhang_list.appendChild(zhang_li);
    });
  }

  function zhang_renderCommentForm() {
    var zhang_box = document.getElementById('zhangCommentFormBox');
    if (!zhang_box) return;

    var zhang_token = zhang_common.zhang_getToken();
    var zhang_user = zhang_common.zhang_getUser();
    if (!zhang_token || !zhang_user) {
      var zhang_redirect = encodeURIComponent(window.location.pathname + window.location.search);
      zhang_box.innerHTML =
        '<div class="zhang_comment-login-tip">' +
        '<span>登录后即可参与评论，与大家分享你的桌游心得。</span>' +
        '<a class="zhang_btn zhang_btn-sm zhang_btn-primary" href="./zhang_login.html?redirect=' + zhang_redirect + '">去登录</a>' +
        '</div>';
      return;
    }

    zhang_box.innerHTML =
      '<form class="zhang_comment-form" id="zhangCommentForm">' +
      '<div class="zhang_field">' +
      '<label for="zhangCommentInput">发表评论</label>' +
      '<textarea class="zhang_textarea" id="zhangCommentInput" maxlength="500" placeholder="说说你的玩法心得、推荐搭配或对局故事…"></textarea>' +
      '</div>' +
      '<div class="zhang_comment-form-row">' +
      '<span class="zhang_comment-counter" id="zhangCommentCounter">0 / 500</span>' +
      '<button class="zhang_btn zhang_btn-primary zhang_btn-sm" type="submit">发表评论</button>' +
      '</div>' +
      '</form>';

    var zhang_input = document.getElementById('zhangCommentInput');
    var zhang_counter = document.getElementById('zhangCommentCounter');
    zhang_input.addEventListener('input', function () {
      zhang_counter.textContent = zhang_input.value.length + ' / 500';
    });

    document.getElementById('zhangCommentForm').addEventListener('submit', async function (zhang_event) {
      zhang_event.preventDefault();
      var zhang_content = zhang_input.value.trim();
      if (!zhang_content) {
        zhang_common.zhang_toast('评论内容不能为空', 'warn');
        return;
      }
      var zhang_submit = zhang_event.target.querySelector('button[type="submit"]');
      if (zhang_submit) zhang_submit.disabled = true;
      try {
        var zhang_comment = await zhang_common.zhang_request('/api/games/' + zhang_state.gameId + '/comments', {
          method: 'POST',
          body: { content: zhang_content }
        });
        zhang_state.comments.unshift(zhang_comment);
        zhang_renderComments();
        zhang_input.value = '';
        zhang_counter.textContent = '0 / 500';
        zhang_common.zhang_toast('评论发表成功', 'success');
      } catch (zhang_err) {
        console.error('[zhang][detail] 发表评论失败：', zhang_err);
      } finally {
        if (zhang_submit) zhang_submit.disabled = false;
      }
    });
  }

  async function zhang_loadComments() {
    var zhang_stateEl = document.getElementById('zhangCommentState');
    var zhang_listEl = document.getElementById('zhangCommentList');
    if (zhang_stateEl) zhang_stateEl.hidden = false;
    if (zhang_listEl) zhang_listEl.innerHTML = '';

    try {
      var zhang_list = await zhang_common.zhang_request('/api/games/' + zhang_state.gameId + '/comments');
      zhang_state.comments = Array.isArray(zhang_list) ? zhang_list : [];
      zhang_renderComments();
      if (zhang_stateEl) zhang_stateEl.hidden = true;
    } catch (zhang_err) {
      console.error('[zhang][detail] 加载评论失败：', zhang_err);
      if (zhang_stateEl) {
        zhang_stateEl.textContent = '评论加载失败：' + zhang_err.message;
        zhang_stateEl.hidden = false;
      }
    }
  }

  async function zhang_deleteComment(zhang_commentId) {
    try {
      await zhang_common.zhang_request('/api/comments/' + zhang_commentId, { method: 'DELETE' });
      zhang_state.comments = zhang_state.comments.filter(function (zhang_comment) {
        return Number(zhang_comment.zhang_id) !== Number(zhang_commentId);
      });
      zhang_renderComments();
      zhang_common.zhang_toast('评论已删除', 'success');
    } catch (zhang_err) {
      console.error('[zhang][detail] 删除评论失败：', zhang_err);
    }
  }

  /* ==================== 相关推荐 ==================== */
  async function zhang_loadRelated() {
    var zhang_grid = document.getElementById('zhangRelatedGrid');
    if (!zhang_grid) return;
    try {
      var zhang_list = await zhang_common.zhang_request('/api/games/' + zhang_state.gameId + '/related');
      zhang_grid.innerHTML = '';
      if (!zhang_list || !zhang_list.length) {
        zhang_grid.innerHTML = '<div class="zhang_related-empty" style="grid-column:1 / -1">暂无相关推荐</div>';
        return;
      }

      zhang_list.slice(0, 3).forEach(function (zhang_game) {
        var zhang_link = document.createElement('a');
        zhang_link.className = 'zhang_game-tile zhang_game-tile--mini';
        zhang_link.href = './zhang_games_detail.html?id=' + encodeURIComponent(zhang_game.zhang_id);
        zhang_link.innerHTML =
          '<div class="zhang_game-tile-cover">' +
          '<img src="' + zhang_common.zhang_escapeHtml(zhang_common.zhang_coverUrl(zhang_game)) + '" alt="' +
          zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '" loading="lazy" />' +
          '<span class="zhang_game-tile-badge">' + zhang_common.zhang_escapeHtml(zhang_game.zhang_category_name || '') + '</span>' +
          '<span class="zhang_game-tile-views">浏览 ' + zhang_common.zhang_formatCount(zhang_game.zhang_views) + '</span>' +
          '</div>' +
          '<div class="zhang_game-tile-body">' +
          '<h3 class="zhang_game-tile-name">' + zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '</h3>' +
          '<p class="zhang_game-tile-en">' + zhang_common.zhang_escapeHtml(zhang_game.zhang_en_name || '') + '</p>' +
          '<div class="zhang_game-tile-foot"><span>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_region || '') + '</span>' +
          '<span class="zhang_game-tile-more">查看 →</span></div>' +
          '</div>';

        var zhang_img = zhang_link.querySelector('img');
        if (zhang_img) {
          zhang_img.addEventListener('error', function () {
            zhang_img.src = 'images/zhang_hero_boardgame.jpg';
          }, { once: true });
        }
        zhang_grid.appendChild(zhang_link);
      });
    } catch (zhang_err) {
      console.error('[zhang][detail] 加载相关推荐失败：', zhang_err);
      zhang_grid.innerHTML = '<div class="zhang_related-empty" style="grid-column:1 / -1">相关推荐加载失败</div>';
    }
  }

  /* ==================== 初始化 ==================== */
  async function zhang_init() {
    zhang_state.gameId = zhang_getId();
    if (!zhang_state.gameId || zhang_state.gameId <= 0) {
      zhang_showState('缺少有效的桌游 id 参数，请从桌游图鉴进入。');
      console.error('[zhang][detail] URL 中缺少有效的 id 参数');
      return;
    }

    try {
      var zhang_game = await zhang_common.zhang_request('/api/games/' + zhang_state.gameId);
      zhang_renderDetail(zhang_game);
      zhang_renderCommentForm();
      zhang_loadComments();
      zhang_loadRelated();
      if (zhang_common.zhang_getToken()) {
        zhang_checkFavorite();
      } else {
        zhang_updateFavoriteBtn();
      }
    } catch (zhang_err) {
      console.error('[zhang][detail] 加载桌游详情失败：', zhang_err);
      zhang_showState('加载失败：' + zhang_err.message);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_common) {
      console.error('[zhang][detail] zhang_common 未加载');
      return;
    }

    var zhang_favBtn = document.getElementById('zhangFavoriteBtn');
    if (zhang_favBtn) zhang_favBtn.addEventListener('click', zhang_toggleFavorite);

    var zhang_commentList = document.getElementById('zhangCommentList');
    if (zhang_commentList) {
      zhang_commentList.addEventListener('click', function (zhang_event) {
        var zhang_btn = zhang_event.target.closest('[data-zhang-comment-id]');
        if (!zhang_btn) return;
        if (window.confirm('确定删除这条评论吗？')) {
          zhang_deleteComment(zhang_btn.getAttribute('data-zhang-comment-id'));
        }
      });
    }

    zhang_init();
  });
})();
