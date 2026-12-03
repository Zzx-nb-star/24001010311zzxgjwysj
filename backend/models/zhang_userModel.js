/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据层：用户（表 zhang_user），对外查询不返回密码
 */
const zhang_pool = require('../config/zhang_db');

const zhang_publicFields =
  'zhang_id, zhang_username, zhang_nickname, zhang_avatar, zhang_bio, zhang_role, zhang_created_at';

// 按用户名查询（登录时使用，包含密码）
const zhang_findByUsername = async (zhang_username) => {
  const [zhang_rows] = await zhang_pool.query(
    'SELECT * FROM zhang_user WHERE zhang_username = ?',
    [zhang_username]
  );
  return zhang_rows[0] || null;
};

// 按主键查询（不含密码）
const zhang_findById = async (zhang_id) => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT ${zhang_publicFields} FROM zhang_user WHERE zhang_id = ?`,
    [zhang_id]
  );
  return zhang_rows[0] || null;
};

// 新增用户
const zhang_create = async ({ zhang_username, zhang_password, zhang_nickname }) => {
  const [zhang_result] = await zhang_pool.query(
    `INSERT INTO zhang_user (zhang_username, zhang_password, zhang_nickname)
     VALUES (?, ?, ?)`,
    [zhang_username, zhang_password, zhang_nickname]
  );
  return zhang_result.insertId;
};

// 修改个人资料（昵称、简介）
const zhang_updateProfile = async (zhang_id, { zhang_nickname, zhang_bio }) => {
  await zhang_pool.query(
    'UPDATE zhang_user SET zhang_nickname = ?, zhang_bio = ? WHERE zhang_id = ?',
    [zhang_nickname, zhang_bio, zhang_id]
  );
  return zhang_findById(zhang_id);
};

// 管理端分页查询
const zhang_findPaged = async (zhang_keyword, zhang_offset, zhang_limit) => {
  const zhang_params = [];
  let zhang_where = '';
  if (zhang_keyword) {
    zhang_where = ' WHERE zhang_username LIKE ? OR zhang_nickname LIKE ?';
    zhang_params.push(`%${zhang_keyword}%`, `%${zhang_keyword}%`);
  }
  const [zhang_rows] = await zhang_pool.query(
    `SELECT ${zhang_publicFields} FROM zhang_user${zhang_where}
      ORDER BY zhang_id ASC LIMIT ? OFFSET ?`,
    [...zhang_params, zhang_limit, zhang_offset]
  );
  return zhang_rows;
};

// 统计用户总数（可按关键词）
const zhang_count = async (zhang_keyword) => {
  const zhang_params = [];
  let zhang_where = '';
  if (zhang_keyword) {
    zhang_where = ' WHERE zhang_username LIKE ? OR zhang_nickname LIKE ?';
    zhang_params.push(`%${zhang_keyword}%`, `%${zhang_keyword}%`);
  }
  const [zhang_rows] = await zhang_pool.query(
    `SELECT COUNT(*) AS zhang_total FROM zhang_user${zhang_where}`,
    zhang_params
  );
  return zhang_rows[0].zhang_total;
};

// 管理端修改用户（密码为空时不更新）
const zhang_updateByAdmin = async (zhang_id, { zhang_nickname, zhang_role, zhang_password }) => {
  if (zhang_password) {
    await zhang_pool.query(
      'UPDATE zhang_user SET zhang_nickname = ?, zhang_role = ?, zhang_password = ? WHERE zhang_id = ?',
      [zhang_nickname, zhang_role, zhang_password, zhang_id]
    );
  } else {
    await zhang_pool.query(
      'UPDATE zhang_user SET zhang_nickname = ?, zhang_role = ? WHERE zhang_id = ?',
      [zhang_nickname, zhang_role, zhang_id]
    );
  }
  return zhang_findById(zhang_id);
};

// 删除用户
const zhang_delete = async (zhang_id) => {
  await zhang_pool.query('DELETE FROM zhang_user WHERE zhang_id = ?', [zhang_id]);
};

// 管理员数量（用于禁止删除最后一个管理员）
const zhang_countAdmins = async () => {
  const [zhang_rows] = await zhang_pool.query(
    "SELECT COUNT(*) AS zhang_total FROM zhang_user WHERE zhang_role = 'admin'"
  );
  return zhang_rows[0].zhang_total;
};

// 用户总数（统计接口）
const zhang_countAll = async () => {
  const [zhang_rows] = await zhang_pool.query('SELECT COUNT(*) AS zhang_total FROM zhang_user');
  return zhang_rows[0].zhang_total;
};

module.exports = {
  zhang_findByUsername,
  zhang_findById,
  zhang_create,
  zhang_updateProfile,
  zhang_findPaged,
  zhang_count,
  zhang_updateByAdmin,
  zhang_delete,
  zhang_countAdmins,
  zhang_countAll
};
