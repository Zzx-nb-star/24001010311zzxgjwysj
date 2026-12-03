/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据层：桌游评论（表 zhang_comment）
 */
const zhang_pool = require('../config/zhang_db');

// 某桌游的评论列表（含用户信息）
const zhang_findByGame = async (zhang_gameId) => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT c.zhang_id, c.zhang_content, c.zhang_created_at,
            u.zhang_username, u.zhang_nickname, u.zhang_avatar
       FROM zhang_comment c
       JOIN zhang_user u ON c.zhang_user_id = u.zhang_id
      WHERE c.zhang_game_id = ?
      ORDER BY c.zhang_created_at DESC, c.zhang_id DESC`,
    [zhang_gameId]
  );
  return zhang_rows;
};

// 新增评论并返回带用户信息的评论对象
const zhang_create = async (zhang_gameId, zhang_userId, zhang_content) => {
  const [zhang_result] = await zhang_pool.query(
    `INSERT INTO zhang_comment (zhang_game_id, zhang_user_id, zhang_content)
     VALUES (?, ?, ?)`,
    [zhang_gameId, zhang_userId, zhang_content]
  );
  const [zhang_rows] = await zhang_pool.query(
    `SELECT c.zhang_id, c.zhang_content, c.zhang_created_at,
            u.zhang_username, u.zhang_nickname, u.zhang_avatar
       FROM zhang_comment c
       JOIN zhang_user u ON c.zhang_user_id = u.zhang_id
      WHERE c.zhang_id = ?`,
    [zhang_result.insertId]
  );
  return zhang_rows[0] || null;
};

// 按主键查询原始评论（用于作者校验）
const zhang_findById = async (zhang_id) => {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT * FROM zhang_comment WHERE zhang_id = ?',
    [zhang_id]
  );
  return zhang_rows[0] || null;
};

// 删除评论
const zhang_delete = async (zhang_id) => {
  await zhang_pool.query('DELETE FROM zhang_comment WHERE zhang_id = ?', [zhang_id]);
};

// 删除某桌游的全部评论
const zhang_deleteByGame = async (zhang_gameId) => {
  await zhang_pool.query('DELETE FROM zhang_comment WHERE zhang_game_id = ?', [zhang_gameId]);
};

// 删除某用户的全部评论
const zhang_deleteByUser = async (zhang_userId) => {
  await zhang_pool.query('DELETE FROM zhang_comment WHERE zhang_user_id = ?', [zhang_userId]);
};

// 评论总数（统计接口）
const zhang_countAll = async () => {
  const [zhang_rows] = await zhang_pool.query('SELECT COUNT(*) AS zhang_total FROM zhang_comment');
  return zhang_rows[0].zhang_total;
};

module.exports = {
  zhang_findByGame,
  zhang_create,
  zhang_findById,
  zhang_delete,
  zhang_deleteByGame,
  zhang_deleteByUser,
  zhang_countAll
};
