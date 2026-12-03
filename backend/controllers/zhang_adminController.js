/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：管理端统计、桌游 / 分类 / 用户管理
 */
const zhang_crypto = require('crypto');
const zhang_boardgameModel = require('../models/zhang_boardgameModel');
const zhang_categoryModel = require('../models/zhang_categoryModel');
const zhang_userModel = require('../models/zhang_userModel');
const zhang_commentModel = require('../models/zhang_commentModel');
const zhang_favoriteModel = require('../models/zhang_favoriteModel');

// 解析分页参数
const zhang_parsePage = (zhang_query) => {
  let zhang_page = parseInt(zhang_query.page, 10);
  let zhang_pageSize = parseInt(zhang_query.pageSize, 10);
  if (!Number.isInteger(zhang_page) || zhang_page < 1) zhang_page = 1;
  if (!Number.isInteger(zhang_pageSize) || zhang_pageSize < 1) zhang_pageSize = 8;
  if (zhang_pageSize > 30) zhang_pageSize = 30;
  return { zhang_page, zhang_pageSize, zhang_offset: (zhang_page - 1) * zhang_pageSize };
};

// 将请求体映射为数据库字段
const zhang_mapGameBody = (zhang_body = {}) => {
  const zhang_categoryId = parseInt(zhang_body.category_id, 10);
  return {
    zhang_name: String(zhang_body.name || '').trim(),
    zhang_en_name: String(zhang_body.en_name || '').trim(),
    zhang_region: String(zhang_body.region || '').trim(),
    zhang_players: String(zhang_body.players || '').trim(),
    zhang_duration: String(zhang_body.duration || '').trim(),
    zhang_difficulty: String(zhang_body.difficulty || '').trim(),
    zhang_year: String(zhang_body.year || '').trim(),
    zhang_summary: String(zhang_body.summary || '').trim(),
    zhang_rules: String(zhang_body.rules || '').trim(),
    zhang_history: String(zhang_body.history || '').trim(),
    zhang_category_id: Number.isInteger(zhang_categoryId) && zhang_categoryId > 0 ? zhang_categoryId : null,
    zhang_cover: String(zhang_body.cover || '').trim()
  };
};

// 校验桌游必填字段，返回错误提示或空字符串
const zhang_validateGame = (zhang_game) => {
  const zhang_required = [
    ['zhang_name', '桌游名称'],
    ['zhang_region', '流派'],
    ['zhang_players', '建议人数'],
    ['zhang_duration', '单局时长'],
    ['zhang_difficulty', '难度'],
    ['zhang_summary', '一句话简介'],
    ['zhang_rules', '玩法规则'],
    ['zhang_history', '历史与趣闻']
  ];
  for (const [zhang_key, zhang_label] of zhang_required) {
    if (!zhang_game[zhang_key]) return `${zhang_label}不能为空`;
  }
  return '';
};

// GET /api/admin/stats
const zhang_getStats = async (zhang_req, zhang_res) => {
  try {
    const [zhang_games, zhang_users, zhang_comments, zhang_favorites, zhang_regionStats, zhang_difficultyStats, zhang_categoryStats] = await Promise.all([
      zhang_boardgameModel.zhang_countAll(),
      zhang_userModel.zhang_countAll(),
      zhang_commentModel.zhang_countAll(),
      zhang_favoriteModel.zhang_countAll(),
      zhang_boardgameModel.zhang_statsByRegion(),
      zhang_boardgameModel.zhang_statsByDifficulty(),
      zhang_boardgameModel.zhang_statsByCategory()
    ]);
    zhang_res.json({
      code: 0,
      msg: '获取统计数据成功',
      data: {
        games: zhang_games,
        users: zhang_users,
        comments: zhang_comments,
        favorites: zhang_favorites,
        regionStats: zhang_regionStats,
        difficultyStats: zhang_difficultyStats,
        categoryStats: zhang_categoryStats
      }
    });
  } catch (zhang_err) {
    console.error('[zhang] 获取统计数据失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取统计数据失败', data: null });
  }
};

// GET /api/admin/games
const zhang_getGames = async (zhang_req, zhang_res) => {
  const { zhang_page, zhang_pageSize, zhang_offset } = zhang_parsePage(zhang_req.query || {});
  const zhang_keyword = String((zhang_req.query && zhang_req.query.keyword) || '').trim();
  try {
    const [zhang_list, zhang_total] = await Promise.all([
      zhang_boardgameModel.zhang_findAdminList(zhang_keyword, zhang_offset, zhang_pageSize),
      zhang_boardgameModel.zhang_count({ zhang_keyword })
    ]);
    zhang_res.json({
      code: 0,
      msg: '获取桌游列表成功',
      data: { list: zhang_list, total: zhang_total, page: zhang_page, pageSize: zhang_pageSize }
    });
  } catch (zhang_err) {
    console.error('[zhang] 管理端获取桌游列表失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取桌游列表失败', data: null });
  }
};

// POST /api/admin/games
const zhang_createGame = async (zhang_req, zhang_res) => {
  const zhang_game = zhang_mapGameBody(zhang_req.body);
  const zhang_error = zhang_validateGame(zhang_game);
  if (zhang_error) {
    zhang_res.status(400).json({ code: 400, msg: zhang_error, data: null });
    return;
  }

  try {
    if (zhang_game.zhang_category_id) {
      const zhang_category = await zhang_categoryModel.zhang_findById(zhang_game.zhang_category_id);
      if (!zhang_category) {
        zhang_res.status(400).json({ code: 400, msg: '分类不存在', data: null });
        return;
      }
    }
    const zhang_created = await zhang_boardgameModel.zhang_create(zhang_game);
    zhang_res.json({ code: 0, msg: '桌游创建成功', data: zhang_created });
  } catch (zhang_err) {
    console.error('[zhang] 创建桌游失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '创建桌游失败，请稍后重试', data: null });
  }
};

// PUT /api/admin/games/:id
const zhang_updateGame = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '桌游 ID 不合法', data: null });
    return;
  }

  const zhang_game = zhang_mapGameBody(zhang_req.body);
  const zhang_error = zhang_validateGame(zhang_game);
  if (zhang_error) {
    zhang_res.status(400).json({ code: 400, msg: zhang_error, data: null });
    return;
  }

  try {
    const zhang_exist = await zhang_boardgameModel.zhang_findById(zhang_id);
    if (!zhang_exist) {
      zhang_res.status(404).json({ code: 404, msg: '桌游不存在', data: null });
      return;
    }
    if (zhang_game.zhang_category_id) {
      const zhang_category = await zhang_categoryModel.zhang_findById(zhang_game.zhang_category_id);
      if (!zhang_category) {
        zhang_res.status(400).json({ code: 400, msg: '分类不存在', data: null });
        return;
      }
    }
    const zhang_updated = await zhang_boardgameModel.zhang_update(zhang_id, zhang_game);
    zhang_res.json({ code: 0, msg: '桌游更新成功', data: zhang_updated });
  } catch (zhang_err) {
    console.error('[zhang] 更新桌游失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '更新桌游失败，请稍后重试', data: null });
  }
};

// DELETE /api/admin/games/:id
const zhang_deleteGame = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '桌游 ID 不合法', data: null });
    return;
  }

  try {
    const zhang_exist = await zhang_boardgameModel.zhang_findById(zhang_id);
    if (!zhang_exist) {
      zhang_res.status(404).json({ code: 404, msg: '桌游不存在', data: null });
      return;
    }
    await zhang_boardgameModel.zhang_delete(zhang_id);
    zhang_res.json({ code: 0, msg: '桌游删除成功', data: null });
  } catch (zhang_err) {
    console.error('[zhang] 删除桌游失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '删除桌游失败，请稍后重试', data: null });
  }
};

// GET /api/admin/categories
const zhang_getCategories = async (zhang_req, zhang_res) => {
  const { zhang_page, zhang_pageSize, zhang_offset } = zhang_parsePage(zhang_req.query || {});
  const zhang_keyword = String((zhang_req.query && zhang_req.query.keyword) || '').trim();
  try {
    const [zhang_list, zhang_total] = await Promise.all([
      zhang_categoryModel.zhang_findPaged(zhang_keyword, zhang_offset, zhang_pageSize),
      zhang_categoryModel.zhang_count(zhang_keyword)
    ]);
    zhang_res.json({
      code: 0,
      msg: '获取分类列表成功',
      data: { list: zhang_list, total: zhang_total, page: zhang_page, pageSize: zhang_pageSize }
    });
  } catch (zhang_err) {
    console.error('[zhang] 管理端获取分类列表失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取分类列表失败', data: null });
  }
};

// POST /api/admin/categories
const zhang_createCategory = async (zhang_req, zhang_res) => {
  const zhang_name = String((zhang_req.body && zhang_req.body.name) || '').trim();
  const zhang_enName = String((zhang_req.body && zhang_req.body.en_name) || '').trim();
  const zhang_desc = String((zhang_req.body && zhang_req.body.desc) || '').trim();
  let zhang_sort = parseInt(zhang_req.body && zhang_req.body.sort, 10);
  if (!Number.isInteger(zhang_sort)) zhang_sort = 0;

  if (!zhang_name) {
    zhang_res.status(400).json({ code: 400, msg: '分类名称不能为空', data: null });
    return;
  }

  try {
    const zhang_id = await zhang_categoryModel.zhang_create({
      zhang_name,
      zhang_en_name: zhang_enName,
      zhang_desc,
      zhang_sort
    });
    const zhang_created = await zhang_categoryModel.zhang_findById(zhang_id);
    zhang_res.json({ code: 0, msg: '分类创建成功', data: zhang_created });
  } catch (zhang_err) {
    console.error('[zhang] 创建分类失败：', zhang_err.message);
    if (zhang_err.code === 'ER_DUP_ENTRY') {
      zhang_res.status(409).json({ code: 409, msg: '分类名称已存在', data: null });
      return;
    }
    zhang_res.status(500).json({ code: 500, msg: '创建分类失败，请稍后重试', data: null });
  }
};

// PUT /api/admin/categories/:id
const zhang_updateCategory = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '分类 ID 不合法', data: null });
    return;
  }

  const zhang_name = String((zhang_req.body && zhang_req.body.name) || '').trim();
  const zhang_enName = String((zhang_req.body && zhang_req.body.en_name) || '').trim();
  const zhang_desc = String((zhang_req.body && zhang_req.body.desc) || '').trim();
  let zhang_sort = parseInt(zhang_req.body && zhang_req.body.sort, 10);
  if (!Number.isInteger(zhang_sort)) zhang_sort = 0;

  if (!zhang_name) {
    zhang_res.status(400).json({ code: 400, msg: '分类名称不能为空', data: null });
    return;
  }

  try {
    const zhang_exist = await zhang_categoryModel.zhang_findById(zhang_id);
    if (!zhang_exist) {
      zhang_res.status(404).json({ code: 404, msg: '分类不存在', data: null });
      return;
    }
    const zhang_updated = await zhang_categoryModel.zhang_update(zhang_id, {
      zhang_name,
      zhang_en_name: zhang_enName,
      zhang_desc,
      zhang_sort
    });
    zhang_res.json({ code: 0, msg: '分类更新成功', data: zhang_updated });
  } catch (zhang_err) {
    console.error('[zhang] 更新分类失败：', zhang_err.message);
    if (zhang_err.code === 'ER_DUP_ENTRY') {
      zhang_res.status(409).json({ code: 409, msg: '分类名称已存在', data: null });
      return;
    }
    zhang_res.status(500).json({ code: 500, msg: '更新分类失败，请稍后重试', data: null });
  }
};

// DELETE /api/admin/categories/:id
const zhang_deleteCategory = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '分类 ID 不合法', data: null });
    return;
  }

  try {
    const zhang_exist = await zhang_categoryModel.zhang_findById(zhang_id);
    if (!zhang_exist) {
      zhang_res.status(404).json({ code: 404, msg: '分类不存在', data: null });
      return;
    }
    const zhang_gameCount = await zhang_categoryModel.zhang_countGames(zhang_id);
    if (zhang_gameCount > 0) {
      zhang_res.status(400).json({ code: 400, msg: '该分类下还有桌游，不可删除', data: null });
      return;
    }
    await zhang_categoryModel.zhang_delete(zhang_id);
    zhang_res.json({ code: 0, msg: '分类删除成功', data: null });
  } catch (zhang_err) {
    console.error('[zhang] 删除分类失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '删除分类失败，请稍后重试', data: null });
  }
};

// GET /api/admin/users
const zhang_getUsers = async (zhang_req, zhang_res) => {
  const { zhang_page, zhang_pageSize, zhang_offset } = zhang_parsePage(zhang_req.query || {});
  const zhang_keyword = String((zhang_req.query && zhang_req.query.keyword) || '').trim();
  try {
    const [zhang_list, zhang_total] = await Promise.all([
      zhang_userModel.zhang_findPaged(zhang_keyword, zhang_offset, zhang_pageSize),
      zhang_userModel.zhang_count(zhang_keyword)
    ]);
    zhang_res.json({
      code: 0,
      msg: '获取用户列表成功',
      data: { list: zhang_list, total: zhang_total, page: zhang_page, pageSize: zhang_pageSize }
    });
  } catch (zhang_err) {
    console.error('[zhang] 管理端获取用户列表失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取用户列表失败', data: null });
  }
};

// PUT /api/admin/users/:id
const zhang_updateUser = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '用户 ID 不合法', data: null });
    return;
  }

  const zhang_nickname = String((zhang_req.body && zhang_req.body.nickname) || '').trim();
  const zhang_role = String((zhang_req.body && zhang_req.body.role) || '').trim();
  const zhang_password = zhang_req.body && typeof zhang_req.body.password === 'string'
    ? zhang_req.body.password
    : '';

  if (!zhang_nickname) {
    zhang_res.status(400).json({ code: 400, msg: '昵称不能为空', data: null });
    return;
  }
  if (!['user', 'admin'].includes(zhang_role)) {
    zhang_res.status(400).json({ code: 400, msg: '角色只能是 user 或 admin', data: null });
    return;
  }
  if (zhang_password && zhang_password.length < 6) {
    zhang_res.status(400).json({ code: 400, msg: '密码长度不能少于 6 位', data: null });
    return;
  }

  try {
    const zhang_exist = await zhang_userModel.zhang_findById(zhang_id);
    if (!zhang_exist) {
      zhang_res.status(404).json({ code: 404, msg: '用户不存在', data: null });
      return;
    }
    const zhang_passwordHash = zhang_password
      ? zhang_crypto.createHash('md5').update(zhang_password).digest('hex')
      : null;
    const zhang_updated = await zhang_userModel.zhang_updateByAdmin(zhang_id, {
      zhang_nickname,
      zhang_role,
      zhang_password: zhang_passwordHash
    });
    zhang_res.json({ code: 0, msg: '用户更新成功', data: zhang_updated });
  } catch (zhang_err) {
    console.error('[zhang] 更新用户失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '更新用户失败，请稍后重试', data: null });
  }
};

// DELETE /api/admin/users/:id
const zhang_deleteUser = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '用户 ID 不合法', data: null });
    return;
  }
  if (zhang_id === zhang_req.zhang_user.zhang_id) {
    zhang_res.status(400).json({ code: 400, msg: '不能删除当前登录账号', data: null });
    return;
  }

  try {
    const zhang_target = await zhang_userModel.zhang_findById(zhang_id);
    if (!zhang_target) {
      zhang_res.status(404).json({ code: 404, msg: '用户不存在', data: null });
      return;
    }
    if (zhang_target.zhang_role === 'admin') {
      const zhang_adminCount = await zhang_userModel.zhang_countAdmins();
      if (zhang_adminCount <= 1) {
        zhang_res.status(400).json({ code: 400, msg: '不能删除最后一个管理员', data: null });
        return;
      }
    }
    await zhang_commentModel.zhang_deleteByUser(zhang_id);
    await zhang_favoriteModel.zhang_deleteByUser(zhang_id);
    await zhang_userModel.zhang_delete(zhang_id);
    zhang_res.json({ code: 0, msg: '用户删除成功', data: null });
  } catch (zhang_err) {
    console.error('[zhang] 删除用户失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '删除用户失败，请稍后重试', data: null });
  }
};

module.exports = {
  zhang_getStats,
  zhang_getGames,
  zhang_createGame,
  zhang_updateGame,
  zhang_deleteGame,
  zhang_getCategories,
  zhang_createCategory,
  zhang_updateCategory,
  zhang_deleteCategory,
  zhang_getUsers,
  zhang_updateUser,
  zhang_deleteUser
};
