/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 桌游图鉴：请求 /api/games 渲染列表，服务器数据与错误输出到控制台
 */
(function () {
  'use strict';

  const zhang_grid = document.getElementById('zhang_gamesGrid');
  const zhang_state = document.getElementById('zhang_gamesState');
  const zhang_count = document.getElementById('zhang_gamesCount');

  // 生成单个桌游卡片
  function zhang_createCard(zhang_game, zhang_index) {
    const zhang_link = document.createElement('a');
    zhang_link.className = 'zhang_card zhang_game-card';
    zhang_link.href = './zhang_games_detail.html?id=' + zhang_game.zhang_id;

    const zhang_head = document.createElement('div');
    zhang_head.className = 'zhang_game-head';

    const zhang_indexEl = document.createElement('span');
    zhang_indexEl.className = 'zhang_card-index';
    zhang_indexEl.textContent = String(zhang_index).padStart(2, '0');

    const zhang_regionEl = document.createElement('span');
    zhang_regionEl.className = 'zhang_tag';
    zhang_regionEl.textContent = zhang_game.zhang_region;

    zhang_head.appendChild(zhang_indexEl);
    zhang_head.appendChild(zhang_regionEl);

    const zhang_nameEl = document.createElement('h3');
    zhang_nameEl.className = 'zhang_card-title';
    zhang_nameEl.textContent = zhang_game.zhang_name;

    const zhang_enEl = document.createElement('p');
    zhang_enEl.className = 'zhang_game-en';
    zhang_enEl.textContent = zhang_game.zhang_en_name;

    const zhang_descEl = document.createElement('p');
    zhang_descEl.className = 'zhang_card-desc';
    zhang_descEl.textContent = zhang_game.zhang_summary;

    const zhang_metaEl = document.createElement('ul');
    zhang_metaEl.className = 'zhang_game-meta';
    [zhang_game.zhang_players, zhang_game.zhang_duration, '难度 ' + zhang_game.zhang_difficulty].forEach((zhang_text) => {
      const zhang_item = document.createElement('li');
      zhang_item.textContent = zhang_text;
      zhang_metaEl.appendChild(zhang_item);
    });

    const zhang_moreEl = document.createElement('span');
    zhang_moreEl.className = 'zhang_game-more';
    zhang_moreEl.textContent = '查看详情 →';

    zhang_link.appendChild(zhang_head);
    zhang_link.appendChild(zhang_nameEl);
    zhang_link.appendChild(zhang_enEl);
    zhang_link.appendChild(zhang_descEl);
    zhang_link.appendChild(zhang_metaEl);
    zhang_link.appendChild(zhang_moreEl);

    return zhang_link;
  }

  // 加载桌游列表
  async function zhang_loadGames() {
    try {
      const zhang_response = await fetch('/api/games');
      const zhang_json = await zhang_response.json();
      console.log('[zhang] GET /api/games 返回数据：', zhang_json);

      if (zhang_json.code !== 0) {
        throw new Error(zhang_json.msg || '接口返回失败');
      }

      const zhang_list = zhang_json.data || [];
      zhang_grid.innerHTML = '';
      zhang_list.forEach((zhang_game, zhang_i) => {
        zhang_grid.appendChild(zhang_createCard(zhang_game, zhang_i + 1));
      });

      zhang_count.textContent = zhang_list.length + ' 款';
      zhang_state.hidden = true;
    } catch (zhang_err) {
      console.error('[zhang] 加载桌游列表失败：', zhang_err);
      zhang_state.textContent = '加载失败：' + zhang_err.message;
    }
  }

  zhang_loadGames();
})();
