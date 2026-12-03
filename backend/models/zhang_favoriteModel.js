/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据层：桌游收藏（表 zhang_favorite）
 */
const zhang_pool = require('../config/zhang_db');

// 某用户收藏的桌游列表（含分类名与收藏数）
const zhang_findByUser = async (zhang_userId) => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT g.zhang_id, g.zhang_name, g.zhang_en_name, g.zhang_region, g.zhang_players,
            g.zhang_duration, g.zhang_difficulty, g.zhang_year, g.zhang_summary,
            g.zhang_category_id, g.zhang_cover, g.zhang_views, g.zhang_created_at,
            c.zhang_name AS zhang_category_name,
            (SELECT COUNT(*) FROM zhang_favorite f2 WHERE f2.zhang_game_id = g.zhang_id) AS zhang_favorite_count,
            f.zhang_created_at AS zhang_favorited_at
       FROM zhang_favorite f
       JOIN zhang_boardgame g ON f.zhang_game_id = g.zhang_id
       LEFT JOIN zhang_category c ON g.zhang_category_id = c.zhang_id
      WHERE f.zhang_user_id = ?
      ORDER BY f.zhang_created_at DESC, f.zhang_id DESC`,
    [zhang_userId]
  );
  return zhang_rows;
};

// 是否已收藏
const zhang_exists = async (zhang_userId, zhang_gameId) => {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT zhang_id FROM zhang_favorite WHERE zhang_user_id = ? AND zhang_game_id = ?',
    [zhang_userId, zhang_gameId]
  );
  return zhang_rows.length > 0;
};

// 新增收藏（唯一键保证幂等）
const zhang_add = async (zhang_userId, zhang_gameId) => {
  await zhang_pool.query(
    'INSERT IGNORE INTO zhang_favorite (zhang_user_id, zhang_game_id) VALUES (?, ?)',
    [zhang_userId, zhang_gameId]
  );
};

// 取消收藏
const zhang_remove = async (zhang_userId, zhang_gameId) => {
  await zhang_pool.query(
    'DELETE FROM zhang_favorite WHERE zhang_user_id = ? AND zhang_game_id = ?',
    [zhang_userId, zhang_gameId]
  );
};

// 删除某桌游的全部收藏
const zhang_deleteByGame = async (zhang_gameId) => {
  await zhang_pool.query('DELETE FROM zhang_favorite WHERE zhang_game_id = ?', [zhang_gameId]);
};

// 删除某用户的全部收藏
const zhang_deleteByUser = async (zhang_userId) => {
  await zhang_pool.query('DELETE FROM zhang_favorite WHERE zhang_user_id = ?', [zhang_userId]);
};

// 收藏总数（统计接口）
const zhang_countAll = async () => {
  const [zhang_rows] = await zhang_pool.query('SELECT COUNT(*) AS zhang_total FROM zhang_favorite');
  return zhang_rows[0].zhang_total;
};

module.exports = {
  zhang_findByUser,
  zhang_exists,
  zhang_add,
  zhang_remove,
  zhang_deleteByGame,
  zhang_deleteByUser,
  zhang_countAll
};
