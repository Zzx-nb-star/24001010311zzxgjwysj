/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据层：桌游介绍（表 zhang_boardgame）
 */
const zhang_pool = require('../config/zhang_db');

// 查询桌游列表（不含长文本字段）
const zhang_findAll = async () => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT zhang_id, zhang_name, zhang_en_name, zhang_region, zhang_players,
            zhang_duration, zhang_difficulty, zhang_year, zhang_summary
       FROM zhang_boardgame
      ORDER BY zhang_id ASC`
  );
  return zhang_rows;
};

// 按主键查询桌游详情
const zhang_findById = async (zhang_id) => {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT * FROM zhang_boardgame WHERE zhang_id = ?',
    [zhang_id]
  );
  return zhang_rows[0] || null;
};

module.exports = { zhang_findAll, zhang_findById };
