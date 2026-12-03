/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据层：桌游（表 zhang_boardgame），含分类名与收藏数
 */
const zhang_pool = require('../config/zhang_db');

// 列表字段（不含长篇规则与历史）
const zhang_listFields = `g.zhang_id, g.zhang_name, g.zhang_en_name, g.zhang_region, g.zhang_players,
  g.zhang_duration, g.zhang_difficulty, g.zhang_year, g.zhang_summary,
  g.zhang_category_id, g.zhang_cover, g.zhang_views, g.zhang_created_at,
  c.zhang_name AS zhang_category_name,
  (SELECT COUNT(*) FROM zhang_favorite f WHERE f.zhang_game_id = g.zhang_id) AS zhang_favorite_count`;

// 详情字段（含规则与历史）
const zhang_detailFields = `g.*, c.zhang_name AS zhang_category_name,
  (SELECT COUNT(*) FROM zhang_favorite f WHERE f.zhang_game_id = g.zhang_id) AS zhang_favorite_count`;

// 拼装筛选条件
const zhang_buildWhere = ({ zhang_keyword, zhang_categoryId, zhang_region, zhang_difficulty }) => {
  const zhang_conditions = [];
  const zhang_params = [];
  if (zhang_keyword) {
    zhang_conditions.push(
      '(g.zhang_name LIKE ? OR g.zhang_en_name LIKE ? OR g.zhang_summary LIKE ?)'
    );
    const zhang_like = `%${zhang_keyword}%`;
    zhang_params.push(zhang_like, zhang_like, zhang_like);
  }
  if (zhang_categoryId) {
    zhang_conditions.push('g.zhang_category_id = ?');
    zhang_params.push(zhang_categoryId);
  }
  if (zhang_region) {
    zhang_conditions.push('g.zhang_region = ?');
    zhang_params.push(zhang_region);
  }
  if (zhang_difficulty) {
    zhang_conditions.push('g.zhang_difficulty = ?');
    zhang_params.push(zhang_difficulty);
  }
  return {
    zhang_sql: zhang_conditions.length ? ' WHERE ' + zhang_conditions.join(' AND ') : '',
    zhang_params
  };
};

// 排序规则
const zhang_getOrderBy = (zhang_sort) => {
  if (zhang_sort === 'hot') {
    return ' ORDER BY g.zhang_views DESC, g.zhang_id ASC';
  }
  if (zhang_sort === 'difficulty') {
    return " ORDER BY FIELD(g.zhang_difficulty, '低', '中等', '高') ASC, g.zhang_id ASC";
  }
  if (zhang_sort === 'players') {
    return ' ORDER BY CAST(g.zhang_players AS UNSIGNED) ASC, g.zhang_id ASC';
  }
  return ' ORDER BY g.zhang_id ASC';
};

// 公开列表
const zhang_findList = async ({ zhang_keyword, zhang_categoryId, zhang_region, zhang_difficulty, zhang_sort, zhang_offset, zhang_limit }) => {
  const { zhang_sql, zhang_params } = zhang_buildWhere({ zhang_keyword, zhang_categoryId, zhang_region, zhang_difficulty });
  const [zhang_rows] = await zhang_pool.query(
    `SELECT ${zhang_listFields}
       FROM zhang_boardgame g
       LEFT JOIN zhang_category c ON g.zhang_category_id = c.zhang_id
      ${zhang_sql}${zhang_getOrderBy(zhang_sort)}
      LIMIT ? OFFSET ?`,
    [...zhang_params, zhang_limit, zhang_offset]
  );
  return zhang_rows;
};

// 公开列表总数
const zhang_count = async ({ zhang_keyword, zhang_categoryId, zhang_region, zhang_difficulty }) => {
  const { zhang_sql, zhang_params } = zhang_buildWhere({ zhang_keyword, zhang_categoryId, zhang_region, zhang_difficulty });
  const [zhang_rows] = await zhang_pool.query(
    `SELECT COUNT(*) AS zhang_total
       FROM zhang_boardgame g
       LEFT JOIN zhang_category c ON g.zhang_category_id = c.zhang_id
      ${zhang_sql}`,
    zhang_params
  );
  return zhang_rows[0].zhang_total;
};

// 管理端列表（含全部字段，便于编辑）
const zhang_findAdminList = async (zhang_keyword, zhang_offset, zhang_limit) => {
  const { zhang_sql, zhang_params } = zhang_buildWhere({ zhang_keyword });
  const [zhang_rows] = await zhang_pool.query(
    `SELECT ${zhang_detailFields}
       FROM zhang_boardgame g
       LEFT JOIN zhang_category c ON g.zhang_category_id = c.zhang_id
      ${zhang_sql}
      ORDER BY g.zhang_id ASC
      LIMIT ? OFFSET ?`,
    [...zhang_params, zhang_limit, zhang_offset]
  );
  return zhang_rows;
};

// 按主键查询详情
const zhang_findById = async (zhang_id) => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT ${zhang_detailFields}
       FROM zhang_boardgame g
       LEFT JOIN zhang_category c ON g.zhang_category_id = c.zhang_id
      WHERE g.zhang_id = ?`,
    [zhang_id]
  );
  return zhang_rows[0] || null;
};

// 浏览量 +1
const zhang_incrementViews = async (zhang_id) => {
  await zhang_pool.query(
    'UPDATE zhang_boardgame SET zhang_views = zhang_views + 1 WHERE zhang_id = ?',
    [zhang_id]
  );
};

// 相关推荐：同分类或同流派，排除自身，不足时用浏览量补足
const zhang_findRelated = async (zhang_game, zhang_limit) => {
  const [zhang_sameRows] = await zhang_pool.query(
    `SELECT ${zhang_listFields}
       FROM zhang_boardgame g
       LEFT JOIN zhang_category c ON g.zhang_category_id = c.zhang_id
      WHERE g.zhang_id <> ?
        AND (g.zhang_category_id = ? OR g.zhang_region = ?)
      ORDER BY g.zhang_views DESC
      LIMIT ?`,
    [zhang_game.zhang_id, zhang_game.zhang_category_id, zhang_game.zhang_region, zhang_limit]
  );

  let zhang_list = zhang_sameRows;
  if (zhang_list.length < zhang_limit) {
    const zhang_excludeIds = [zhang_game.zhang_id, ...zhang_list.map((zhang_item) => zhang_item.zhang_id)];
    const zhang_placeholders = zhang_excludeIds.map(() => '?').join(', ');
    const [zhang_fillRows] = await zhang_pool.query(
      `SELECT ${zhang_listFields}
         FROM zhang_boardgame g
         LEFT JOIN zhang_category c ON g.zhang_category_id = c.zhang_id
        WHERE g.zhang_id NOT IN (${zhang_placeholders})
        ORDER BY g.zhang_views DESC
        LIMIT ?`,
      [...zhang_excludeIds, zhang_limit - zhang_list.length]
    );
    zhang_list = zhang_list.concat(zhang_fillRows);
  }
  return zhang_list;
};

// 管理端新增
const zhang_create = async (zhang_data) => {
  const [zhang_result] = await zhang_pool.query(
    `INSERT INTO zhang_boardgame
       (zhang_name, zhang_en_name, zhang_region, zhang_players, zhang_duration,
        zhang_difficulty, zhang_year, zhang_summary, zhang_rules, zhang_history,
        zhang_category_id, zhang_cover)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      zhang_data.zhang_name, zhang_data.zhang_en_name, zhang_data.zhang_region,
      zhang_data.zhang_players, zhang_data.zhang_duration, zhang_data.zhang_difficulty,
      zhang_data.zhang_year, zhang_data.zhang_summary, zhang_data.zhang_rules,
      zhang_data.zhang_history, zhang_data.zhang_category_id, zhang_data.zhang_cover
    ]
  );
  return zhang_findById(zhang_result.insertId);
};

// 管理端修改
const zhang_update = async (zhang_id, zhang_data) => {
  await zhang_pool.query(
    `UPDATE zhang_boardgame
        SET zhang_name = ?, zhang_en_name = ?, zhang_region = ?, zhang_players = ?,
            zhang_duration = ?, zhang_difficulty = ?, zhang_year = ?, zhang_summary = ?,
            zhang_rules = ?, zhang_history = ?, zhang_category_id = ?, zhang_cover = ?
      WHERE zhang_id = ?`,
    [
      zhang_data.zhang_name, zhang_data.zhang_en_name, zhang_data.zhang_region,
      zhang_data.zhang_players, zhang_data.zhang_duration, zhang_data.zhang_difficulty,
      zhang_data.zhang_year, zhang_data.zhang_summary, zhang_data.zhang_rules,
      zhang_data.zhang_history, zhang_data.zhang_category_id, zhang_data.zhang_cover,
      zhang_id
    ]
  );
  return zhang_findById(zhang_id);
};

// 管理端删除桌游，同时清理评论与收藏
const zhang_delete = async (zhang_id) => {
  const zhang_conn = await zhang_pool.getConnection();
  try {
    await zhang_conn.beginTransaction();
    await zhang_conn.query('DELETE FROM zhang_comment WHERE zhang_game_id = ?', [zhang_id]);
    await zhang_conn.query('DELETE FROM zhang_favorite WHERE zhang_game_id = ?', [zhang_id]);
    await zhang_conn.query('DELETE FROM zhang_boardgame WHERE zhang_id = ?', [zhang_id]);
    await zhang_conn.commit();
  } catch (zhang_err) {
    await zhang_conn.rollback();
    throw zhang_err;
  } finally {
    zhang_conn.release();
  }
};

// 统计接口：桌游总数、按流派 / 难度 / 分类分组
const zhang_countAll = async () => {
  const [zhang_rows] = await zhang_pool.query('SELECT COUNT(*) AS zhang_total FROM zhang_boardgame');
  return zhang_rows[0].zhang_total;
};

const zhang_statsByRegion = async () => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT zhang_region AS name, COUNT(*) AS value
       FROM zhang_boardgame
      GROUP BY zhang_region
      ORDER BY value DESC`
  );
  return zhang_rows;
};

const zhang_statsByDifficulty = async () => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT zhang_difficulty AS name, COUNT(*) AS value
       FROM zhang_boardgame
      GROUP BY zhang_difficulty
      ORDER BY value DESC`
  );
  return zhang_rows;
};

const zhang_statsByCategory = async () => {
  const [zhang_rows] = await zhang_pool.query(
    `SELECT c.zhang_name AS name, COUNT(g.zhang_id) AS value
       FROM zhang_category c
       LEFT JOIN zhang_boardgame g ON g.zhang_category_id = c.zhang_id
      GROUP BY c.zhang_id, c.zhang_name
      ORDER BY c.zhang_sort ASC`
  );
  return zhang_rows;
};

module.exports = {
  zhang_findList,
  zhang_count,
  zhang_findAdminList,
  zhang_findById,
  zhang_incrementViews,
  zhang_findRelated,
  zhang_create,
  zhang_update,
  zhang_delete,
  zhang_countAll,
  zhang_statsByRegion,
  zhang_statsByDifficulty,
  zhang_statsByCategory
};
