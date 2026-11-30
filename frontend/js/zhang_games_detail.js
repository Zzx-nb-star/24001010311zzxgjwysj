/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 桌游详情：根据 URL 参数 id 请求 /api/games/:id，服务器数据与错误输出到控制台
 */
(function () {
  'use strict';

  const zhang_state = document.getElementById('zhang_detailState');
  const zhang_detail = document.getElementById('zhangDetail');

  // 读取 URL 中的 id
  function zhang_getIdFromUrl() {
    return new URLSearchParams(window.location.search).get('id');
  }

  // 渲染详情内容
  function zhang_renderDetail(zhang_game) {
    document.title = zhang_game.zhang_name + ' · 经典桌游介绍';

    document.getElementById('zhangDetailRegion').textContent = zhang_game.zhang_region + '经典';
    document.getElementById('zhangDetailName').textContent = zhang_game.zhang_name;
    document.getElementById('zhangDetailEn').textContent = zhang_game.zhang_en_name || '';
    document.getElementById('zhangDetailSummary').textContent = zhang_game.zhang_summary;
    document.getElementById('zhangDetailRules').textContent = zhang_game.zhang_rules;
    document.getElementById('zhangDetailHistory').textContent = zhang_game.zhang_history;

    const zhang_meta = document.getElementById('zhangDetailMeta');
    zhang_meta.innerHTML = '';
    const zhang_metaList = [
      { zhang_label: '流派', zhang_value: zhang_game.zhang_region },
      { zhang_label: '人数', zhang_value: zhang_game.zhang_players },
      { zhang_label: '时长', zhang_value: zhang_game.zhang_duration },
      { zhang_label: '难度', zhang_value: zhang_game.zhang_difficulty },
      { zhang_label: '年代', zhang_value: zhang_game.zhang_year }
    ];

    zhang_metaList.forEach((zhang_item) => {
      const zhang_li = document.createElement('li');
      zhang_li.className = 'zhang_meta-item';

      const zhang_label = document.createElement('span');
      zhang_label.className = 'zhang_meta-label';
      zhang_label.textContent = zhang_item.zhang_label;

      const zhang_value = document.createElement('strong');
      zhang_value.className = 'zhang_meta-value';
      zhang_value.textContent = zhang_item.zhang_value;

      zhang_li.appendChild(zhang_label);
      zhang_li.appendChild(zhang_value);
      zhang_meta.appendChild(zhang_li);
    });

    zhang_state.hidden = true;
    zhang_detail.hidden = false;
  }

  // 加载详情
  async function zhang_loadDetail() {
    const zhang_id = zhang_getIdFromUrl();
    if (!zhang_id) {
      zhang_state.textContent = '缺少桌游 id 参数，请从列表页进入。';
      console.error('[zhang] 详情页缺少 id 参数');
      return;
    }

    try {
      const zhang_response = await fetch('/api/games/' + encodeURIComponent(zhang_id));
      const zhang_json = await zhang_response.json();
      console.log('[zhang] GET /api/games/' + zhang_id + ' 返回数据：', zhang_json);

      if (zhang_json.code !== 0 || !zhang_json.data) {
        throw new Error(zhang_json.msg || '接口返回失败');
      }

      zhang_renderDetail(zhang_json.data);
    } catch (zhang_err) {
      console.error('[zhang] 加载桌游详情失败：', zhang_err);
      zhang_state.textContent = '加载失败：' + zhang_err.message;
    }
  }

  zhang_loadDetail();
})();
