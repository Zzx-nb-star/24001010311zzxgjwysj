/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台仪表盘：GET /api/admin/stats 统计卡片、ECharts 流派饼图 / 难度柱状图、最近桌游
 */
(function () {
  'use strict';

  var zhang_common = window.zhang_common;
  var zhang_admin = window.zhang_admin;
  var zhang_regionChart = null;
  var zhang_difficultyChart = null;
  var zhang_palette = ['#5ea8ff', '#a78bfa', '#3ddc97', '#ffc857', '#ff6b81', '#7cd6ff'];

  function zhang_el(zhang_id) {
    return document.getElementById(zhang_id);
  }

  function zhang_initCharts() {
    if (!window.echarts) {
      console.error('[zhang][admin-index] echarts 未加载');
      return;
    }
    var zhang_regionEl = zhang_el('zhangAdminRegionChart');
    var zhang_difficultyEl = zhang_el('zhangAdminDifficultyChart');
    if (zhang_regionEl) zhang_regionChart = window.echarts.init(zhang_regionEl, null, { renderer: 'canvas' });
    if (zhang_difficultyEl) zhang_difficultyChart = window.echarts.init(zhang_difficultyEl, null, { renderer: 'canvas' });
    window.addEventListener('resize', function () {
      if (zhang_regionChart) zhang_regionChart.resize();
      if (zhang_difficultyChart) zhang_difficultyChart.resize();
    });
  }

  function zhang_renderCharts(zhang_stats) {
    var zhang_regionStats = (zhang_stats && zhang_stats.regionStats) || [];
    var zhang_difficultyStats = (zhang_stats && zhang_stats.difficultyStats) || [];

    if (zhang_regionChart) {
      zhang_regionChart.setOption({
        color: zhang_palette,
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(9, 14, 28, 0.94)',
          borderColor: 'rgba(140, 170, 230, 0.3)',
          textStyle: { color: '#e8eefc', fontSize: 12 },
          formatter: '{b}：{c} 款（{d}%）'
        },
        legend: {
          bottom: 0,
          icon: 'circle',
          itemWidth: 9,
          itemHeight: 9,
          textStyle: { color: '#9aa8c7', fontSize: 12 }
        },
        series: [
          {
            name: '流派分布',
            type: 'pie',
            radius: ['44%', '68%'],
            center: ['50%', '46%'],
            avoidLabelOverlap: true,
            itemStyle: {
              borderColor: '#0b1120',
              borderWidth: 2,
              borderRadius: 4
            },
            label: {
              color: '#c6d3ea',
              fontSize: 12,
              formatter: '{b} {c}'
            },
            labelLine: { lineStyle: { color: 'rgba(140, 170, 230, 0.45)' } },
            data: zhang_regionStats
          }
        ]
      });
    }

    if (zhang_difficultyChart) {
      zhang_difficultyChart.setOption({
        color: ['#5ea8ff'],
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          backgroundColor: 'rgba(9, 14, 28, 0.94)',
          borderColor: 'rgba(140, 170, 230, 0.3)',
          textStyle: { color: '#e8eefc', fontSize: 12 }
        },
        grid: { left: 44, right: 24, top: 24, bottom: 34 },
        xAxis: {
          type: 'category',
          data: zhang_difficultyStats.map(function (zhang_item) {
            return zhang_item.name || '未标注';
          }),
          axisLine: { lineStyle: { color: 'rgba(140, 170, 230, 0.28)' } },
          axisTick: { show: false },
          axisLabel: { color: '#9aa8c7', fontSize: 12 }
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          axisLabel: { color: '#9aa8c7', fontSize: 12 },
          splitLine: { lineStyle: { color: 'rgba(140, 170, 230, 0.1)' } }
        },
        series: [
          {
            name: '桌游数量',
            type: 'bar',
            barWidth: 44,
            itemStyle: {
              borderRadius: [8, 8, 0, 0],
              color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#7fb0ff' },
                { offset: 1, color: '#5b4bd6' }
              ])
            },
            label: {
              show: true,
              position: 'top',
              color: '#cfe0ff',
              fontSize: 12
            },
            data: zhang_difficultyStats.map(function (zhang_item) {
              return Number(zhang_item.value) || 0;
            })
          }
        ]
      });
    }
  }

  async function zhang_loadStats() {
    try {
      var zhang_stats = await zhang_admin.zhang_request('/api/admin/stats');
      console.log('[zhang][admin-index] 统计数据：', zhang_stats);
      var zhang_games = zhang_el('zhangAdminStatGames');
      var zhang_users = zhang_el('zhangAdminStatUsers');
      var zhang_comments = zhang_el('zhangAdminStatComments');
      var zhang_favorites = zhang_el('zhangAdminStatFavorites');
      if (zhang_games) zhang_games.textContent = zhang_stats.games;
      if (zhang_users) zhang_users.textContent = zhang_stats.users;
      if (zhang_comments) zhang_comments.textContent = zhang_stats.comments;
      if (zhang_favorites) zhang_favorites.textContent = zhang_stats.favorites;
      zhang_renderCharts(zhang_stats);
    } catch (zhang_err) {
      console.error('[zhang][admin-index] 加载统计数据失败：', zhang_err);
    }
  }

  async function zhang_loadRecentGames() {
    var zhang_tbody = zhang_el('zhangAdminRecentGames');
    var zhang_stateEl = zhang_el('zhangAdminRecentState');
    if (zhang_stateEl) zhang_stateEl.hidden = false;

    try {
      var zhang_data = await zhang_admin.zhang_request('/api/admin/games?pageSize=5');
      var zhang_list = (zhang_data && zhang_data.list) || [];
      console.log('[zhang][admin-index] 最近桌游：', zhang_list);
      if (!zhang_tbody) return;
      zhang_tbody.innerHTML = '';

      if (!zhang_list.length) {
        zhang_tbody.innerHTML = '<tr><td class="zhang_admin-empty" colspan="6">还没有桌游数据</td></tr>';
      } else {
        zhang_list.forEach(function (zhang_game) {
          var zhang_tr = document.createElement('tr');
          zhang_tr.innerHTML =
            '<td>' + zhang_game.zhang_id + '</td>' +
            '<td><img class="zhang_admin-thumb" src="' +
            zhang_common.zhang_escapeHtml(zhang_common.zhang_coverUrl(zhang_game)) +
            '" alt="' + zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '" /></td>' +
            '<td class="zhang_admin-cell-name">' + zhang_common.zhang_escapeHtml(zhang_game.zhang_name) + '</td>' +
            '<td>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_category_name || '未分类') + '</td>' +
            '<td>' + zhang_common.zhang_escapeHtml(zhang_game.zhang_region || '--') + '</td>' +
            '<td>' + zhang_common.zhang_formatCount(zhang_game.zhang_views) + '</td>';
          var zhang_img = zhang_tr.querySelector('img');
          if (zhang_img) {
            zhang_img.addEventListener('error', function () {
              zhang_img.src = 'images/zhang_hero_boardgame.jpg';
            }, { once: true });
          }
          zhang_tbody.appendChild(zhang_tr);
        });
      }
      if (zhang_stateEl) zhang_stateEl.hidden = true;
    } catch (zhang_err) {
      console.error('[zhang][admin-index] 加载最近桌游失败：', zhang_err);
      if (zhang_stateEl) {
        zhang_stateEl.textContent = '最近桌游加载失败：' + (zhang_err.message || '未知错误');
        zhang_stateEl.hidden = false;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!zhang_admin || !zhang_admin.zhang_guard()) return;
    zhang_initCharts();
    zhang_loadStats();
    zhang_loadRecentGames();
  });
})();
