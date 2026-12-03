/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据层：桌游分类（表 zhang_category）
 */
const zhang_pool = require('../config/zhang_db');

// 公开分类列表：附带每个分类下的桌游数量，按 sort 升序
const zhang_findAllWithCount = async () => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT c.zhang_id, c.zhang_name, c.zhang_en_name, c.zhang_desc, c.zhang_sort,
            (SELECT COUNT(*) FROM zhang_boardgame g WHERE g.zhang_category_id = c.zhang_id) AS zhang_game_count
       FROM zhang_category c
      ORDER BY c.zhang_sort ASC, c.zhang_id ASC`
  );
  return zhang_rows;
};

// 管理端分页查询（含桌游数量）
const zhang_findPaged = async (zhang_keyword, zhang_offset, zhang_limit) => {
  const zhang_params = [];
  let zhang_where = '';
  if (zhang_keyword) {
    zhang_where = ' WHERE c.zhang_name LIKE ? OR c.zhang_en_name LIKE ?';
    zhang_params.push(`%${zhang_keyword}%`, `%${zhang_keyword}%`);
  }
  const [zhang_rows] = await zhang_pool.query(
    `SELECT c.zhang_id, c.zhang_name, c.zhang_en_name, c.zhang_desc, c.zhang_sort, c.zhang_created_at,
            (SELECT COUNT(*) FROM zhang_boardgame g WHERE g.zhang_category_id = c.zhang_id) AS zhang_game_count
       FROM zhang_category c${zhang_where}
      ORDER BY c.zhang_sort ASC, c.zhang_id ASC
      LIMIT ? OFFSET ?`,
    [...zhang_params, zhang_limit, zhang_offset]
  );
  return zhang_rows;
};

// 分类总数（可按关键词）
const zhang_count = async (zhang_keyword) => {
  const zhang_params = [];
  let zhang_where = '';
  if (zhang_keyword) {
    zhang_where = ' WHERE zhang_name LIKE ? OR zhang_en_name LIKE ?';
    zhang_params.push(`%${zhang_keyword}%`, `%${zhang_keyword}%`);
  }
  const [zhang_rows] = await zhang_pool.query(
    `SELECT COUNT(*) AS zhang_total FROM zhang_category${zhang_where}`,
    zhang_params
  );
  return zhang_rows[0].zhang_total;
};

// 按主键查询
const zhang_findById = async (zhang_id) => {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT * FROM zhang_category WHERE zhang_id = ?',
    [zhang_id]
  );
  return zhang_rows[0] || null;
};

// 新增分类
const zhang_create = async ({ zhang_name, zhang_en_name, zhang_desc, zhang_sort }) => {
  const [zhang_result] = await zhang_pool.query(
    `INSERT INTO zhang_category (zhang_name, zhang_en_name, zhang_desc, zhang_sort)
     VALUES (?, ?, ?, ?)`,
    [zhang_name, zhang_en_name, zhang_desc, zhang_sort]
  );
  return zhang_result.insertId;
};

// 修改分类
const zhang_update = async (zhang_id, { zhang_name, zhang_en_name, zhang_desc, zhang_sort }) => {
  await zhang_pool.query(
    `UPDATE zhang_category
        SET zhang_name = ?, zhang_en_name = ?, zhang_desc = ?, zhang_sort = ?
      WHERE zhang_id = ?`,
    [zhang_name, zhang_en_name, zhang_desc, zhang_sort, zhang_id]
  );
  return zhang_findById(zhang_id);
};

// 删除分类
const zhang_delete = async (zhang_id) => {
  await zhang_pool.query('DELETE FROM zhang_category WHERE zhang_id = ?', [zhang_id]);
};

// 统计分类下的桌游数量
const zhang_countGames = async (zhang_id) => {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT COUNT(*) AS zhang_total FROM zhang_boardgame WHERE zhang_category_id = ?',
    [zhang_id]
  );
  return zhang_rows[0].zhang_total;
};

module.exports = {
  zhang_findAllWithCount,
  zhang_findPaged,
  zhang_count,
  zhang_findById,
  zhang_create,
  zhang_update,
  zhang_delete,
  zhang_countGames
};
