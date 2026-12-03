/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 个人中心：登录守卫、资料展示与编辑、我的收藏、我的评论、退出登录
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;
  var zhang_state = {
    user: null,
    favorites: [],
    comments: []
  };

  function zhang_el(zhang_id) {
    return document.getElementById(zhang_id);
  }

  function zhang_redirectLogin() {
    console.log('[zhang][profile] 未登录或登录已失效，跳转登录页');
    window.location.replace('./zhang_login.html?redirect=' + encodeURIComponent('zhang_profile.html'));
  }

  function zhang_setText(zhang_id, zhang_text) {
    var zhang_target = zhang_el(zhang_id);
    if (zhang_target) zhang_target.textContent = zhang_text;
  }

  function zhang_showFormError(zhang_msg) {
    var zhang_errorEl = zhang_el('zhangProfileFormError');
    if (!zhang_errorEl) return;
    zhang_errorEl.textContent = zhang_msg || '';
    zhang_errorEl.classList.toggle('zhang_is-show', !!zhang_msg);
    if (zhang_msg) console.error('[zhang][profile] ' + zhang_msg);
  }

  function zhang_updateBioCounter() {
    var zhang_bio = zhang_el('zhangProfileInputBio');
    var zhang_counter = zhang_el('zhangProfileBioCounter');
    if (zhang_bio && zhang_counter) zhang_counter.textContent = zhang_bio.value.length + ' / 255';
  }

  /* ==================== 用户信息 ==================== */
  function zhang_renderUser(zhang_user) {
    if (!zhang_user) return;
    zhang_state.user = zhang_user;

    var zhang_name = zhang_user.zhang_nickname || zhang_user.zhang_username || '玩家';
    var zhang_initial = String(zhang_name).charAt(0) || '玩';
    var zhang_isAdmin = zhang_user.zhang_role === 'admin';

    zhang_setText('zhangProfileAvatar', zhang_initial);
    zhang_setText('zhangProfileName', zhang_name);
    zhang_setText('zhangProfileUsername', '@' + (zhang_user.zhang_username || ''));
    zhang_setText('zhangProfileBio', zhang_user.zhang_bio || '还没有填写个人简介，来介绍一下自己吧。');
    zhang_setText('zhangProfileCreated', zhang_common.zhang_formatDate(zhang_user.zhang_created_at) || '--');
    zhang_setText('zhangProfileRoleText', zhang_isAdmin ? '管理员' : '普通用户');

    var zhang_roleEl = zhang_el('zhangProfileRole');
    if (zhang_roleEl) {
      zhang_roleEl.textContent = zhang_isAdmin ? '管理员' : '普通用户';
      zhang_roleEl.classList.toggle('zhang_is-admin', zhang_isAdmin);
    }

    var zhang_nicknameInput = zhang_el('zhangProfileInputNickname');
    if (zhang_nicknameInput) zhang_nicknameInput.value = zhang_user.zhang_nickname || '';
    var zhang_bioInput = zhang_el('zhangProfileInputBio');
    if (zhang_bioInput) zhang_bioInput.value = zhang_user.zhang_bio || '';
    zhang_updateBioCounter();

    zhang_setText('zhangProfileStatus', '已登录 · ' + (zhang_isAdmin ? '管理员' : '普通用户'));
    document.title = zhang_name + ' 的个人中心 · 经典桌游介绍';
  }

  async function zhang_saveProfile(zhang_event) {
    zhang_event.preventDefault();
    zhang_showFormError('');

    var zhang_nickname = zhang_el('zhangProfileInputNickname').value.trim();
    var zhang_bio = zhang_el('zhangProfileInputBio').value.trim();
    if (!zhang_nickname) {
      zhang_showFormError('昵称不能为空');
      return;
    }
    if (zhang_nickname.length > 30) {
      zhang_showFormError('昵称长度不能超过 30 位');
      return;
    }
    if (zhang_bio.length > 255) {
      zhang_showFormError('个人简介不能超过 255 字');
      return;
    }

    var zhang_saveBtn = zhang_el('zhangProfileSave');
    if (zhang_saveBtn) zhang_saveBtn.disabled = true;

    try {
      var zhang_user = await zhang_common.zhang_request('/api/auth/me', {
        method: 'PUT',
        body: { nickname: zhang_nickname, bio: zhang_bio },
        zhangSilent: true
      });
      zhang_common.zhang_setToken(zhang_common.zhang_getToken(), zhang_user);
      zhang_renderUser(zhang_user);
      zhang_common.zhang_navInit();
      zhang_common.zhang_toast('资料更新成功', 'success');
      console.log('[zhang][profile] 资料更新成功：', zhang_user);
    } catch (zhang_err) {
      console.error('[zhang][profile] 更新资料失败：', zhang_err);
      if (Number(zhang_err.status) === 401 || Number(zhang_err.code) === 401) {
        zhang_common.zhang_clearAuth();
        zhang_redirectLogin();
        return;
      }
      zhang_showFormError(zhang_err.message || '资料更新失败，请稍后重试');
    } finally {
      if (zhang_saveBtn) zhang_saveBtn.disabled = false;
    }
  }

  /* ==================== 我的收藏 ==================== */
  function zhang_renderFavorites() {
    var zhang_grid = zhang_el('zhangProfileFavGrid');
    if (!zhang_grid) return;

    zhang_setText('zhangProfileFavCount', '共 ' + zhang_state.favorites.length + ' 款');
    zhang_grid.innerHTML = '';

    if (!zhang_state.favorites.length) {
      zhang_grid.innerHTML =
        '<div class="zhang_empty" style="grid-column:1 / -1">' +
        '<span class="zhang_empty-icon"><i class="zhang_icon icon-zhuoyou2"></i></span>' +
        '<p class="zhang_empty-title">还没有收藏任何桌游</p>' +
        '<p>去<a href="./zhang_games.html" style="color:#8fb6ff;text-decoration:none;">桌游图鉴</a>逛逛，把喜欢的桌游加入收藏吧。</p>' +
        '</div>';
      return;
    }

    zhang_state.favorites.forEach(function (zhang_game) {
      var zhang_card = document.createElement('article');
      zhang_card.className = 'zhang_fav-card';
      zhang_card.innerHTML =
        '<a class="zhang_fav-cover" href="./zhang_games_detail.html?id=' + encodeURIComponent(zhang_game.zhang_id) + '">' +
        '<img src="' + zhang_common.zhang_escapeHtml(zhang_common.zhang_coverUrl(zhang_game)) + '" alt="' +
        zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '" loading="lazy" />' +
        '</a>' +
        '<div class="zhang_fav-body">' +
        '<a class="zhang_fav-name" href="./zhang_games_detail.html?id=' + encodeURIComponent(zhang_game.zhang_id) + '">' +
        zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '</a>' +
        '<p class="zhang_fav-sub">' +
        zhang_common.zhang_escapeHtml(zhang_game.zhang_category_name || '未分类') + ' · ' +
        zhang_common.zhang_escapeHtml(zhang_game.zhang_region || '') + '</p>' +
        '<ul class="zhang_fav-meta">' +
        '<li>难度 ' + zhang_common.zhang_escapeHtml(zhang_game.zhang_difficulty || '--') + '</li>' +
        '<li>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_duration || '时长未知') + '</li>' +
        '</ul>' +
        '<div class="zhang_fav-foot">' +
        '<span class="zhang_fav-views">浏览 ' + zhang_common.zhang_formatCount(zhang_game.zhang_views) + '</span>' +
        '<button class="zhang_btn zhang_btn-danger" type="button" data-zhang-fav-id="' + zhang_game.zhang_id +
        '" data-zhang-fav-name="' + zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '">取消收藏</button>' +
        '</div>' +
        '</div>';

      var zhang_img = zhang_card.querySelector('img');
      if (zhang_img) {
        zhang_img.addEventListener('error', function () {
          zhang_img.src = 'images/zhang_hero_boardgame.jpg';
        }, { once: true });
      }
      zhang_grid.appendChild(zhang_card);
    });
  }

  async function zhang_loadFavorites() {
    var zhang_stateEl = zhang_el('zhangProfileFavState');
    var zhang_grid = zhang_el('zhangProfileFavGrid');
    if (zhang_stateEl) {
      zhang_stateEl.textContent = '正在加载收藏…';
      zhang_stateEl.hidden = false;
    }
    if (zhang_grid) zhang_grid.innerHTML = '';

    try {
      var zhang_list = await zhang_common.zhang_request('/api/favorites', { zhangSilent: true });
      zhang_state.favorites = Array.isArray(zhang_list) ? zhang_list : [];
      console.log('[zhang][profile] 收藏列表：', zhang_state.favorites);
      zhang_renderFavorites();
      if (zhang_stateEl) zhang_stateEl.hidden = true;
    } catch (zhang_err) {
      console.error('[zhang][profile] 加载收藏失败：', zhang_err);
      if (Number(zhang_err.status) === 401 || Number(zhang_err.code) === 401) {
        zhang_common.zhang_clearAuth();
        zhang_redirectLogin();
        return;
      }
      if (zhang_stateEl) {
        zhang_stateEl.textContent = '收藏加载失败：' + (zhang_err.message || '未知错误');
        zhang_stateEl.hidden = false;
      }
    }
  }

  async function zhang_removeFavorite(zhang_gameId, zhang_gameName) {
    if (!window.confirm('确定取消收藏《' + zhang_gameName + '》吗？')) return;
    try {
      await zhang_common.zhang_request('/api/favorites/' + zhang_gameId, { method: 'DELETE', zhangSilent: true });
      zhang_state.favorites = zhang_state.favorites.filter(function (zhang_item) {
        return Number(zhang_item.zhang_id) !== Number(zhang_gameId);
      });
      zhang_renderFavorites();
      zhang_common.zhang_toast('已取消收藏', 'success');
      console.log('[zhang][profile] 取消收藏成功，gameId=' + zhang_gameId);
    } catch (zhang_err) {
      console.error('[zhang][profile] 取消收藏失败：', zhang_err);
      if (Number(zhang_err.status) === 401 || Number(zhang_err.code) === 401) {
        zhang_common.zhang_clearAuth();
        zhang_redirectLogin();
        return;
      }
      zhang_common.zhang_toast(zhang_err.message || '取消收藏失败', 'error');
    }
  }

  /* ==================== 我的评论 ==================== */
  function zhang_renderMyComments() {
    var zhang_listEl = zhang_el('zhangProfileCommentList');
    if (!zhang_listEl) return;

    zhang_setText('zhangProfileCommentCount', '共 ' + zhang_state.comments.length + ' 条');
    zhang_listEl.innerHTML = '';

    if (!zhang_state.comments.length) {
      zhang_listEl.innerHTML =
        '<li class="zhang_empty" style="list-style:none">' +
        '<span class="zhang_empty-icon"><i class="zhang_icon icon-qipan"></i></span>' +
        '<p class="zhang_empty-title">还没有发表过评论</p>' +
        '<p>打开任意桌游详情页，在评论区分享你的玩法心得吧。</p>' +
        '</li>';
      return;
    }

    zhang_state.comments.forEach(function (zhang_item) {
      var zhang_comment = zhang_item.zhang_comment;
      var zhang_game = zhang_item.zhang_game;
      var zhang_li = document.createElement('li');
      zhang_li.className = 'zhang_mycomment-item';
      zhang_li.innerHTML =
        '<div class="zhang_mycomment-head">' +
        '<a href="./zhang_games_detail.html?id=' + encodeURIComponent(zhang_game.zhang_id) + '">' +
        zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '</a>' +
        '<span>' + zhang_common.zhang_escapeHtml(zhang_common.zhang_formatDate(zhang_comment.zhang_created_at)) + '</span>' +
        '</div>' +
        '<p>' + zhang_common.zhang_escapeHtml(zhang_comment.zhang_content) + '</p>';
      zhang_listEl.appendChild(zhang_li);
    });
  }

  async function zhang_loadMyComments() {
    var zhang_stateEl = zhang_el('zhangProfileCommentState');
    var zhang_listEl = zhang_el('zhangProfileCommentList');
    var zhang_username = (zhang_state.user && zhang_state.user.zhang_username) || '';

    if (zhang_stateEl) {
      zhang_stateEl.textContent = '正在加载评论…';
      zhang_stateEl.hidden = false;
    }
    if (zhang_listEl) zhang_listEl.innerHTML = '';

    try {
      var zhang_gamesData = await zhang_common.zhang_request('/api/games?pageSize=30', { zhangSilent: true });
      var zhang_games = (zhang_gamesData && zhang_gamesData.list) || [];
      console.log('[zhang][profile] 用于筛选评论的桌游数量：' + zhang_games.length);

      var zhang_tasks = zhang_games.map(function (zhang_game) {
        return zhang_common
          .zhang_request('/api/games/' + zhang_game.zhang_id + '/comments', { zhangSilent: true })
          .then(function (zhang_comments) {
            if (!Array.isArray(zhang_comments)) return [];
            return zhang_comments
              .filter(function (zhang_comment) {
                return zhang_comment.zhang_username === zhang_username;
              })
              .map(function (zhang_comment) {
                return { zhang_game: zhang_game, zhang_comment: zhang_comment };
              });
          })
          .catch(function (zhang_err) {
            console.error('[zhang][profile] 加载桌游 ' + zhang_game.zhang_id + ' 评论失败：', zhang_err);
            return [];
          });
      });

      var zhang_results = await Promise.all(zhang_tasks);
      var zhang_flat = [];
      zhang_results.forEach(function (zhang_group) {
        zhang_flat = zhang_flat.concat(zhang_group);
      });
      zhang_flat.sort(function (zhang_a, zhang_b) {
        return new Date(zhang_b.zhang_comment.zhang_created_at) - new Date(zhang_a.zhang_comment.zhang_created_at);
      });

      zhang_state.comments = zhang_flat;
      console.log('[zhang][profile] 我的评论：', zhang_flat);
      zhang_renderMyComments();
      if (zhang_stateEl) zhang_stateEl.hidden = true;
    } catch (zhang_err) {
      console.error('[zhang][profile] 加载我的评论失败：', zhang_err);
      if (zhang_stateEl) {
        zhang_stateEl.textContent = '评论加载失败：' + (zhang_err.message || '未知错误');
        zhang_stateEl.hidden = false;
      }
    }
  }

  /* ==================== 初始化 ==================== */
  document.addEventListener('DOMContentLoaded', async function () {
    if (!zhang_common) {
      console.error('[zhang][profile] zhang_common 未加载');
      return;
    }

    if (!zhang_common.zhang_getToken()) {
      zhang_redirectLogin();
      return;
    }

    var zhang_logoutBtn = zhang_el('zhangProfileLogout');
    if (zhang_logoutBtn) {
      zhang_logoutBtn.addEventListener('click', function () {
        zhang_common.zhang_clearAuth();
        zhang_common.zhang_toast('已退出登录', 'info');
        window.setTimeout(function () {
          window.location.replace('./index.html');
        }, 300);
      });
    }

    var zhang_form = zhang_el('zhangProfileForm');
    if (zhang_form) zhang_form.addEventListener('submit', zhang_saveProfile);

    var zhang_bioInput = zhang_el('zhangProfileInputBio');
    if (zhang_bioInput) zhang_bioInput.addEventListener('input', zhang_updateBioCounter);

    var zhang_favGrid = zhang_el('zhangProfileFavGrid');
    if (zhang_favGrid) {
      zhang_favGrid.addEventListener('click', function (zhang_event) {
        var zhang_btn = zhang_event.target.closest('[data-zhang-fav-id]');
        if (!zhang_btn) return;
        var zhang_gameId = Number(zhang_btn.getAttribute('data-zhang-fav-id'));
        var zhang_gameName = zhang_btn.getAttribute('data-zhang-fav-name') || '该桌游';
        zhang_removeFavorite(zhang_gameId, zhang_gameName);
      });
    }

    try {
      var zhang_me = await zhang_common.zhang_request('/api/auth/me', { zhangSilent: true });
      console.log('[zhang][profile] 当前用户：', zhang_me);
      zhang_renderUser(zhang_me);
      zhang_common.zhang_navInit();
      zhang_loadFavorites();
      zhang_loadMyComments();
    } catch (zhang_err) {
      console.error('[zhang][profile] 获取当前用户失败：', zhang_err);
      if (Number(zhang_err.status) === 401 || Number(zhang_err.code) === 401) {
        zhang_common.zhang_clearAuth();
        zhang_redirectLogin();
        return;
      }
      zhang_setText('zhangProfileStatus', '账号信息加载失败：' + (zhang_err.message || '未知错误'));
    }
  });
})();
